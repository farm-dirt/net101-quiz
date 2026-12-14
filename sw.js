const CACHE='net101-quiz-45e3e736d9';
const ASSETS=["./", "./fonts/fredoka-latin.woff2", "./fonts/nunito-latin.woff2", "./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./img/all.jpg", "./img/bus.jpg", "./img/cross.png", "./img/cross_l.png", "./img/mesh.jpg", "./img/ring.jpg", "./img/star.jpg", "./img/straight.png", "./img/straight_l.png", "./manifest.webmanifest", "./index.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('net101-quiz-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return;
 const shell=new URL('./',self.registration.scope).href;
 if(r.mode==='navigate'&&(u.href.split(/[?#]/)[0]===shell||u.pathname.endsWith('/index.html'))){
  const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp))}return res});
  e.respondWith(caches.match('./index.html').then(hit=>hit||net).catch(()=>net));e.waitUntil(net.catch(()=>{}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
});
