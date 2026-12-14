// Made by tools/build.py. Do not edit sw.js by hand.
const CACHE='__CACHE__';
const ASSETS=__ASSETS__;
const OURS=n=>n.startsWith('study-guide-')||n.startsWith('net101-quiz-');
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(a,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>OURS(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 const shell=new URL('./',self.registration.scope).href;
 if(r.mode==='navigate'&&(u.href.split(/[?#]/)[0]===shell||u.pathname.endsWith('/index.html'))){
  e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(hit=>hit||fetch(r)));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true})).then(hit=>hit||fetch(r)));
});
