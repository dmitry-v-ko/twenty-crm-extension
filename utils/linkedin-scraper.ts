import type { LinkedInProfileData, LinkedInCompanyData, LinkedInData } from '../types';

// Detect page type from URL
export function getLinkedInPageType(url: string): 'person' | 'company' | null {
  if (url.includes('linkedin.com/in/')) return 'person';
  if (url.includes('linkedin.com/company/')) return 'company';
  return null;
}

// Extract LinkedIn profile identifier from URL
export function getLinkedInIdentifier(url: string): string | null {
  const personMatch = url.match(/linkedin\.com\/in\/([^/?]+)/);
  if (personMatch) return personMatch[1];
  const companyMatch = url.match(/linkedin\.com\/company\/([^/?]+)/);
  if (companyMatch) return companyMatch[1];
  return null;
}

// Extract name from page title as a reliable fallback
// LinkedIn sets document.title to "First Last | LinkedIn" or "First Last - Headline | LinkedIn"
function nameFromTitle(): string {
  const title = document.title || '';
  const name = title.split(/\s*[\|–\-]\s*/)[0].trim();
  if (name.length > 1 && !name.toLowerCase().includes('linkedin') && !name.toLowerCase().includes('sign in')) {
    return name;
  }
  return '';
}

// Collect all H1/H2/P text nodes inside <main> in DOM order.
// LinkedIn uses hashed CSS classes that change every deploy, so we rely on
// tag names and positional order instead of class selectors.
function mainTextNodes(): Array<{ tag: string; text: string; el: Element }> {
  const main = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
  const results: Array<{ tag: string; text: string; el: Element }> = [];
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent?.trim() || '';
    const el = walker.currentNode.parentElement;
    if (!el || !text || text.length < 2) continue;
    const tag = el.tagName;
    if (tag === 'H1' || tag === 'H2' || tag === 'P') {
      results.push({ tag, text, el });
    }
  }
  return results;
}

// Scrape person profile from linkedin.com/in/*
export function scrapePersonProfile(): LinkedInProfileData | null {
  try {
    const linkedinUrl = window.location.href.split('?')[0];
    const nodes = mainTextNodes();

    // Name: first H2 (or H1) in <main> — LinkedIn currently uses H2 for the profile name
    const nameNode = nodes.find(n => n.tag === 'H1' || n.tag === 'H2');
    const fullName = nameNode?.text || nameFromTitle();

    if (!fullName) {
      console.warn('[Twenty] Could not extract name from DOM or page title');
      return null;
    }
    console.log('[Twenty] name:', fullName);

    const nameIdx = nameNode ? nodes.indexOf(nameNode) : -1;
    // All P nodes that come after the name
    const after = nameIdx >= 0 ? nodes.slice(nameIdx + 1).filter(n => n.tag === 'P') : [];

    // Skip connection-degree markers like "· 3rd" or follower counts
    const meaningful = after.filter(n =>
      !n.text.startsWith('·') &&
      !/^\d[\d,]+ follower/.test(n.text) &&
      n.text !== 'Follow' &&
      n.text !== 'Connect' &&
      n.text !== 'Message'
    );

    // Headline: first meaningful P after name
    const headline = meaningful[0]?.text || '';
    console.log('[Twenty] headline:', headline);

    // Company: first P containing " · " (format: "Company · School")
    const companyNode = meaningful.find(n => n.text.includes(' · '));
    const currentCompany = companyNode?.text.split(' · ')[0].trim() || extractCompanyFromHeadline(headline);
    console.log('[Twenty] company:', currentCompany);

    // Location: first P that has a comma but no " · " and is not the headline
    const locationNode = meaningful.find(n =>
      n !== meaningful[0] &&
      n.text.includes(',') &&
      !n.text.includes(' · ')
    );
    const location = locationNode?.text || '';
    console.log('[Twenty] location:', location);

    // Profile image
    const profileImageUrl = scrapeProfileImage();

    const about = scrapeAboutSection();
    console.log('[Twenty] about:', about.slice(0, 80));

    const nameParts = parseFullName(fullName);
    return {
      type: 'person',
      linkedinUrl,
      firstName: nameParts.firstName,
      lastName: nameParts.lastName,
      headline: headline || undefined,
      currentCompany: currentCompany || undefined,
      profileImageUrl: profileImageUrl || undefined,
      location: location || undefined,
      about: about || undefined,
    };
  } catch (error) {
    console.error('[Twenty] Error scraping person profile:', error);
    return null;
  }
}

