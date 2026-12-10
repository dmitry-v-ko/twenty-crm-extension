var background=(function(){"use strict";const $=globalThis.browser?.runtime?.id?globalThis.browser:globalThis.chrome,K=$;function re(n){return n==null||typeof n=="function"?{main:n}:n}const ne=`
  query FindPersonByLinkedIn($filter: PersonFilterInput) {
    people(filter: $filter, first: 1) {
      edges {
        node {
          id
          name {
            firstName
            lastName
          }
          linkedinLink {
            primaryLinkUrl
            primaryLinkLabel
          }
          jobTitle
          avatarUrl
          city
          company {
            id
            name
          }
        }
      }
    }
  }
`,ae=`
  query FindCompanyByLinkedIn($filter: CompanyFilterInput) {
    companies(filter: $filter, first: 1) {
      edges {
        node {
          id
          name
          linkedinLink {
            primaryLinkUrl
            primaryLinkLabel
          }
          domainName {
            primaryLinkUrl
            primaryLinkLabel
          }
          employees
        }
      }
    }
  }
`,oe=`
  query FindCompanyByName($filter: CompanyFilterInput) {
    companies(filter: $filter, first: 5) {
      edges {
        node {
          id
          name
          linkedinLink {
            primaryLinkUrl
          }
        }
      }
    }
  }
`,ie=`
  query FindPersonByName($filter: PersonFilterInput) {
    people(filter: $filter, first: 5) {
      edges {
        node {
          id
          name {
            firstName
            lastName
          }
          linkedinLink {
            primaryLinkUrl
          }
          jobTitle
          company {
            id
            name
          }
        }
      }
    }
  }
`,se=`
  query SearchPeople($filter: PersonFilterInput) {
    people(filter: $filter, first: 10) {
      edges {
        node {
          id
          name {
            firstName
            lastName
          }
          jobTitle
          company {
            id
            name
          }
        }
      }
    }
  }
`,ce=`
  query SearchCompanies($filter: CompanyFilterInput) {
    companies(filter: $filter, first: 10) {
      edges {
        node {
          id
          name
          domainName {
            primaryLinkUrl
          }
        }
      }
    }
  }
`,le=`
  mutation UpdatePerson($id: UUID!, $input: PersonUpdateInput!) {
    updatePerson(id: $id, data: $input) {
      id
      name {
        firstName
        lastName
      }
    }
  }
`,ue=`
  mutation UpdateCompany($id: UUID!, $input: CompanyUpdateInput!) {
    updateCompany(id: $id, data: $input) {
      id
      name
    }
  }
`,de=`
  mutation CreatePerson($input: PersonCreateInput!) {
    createPerson(data: $input) {
      id
      name {
        firstName
        lastName
      }
      linkedinLink {
        primaryLinkUrl
      }
      company {
        id
        name
      }
    }
  }
`,z=`
  mutation CreateCompany($input: CompanyCreateInput!) {
    createCompany(data: $input) {
      id
      name
      linkedinLink {
        primaryLinkUrl
      }
    }
  }
`,pe=`
  mutation CreateNote($input: NoteCreateInput!) {
    createNote(data: $input) {
      id
      title
    }
  }
`,me=`
  mutation CreateNoteTarget($input: NoteTargetCreateInput!) {
    createNoteTarget(data: $input) {
      id
    }
  }
`;class G{baseUrl;token=null;constructor(e){this.baseUrl=e.replace(/\/$/,"")}setToken(e){this.token=e}async uploadImageViaGraphQL(e,t){if(!this.token)return console.error("[Twenty] No authentication token set for image upload"),null;console.log("[Twenty] Starting image upload from:",e);try{console.log("[Twenty] Fetching image...");const r=await fetch(e);if(!r.ok)return console.error("[Twenty] Failed to fetch image:",r.status,r.statusText),null;const a=await r.blob();console.log("[Twenty] Image fetched, size:",a.size,"type:",a.type);const l=t||`profile-${Date.now()}.jpg`,d=JSON.stringify({query:`
          mutation UploadImage($file: Upload!, $fileFolder: FileFolder) {
            uploadImage(file: $file, fileFolder: $fileFolder) {
              path
              token
            }
          }
        `,variables:{file:null,fileFolder:"PersonPicture"}}),p=JSON.stringify({0:["variables.file"]}),h=new FormData;h.append("operations",d),h.append("map",p),h.append("0",a,l);const I=`${this.baseUrl}/graphql`;console.log("[Twenty] Uploading via GraphQL to:",I);const y=await fetch(I,{method:"POST",headers:{Authorization:`Bearer ${this.token}`},body:h});if(console.log("[Twenty] Upload response status:",y.status),!y.ok){const U=await y.text();return console.error("[Twenty] Failed to upload image:",y.status,U),null}const v=await y.json();if(console.log("[Twenty] Upload result:",v),v.errors?.length)return console.error("[Twenty] GraphQL errors:",v.errors),null;const A=v.data?.uploadImage;if(A?.path){const U=A.path;return console.log("[Twenty] Image uploaded successfully, path:",U),U}return console.warn("[Twenty] Upload succeeded but no path/token in response:",v),null}catch(r){return console.error("[Twenty] Error uploading image:",r),null}}async graphqlRequest(e,t){if(!this.token)throw new Error("No authentication token set");const r=await fetch(`${this.baseUrl}/graphql`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${this.token}`},body:JSON.stringify({query:e,variables:t})});if(!r.ok)throw r.status===401||r.status===403?new Error("Twenty rejected the API key. Create a new key in Twenty → Settings → Developers → API & Webhooks, then replace it in the extension."):new Error(`HTTP error: ${r.status}`);return r.json()}async findPersonByLinkedInUrl(e){const t=this.normalizeLinkedInUrl(e),r=await this.graphqlRequest(ne,{filter:{linkedinLink:{primaryLinkUrl:{ilike:`%${t}%`}}}});if(r.errors?.length)throw new Error(r.errors[0].message);return r.data?.people.edges[0]?.node||null}async findCompanyByLinkedInUrl(e){const t=this.normalizeLinkedInUrl(e),r=await this.graphqlRequest(ae,{filter:{linkedinLink:{primaryLinkUrl:{ilike:`%${t}%`}}}});if(r.errors?.length)throw new Error(r.errors[0].message);return r.data?.companies.edges[0]?.node||null}async findCompanyByName(e){const t=await this.graphqlRequest(oe,{filter:{name:{ilike:`%${e}%`}}});if(t.errors?.length)throw new Error(t.errors[0].message);const r=t.data?.companies.edges||[],a=r.find(l=>l.node.name.toLowerCase()===e.toLowerCase());return a?a.node:r[0]?.node||null}async findPersonByName(e,t){const r=await this.graphqlRequest(ie,{filter:{and:[{name:{firstName:{ilike:`%${e}%`}}},{name:{lastName:{ilike:`%${t}%`}}}]}});if(r.errors?.length)throw new Error(r.errors[0].message);const a=r.data?.people.edges||[],l=a.find(d=>d.node.name.firstName.toLowerCase()===e.toLowerCase()&&d.node.name.lastName.toLowerCase()===t.toLowerCase());return l?l.node:a[0]?.node||null}async findOrCreateCompany(e){const t=await this.findCompanyByName(e);if(t)return console.log("Found existing company:",t.name),{id:t.id,name:t.name,created:!1};console.log("Creating new company:",e);const r=await this.createCompanySimple(e);return{id:r.id,name:r.name,created:!0}}async createCompanySimple(e){const t=await this.graphqlRequest(z,{input:{name:e}});if(t.errors?.length)throw new Error(t.errors[0].message);if(!t.data?.createCompany)throw new Error("Failed to create company");return t.data.createCompany}async createPerson(e){let t,r=!1;if(console.log("[Twenty] createPerson - currentCompany:",e.currentCompany),e.currentCompany){console.log("[Twenty] Attempting to find or create company:",e.currentCompany);try{const p=await this.findOrCreateCompany(e.currentCompany);t=p.id,r=p.created,console.log(`[Twenty] Company ${p.created?"created":"found"}:`,p.name,"id:",t)}catch(p){console.error("[Twenty] Error finding/creating company:",p)}}else console.log("[Twenty] No currentCompany in data, skipping company creation");let a=e.profileImageUrl||"";if(e.profileImageUrl){console.log("[Twenty] Attempting to upload profile image...");try{const p=await this.uploadImageViaGraphQL(e.profileImageUrl,`${e.firstName}-${e.lastName}-profile.jpg`);p?(a=p,console.log("[Twenty] Profile image uploaded, using:",a)):console.log("[Twenty] Upload failed, using LinkedIn URL directly")}catch(p){console.error("[Twenty] Error uploading profile image:",p)}}const l=await this.graphqlRequest(de,{input:{name:{firstName:e.firstName,lastName:e.lastName},linkedinLink:{primaryLinkUrl:e.linkedinUrl,primaryLinkLabel:"LinkedIn"},jobTitle:e.headline||"",avatarUrl:a,city:e.location||"",companyId:t}});if(l.errors?.length)throw new Error(l.errors[0].message);if(!l.data?.createPerson)throw new Error("Failed to create person");const d=l.data.createPerson;return e.about&&await this.createLinkedInNote(e.about,d.id,"person").catch(p=>console.warn("[Twenty] Failed to create note:",p)),{...d,companyCreated:r}}async createCompany(e){const t=await this.graphqlRequest(z,{input:{name:e.name,linkedinLink:{primaryLinkUrl:e.linkedinUrl,primaryLinkLabel:"LinkedIn"},domainName:e.website?{primaryLinkUrl:e.website,primaryLinkLabel:"Website"}:void 0,employees:e.employeeCount?this.parseEmployeeCount(e.employeeCount):void 0}});if(t.errors?.length)throw new Error(t.errors[0].message);if(!t.data?.createCompany)throw new Error("Failed to create company");const r=t.data.createCompany;return e.about&&await this.createLinkedInNote(e.about,r.id,"company").catch(a=>console.warn("[Twenty] Failed to create note:",a)),r}async createLinkedInNote(e,t,r){if(!e.trim())return;const a=JSON.stringify([{id:"block-1",type:"paragraph",props:{textColor:"default",backgroundColor:"default",textAlignment:"left"},content:[{type:"text",text:e,styles:{}}],children:[]}]),l=await this.graphqlRequest(pe,{input:{title:"LinkedIn About",body:a}});if(l.errors?.length){console.warn("[Twenty] Note creation error:",l.errors[0].message);return}const d=l.data?.createNote?.id;if(!d)return;const p=r==="person"?{noteId:d,personId:t}:{noteId:d,companyId:t},h=await this.graphqlRequest(me,{input:p});h.errors?.length?console.warn("[Twenty] NoteTarget creation error:",h.errors[0].message):console.log("[Twenty] Note created and linked to",r,t)}async testConnection(){const e=t=>t?.some(r=>/unauthorized|unauthenticated|forbidden|invalid.*token/i.test(r.message))??!1;try{const t=await fetch(`${this.baseUrl}/metadata`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${this.token}`},body:JSON.stringify({query:"query { currentUser { id } }"})});if(t.ok&&(await t.json()).data?.currentUser?.id)return!0}catch{}try{const t=await this.graphqlRequest("query { people(first: 1) { edges { node { id } } } }");if(!e(t.errors))return!0}catch{}try{const t=await fetch(`${this.baseUrl}/metadata`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${this.token}`},body:JSON.stringify({query:"query { currentWorkspace { id } }"})});if(t.ok&&(await t.json()).data?.currentWorkspace?.id)return!0}catch{}return!1}async searchRecords(e,t){if(t==="person"){const r=await this.graphqlRequest(se,{filter:{or:[{name:{firstName:{ilike:`%${e}%`}}},{name:{lastName:{ilike:`%${e}%`}}}]}});if(r.errors?.length)throw new Error(r.errors[0].message);return(r.data?.people.edges||[]).map(a=>({id:a.node.id,name:`${a.node.name.firstName} ${a.node.name.lastName}`,subtitle:a.node.jobTitle||a.node.company?.name||void 0,type:"person"}))}else{const r=await this.graphqlRequest(ce,{filter:{name:{ilike:`%${e}%`}}});if(r.errors?.length)throw new Error(r.errors[0].message);return(r.data?.companies.edges||[]).map(a=>({id:a.node.id,name:a.node.name,subtitle:a.node.domainName?.primaryLinkUrl||void 0,type:"company"}))}}async updateRecordWithLinkedInData(e,t,r){if(t==="person"&&r.type==="person"){const a=r;let l;if(a.currentCompany)try{l=(await this.findOrCreateCompany(a.currentCompany)).id}catch(h){console.error("Error finding/creating company:",h)}let d=a.profileImageUrl||void 0;if(a.profileImageUrl)try{const h=await this.uploadImageViaGraphQL(a.profileImageUrl,`${a.firstName}-${a.lastName}-profile.jpg`);h&&(d=h,console.log("[Twenty] Profile image uploaded for update:",d))}catch(h){console.error("[Twenty] Error uploading profile image:",h)}const p=await this.graphqlRequest(le,{id:e,input:{name:{firstName:a.firstName,lastName:a.lastName},linkedinLink:{primaryLinkUrl:a.linkedinUrl,primaryLinkLabel:"LinkedIn"},jobTitle:a.headline||void 0,avatarUrl:d,city:a.location||void 0,companyId:l}});if(p.errors?.length)throw new Error(p.errors[0].message)}else if(t==="company"&&r.type==="company"){const a=r,l=await this.graphqlRequest(ue,{id:e,input:{name:a.name,linkedinLink:{primaryLinkUrl:a.linkedinUrl,primaryLinkLabel:"LinkedIn"},domainName:a.website?{primaryLinkUrl:a.website,primaryLinkLabel:"Website"}:void 0,employees:a.employeeCount?this.parseEmployeeCount(a.employeeCount):void 0}});if(l.errors?.length)throw new Error(l.errors[0].message)}}normalizeLinkedInUrl(e){const t=e.match(/linkedin\.com\/(in|company)\/([^/?]+)/);return t?t[2]:e}parseEmployeeCount(e){const t=e.match(/(\d+(?:,\d+)?)/);if(t)return parseInt(t[1].replace(/,/g,""),10)}}function Y(n){try{const e=n.includes("%")?decodeURIComponent(n):n,t=JSON.parse(e);return t.accessOrWorkspaceAgnosticToken?.token||t.accessToken?.token||null}catch{return null}}var J=Object.prototype.hasOwnProperty;function F(n,e){var t,r;if(n===e)return!0;if(n&&e&&(t=n.constructor)===e.constructor){if(t===Date)return n.getTime()===e.getTime();if(t===RegExp)return n.toString()===e.toString();if(t===Array){if((r=n.length)===e.length)for(;r--&&F(n[r],e[r]););return r===-1}if(!t||typeof n=="object"){r=0;for(t in n)if(J.call(n,t)&&++r&&!J.call(e,t)||!(t in e)||!F(n[t],e[t]))return!1;return Object.keys(e).length===r}}return n!==n&&e!==e}const ye=new Error("request for lock canceled");var he=function(n,e,t,r){function a(l){return l instanceof t?l:new t(function(d){d(l)})}return new(t||(t=Promise))(function(l,d){function p(y){try{I(r.next(y))}catch(v){d(v)}}function h(y){try{I(r.throw(y))}catch(v){d(v)}}function I(y){y.done?l(y.value):a(y.value).then(p,h)}I((r=r.apply(n,e||[])).next())})};class fe{constructor(e,t=ye){this._value=e,this._cancelError=t,this._queue=[],this._weightedWaiters=[]}acquire(e=1,t=0){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);return new Promise((r,a)=>{const l={resolve:r,reject:a,weight:e,priority:t},d=Q(this._queue,p=>t<=p.priority);d===-1&&e<=this._value?this._dispatchItem(l):this._queue.splice(d+1,0,l)})}runExclusive(e){return he(this,arguments,void 0,function*(t,r=1,a=0){const[l,d]=yield this.acquire(r,a);try{return yield t(l)}finally{d()}})}waitForUnlock(e=1,t=0){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);return this._couldLockImmediately(e,t)?Promise.resolve():new Promise(r=>{this._weightedWaiters[e-1]||(this._weightedWaiters[e-1]=[]),we(this._weightedWaiters[e-1],{resolve:r,priority:t})})}isLocked(){return this._value<=0}getValue(){return this._value}setValue(e){this._value=e,this._dispatchQueue()}release(e=1){if(e<=0)throw new Error(`invalid weight ${e}: must be positive`);this._value+=e,this._dispatchQueue()}cancel(){this._queue.forEach(e=>e.reject(this._cancelError)),this._queue=[]}_dispatchQueue(){for(this._drainUnlockWaiters();this._queue.length>0&&this._queue[0].weight<=this._value;)this._dispatchItem(this._queue.shift()),this._drainUnlockWaiters()}_dispatchItem(e){const t=this._value;this._value-=e.weight,e.resolve([t,this._newReleaser(e.weight)])}_newReleaser(e){let t=!1;return()=>{t||(t=!0,this.release(e))}}_drainUnlockWaiters(){if(this._queue.length===0)for(let e=this._value;e>0;e--){const t=this._weightedWaiters[e-1];t&&(t.forEach(r=>r.resolve()),this._weightedWaiters[e-1]=[])}else{const e=this._queue[0].priority;for(let t=this._value;t>0;t--){const r=this._weightedWaiters[t-1];if(!r)continue;const a=r.findIndex(l=>l.priority<=e);(a===-1?r:r.splice(0,a)).forEach((l=>l.resolve()))}}}_couldLockImmediately(e,t){return(this._queue.length===0||this._queue[0].priority<t)&&e<=this._value}}function we(n,e){const t=Q(n,r=>e.priority<=r.priority);n.splice(t+1,0,e)}function Q(n,e){for(let t=n.length-1;t>=0;t--)if(e(n[t]))return t;return-1}var ge=function(n,e,t,r){function a(l){return l instanceof t?l:new t(function(d){d(l)})}return new(t||(t=Promise))(function(l,d){function p(y){try{I(r.next(y))}catch(v){d(v)}}function h(y){try{I(r.throw(y))}catch(v){d(v)}}function I(y){y.done?l(y.value):a(y.value).then(p,h)}I((r=r.apply(n,e||[])).next())})};class ke{constructor(e){this._semaphore=new fe(1,e)}acquire(){return ge(this,arguments,void 0,function*(e=0){const[,t]=yield this._semaphore.acquire(1,e);return t})}runExclusive(e,t=0){return this._semaphore.runExclusive(()=>e(),1,t)}isLocked(){return this._semaphore.isLocked()}waitForUnlock(e=0){return this._semaphore.waitForUnlock(1,e)}release(){this._semaphore.isLocked()&&this._semaphore.release()}cancel(){return this._semaphore.cancel()}}const D=ve();function ve(){const n={local:R("local"),session:R("session"),sync:R("sync"),managed:R("managed")},e=i=>{const s=n[i];if(s==null){const o=Object.keys(n).join(", ");throw Error(`Invalid area "${i}". Options: ${o}`)}return s},t=i=>{const s=i.indexOf(":"),o=i.substring(0,s),c=i.substring(s+1);if(c==null)throw Error(`Storage key should be in the form of "area:key", but received "${i}"`);return{driverArea:o,driverKey:c,driver:e(o)}},r=i=>i+"$",a=(i,s)=>{const o={...i};return Object.entries(s).forEach(([c,u])=>{u==null?delete o[c]:o[c]=u}),o},l=(i,s)=>i??s??null,d=i=>typeof i=="object"&&!Array.isArray(i)?i:{},p=async(i,s,o)=>{const c=await i.getItem(s);return l(c,o?.fallback??o?.defaultValue)},h=async(i,s)=>{const o=r(s),c=await i.getItem(o);return d(c)},I=async(i,s,o)=>{await i.setItem(s,o??null)},y=async(i,s,o)=>{const c=r(s),u=d(await i.getItem(c));await i.setItem(c,a(u,o))},v=async(i,s,o)=>{if(await i.removeItem(s),o?.removeMeta){const c=r(s);await i.removeItem(c)}},A=async(i,s,o)=>{const c=r(s);if(o==null)await i.removeItem(c);else{const u=d(await i.getItem(c));[o].flat().forEach(m=>delete u[m]),await i.setItem(c,u)}},U=(i,s,o)=>i.watch(s,o);return{getItem:async(i,s)=>{const{driver:o,driverKey:c}=t(i);return await p(o,c,s)},getItems:async i=>{const s=new Map,o=new Map,c=[];i.forEach(m=>{let f,w;typeof m=="string"?f=m:"getValue"in m?(f=m.key,w={fallback:m.fallback}):(f=m.key,w=m.options),c.push(f);const{driverArea:E,driverKey:g}=t(f),C=s.get(E)??[];s.set(E,C.concat(g)),o.set(f,w)});const u=new Map;return await Promise.all(Array.from(s.entries()).map(async([m,f])=>{(await n[m].getItems(f)).forEach(E=>{const g=`${m}:${E.key}`,C=o.get(g),T=l(E.value,C?.fallback??C?.defaultValue);u.set(g,T)})})),c.map(m=>({key:m,value:u.get(m)}))},getMeta:async i=>{const{driver:s,driverKey:o}=t(i);return await h(s,o)},getMetas:async i=>{const s=i.map(u=>{const m=typeof u=="string"?u:u.key,{driverArea:f,driverKey:w}=t(m);return{key:m,driverArea:f,driverKey:w,driverMetaKey:r(w)}}),o=s.reduce((u,m)=>(u[m.driverArea]??=[],u[m.driverArea].push(m),u),{}),c={};return await Promise.all(Object.entries(o).map(async([u,m])=>{const f=await $.storage[u].get(m.map(w=>w.driverMetaKey));m.forEach(w=>{c[w.key]=f[w.driverMetaKey]??{}})})),s.map(u=>({key:u.key,meta:c[u.key]}))},setItem:async(i,s)=>{const{driver:o,driverKey:c}=t(i);await I(o,c,s)},setItems:async i=>{const s={};i.forEach(o=>{const{driverArea:c,driverKey:u}=t("key"in o?o.key:o.item.key);s[c]??=[],s[c].push({key:u,value:o.value})}),await Promise.all(Object.entries(s).map(async([o,c])=>{await e(o).setItems(c)}))},setMeta:async(i,s)=>{const{driver:o,driverKey:c}=t(i);await y(o,c,s)},setMetas:async i=>{const s={};i.forEach(o=>{const{driverArea:c,driverKey:u}=t("key"in o?o.key:o.item.key);s[c]??=[],s[c].push({key:u,properties:o.meta})}),await Promise.all(Object.entries(s).map(async([o,c])=>{const u=e(o),m=c.map(({key:g})=>r(g)),f=await u.getItems(m),w=Object.fromEntries(f.map(({key:g,value:C})=>[g,d(C)])),E=c.map(({key:g,properties:C})=>{const T=r(g);return{key:T,value:a(w[T]??{},C)}});await u.setItems(E)}))},removeItem:async(i,s)=>{const{driver:o,driverKey:c}=t(i);await v(o,c,s)},removeItems:async i=>{const s={};i.forEach(o=>{let c,u;typeof o=="string"?c=o:"getValue"in o?c=o.key:"item"in o?(c=o.item.key,u=o.options):(c=o.key,u=o.options);const{driverArea:m,driverKey:f}=t(c);s[m]??=[],s[m].push(f),u?.removeMeta&&s[m].push(r(f))}),await Promise.all(Object.entries(s).map(async([o,c])=>{await e(o).removeItems(c)}))},clear:async i=>{await e(i).clear()},removeMeta:async(i,s)=>{const{driver:o,driverKey:c}=t(i);await A(o,c,s)},snapshot:async(i,s)=>{const c=await e(i).snapshot();return s?.excludeKeys?.forEach(u=>{delete c[u],delete c[r(u)]}),c},restoreSnapshot:async(i,s)=>{await e(i).restoreSnapshot(s)},watch:(i,s)=>{const{driver:o,driverKey:c}=t(i);return U(o,c,s)},unwatch(){Object.values(n).forEach(i=>{i.unwatch()})},defineItem:(i,s)=>{const{driver:o,driverKey:c}=t(i),{version:u=1,migrations:m={},onMigrationComplete:f,debug:w=!1}=s??{};if(u<1)throw Error("Storage item version cannot be less than 1. Initial versions should be set to 1, not 0.");const E=async()=>{const k=r(c),[{value:b},{value:O}]=await o.getItems([c,k]);if(b==null)return;const _=O?.v??1;if(_>u)throw Error(`Version downgrade detected (v${_} -> v${u}) for "${i}"`);if(_===u)return;w===!0&&console.debug(`[@wxt-dev/storage] Running storage migration for ${i}: v${_} -> v${u}`);const Re=Array.from({length:u-_},(x,W)=>_+W+1);let N=b;for(const x of Re)try{N=await m?.[x]?.(N)??N,w===!0&&console.debug(`[@wxt-dev/storage] Storage migration processed for version: v${x}`)}catch(W){throw new Ie(i,x,{cause:W})}await o.setItems([{key:c,value:N},{key:k,value:{...O,v:u}}]),w===!0&&console.debug(`[@wxt-dev/storage] Storage migration completed for ${i} v${u}`,{migratedValue:N}),f?.(N,u)},g=s?.migrations==null?Promise.resolve():E().catch(k=>{console.error(`[@wxt-dev/storage] Migration failed for ${i}`,k)}),C=new ke,T=()=>s?.fallback??s?.defaultValue??null,te=()=>C.runExclusive(async()=>{const k=await o.getItem(c);if(k!=null||s?.init==null)return k;const b=await s.init();return await o.setItem(c,b),b});return g.then(te),{key:i,get defaultValue(){return T()},get fallback(){return T()},getValue:async()=>(await g,s?.init?await te():await p(o,c,s)),getMeta:async()=>(await g,await h(o,c)),setValue:async k=>(await g,await I(o,c,k)),setMeta:async k=>(await g,await y(o,c,k)),removeValue:async k=>(await g,await v(o,c,k)),removeMeta:async k=>(await g,await A(o,c,k)),watch:k=>U(o,c,(b,O)=>k(b??T(),O??T())),migrate:E}}}}function R(n){const e=()=>{if($.runtime==null)throw Error(["'wxt/storage' must be loaded in a web extension environment",`
 - If thrown during a build, see https://github.com/wxt-dev/wxt/issues/371`,` - If thrown during tests, mock 'wxt/browser' correctly. See https://wxt.dev/guide/go-further/testing.html
`].join(`
`));if($.storage==null)throw Error("You must add the 'storage' permission to your manifest to use 'wxt/storage'");const r=$.storage[n];if(r==null)throw Error(`"browser.storage.${n}" is undefined`);return r},t=new Set;return{getItem:async r=>(await e().get(r))[r],getItems:async r=>{const a=await e().get(r);return r.map(l=>({key:l,value:a[l]??null}))},setItem:async(r,a)=>{a==null?await e().remove(r):await e().set({[r]:a})},setItems:async r=>{const a=r.reduce((l,{key:d,value:p})=>(l[d]=p,l),{});await e().set(a)},removeItem:async r=>{await e().remove(r)},removeItems:async r=>{await e().remove(r)},clear:async()=>{await e().clear()},snapshot:async()=>await e().get(),restoreSnapshot:async r=>{await e().set(r)},watch(r,a){const l=d=>{const p=d[r];p!=null&&(F(p.newValue,p.oldValue)||a(p.newValue??null,p.oldValue??null))};return e().onChanged.addListener(l),t.add(l),()=>{e().onChanged.removeListener(l),t.delete(l)}},unwatch(){t.forEach(r=>{e().onChanged.removeListener(r)}),t.clear()}}}class Ie extends Error{constructor(e,t,r){super(`v${t} migration failed for "${e}"`,r),this.key=e,this.version=t}}const H=D.defineItem("local:twentyUrl",{fallback:""}),X=D.defineItem("local:twentyApiKey",{fallback:""}),V=D.defineItem("local:lastCaptured",{fallback:[]});async function P(){const[n,e]=await Promise.all([H.getValue(),X.getValue()]);return{twentyUrl:n,twentyApiKey:e}}async function Z(n){n.twentyUrl!==void 0&&await H.setValue(n.twentyUrl),n.twentyApiKey!==void 0&&await X.setValue(n.twentyApiKey.trim())}async function ee(n){const e=await V.getValue(),t={...n,capturedAt:Date.now()},r=e.filter(l=>l.linkedinUrl!==n.linkedinUrl),a=[t,...r].slice(0,10);await V.setValue(a)}async function Ee(){return V.getValue()}let L=null,j=null;async function q(){const n=await P();if(!n.twentyUrl)throw new Error("Twenty URL not configured");(j!==n.twentyUrl||!L)&&(L=new G(n.twentyUrl),j=n.twentyUrl);const e=await S(n);if(!e)throw new Error("Connect Twenty with an API key in the extension settings.");return L.setToken(e.token),L}async function Ce(n){try{const e=await K.cookies.get({url:n,name:"tokenPair"});if(console.log("Cookie lookup for",n,":",e?"found":"not found"),e?.value)return Y(e.value);const t=n.includes("://www.")?n.replace("://www.","://"):n.replace("://","://www."),r=await K.cookies.get({url:t,name:"tokenPair"});return console.log("Alt cookie lookup for",t,":",r?"found":"not found"),r?.value?Y(r.value):null}catch(e){return console.error("Error getting auth token:",e),null}}async function S(n){if(n.twentyApiKey)return{token:n.twentyApiKey,source:"api-key"};const e=await Ce(n.twentyUrl);return e?{token:e,source:"browser-session"}:null}async function Te(n,e,t,r){try{const a=await n.findPersonByLinkedInUrl(e);if(a)return console.log("Found person by LinkedIn URL:",a.id),{exists:!0,record:{id:a.id,type:"person"},matchedBy:"linkedin"}}catch(a){console.error("Error searching by LinkedIn URL:",a)}if(t&&r)try{const a=await n.findPersonByName(t,r);if(a)return console.log("Found person by name:",a.id,a.name),{exists:!0,record:{id:a.id,type:"person"},matchedBy:"name"}}catch(a){console.error("Error searching by name:",a)}return{exists:!1}}async function Ue(n,e,t){try{const r=await n.findCompanyByLinkedInUrl(e);if(r)return console.log("Found company by LinkedIn URL:",r.id),{exists:!0,record:{id:r.id,type:"company"},matchedBy:"linkedin"}}catch(r){console.error("Error searching company by LinkedIn URL:",r)}if(t)try{const r=await n.findCompanyByName(t);if(r)return console.log("Found company by name:",r.id,r.name),{exists:!0,record:{id:r.id,type:"company"},matchedBy:"name"}}catch(r){console.error("Error searching company by name:",r)}return{exists:!1}}async function be(n,e,t){const r=await q();if(e==="person"){const a=t;return Te(r,n,a?.firstName,a?.lastName)}else return Ue(r,n,t?.name)}async function Le(n){const e=await q();if(n.type==="person"){const t=await e.createPerson(n);return await ee({linkedinUrl:n.linkedinUrl,name:`${n.firstName} ${n.lastName}`,type:"person",twentyId:t.id}),{id:t.id}}else{const t=await e.createCompany(n);return await ee({linkedinUrl:n.linkedinUrl,name:n.name,type:"company",twentyId:t.id}),{id:t.id}}}async function _e(){const n=await P();if(!n.twentyUrl)return{connected:!1,reason:"not_configured"};try{const t=await fetch(`${n.twentyUrl}/graphql`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:"{ __typename }"})});if(!t.ok&&t.status!==400&&t.status!==401&&t.status!==403)return{connected:!1,reason:"url_unreachable"}}catch{return{connected:!1,reason:"url_unreachable"}}const e=await S(n);if(!e)return{connected:!1,reason:"no_session"};try{const t=new G(n.twentyUrl);t.setToken(e.token);const r=await t.testConnection();return{connected:r,reason:r?void 0:"auth_failed"}}catch(t){return console.error("Test connection failed:",t),{connected:!1,reason:"auth_failed"}}}async function Ne(n){console.log("Received message:",n.type);try{switch(n.type){case"GET_AUTH_TOKEN":{const e=await P();if(!e.twentyUrl)return{success:!1,error:"Twenty URL not configured"};const t=await S(e);return{success:!!t,data:{hasToken:!!t,authMethod:t?.source}}}case"CHECK_DUPLICATE":{const{linkedinUrl:e,pageType:t,scrapedData:r}=n.payload;return{success:!0,data:await be(e,t,r)}}case"CREATE_RECORD":{const e=n.payload;return{success:!0,data:await Le(e)}}case"GET_SETTINGS":{const e=await P(),t=e.twentyUrl?await S(e):null;return{success:!0,data:{twentyUrl:e.twentyUrl,hasApiKey:!!e.twentyApiKey,hasToken:!!t,authMethod:t?.source}}}case"SAVE_SETTINGS":{const e=n.payload;return console.log("Saving Twenty connection settings",{hasUrl:!!e.twentyUrl,hasApiKey:!!e.twentyApiKey}),await Z(e),e.twentyUrl&&(L=null,j=null),console.log("Settings saved successfully"),{success:!0}}case"REMOVE_API_KEY":return await Z({twentyApiKey:""}),L=null,{success:!0};case"TEST_CONNECTION":return{success:!0,data:await _e()};case"GET_RECENT_CAPTURES":return{success:!0,data:await Ee()};case"SEARCH_RECORDS":{const{query:e,type:t}=n.payload;return{success:!0,data:await(await q()).searchRecords(e,t)}}case"UPDATE_RECORD":{const{id:e,type:t,data:r}=n.payload;return await(await q()).updateRecordWithLinkedInData(e,t,r),{success:!0,data:{id:e}}}default:return{success:!1,error:"Unknown message type"}}}catch(e){return console.error("Background error:",e),{success:!1,error:e instanceof Error?e.message:"Unknown error"}}}const $e=re(()=>{K.runtime.onMessage.addListener((n,e,t)=>(Ne(n).then(t),!0)),console.log("Twenty CRM Extension background loaded")});function Pe(){}function M(n,...e){}const Ae={debug:(...n)=>M(console.debug,...n),log:(...n)=>M(console.log,...n),warn:(...n)=>M(console.warn,...n),error:(...n)=>M(console.error,...n)};let B;try{B=$e.main(),B instanceof Promise&&console.warn("The background's main() function return a promise, but it must be synchronous")}catch(n){throw Ae.error("The background crashed on startup!"),n}return B})();
