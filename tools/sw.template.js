// Made by tools/build.py. Do not edit sw.js by hand.
// How updates reach a phone quickly:
// - Installing a new version downloads only the small core (the app page, lesson data, fonts, icons), so it is ready in seconds.
// - Pictures, reviewer pages and sounds are saved in the background once the new version is already running.
//   They check the core files too, in case one went missing.
//   A file that did not change is copied from the last version instead of being downloaded again.
// - Every file is saved under its own content hash, so a changed file is always fetched fresh.
// - Opening the app asks the network for the newest app page first, for a short moment, then uses the saved one.
const CACHE='__CACHE__';
const CORE=__CORE__;
const MEDIA=__MEDIA__;
const OURS=n=>n.startsWith('study-guide-')||n.startsWith('net101-quiz-');
const ALL=Object.assign({},CORE,MEDIA);
const BASE=new URL('./',self.registration.scope);
const key=p=>new URL(p+'?v='+ALL[p],BASE).href;
const plain=u=>new URL(u).pathname.slice(BASE.pathname.length);

async function olds(){return (await caches.keys()).filter(n=>OURS(n)&&n!==CACHE)}
async function fromOld(k,loose){for(const n of await olds()){const r=await (await caches.open(n)).match(k,loose?{ignoreSearch:true}:undefined);if(r)return r}return null}
async function save(c,p){const k=key(p);if(await c.match(k))return;const old=await fromOld(k);
 if(old){await c.put(k,old);return}
 const r=await fetch(new Request(k,{cache:'reload'}));if(!r.ok)throw new Error(p+' '+r.status);await c.put(k,r)}
let FILL=null;
function fillMedia(){if(FILL)return FILL;FILL=(async()=>{const c=await caches.open(CACHE),todo=Object.keys(ALL);let i=0,bad=0;
 const worker=async()=>{while(i<todo.length){const p=todo[i++];try{await save(c,p)}catch(e){bad++}}};
 await Promise.all([worker(),worker(),worker()]);
 // every file is saved, so the older versions can go. Not while a newer version is getting ready: its files must stay.
 const g=self.registration;if(!bad&&!g.installing&&!g.waiting)for(const n of await olds())await caches.delete(n);
})().finally(()=>{FILL=null});return FILL}

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>Promise.all(Object.keys(CORE).map(p=>save(c,p)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());fillMedia().catch(()=>{})});
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil(fillMedia().catch(()=>{}))});

async function cached(p){if(!ALL[p])return null;return (await caches.open(CACHE)).match(key(p))}
async function page(r){
 const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(!res.ok)throw new Error('http');return res});net.catch(()=>{});
 try{return await Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),2500))])}
 catch(e){const h=(await cached('index.html'))||(await fromOld(new URL('index.html',BASE).href,true));return h||net}
}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(r.mode==='navigate'&&(u.href.split(/[?#]/)[0]===BASE.href||u.pathname.endsWith('/index.html'))){e.respondWith(page(r));return}
 const p=plain(u.href);if(!ALL[p])return;
 e.respondWith(cached(p).then(hit=>hit||fetch(r).then(res=>{
  if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key(p),cp)).catch(()=>{})}
  return res}).catch(async err=>{const o=await fromOld(r.url,true);if(o)return o;throw err})));
});