// Scrape company page from linkedin.com/company/*
export function scrapeCompanyPage(): LinkedInCompanyData | null {
  try {
    const linkedinUrl = window.location.href.split('?')[0];
    const nodes = mainTextNodes();

    // Company name: first H1 or H2 in main, or fallback to page title
    const nameNode = nodes.find(n => n.tag === 'H1' || n.tag === 'H2');
    const name = nameNode?.text || nameFromTitle();

    if (!name) {
      console.warn('[Twenty] Could not find company name');
      return null;
    }
    console.log('[Twenty] company name:', name);

    const nameIdx = nameNode ? nodes.indexOf(nameNode) : -1;
    const after = nameIdx >= 0 ? nodes.slice(nameIdx + 1).filter(n => n.tag === 'P') : [];

    // Industry: first short P without numbers (usually first line after name)
    const industryNode = after.find(n => n.text.length < 80 && !/\d/.test(n.text));
    const industry = industryNode?.text || '';

    // Employee count: P containing "employee"
    const empNode = after.find(n => /employee/i.test(n.text));
    const employeeCount = empNode?.text || '';

    // Website: look for a link element near the top card
    const websiteEl = document.querySelector('a[data-control-name="top_card_link_website"]') as HTMLAnchorElement | null;
    const website = websiteEl?.href || '';

    // Logo
    const logoEl = document.querySelector('img[alt*="logo"]') as HTMLImageElement | null;
    const logoUrl = logoEl?.src || '';

    const about = scrapeAboutSection();
    console.log('[Twenty] company about:', about.slice(0, 80));

    return {
      type: 'company',
      linkedinUrl,
      name,
      website: website || undefined,
      industry: industry || undefined,
      employeeCount: employeeCount || undefined,
      logoUrl: logoUrl || undefined,
      about: about || undefined,
    };
  } catch (error) {
    console.error('[Twenty] Error scraping company page:', error);
    return null;
  }
}

// Scrape profile image
function scrapeProfileImage(): string {
  const selectors = [
    'img[alt*="photo"]',
    'img[alt*="Photo"]',
    'img[alt*="profile"]',
    'img[alt*="Profile"]',
    '.pv-top-card-profile-picture__container img',
    '.pv-top-card-profile-picture__image',
    'button[aria-label*="photo"] img',
    'button[aria-label*="Photo"] img',
  ];

  for (const selector of selectors) {
    const img = document.querySelector(selector) as HTMLImageElement | null;
    if (img?.src && img.src.startsWith('http') && !img.src.includes('ghost')) {
      console.log('[Twenty] profile image:', img.src.slice(0, 80));
      return img.src;
    }
  }
  return '';
}

// Scrape the "About" section text from a LinkedIn page.
// LinkedIn renders <section><h2>About</h2>...<span aria-hidden="true">full text</span>...
// The full (un-truncated) text lives in a span[aria-hidden="true"] inside the section.
export function scrapeAboutSection(): string {
  try {
    const main = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
    const sections = main.querySelectorAll('section');
    for (const section of sections) {
      const h2 = section.querySelector('h2');
      if (!h2) continue;
      const heading = h2.textContent?.trim().toLowerCase() || '';
      if (heading !== 'about') continue;

      // Prefer aria-hidden span (contains full un-truncated text)
      const hiddenSpan = section.querySelector('span[aria-hidden="true"]') as HTMLElement | null;
      if (hiddenSpan?.textContent?.trim()) {
        return hiddenSpan.textContent.trim();
      }

      // Fallback: collect all text nodes except the h2 heading
      const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      while (walker.nextNode()) {
        const el = walker.currentNode.parentElement;
        if (!el || el.closest('h2')) continue;
        const text = walker.currentNode.textContent?.trim() || '';
        if (text.length > 5) parts.push(text);
      }
      return parts.join(' ').trim();
    }
  } catch (e) {
    console.warn('[Twenty] Error scraping about section:', e);
  }
  return '';
}

// Main scraper — detects page type and dispatches
export function scrapeCurrentPage(): LinkedInData | null {
  const pageType = getLinkedInPageType(window.location.href);
  if (pageType === 'person') return scrapePersonProfile();
  if (pageType === 'company') return scrapeCompanyPage();
  return null;
}

// Parse "First Last" or "First Middle Last" into firstName / lastName
function parseFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

// Extract company name from headline like "Software Engineer at Google"
function extractCompanyFromHeadline(headline: string): string {
  const patterns = [
    /\bat\s+(.+?)(?:\s*\||$)/i,
    /\bchez\s+(.+?)(?:\s*\||$)/i,
    /\bbei\s+(.+?)(?:\s*\||$)/i,
    /\b@\s*(.+?)(?:\s*\||$)/i,
    /\bfor\s+(.+?)(?:\s*\||$)/i,
    /\bà\s+(.+?)(?:\s*\||$)/i,
    /\ben\s+(.+?)(?:\s*\||$)/i,
  ];
  for (const pattern of patterns) {
    const match = headline.match(pattern);
    if (match) return match[1].trim();
  }
  return '';
}
