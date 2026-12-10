var content=(function(){"use strict";function ue(n){return n}const v=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome;function L(n){return n.includes("linkedin.com/in/")?"person":n.includes("linkedin.com/company/")?"company":null}function z(){const e=(document.title||"").split(/\s*[\|–\-]\s*/)[0].trim();return e.length>1&&!e.toLowerCase().includes("linkedin")&&!e.toLowerCase().includes("sign in")?e:""}function B(){const n=document.querySelector("main")||document.querySelector('[role="main"]')||document.body,e=[],t=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);for(;t.nextNode();){const r=t.currentNode.textContent?.trim()||"",c=t.currentNode.parentElement;if(!c||!r||r.length<2)continue;const d=c.tagName;(d==="H1"||d==="H2"||d==="P")&&e.push({tag:d,text:r,el:c})}return e}function G(){try{const n=window.location.href.split("?")[0],e=B(),t=e.find(a=>a.tag==="H1"||a.tag==="H2"),r=t?.text||z();if(!r)return console.warn("[Twenty] Could not extract name from DOM or page title"),null;console.log("[Twenty] name:",r);const c=t?e.indexOf(t):-1,m=(c>=0?e.slice(c+1).filter(a=>a.tag==="P"):[]).filter(a=>!a.text.startsWith("·")&&!/^\d[\d,]+ follower/.test(a.text)&&a.text!=="Follow"&&a.text!=="Connect"&&a.text!=="Message"),p=m[0]?.text||"";console.log("[Twenty] headline:",p);const g=m.find(a=>a.text.includes(" · "))?.text.split(" · ")[0].trim()||Q(p);console.log("[Twenty] company:",g);const x=m.find(a=>a!==m[0]&&a.text.includes(",")&&!a.text.includes(" · "))?.text||"";console.log("[Twenty] location:",x);const $=X(),E=q();console.log("[Twenty] about:",E.slice(0,80));const C=K(r);return{type:"person",linkedinUrl:n,firstName:C.firstName,lastName:C.lastName,headline:p||void 0,currentCompany:g||void 0,profileImageUrl:$||void 0,location:x||void 0,about:E||void 0}}catch(n){return console.error("[Twenty] Error scraping person profile:",n),null}}function j(){try{const n=window.location.href.split("?")[0],e=B(),t=e.find(a=>a.tag==="H1"||a.tag==="H2"),r=t?.text||z();if(!r)return console.warn("[Twenty] Could not find company name"),null;console.log("[Twenty] company name:",r);const c=t?e.indexOf(t):-1,d=c>=0?e.slice(c+1).filter(a=>a.tag==="P"):[],p=d.find(a=>a.text.length<80&&!/\d/.test(a.text))?.text||"",g=d.find(a=>/employee/i.test(a.text))?.text||"",x=document.querySelector('a[data-control-name="top_card_link_website"]')?.href||"",E=document.querySelector('img[alt*="logo"]')?.src||"",C=q();return console.log("[Twenty] company about:",C.slice(0,80)),{type:"company",linkedinUrl:n,name:r,website:x||void 0,industry:p||void 0,employeeCount:g||void 0,logoUrl:E||void 0,about:C||void 0}}catch(n){return console.error("[Twenty] Error scraping company page:",n),null}}function X(){const n=['img[alt*="photo"]','img[alt*="Photo"]','img[alt*="profile"]','img[alt*="Profile"]',".pv-top-card-profile-picture__container img",".pv-top-card-profile-picture__image",'button[aria-label*="photo"] img','button[aria-label*="Photo"] img'];for(const e of n){const t=document.querySelector(e);if(t?.src&&t.src.startsWith("http")&&!t.src.includes("ghost"))return console.log("[Twenty] profile image:",t.src.slice(0,80)),t.src}return""}function q(){try{const e=(document.querySelector("main")||document.querySelector('[role="main"]')||document.body).querySelectorAll("section");for(const t of e){const r=t.querySelector("h2");if(!r||(r.textContent?.trim().toLowerCase()||"")!=="about")continue;const d=t.querySelector('span[aria-hidden="true"]');if(d?.textContent?.trim())return d.textContent.trim();const m=document.createTreeWalker(t,NodeFilter.SHOW_TEXT),p=[];for(;m.nextNode();){const T=m.currentNode.parentElement;if(!T||T.closest("h2"))continue;const g=m.currentNode.textContent?.trim()||"";g.length>5&&p.push(g)}return p.join(" ").trim()}}catch(n){console.warn("[Twenty] Error scraping about section:",n)}return""}function S(){const n=L(window.location.href);return n==="person"?G():n==="company"?j():null}function K(n){const e=n.trim().split(/\s+/);return e.length===0?{firstName:"",lastName:""}:e.length===1?{firstName:e[0],lastName:""}:{firstName:e[0],lastName:e.slice(1).join(" ")}}function Q(n){const e=[/\bat\s+(.+?)(?:\s*\||$)/i,/\bchez\s+(.+?)(?:\s*\||$)/i,/\bbei\s+(.+?)(?:\s*\||$)/i,/\b@\s*(.+?)(?:\s*\||$)/i,/\bfor\s+(.+?)(?:\s*\||$)/i,/\bà\s+(.+?)(?:\s*\||$)/i,/\ben\s+(.+?)(?:\s*\||$)/i];for(const t of e){const r=n.match(t);if(r)return r[1].trim()}return""}const J=`
  .twenty-capture-container {
    position: fixed;
    bottom: 24px;
    left: 24px;
    z-index: 99999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  }
  
  .twenty-btn-group {
    display: flex;
    align-items: stretch;
    border-radius: 24px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .twenty-btn-group .twenty-capture-btn {
    border-radius: 24px;
  }
  
  .twenty-btn-group.has-menu .twenty-capture-btn {
    border-radius: 24px 0 0 24px;
  }
  
  .twenty-capture-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 20px;
    border: none;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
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
    padding: 12px 12px;
    border: none;
    border-left: 1px solid rgba(255,255,255,0.15);
    background: #0d1117;
    color: white;
    cursor: pointer;
    font-size: 12px;
    font-weight: bold;
    letter-spacing: 1px;
    transition: filter 0.2s;
    border-radius: 0 24px 24px 0;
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
    bottom: 80px;
    left: 24px;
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
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  /* Menu Dropdown */
  .twenty-menu-dropdown {
    position: absolute;
    bottom: 100%;
    left: 0;
    margin-bottom: 8px;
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
    position: fixed;
    bottom: 80px;
    left: 24px;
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
      transform: translateY(10px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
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
`,w={add:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',check:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>',link:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>',error:'<svg class="twenty-capture-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',close:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>',menu:"•••",refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>',search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>'},Z={matches:["*://*.linkedin.com/in/*","*://*.linkedin.com/company/*"],runAt:"document_idle",main(n){console.log("Twenty CRM content script loaded on:",window.location.href);let e={status:"idle",data:void 0,existingRecord:void 0,error:void 0},t=null,r=null,c=!1,d=!1,m="",p=[],T=!1,g=null,y=null,x=null;function $(){x=document.createElement("style"),x.textContent=J,document.head.appendChild(x),y=document.createElement("div"),y.id="twenty-capture-root",document.body.appendChild(y),f(),setTimeout(E,1500)}async function E(){const o=L(window.location.href);if(console.log("Checking page type:",o,"URL:",window.location.href),!o){console.log("Not a profile or company page");return}l({status:"loading"});let s=S();if(!s){for(const i of[1e3,2e3,3e3])if(await new Promise(k=>setTimeout(k,i)),s=S(),s)break}console.log("Scraped data for duplicate check:",s);try{const i=await v.runtime.sendMessage({type:"CHECK_DUPLICATE",payload:{linkedinUrl:window.location.href.split("?")[0],pageType:o,scrapedData:s}});if(console.log("Check duplicate response:",i),!i.success){i.error?.includes("not configured")||i.error?.includes("No authentication")?l({status:"idle",error:"Configure Twenty URL in extension popup"}):l({status:"error",error:i.error});return}i.data?.exists&&i.data.record?(console.log("Found existing record, matched by:",i.data.matchedBy),l({status:"exists",existingRecord:{id:i.data.record.id,type:i.data.record.type}})):(console.log("No duplicate found, ready to add"),l({status:"ready",data:s||void 0}))}catch(i){console.error("Error checking existing:",i),l({status:"error",error:"Failed to check CRM"})}}async function C(){if(e.status!=="ready")return;let o=e.data||S();if(o||(await new Promise(s=>setTimeout(s,1500)),o=S()),!o){b("Could not extract profile data. Try scrolling down to fully load the page, then click again.");return}l({status:"saving",data:o});try{const s=await v.runtime.sendMessage({type:"CREATE_RECORD",payload:o});if(console.log("Create record response:",s),!s.success){l({status:"error",error:s.error,data:o}),b(s.error||"Failed to save");return}l({status:"saved",existingRecord:{id:s.data.id,type:o.type},data:o}),b("Added to Twenty CRM!"),setTimeout(()=>{e.status==="saved"&&l({...e,status:"exists"})},2e3)}catch(s){console.error("Error creating record:",s),l({status:"error",error:"Failed to save",data:o})}}async function a(){if(e.existingRecord)try{const o=await v.runtime.sendMessage({type:"GET_SETTINGS"});if(o.success&&o.data?.twentyUrl){const{id:s,type:i}=e.existingRecord,k=`${o.data.twentyUrl}/object/${i}/${s}`;window.open(k,"_blank")}}catch(o){console.error("Error opening in Twenty:",o)}}async function oe(o){if(!o.trim()){p=[],f();return}T=!0,f();try{const s=L(window.location.href),i=await v.runtime.sendMessage({type:"SEARCH_RECORDS",payload:{query:o,type:s}});i.success&&i.data?p=i.data:p=[]}catch(s){console.error("Error searching:",s),p=[]}T=!1,f()}async function re(o){const s=e.data||S();if(!s){b("Could not extract profile data");return}d=!1,l({status:"saving",data:s});try{const i=await v.runtime.sendMessage({type:"UPDATE_RECORD",payload:{id:o.id,type:o.type,data:s}});if(!i.success){l({status:"error",error:i.error,data:s}),b(i.error||"Failed to update");return}l({status:"saved",existingRecord:{id:o.id,type:o.type},data:s}),b(`Linked & updated ${o.name}!`),setTimeout(()=>{e.status==="saved"&&l({...e,status:"exists"})},2e3)}catch(i){console.error("Error updating record:",i),l({status:"error",error:"Failed to update",data:s})}}function l(o){e={...e,...o},f()}function b(o){t=o,f(),r&&clearTimeout(r),r=setTimeout(()=>{t=null,f()},3e3)}function se(){switch(e.status){case"loading":return"Checking...";case"ready":return"Add to Twenty";case"exists":return"Open in Twenty";case"saving":return"Saving...";case"saved":return"Saved!";case"error":return e.error||"Error";default:return"Twenty CRM"}}function ie(){switch(e.status){case"loading":case"saving":return'<div class="twenty-capture-spinner"></div>';case"ready":return w.add;case"exists":return w.link;case"saved":return w.check;case"error":return w.error;default:return w.add}}function ae(){console.log("Button clicked, current state:",e.status),e.status==="ready"?C():e.status==="exists"||e.status==="saved"?a():(e.status==="error"||e.status==="idle")&&E()}function ce(o){o.stopPropagation(),c=!c,d=!1,f()}function W(o){c=!1,o==="update"?le():o==="link"&&(d=!0,m="",p=[],f())}async function le(){if(!e.existingRecord)return;const o=S();if(!o){b("Could not extract profile data");return}const s=e.status;l({status:"saving",data:o});try{const i=await v.runtime.sendMessage({type:"UPDATE_RECORD",payload:{id:e.existingRecord.id,type:e.existingRecord.type,data:o}});if(!i.success){l({status:s,error:i.error,data:o}),b(i.error||"Failed to update");return}l({status:"saved",existingRecord:e.existingRecord,data:o}),b("Updated from LinkedIn!"),setTimeout(()=>{e.status==="saved"&&l({...e,status:"exists"})},2e3)}catch(i){console.error("Error updating record:",i),l({status:s,error:"Failed to update",data:o})}}function de(o){m=o.target.value,g&&clearTimeout(g),g=setTimeout(()=>{oe(m)},300)}function f(){if(!y)return;const o=document.createElement("div");o.className="twenty-capture-container";const s=e.status==="ready"||e.status==="exists",i=document.createElement("div");i.className=`twenty-btn-group${s?" has-menu":""}`;const k=document.createElement("button");if(k.className=`twenty-capture-btn twenty-capture-btn--${e.status}`,k.innerHTML=`${ie()}<span>${se()}</span>`,k.addEventListener("click",ae),i.appendChild(k),s){const u=document.createElement("button");u.className=`twenty-menu-btn twenty-menu-btn--${e.status}`,u.textContent=w.menu,u.title="More options",u.addEventListener("click",ce),i.appendChild(u)}if(o.appendChild(i),c){const u=document.createElement("div");if(u.className="twenty-menu-dropdown",e.status==="exists"){const h=document.createElement("button");h.className="twenty-menu-item",h.innerHTML=`${w.refresh}<span>Update from LinkedIn</span>`,h.addEventListener("click",()=>W("update")),u.appendChild(h)}if(e.status==="ready"){const h=document.createElement("button");h.className="twenty-menu-item",h.innerHTML=`${w.search}<span>Link to existing contact</span>`,h.addEventListener("click",()=>W("link")),u.appendChild(h)}o.appendChild(u)}if(d){const u=document.createElement("div");u.className="twenty-search-panel";const h=document.createElement("div");h.className="twenty-search-header",h.innerHTML=`
          <span class="twenty-search-title">Link to existing contact</span>
        `;const U=document.createElement("button");U.className="twenty-search-close",U.innerHTML=w.close,U.addEventListener("click",()=>{d=!1,f()}),h.appendChild(U),u.appendChild(h);const D=document.createElement("div");D.className="twenty-search-input-wrap";const N=document.createElement("input");N.className="twenty-search-input",N.type="text",N.placeholder="Search by name...",N.value=m,N.addEventListener("input",de),D.appendChild(N),u.appendChild(D);const M=document.createElement("div");M.className="twenty-search-results",T?M.innerHTML='<div class="twenty-search-loading">Searching...</div>':m&&p.length===0?M.innerHTML='<div class="twenty-search-empty">No contacts found</div>':p.length>0?p.forEach(_=>{const A=document.createElement("div");A.className="twenty-search-result",A.innerHTML=`
              <div class="twenty-search-result-name">${_.name}</div>
              ${_.subtitle?`<div class="twenty-search-result-sub">${_.subtitle}</div>`:""}
            `,A.addEventListener("click",()=>re(_)),M.appendChild(A)}):M.innerHTML='<div class="twenty-search-empty">Type to search...</div>',u.appendChild(M),o.appendChild(u),setTimeout(()=>N.focus(),50)}if(t){const u=document.createElement("div");u.className="twenty-capture-toast",u.textContent=t,o.appendChild(u)}y.innerHTML="",y.appendChild(o)}let P=window.location.href;const V=new MutationObserver(()=>{window.location.href!==P&&(P=window.location.href,console.log("URL changed to:",P),L(P)&&(e={status:"idle",data:void 0,existingRecord:void 0,error:void 0},c=!1,d=!1,f(),setTimeout(E,1500)))});function Y(o){o.target.closest(".twenty-capture-container")||c&&(c=!1,f())}$(),document.addEventListener("click",Y),V.observe(document.body,{childList:!0,subtree:!0}),n.onInvalidated(()=>{console.log("Content script invalidated, cleaning up"),V.disconnect(),document.removeEventListener("click",Y),y?.remove(),x?.remove()})}};function I(n,...e){}const ee={debug:(...n)=>I(console.debug,...n),log:(...n)=>I(console.log,...n),warn:(...n)=>I(console.warn,...n),error:(...n)=>I(console.error,...n)};class H extends Event{constructor(e,t){super(H.EVENT_NAME,{}),this.newUrl=e,this.oldUrl=t}static EVENT_NAME=O("wxt:locationchange")}function O(n){return`${v?.runtime?.id}:content:${n}`}function te(n){let e,t;return{run(){e==null&&(t=new URL(location.href),e=n.setInterval(()=>{let r=new URL(location.href);r.href!==t.href&&(window.dispatchEvent(new H(r,t)),t=r)},1e3))}}}class R{constructor(e,t){this.contentScriptName=e,this.options=t,this.abortController=new AbortController,this.isTopFrame?(this.listenForNewerScripts({ignoreFirstEvent:!0}),this.stopOldScripts()):this.listenForNewerScripts()}static SCRIPT_STARTED_MESSAGE_TYPE=O("wxt:content-script-started");isTopFrame=window.self===window.top;abortController;locationWatcher=te(this);receivedMessageIds=new Set;get signal(){return this.abortController.signal}abort(e){return this.abortController.abort(e)}get isInvalid(){return v.runtime.id==null&&this.notifyInvalidated(),this.signal.aborted}get isValid(){return!this.isInvalid}onInvalidated(e){return this.signal.addEventListener("abort",e),()=>this.signal.removeEventListener("abort",e)}block(){return new Promise(()=>{})}setInterval(e,t){const r=setInterval(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearInterval(r)),r}setTimeout(e,t){const r=setTimeout(()=>{this.isValid&&e()},t);return this.onInvalidated(()=>clearTimeout(r)),r}requestAnimationFrame(e){const t=requestAnimationFrame((...r)=>{this.isValid&&e(...r)});return this.onInvalidated(()=>cancelAnimationFrame(t)),t}requestIdleCallback(e,t){const r=requestIdleCallback((...c)=>{this.signal.aborted||e(...c)},t);return this.onInvalidated(()=>cancelIdleCallback(r)),r}addEventListener(e,t,r,c){t==="wxt:locationchange"&&this.isValid&&this.locationWatcher.run(),e.addEventListener?.(t.startsWith("wxt:")?O(t):t,r,{...c,signal:this.signal})}notifyInvalidated(){this.abort("Content script context invalidated"),ee.debug(`Content script "${this.contentScriptName}" context invalidated`)}stopOldScripts(){window.postMessage({type:R.SCRIPT_STARTED_MESSAGE_TYPE,contentScriptName:this.contentScriptName,messageId:Math.random().toString(36).slice(2)},"*")}verifyScriptStartedEvent(e){const t=e.data?.type===R.SCRIPT_STARTED_MESSAGE_TYPE,r=e.data?.contentScriptName===this.contentScriptName,c=!this.receivedMessageIds.has(e.data?.messageId);return t&&r&&c}listenForNewerScripts(e){let t=!0;const r=c=>{if(this.verifyScriptStartedEvent(c)){this.receivedMessageIds.add(c.data.messageId);const d=t;if(t=!1,d&&e?.ignoreFirstEvent)return;this.notifyInvalidated()}};addEventListener("message",r),this.onInvalidated(()=>removeEventListener("message",r))}}function me(){}function F(n,...e){}const ne={debug:(...n)=>F(console.debug,...n),log:(...n)=>F(console.log,...n),warn:(...n)=>F(console.warn,...n),error:(...n)=>F(console.error,...n)};return(async()=>{try{const{main:n,...e}=Z,t=new R("content",e);return await n(t)}catch(n){throw ne.error('The content script "content" crashed on startup!',n),n}})()})();
content;