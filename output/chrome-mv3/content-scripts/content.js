var content=(function(){"use strict";function fe(o){return o}const y=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function F(o){return o.includes("linkedin.com/in/")?"person":o.includes("linkedin.com/company/")?"company":null}function q(){const e=(document.title||"").split(/\s*[\|–\-]\s*/)[0].trim();return e.length>1&&!e.toLowerCase().includes("linkedin")&&!e.toLowerCase().includes("sign in")?e:""}function W(){const o=document.querySelector("main")||document.querySelector('[role="main"]')||document.body,e=[],n=document.createTreeWalker(o,NodeFilter.SHOW_TEXT);for(;n.nextNode();){const a=n.currentNode.textContent?.trim()||"",c=n.currentNode.parentElement;if(!c||!a||a.length<2)continue;const u=c.tagName;(u==="H1"||u==="H2"||u==="P")&&e.push({tag:u,text:a,el:c})}return e}function K(){try{const o=window.location.href.split("?")[0],e=W(),n=e.find(i=>i.tag==="H1"||i.tag==="H2"),a=n?.text||q();if(!a)return console.warn("[Twenty] Could not extract name from DOM or page title"),null;console.log("[Twenty] name:",a);const c=n?e.indexOf(n):-1,h=(c>=0?e.slice(c+1).filter(i=>i.tag==="P"):[]).filter(i=>!i.text.startsWith("·")&&!/^\d[\d,]+ follower/.test(i.text)&&i.text!=="Follow"&&i.text!=="Connect"&&i.text!=="Message"),p=h[0]?.text||"";console.log("[Twenty] headline:",p);const w=h.find(i=>i.text.includes(" · "))?.text.split(" · ")[0].trim()||ee(p);console.log("[Twenty] company:",w);const k=h.find(i=>i!==h[0]&&i.text.includes(",")&&!i.text.includes(" · "))?.text||"";console.log("[Twenty] location:",k);const m=J(),b=Y();console.log("[Twenty] about:",b.slice(0,80));const S=Z(a);return{type:"person",linkedinUrl:o,firstName:S.firstName,lastName:S.lastName,headline:p||void 0,currentCompany:w||void 0,profileImageUrl:m||void 0,location:k||void 0,about:b||void 0}}catch(o){return console.error("[Twenty] Error scraping person profile:",o),null}}function Q(){try{const o=window.location.href.split("?")[0],e=W(),n=e.find(i=>i.tag==="H1"||i.tag==="H2"),a=n?.text||q();if(!a)return console.warn("[Twenty] Could not find company name"),null;console.log("[Twenty] company name:",a);const c=n?e.indexOf(n):-1,u=c>=0?e.slice(c+1).filter(i=>i.tag==="P"):[],p=u.find(i=>i.text.length<80&&!/\d/.test(i.text))?.text||"",w=u.find(i=>/employee/i.test(i.text))?.text||"",k=document.querySelector('a[data-control-name="top_card_link_website"]')?.href||"",b=document.querySelector('img[alt*="logo"]')?.src||"",S=Y();return console.log("[Twenty] company about:",S.slice(0,80)),{type:"company",linkedinUrl:o,name:a,website:k||void 0,industry:p||void 0,employeeCount:w||void 0,logoUrl:b||void 0,about:S||void 0}}catch(o){return console.error("[Twenty] Error scraping company page:",o),null}}function J(){const o=['img[alt*="photo"]','img[alt*="Photo"]','img[alt*="profile"]','img[alt*="Profile"]',".pv-top-card-profile-picture__container img",".pv-top-card-profile-picture__image",'button[aria-label*="photo"] img','button[aria-label*="Photo"] img'];for(const e of o){const n=document.querySelector(e);if(n?.src&&n.src.startsWith("http")&&!n.src.includes("ghost"))return console.log("[Twenty] profile image:",n.src.slice(0,80)),n.src}return""}function Y(){try{const e=(document.querySelector("main")||document.querySelector('[role="main"]')||document.body).querySelectorAll("section");for(const n of e){const a=n.querySelector("h2");if(!a||(a.textContent?.trim().toLowerCase()||"")!=="about")continue;const u=n.querySelector('span[aria-hidden="true"]');if(u?.textContent?.trim())return u.textContent.trim();const h=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),p=[];for(;h.nextNode();){const T=h.currentNode.parentElement;if(!T||T.closest("h2"))continue;const w=h.currentNode.textContent?.trim()||"";w.length>5&&p.push(w)}return p.join(" ").trim()}}catch(o){console.warn("[Twenty] Error scraping about section:",o)}return""}function I(){const o=F(window.location.href);return o==="person"?K():o==="company"?Q():null}function Z(o){const e=o.trim().split(/\s+/);return e.length===0?{firstName:"",lastName:""}:e.length===1?{firstName:e[0],lastName:""}:{firstName:e[0],lastName:e.slice(1).join(" ")}}function ee(o){const e=[/\bat\s+(.+?)(?:\s*\||$)/i,/\bchez\s+(.+?)(?:\s*\||$)/i,/\bbei\s+(.+?)(?:\s*\||$)/i,/\b@\s*(.+?)(?:\s*\||$)/i,/\bfor\s+(.+?)(?:\s*\||$)/i,/\bà\s+(.+?)(?:\s*\||$)/i,/\ben\s+(.+?)(?:\s*\||$)/i];for(const n of e){const a=o.match(n);if(a)return a[1].trim()}return""}const te=`
  .twenty-capture-container {
    position: fixed;
    top: var(--twenty-capture-top, 50%);
    right: 0;
    transform: translateY(-50%);
    z-index: 99999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    transition: transform 160ms ease;
  }
  
  .twenty-btn-group {
    display: flex;
    align-items: stretch;
    border-radius: 22px 0 0 22px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .twenty-btn-group .twenty-capture-btn {
    border-radius: 22px 0 0 22px;
  }
  
  .twenty-btn-group.has-menu .twenty-capture-btn {
    border-radius: 22px 0 0 22px;
  }
  
  .twenty-capture-btn {
    display: flex;
    align-items: center;
    gap: 0;
    padding: 11px 13px;
    border: none;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background .2s ease, gap .2s ease, padding .2s ease;
  }

  .twenty-capture-btn > span {
    max-width: 0;
    overflow: hidden;
    opacity: 0;
    white-space: nowrap;
    transition: max-width .2s ease, opacity .15s ease;
  }

  .twenty-btn-group:hover .twenty-capture-btn > span,
  .twenty-btn-group:focus-within .twenty-capture-btn > span {
    max-width: 180px;
    opacity: 1;
  }

  .twenty-btn-group:hover .twenty-capture-btn {
    gap: 8px;
    padding-left: 16px;
  }
  
  .twenty-btn-group:hover {
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  }
  
  .twenty-capture-btn--loading {
    background: #030712;
    color: white;
    pointer-events: none;
  }

  .twenty-capture-btn--ready {
    background: #030712;
    color: white;
  }
  
  .twenty-capture-btn--exists {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
  }
  
  .twenty-capture-btn--saving {
    background: #030712;
    color: white;
    opacity: 0.7;
    pointer-events: none;
  }

  .twenty-capture-btn--saved {
    background: #030712;
    color: #24E0FF;
  }

  .twenty-capture-btn--error {
    background: #EF4444;
    color: white;
  }

  .twenty-capture-btn--idle {
    background: #030712;
    color: white;
  }
  
  .twenty-menu-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 11px 10px;
    border: none;
    border-left: 1px solid rgba(255,255,255,0.15);
    background: #0d1117;
    color: white;
    cursor: pointer;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 1px;
    transition: filter 0.2s;
    border-radius: 0;
  }

  .twenty-menu-btn--exists {
    background: #0d1117;
  }
  
  .twenty-menu-btn:hover {
    filter: brightness(0.9);
  }
  
  .twenty-capture-icon {
    width: 18px;
    height: 18px;
  }
  
  .twenty-capture-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: twenty-spin 0.8s linear infinite;
  }
  
  @keyframes twenty-spin {
    to { transform: rotate(360deg); }
  }
  
  .twenty-capture-toast {
    position: fixed;
    right: 64px;
    top: var(--twenty-capture-top, 50%);
    transform: translateY(-50%);
    background: #1f2937;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-size: 14px;
    z-index: 100000;
    animation: twenty-toast-in 0.3s ease;
  }
  
  @keyframes twenty-toast-in {
    from {
      opacity: 0;
      transform: translate(8px, -50%);
    }
    to {
      opacity: 1;
      transform: translateY(-50%);
    }
  }
  
  /* Menu Dropdown */
  .twenty-menu-dropdown {
    position: absolute;
    top: calc(100% + 8px);
    right: 8px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    min-width: 180px;
    overflow: hidden;
    animation: twenty-panel-in 0.15s ease;
  }
  
  .twenty-menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
    font-size: 13px;
    color: #374151;
    cursor: pointer;
    transition: background 0.15s;
  }
  
  .twenty-menu-item:hover {
    background: #f3f4f6;
  }
  
  .twenty-menu-item svg {
    width: 16px;
    height: 16px;
    color: #6b7280;
  }

  /* Search Panel */
  .twenty-search-panel {
    position: absolute;
    top: -120px;
    right: 56px;
    width: 320px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
    z-index: 100001;
    overflow: hidden;
    animation: twenty-panel-in 0.2s ease;
  }
  
  @keyframes twenty-panel-in {
    from {
      opacity: 0;
      transform: translateX(10px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }
  
  .twenty-search-header {
    padding: 12px 16px;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .twenty-search-title {
    font-size: 13px;
    font-weight: 600;
    color: #374151;
  }
  
  .twenty-search-close {
    background: none;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    padding: 4px;
    display: flex;
  }
  
  .twenty-search-close:hover {
    color: #6b7280;
  }
  
  .twenty-search-input-wrap {
    padding: 12px 16px;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .twenty-search-input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    box-sizing: border-box;
  }
  
  .twenty-search-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
  }
  
  .twenty-search-results {
    max-height: 240px;
    overflow-y: auto;
  }
  
  .twenty-search-result {
    padding: 12px 16px;
    cursor: pointer;
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.15s;
  }
  
  .twenty-search-result:hover {
    background: #f9fafb;
  }
  
  .twenty-search-result:last-child {
    border-bottom: none;
  }
  
  .twenty-search-result-name {
    font-size: 14px;
    font-weight: 500;
    color: #1f2937;
  }
  
  .twenty-search-result-sub {
    font-size: 12px;
    color: #6b7280;
    margin-top: 2px;
  }
  
  .twenty-search-empty {
    padding: 24px 16px;
    text-align: center;
    color: #9ca3af;
    font-size: 13px;
  }
  
  .twenty-search-loading {
    padding: 24px 16px;
    text-align: center;
    color: #6b7280;
    font-size: 13px;
  }

  .twenty-drag-handle {
    position: absolute;
    left: -12px;
    top: 50%;
    width: 16px;
    height: 40px;
    transform: translateY(-50%);
    cursor: grab;
    opacity: 0;
    touch-action: none;
  }

  .twenty-capture-container:hover .twenty-drag-handle,
  .twenty-drag-handle:focus-visible {
    opacity: 1;
  }

  .twenty-drag-handle::before {
    content: '⋮';
    position: absolute;
    top: 8px;
    right: 2px;
    color: #94a3b8;
    font-size: 18px;
    line-height: 20px;
  }

  .twenty-capture-container.is-dragging,
  .twenty-capture-container.is-dragging * {
    cursor: grabbing;
    user-select: none;
  }
`,x={add:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',check:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>',link:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>',error:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',close:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>',menu:"•••",refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>',search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>'},ne={matches:["*://*.linkedin.com/in/*","*://*.linkedin.com/company/*"],runAt:"document_idle",main(o){console.log("Twenty CRM content script loaded on:",window.location.href);let e={status:"idle",data:void 0,existingRecord:void 0,error:void 0},n=null,a=null,c=!1,u=!1,h="",p=[],T=!1,w=null,N=50;const k="twentyFloatingButtonTop";let m=null,b=null;async function S(){try{const r=(await y.storage.local.get(k))[k];typeof r=="number"&&r>=10&&r<=90&&(N=r)}catch(t){console.warn("Could not restore floating button position:",t)}b=document.createElement("style"),b.textContent=te,document.head.appendChild(b),m=document.createElement("div"),m.id="twenty-capture-root",document.body.appendChild(m),f(),setTimeout(z,1500)}function i(t){N=Math.min(90,Math.max(10,t/window.innerHeight*100)),m&&m.style.setProperty("--twenty-capture-top",`${N}%`)}async function se(){await y.storage.local.set({[k]:N})}async function z(){const t=F(window.location.href);if(console.log("Checking page type:",t,"URL:",window.location.href),!t){console.log("Not a profile or company page");return}d({status:"loading"});let r=I();if(!r){for(const s of[1e3,2e3,3e3])if(await new Promise(C=>setTimeout(C,s)),r=I(),r)break}console.log("Scraped data for duplicate check:",r);try{const s=await y.runtime.sendMessage({type:"CHECK_DUPLICATE",payload:{linkedinUrl:window.location.href.split("?")[0],pageType:t,scrapedData:r}});if(console.log("Check duplicate response:",s),!s.success){s.error?.includes("not configured")||s.error?.includes("No authentication")||s.error?.includes("API key")?d({status:"idle",error:"Connect Twenty with an API key in the extension popup"}):d({status:"error",error:s.error});return}s.data?.exists&&s.data.record?(console.log("Found existing record, matched by:",s.data.matchedBy),d({status:"exists",existingRecord:{id:s.data.record.id,type:s.data.record.type}})):(console.log("No duplicate found, ready to add"),d({status:"ready",data:r||void 0}))}catch(s){console.error("Error checking existing:",s),d({status:"error",error:"Failed to check CRM"})}}async function ie(){if(e.status!=="ready")return;let t=e.data||I();if(t||(await new Promise(r=>setTimeout(r,1500)),t=I()),!t){v("Could not extract profile data. Try scrolling down to fully load the page, then click again.");return}d({status:"saving",data:t});try{const r=await y.runtime.sendMessage({type:"CREATE_RECORD",payload:t});if(console.log("Create record response:",r),!r.success){d({status:"error",error:r.error,data:t}),v(r.error||"Failed to save");return}d({status:"saved",existingRecord:{id:r.data.id,type:t.type},data:t}),v("Added to Twenty CRM!"),setTimeout(()=>{e.status==="saved"&&d({...e,status:"exists"})},2e3)}catch(r){console.error("Error creating record:",r),d({status:"error",error:"Failed to save",data:t})}}async function ce(){if(e.existingRecord)try{const t=await y.runtime.sendMessage({type:"GET_SETTINGS"});if(t.success&&t.data?.twentyUrl){const{id:r,type:s}=e.existingRecord,C=`${t.data.twentyUrl}/object/${s}/${r}`;window.open(C,"_blank")}}catch(t){console.error("Error opening in Twenty:",t)}}async function le(t){if(!t.trim()){p=[],f();return}T=!0,f();try{const r=F(window.location.href),s=await y.runtime.sendMessage({type:"SEARCH_RECORDS",payload:{query:t,type:r}});s.success&&s.data?p=s.data:p=[]}catch(r){console.error("Error searching:",r),p=[]}T=!1,f()}async function de(t){const r=e.data||I();if(!r){v("Could not extract profile data");return}u=!1,d({status:"saving",data:r});try{const s=await y.runtime.sendMessage({type:"UPDATE_RECORD",payload:{id:t.id,type:t.type,data:r}});if(!s.success){d({status:"error",error:s.error,data:r}),v(s.error||"Failed to update");return}d({status:"saved",existingRecord:{id:t.id,type:t.type},data:r}),v(`Linked & updated ${t.name}!`),setTimeout(()=>{e.status==="saved"&&d({...e,status:"exists"})},2e3)}catch(s){console.error("Error updating record:",s),d({status:"error",error:"Failed to update",data:r})}}function d(t){e={...e,...t},f()}function v(t){n=t,f(),a&&clearTimeout(a),a=setTimeout(()=>{n=null,f()},3e3)}function G(){switch(e.status){case"loading":return"Checking...";case"ready":return"Add to Twenty";case"exists":return"Open in Twenty";case"saving":return"Saving...";case"saved":return"Saved!";case"error":return e.error||"Error";default:return"Twenty CRM"}}function ue(){switch(e.status){case"loading":case"saving":return'<div class="twenty-capture-spinner"></div>';case"ready":return x.add;case"exists":return x.link;case"saved":return x.check;case"error":return x.error;default:return x.add}}function pe(){console.log("Button clicked, current state:",e.status),e.status==="ready"?ie():e.status==="exists"||e.status==="saved"?ce():(e.status==="error"||e.status==="idle")&&z()}function ge(t){t.stopPropagation(),c=!c,u=!1,f()}function V(t){c=!1,t==="update"?he():t==="link"&&(u=!0,h="",p=[],f())}async function he(){if(!e.existingRecord)return;const t=I();if(!t){v("Could not extract profile data");return}const r=e.status;d({status:"saving",data:t});try{const s=await y.runtime.sendMessage({type:"UPDATE_RECORD",payload:{id:e.existingRecord.id,type:e.existingRecord.type,data:t}});if(!s.success){d({status:r,error:s.error,data:t}),v(s.error||"Failed to update");return}d({status:"saved",existingRecord:e.existingRecord,data:t}),v("Updated from LinkedIn!"),setTimeout(()=>{e.status==="saved"&&d({...e,status:"exists"})},2e3)}catch(s){console.error("Error updating record:",s),d({status:r,error:"Failed to update",data:t})}}function me(t){h=t.target.value,w&&clearTimeout(w),w=setTimeout(()=>{le(h)},300)}function f(){if(!m)return;const t=document.createElement("div");t.className="twenty-capture-container",t.style.setProperty("--twenty-capture-top",`${N}%`);const r=document.createElement("div");r.className="twenty-drag-handle",r.title="Drag to move",r.setAttribute("aria-label","Drag to move"),r.addEventListener("pointerdown",l=>{l.preventDefault();let g=!1;t.classList.add("is-dragging"),r.setPointerCapture(l.pointerId);const M=E=>{g=!0,i(E.clientY)},L=async()=>{t.classList.remove("is-dragging"),r.removeEventListener("pointermove",M),r.removeEventListener("pointerup",L),g&&await se()};r.addEventListener("pointermove",M),r.addEventListener("pointerup",L,{once:!0}),r.addEventListener("pointercancel",L,{once:!0})}),t.appendChild(r);const s=e.status==="ready"||e.status==="exists",C=document.createElement("div");C.className=`twenty-btn-group${s?" has-menu":""}`;const R=document.createElement("button");if(R.className=`twenty-capture-btn twenty-capture-btn--${e.status}`,R.title=G(),R.innerHTML=`${ue()}<span>${G()}</span>`,R.addEventListener("click",pe),C.appendChild(R),s){const l=document.createElement("button");l.className=`twenty-menu-btn twenty-menu-btn--${e.status}`,l.textContent=x.menu,l.title="More options",l.addEventListener("click",ge),C.appendChild(l)}if(t.appendChild(C),c){const l=document.createElement("div");if(l.className="twenty-menu-dropdown",e.status==="exists"){const g=document.createElement("button");g.className="twenty-menu-item",g.innerHTML=`${x.refresh}<span>Update from LinkedIn</span>`,g.addEventListener("click",()=>V("update")),l.appendChild(g)}if(e.status==="ready"){const g=document.createElement("button");g.className="twenty-menu-item",g.innerHTML=`${x.search}<span>Link to existing contact</span>`,g.addEventListener("click",()=>V("link")),l.appendChild(g)}t.appendChild(l)}if(u){const l=document.createElement("div");l.className="twenty-search-panel";const g=document.createElement("div");g.className="twenty-search-header",g.innerHTML=`
          <span class="twenty-search-title">Link to existing contact</span>
        `;const M=document.createElement("button");M.className="twenty-search-close",M.innerHTML=x.close,M.addEventListener("click",()=>{u=!1,f()}),g.appendChild(M),l.appendChild(g);const L=document.createElement("div");L.className="twenty-search-input-wrap";const E=document.createElement("input");E.className="twenty-search-input",E.type="text",E.placeholder="Search by name...",E.value=h,E.addEventListener("input",me),L.appendChild(E),l.appendChild(L);const P=document.createElement("div");P.className="twenty-search-results",T?P.innerHTML='<div class="twenty-search-loading">Searching...</div>':h&&p.length===0?P.innerHTML='<div class="twenty-search-empty">No contacts found</div>':p.length>0?p.forEach(H=>{const O=document.createElement("div");O.className="twenty-search-result",O.innerHTML=`
              <div class="twenty-search-result-name">${H.name}</div>
              ${H.subtitle?`<div class="twenty-search-result-sub">${H.subtitle}</div>`:""}
            `,O.addEventListener("click",()=>de(H)),P.appendChild(O)}):P.innerHTML='<div class="twenty-search-empty">Type to search...</div>',l.appendChild(P),t.appendChild(l),setTimeout(()=>E.focus(),50)}if(n){const l=document.createElement("div");l.className="twenty-capture-toast",l.textContent=n,t.appendChild(l)}m.innerHTML="",m.appendChild(t)}let A=window.location.href;const j=new MutationObserver(()=>{window.location.href!==A&&(A=window.location.href,console.log("URL changed to:",A),F(A)&&(e={status:"idle",data:void 0,existingRecord:void 0,error:void 0},c=!1,u=!1,f(),setTimeout(z,1500)))});function X(t){t.target.closest(".twenty-capture-container")||c&&(c=!1,f())}S(),document.addEventListener("click",X),j.observe(document.body,{childList:!0,subtree:!0}),o.onInvalidated(()=>{console.log("Content script invalidated, cleaning up"),j.disconnect(),document.removeEventListener("click",X),m?.remove(),b?.remove()})}};function $(o,...e){}const oe={debug:(...o)=>$(console.debug,...o),log:(...o)=>$(console.log,...o),warn:(...o)=>$(console.warn,...o),error:(...o)=>$(console.error,...o)};class D extends Event{constructor(e,n){super(D.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=n}static EVENT_NAME=B("wxt:locationchange")}function B(o){return`${y?.runtime?.id}:content:${o}`}function re(o){let e,n;return{run(){e==null&&(n=new URL(location.href),e=o.setInterval(()=>{let a=new URL(location.href);a.href!==n.href&&(window.dispatchEvent(new D(a,n)),n=a)},1e3))}}}class _{constructor(e,n){this.contentScriptName=e,this.options=n,this.abortController=new AbortController,this.isTopFrame?(this.listenForNewerScripts({ignoreFirstEvent:!0}),this.stopOldScripts()):this.listenForNewerScripts()}static SCRIPT_STARTED_MESSAGE_TYPE=B("wxt:content-script-started");isTopFrame=window.self===window.top;abortController;locationWatcher=re(this);receivedMessageIds=new Set;get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return y.runtime.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,n){const a=setInterval(()=>{this.isValid&&e()},n);return this.onInvalidated(()=>clearInterval(a)),a}setTimeout(e,n){const a=setTimeout(()=>{this.isValid&&e()},n);return this.onInvalidated(()=>clearTimeout(a)),a}requestAnimationFrame(e){const n=requestAnimationFrame((...a)=>{this.isValid&&e(...a)});return this.onInvalidated(()=>cancelAnimationFrame(n)),n}requestIdleCallback(e,n){const a=requestIdleCallback((...c)=>{this.signal.aborted||e(...c)},n);return this.onInvalidated(()=>cancelIdleCallback(a)),a}addEventListener(e,n,a,c){n==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(n.startsWith("wxt:")?B(n):n,a,{...c,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),oe.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){window.postMessage({type:_.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:Math.random().toString(36).slice(2)},"*")}verifyScriptStartedEvent(e){const n=e.data?.type===_.SCRIPT_STARTED_MESSAGE_TYPE,a=e.data?.contentScriptName===this.contentScriptName,c=!this.receivedMessageIds.has(e.data?.messageId);return n&&a&&c}listenForNewerScripts(e){let n=!0;const a=c=>{if(this.verifyScriptStartedEvent(c)){this.receivedMessageIds.add(c.data.messageId);const u=n;if(n=!1,u&&e?.ignoreFirstEvent)return;this.notifyInvalidated()}};addEventListener("message",a),this.onInvalidated(()=>removeEventListener("message",a))}}function ye(){}function U(o,...e){}const ae={debug:(...o)=>U(console.debug,...o),log:(...o)=>U(console.log,...o),warn:(...o)=>U(console.warn,...o),error:(...o)=>U(console.error,...o)};return(async()=>{try{const{main:o,...e}=ne,n=new _("content",e);return await o(n)}catch(o){throw ae.error('The content script "content" crashed on startup!',o),o}})()})();
content;