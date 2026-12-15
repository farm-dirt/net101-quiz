// Made by tools/build.py. Do not edit sw.js by hand.
const CACHE='study-guide-6150f35781';
const ASSETS=["./", "index.html", "manifest.webmanifest", "data/index.json", "data/subjects.json", "data/cc105/week-01.json", "data/cc105/week-02.json", "data/gec-sts/week-02.json", "data/net101/week-02.json", "data/net101/week-03.json", "img/gec-sts/copernicus.jpg", "img/gec-sts/darwin.jpg", "img/gec-sts/freud.jpg", "img/gec-sts/helio_geo.jpg", "img/gec-sts/id_ego_superego.jpg", "img/net101/bus.jpg", "img/net101/cross.png", "img/net101/mesh.jpg", "img/net101/ring.jpg", "img/net101/star.jpg", "img/net101/straight.png", "img/ui/grain.png", "img/ui/land-day.svg", "img/ui/land-night.svg", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "fonts/imfell-latin.woff2", "fonts/nunito-latin.woff2"];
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
