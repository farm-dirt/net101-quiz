// Made by tools/build.py. Do not edit sw.js by hand.
// How updates reach a phone quickly:
// - Installing a new version downloads only the small core (the app page, lesson data, fonts, icons), so it is ready in seconds.
// - Pictures, reviewer pages and sounds are saved in the background once the new version is already running.
//   They check the core files too, in case one went missing.
//   A file that did not change is copied from the last version instead of being downloaded again.
// - Every file is saved under its own content hash, so a changed file is always fetched fresh.
// - Opening the app asks the network for the newest app page first, for a short moment, then uses the saved one.
const CACHE='study-guide-717fe49bb8';
const CORE={"index.html": "8e83f47793", "manifest.webmanifest": "04be549993", "data/index.json": "4bc3b4dfd7", "data/notify.json": "2b4a3ed206", "data/subjects.json": "b4e35ab586", "data/cc105/week-01.json": "ef61e8b6ca", "data/cc105/week-02.json": "e176d4a237", "data/gec-cworld/week-02.json": "023ab332ee", "data/gec-sts/week-01.json": "ed0f39e635", "data/gec-sts/week-02.json": "c1f0ce49ea", "data/gec-sts/week-03.json": "0cf3b0cf56", "data/ipt101/week-01.json": "a5b2ca1396", "data/ipt101/week-02.json": "da90959835", "data/net101/week-02.json": "6fecfd8092", "data/net101/week-03.json": "a30cd0c4fb", "data/pathfit-4/week-01.json": "b296d6a2c3", "data/pathfit-4/week-02.json": "377a904c06", "icons/apple-touch-icon-120.png": "1ec7618478", "icons/apple-touch-icon-152.png": "45a07a653e", "icons/apple-touch-icon-167.png": "d08b1463cb", "icons/apple-touch-icon.png": "78e234ebe2", "icons/favicon-16.png": "95541f67ad", "icons/favicon-32.png": "b2463173dc", "icons/icon-128.png": "74f94dce9a", "icons/icon-144.png": "f346206b11", "icons/icon-192.png": "51a74c0317", "icons/icon-256.png": "b0175e133e", "icons/icon-384.png": "b9fb134afd", "icons/icon-48.png": "39161d62ff", "icons/icon-512.png": "5ac6fc17e3", "icons/icon-72.png": "dccbef2f10", "icons/icon-96.png": "08ddf3c984", "icons/icon-maskable-192.png": "1136d35b12", "icons/icon-maskable-512.png": "906a130a10", "icons/icon-monochrome-512.png": "d9557b77ec", "fonts/besley-latin.woff2": "45a619033d", "fonts/nunito-latin.woff2": "ba344451ea"};
const MEDIA={"img/gec-sts/copernicus.jpg": "ae03e0e865", "img/gec-sts/darwin.jpg": "11896df314", "img/gec-sts/freud.jpg": "0f801c2b55", "img/gec-sts/helio_geo.jpg": "d77d7ae5b8", "img/gec-sts/id_ego_superego.jpg": "055ed3eb41", "img/gec-sts/w1_aeolipile.jpg": "6c017893cc", "img/gec-sts/w1_antikythera.jpg": "d384f9d2fc", "img/gec-sts/w1_cellphones.jpg": "17841a7dc5", "img/gec-sts/w1_ejeepney.jpg": "044bcd6b12", "img/gec-sts/w1_incubator.jpg": "235022b832", "img/gec-sts/w1_innovation.jpg": "0a14cadecf", "img/gec-sts/w1_mech_clock.jpg": "2358f23c51", "img/gec-sts/w1_microscope.jpg": "7cbfcf4bf5", "img/gec-sts/w1_papyrus.jpg": "558edf73e3", "img/gec-sts/w1_plough.jpg": "c3da833115", "img/gec-sts/w1_salamander.jpg": "9dbbeb424a", "img/gec-sts/w1_shadoof.jpg": "a3f58efe5e", "img/gec-sts/w1_spinning_wheel.jpg": "9d66aa1101", "img/gec-sts/w1_wheel.jpg": "a8deaa739b", "img/ipt101/average.png": "081a8b087e", "img/ipt101/blink.png": "6fb61a2616", "img/ipt101/device-module.png": "4b9b0296e3", "img/ipt101/flow.png": "3baf1a7829", "img/ipt101/main-block.png": "0cc5eabd81", "img/net101/bus.jpg": "655d46e9ca", "img/net101/cross.png": "4b075fcfa9", "img/net101/mesh.jpg": "1b2e083c2d", "img/net101/ring.jpg": "4996fcbd88", "img/net101/star.jpg": "23996c59d9", "img/net101/straight.png": "f4807ce949", "reviewers/cc105/week-01-02/p-1.jpg": "0929f0943e", "reviewers/cc105/week-01-02/p-2.jpg": "6e5561795e", "reviewers/cc105/week-01-02/p-3.jpg": "09a06205ad", "reviewers/cc105/week-01-02/p-4.jpg": "687754c363", "reviewers/cc105/week-01-02/p-5.jpg": "e2b2f366f7", "reviewers/cc105/week-01-02/p-6.jpg": "f23d574aee", "reviewers/gec-cworld/week-02/p-1.jpg": "9747399cef", "reviewers/gec-cworld/week-02/p-2.jpg": "f4a6efcd6d", "reviewers/gec-sts/week-01/p-1.jpg": "dbe111d0c9", "reviewers/gec-sts/week-01/p-2.jpg": "babb058edb", "reviewers/gec-sts/week-01/p-3.jpg": "41f5d4dd7a", "reviewers/gec-sts/week-01/p-4.jpg": "8d36f4d494", "reviewers/gec-sts/week-01/p-5.jpg": "4d7530e95c", "reviewers/gec-sts/week-01/p-6.jpg": "db4538ea9e", "reviewers/gec-sts/week-01/p-7.jpg": "ef56819a40", "reviewers/gec-sts/week-02-03/p-01.jpg": "030bce13e5", "reviewers/gec-sts/week-02-03/p-02.jpg": "2327f00d82", "reviewers/gec-sts/week-02-03/p-03.jpg": "3c1f8f328a", "reviewers/gec-sts/week-02-03/p-04.jpg": "14c4e8d530", "reviewers/gec-sts/week-02-03/p-05.jpg": "4ec264cc45", "reviewers/gec-sts/week-02-03/p-06.jpg": "f8d5e94f9e", "reviewers/gec-sts/week-02-03/p-07.jpg": "5e870f7dbc", "reviewers/gec-sts/week-02-03/p-08.jpg": "3836496fff", "reviewers/gec-sts/week-02-03/p-09.jpg": "05ef7b80ee", "reviewers/gec-sts/week-02-03/p-10.jpg": "f3bb8f181e", "reviewers/gec-sts/week-02-03/p-11.jpg": "07427519ed", "reviewers/gec-sts/week-02-03/p-12.jpg": "072876da0c", "reviewers/gec-sts/week-02-03/p-13.jpg": "9d9afc1ee1", "reviewers/gec-sts/week-02-03/p-14.jpg": "79ea764ed3", "reviewers/gec-sts/week-02-03/p-15.jpg": "58566a3958", "reviewers/gec-sts/week-02-03/p-16.jpg": "cf83f800df", "reviewers/gec-sts/week-02-03/p-17.jpg": "833ef86982", "reviewers/gec-sts/week-02-03/p-18.jpg": "31a173053e", "reviewers/gec-sts/week-02-03/p-19.jpg": "3c950766ff", "reviewers/ipt101/week-01-02/p-1.jpg": "68315d14f5", "reviewers/ipt101/week-01-02/p-2.jpg": "343856e1c1", "reviewers/ipt101/week-01-02/p-3.jpg": "3145705a03", "reviewers/net101/week-02-03/p-1.jpg": "0a0722388a", "reviewers/net101/week-02-03/p-2.jpg": "8b7ce3e2c6", "reviewers/net101/week-02-03/p-3.jpg": "7a946adf07", "reviewers/net101/week-02-03/p-4.jpg": "8442ac0219", "reviewers/net101/week-02-03/p-5.jpg": "c0b7667283", "reviewers/net101/week-02-03/p-6.jpg": "28ed0b19dd", "reviewers/net101/week-02-03/p-7.jpg": "b82c940217", "reviewers/pathfit-4/week-01-02/p-1.jpg": "36aef925a3", "reviewers/pathfit-4/week-01-02/p-2.jpg": "801bb8d7eb", "reviewers/pathfit-4/week-01-02/p-3.jpg": "1ce6378710", "reviewers/pathfit-4/week-01-02/p-4.jpg": "f423790966", "reviewers/pathfit-4/week-01-02/p-5.jpg": "64f5fc9333", "reviewers/pathfit-4/week-01-02/p-6.jpg": "56e498aea5", "reviewers/pathfit-4/week-01-02/p-7.jpg": "5e65975718", "reviewers/pathfit-4/week-01-02/p-8.jpg": "22104d0fcd", "reviewers/pathfit-4/week-01-02/p-9.jpg": "a4e7967b21", "sfx/boing.mp3": "8942e12a89", "sfx/bonk.mp3": "0bb2a65466", "sfx/chirp.mp3": "ce9c5b02d3", "sfx/dizzy.mp3": "920fc6868a", "sfx/fan10.mp3": "7fe4a85979", "sfx/fan3.mp3": "3563947cc5", "sfx/fan5.mp3": "bc4ed06942", "sfx/flame.mp3": "05d5b915b2", "sfx/flap.mp3": "8d224534fe", "sfx/fwork.mp3": "fbea163e03", "sfx/glide.mp3": "38df3c7b46", "sfx/grr.mp3": "b47f658af7", "sfx/hmph.mp3": "4ef9831421", "sfx/hoot.mp3": "c0a046f2b7", "sfx/hoot2.mp3": "15af425f43", "sfx/ok.mp3": "e3bf5269fa", "sfx/open.mp3": "ff074830db", "sfx/paper.mp3": "f03b94127b", "sfx/pop.mp3": "5ca81dab1b", "sfx/select.mp3": "cc16bd5dcc", "sfx/skip.mp3": "c64558cbd3", "sfx/spark.mp3": "587ca2101d", "sfx/squeak.mp3": "e27b924565", "sfx/stamp.mp3": "df15e251e3", "sfx/tap.mp3": "4106456661", "sfx/tick.mp3": "6a524f670e", "sfx/toot.mp3": "0998abf33d", "sfx/tryagain.mp3": "0d7235ffe1", "sfx/whee.mp3": "cce4cfb28b", "sfx/win.mp3": "7f5278d966", "sfx/xp.mp3": "c5f77811e2"};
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
