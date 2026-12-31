/* ---------- settings ---------- */
SND.on=store.get('sound',true);
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t){const d=t==='dark'||(t==='auto'&&darkMQ.matches);HTM.dataset.mode=d?'dark':'light';$('#tcolor').content=d?'#171e22':'#dde6df'}
applyTheme(store.get('theme','light'));
darkMQ.addEventListener('change',()=>applyTheme(store.get('theme','light')));
function rSettings(dir){
 setBar({title:'Settings',back:true,big:true});
 const seg=(key,cur,o,label)=>`<div class="seg" role="radiogroup" aria-label="${label}">${o.map(([k,l])=>`<button role="radio" aria-checked="${cur===k}" data-${key}="${k}">${l}</button>`).join('')}</div>`;
 const el=screen(`<h1 class="lt">Settings</h1><div class="setg">
 <section class="card"><div class="fld"><h2>Look</h2>${seg('th',store.get('theme','light'),[['light','Light'],['dark','Dark'],['auto','Auto']],'Look')}</div>
 <div class="fld"><h2>Text size</h2>${seg('ts',store.get('textsize',1),[[1,'Normal'],[2,'Large'],[3,'Largest']],'Text size')}</div></section>
 <section class="list"><button class="lrow" role="switch" aria-checked="${SND.on}" id="snd" data-snd><span class="li">${IC.sound}</span><span class="lt-t"><b>Sounds and vibration</b></span><i class="sw"></i></button><div id="ntw"></div></section>
 <section class="card ver"><h2>App version</h2><p class="note" id="vinfo" role="status">Checking...</p><button class="btn quiet" id="hardup">Get the latest version</button><p class="note">Use this if something looks old or broken. It loads the app fresh from the internet. Your XP, streak, pets and stamps stay.</p></section>
 </div>`,dir);
 ntRow();
 (async()=>{const v=$('#vinfo',el);let mine='';try{mine=(await caches.keys()).find(k=>k.startsWith('study-guide-'))||''}catch(e){}
  let live='';if(navigator.onLine){try{live=((await(await fetch('sw.js',{cache:'no-store'})).text()).match(/CACHE='([^']+)'/)||[])[1]||''}catch(e){}}
  if(!v.isConnected)return;const id=x=>x.replace('study-guide-','').slice(0,6);
  v.textContent=!mine?'This version is not saved for offline use yet.':!live?`Version ${id(mine)}. Connect to the internet to check for a newer one.`:live===mine?`Version ${id(mine)}. You have the latest version.`:`A newer version (${id(live)}) is ready. Tap the button to get it.`})();
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const only=()=>$$('[role=radio]',b.parentNode).forEach(x=>x.setAttribute('aria-checked',x===b));
  if(b.dataset.th){store.set('theme',b.dataset.th);applyTheme(b.dataset.th);only();buzz(8)}
  else if(b.dataset.ts){store.set('textsize',+b.dataset.ts);HTM.dataset.ts=b.dataset.ts;only();buzz(8)}
  else if(b.id==='snd'){SND.on=!SND.on;store.set('sound',SND.on);b.setAttribute('aria-checked',SND.on);if(SND.on)SND.play('pop')}
  else if(b.id==='hardup')hardUpdate(b)})}
async function hardUpdate(b){if(!navigator.onLine)return toast('Connect to the internet first.');
 b.disabled=true;b.textContent='Getting the latest version...';
 try{const scope=new URL('./',location.href).href,rs=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[];
  await Promise.all(rs.filter(r=>r.scope===scope).map(r=>r.unregister()));
  const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('study-guide-')||k.startsWith('net101-quiz-')).map(k=>caches.delete(k)))}catch(e){}
 location.replace(location.pathname+'?v='+Date.now()+'#/')}
