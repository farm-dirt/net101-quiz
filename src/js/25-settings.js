/* ---------- settings: the same choices on both phones, shown the way each phone shows them ----------
   iPhone: rows with sliding parts. Samsung: two pictures for the look, a switch to follow the phone, and short lists that open. */
SND.on=store.get('sound',true);
const darkMQ=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t){const d=t==='dark'||(t==='auto'&&darkMQ.matches);HTM.dataset.mode=d?'dark':'light';topColor()}
applyTheme(store.get('theme','light'));
darkMQ.addEventListener('change',()=>applyTheme(store.get('theme','light')));
/* the app style. "auto" is never saved: it is worked out each time, so a new phone gets its own style */
const autoOS=()=>/^(iPhone|iPad|iPod|Mac)/.test(navigator.platform||'')||!navigator.platform&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)?'ios':'oneui';
function setOS(v){if(v==='auto'){try{localStorage.removeItem('studyguide:os')}catch(e){}}else store.set('os',v);const os=v==='auto'?autoOS():v;if(HTM.dataset.os===os)return;HTM.dataset.os=os;TB.pill.getAnimations().forEach(a=>a.cancel());HERE=null;render();tbPill(false)}
const osPick=()=>{const v=store.get('os','');return v==='ios'||v==='oneui'?v:'auto'};
const SIZES=[[1,'Normal'],[2,'Large'],[3,'Largest']],STYLES=[['auto','Automatic'],['oneui','Samsung'],['ios','iPhone']];
function rSettings(dir){
 setBar({title:'Settings',back:'Classes',big:true});const I=ios(),th=store.get('theme','light'),ts=store.get('textsize',1);
 const seg=(key,cur,o,label)=>`<div class="seg" role="radiogroup" aria-label="${label}">${o.map(([k,l])=>`<button role="radio" aria-checked="${cur===k}" data-${key}="${k}">${l}</button>`).join('')}</div>`;
 const sw=(id,on,ic,t,sub='')=>`<button class="lrow" role="switch" aria-checked="${!!on}" id="${id}"><span class="li">${ic}</span><span class="lt-t"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><i class="sw"></i></button>`;
 const vol=(id,v,off,l)=>`<label class="rng"><span>${l}</span><input type="range" id="${id}" min="10" max="100" step="5" value="${Math.round(v*100)}" style="--v:${(v*100-10)/.9}%"${off?' disabled':''}></label>`;
 const go=(id,t,val,sub='')=>`<button class="lrow" id="${id}" aria-haspopup="dialog"><span class="lt-t"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><span class="val">${val}</span>${IC.chev}</button>`;
 const name=(o,k)=>o.find(x=>x[0]===k)[1],mini=m=>`<span class="lk" data-mode="${m}" aria-hidden="true"><i></i><i></i><i></i></span>`,vib='vibrate' in navigator&&!I;
 const el=screen(`<header class="top flat"><h1 class="lt">Settings</h1></header><div class="setg">
 <section class="sec"><h2 class="sec-h">Look</h2>${I?`<div class="card"><div class="fld"><h3>Colors</h3>${seg('th',th,[['light','Light'],['dark','Dark'],['auto','Auto']],'Colors')}</div><div class="fld"><h3>Text size</h3>${seg('ts',ts,SIZES,'Text size')}</div><div class="fld"><h3>App style</h3>${seg('os',osPick(),STYLES,'App style')}<p class="note">Automatic uses the iPhone style on Apple devices and the Samsung style on all others.</p></div></div>`
  :`<div class="list"><div class="lks" role="radiogroup" aria-label="Light or dark">${['light','dark'].map(m=>`<button role="radio" aria-checked="${HTM.dataset.mode===m}" data-th="${m}">${mini(m)}<b>${m==='light'?'Light':'Dark'}</b><i class="rd"></i></button>`).join('')}</div>${`<button class="lrow" role="switch" aria-checked="${th==='auto'}" data-th="${th==='auto'?HTM.dataset.mode:'auto'}" id="thauto"><span class="lt-t"><b>Same as the phone</b><small>Turns dark when the phone does.</small></span><i class="sw"></i></button>`}${go('tsz','Text size',name(SIZES,ts))}${go('ost','App style',name(STYLES,osPick()))}</div>`}</section>
 <section class="sec"><h2 class="sec-h">Sound</h2><div class="list">${sw('snd',SND.on,IC.sound,'Sound effects')}${vol('sv',SND.vol,!SND.on,'Volume')}${sw('mus',SND.music,IC.music,'Background sound','A quiet post office room. Off until you turn it on.')}${vol('mv',SND.musicvol,!SND.music,'Volume')}${vib?sw('vib',store.get('vibrate',null)??SND.on,IC.buzz,'Vibration'):''}</div><p class="note foot">${I?'Sounds follow the silent switch and mix with your own music.':'Sounds use the media volume and never stop your music.'}</p></section>
 <section class="sec" id="ntsec" hidden><h2 class="sec-h">Reminders</h2><div class="list" id="ntw"></div></section>
 <section class="sec"><h2 class="sec-h">App</h2><div class="list"><div class="lrow ver"><span class="lt-t"><b>Version</b><small id="vinfo" role="status">Checking...</small></span><span id="vpm"></span></div><button class="lrow act" id="hardup"><span class="lt-t"><b>Get the latest version</b><small>Use this if something looks old or broken. Your XP, streak, pets and stamps stay.</small></span></button></div></section>
 </div>`,dir);
 ntRow();
 (async()=>{const v=$('#vinfo',el);let mine='';try{mine=(await caches.keys()).find(k=>k.startsWith('study-guide-'))||''}catch(e){}
  let live='';if(navigator.onLine){try{live=((await(await fetch('sw.js',{cache:'no-store'})).text()).match(/CACHE='([^']+)'/)||[])[1]||''}catch(e){}}
  if(!v.isConnected)return;const id=x=>x.replace('study-guide-','').slice(0,6);if(mine)$('#vpm',el).innerHTML=pmark(id(mine).slice(0,3),id(mine).slice(3));
  v.textContent=!mine?'Not saved on this device yet. Open the app once more with internet.':!live?'Saved on this device. Connect to the internet to check for a newer one.':live===mine?'You have the latest version, saved on this device.':'A newer version is ready. Tap the button below to get it.'})();
 const pickList=(t,o,cur,done)=>{const S=sheet({label:t,cls:'alert',html:`<h2>${t}</h2><div role="radiogroup" aria-label="${t}">${o.map(([k,l])=>`<button class="radio" role="radio" aria-checked="${k===cur}" data-r="${k}"${t==='Text size'?` style="font-size:${[0,1.06,1.22,1.44][k]*16}px"`:''}><i></i>${l}</button>`).join('')}</div><div class="dlg-b"><button class="btn plain" data-x>Cancel</button></div>`});syncRadios(S.el);
  S.el.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;$$('[data-r]',S.el).forEach(x=>x.setAttribute('aria-checked',x===b));setTimeout(()=>{S.close();done(o.find(x=>String(x[0])===b.dataset.r)[0])},150)})};
 const size=v=>{store.set('textsize',v);HTM.dataset.ts=v;const x=$('#tsz .val',el);if(x)x.textContent=name(SIZES,v);requestAnimationFrame(()=>{barSync();tbPill(false)})};
 el.addEventListener('input',e=>{const r=e.target;if(r.type!=='range')return;r.style.setProperty('--v',(r.value-10)/.9+'%');if(r.id==='sv')SND.vol=r.value/100;else SND.musicvol=r.value/100});
 el.addEventListener('change',e=>{if(e.target.id==='sv')SND.play('know')});
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const only=()=>$$('[role=radio]',b.parentNode).forEach(x=>x.setAttribute('aria-checked',x===b)),flip=()=>{const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);buzz(10);return v};
  if(b.dataset.th){const t=b.dataset.th;store.set('theme',t);applyTheme(t);if(I)only();else{$$('.lks [data-th]',el).forEach(x=>x.setAttribute('aria-checked',x.dataset.th===HTM.dataset.mode));const a=$('#thauto',el);a.setAttribute('aria-checked',t==='auto');a.dataset.th=t==='auto'?HTM.dataset.mode:'auto'}buzz(8)}
  else if(b.dataset.ts){size(+b.dataset.ts);only();buzz(8)}
  else if(b.dataset.os){only();buzz(8);setTimeout(setOS,ios()?240:0,b.dataset.os)}
  else if(b.id==='tsz')pickList('Text size',SIZES,store.get('textsize',1),size);
  else if(b.id==='ost')pickList('App style',STYLES,osPick(),v=>{$('#ost .val',el).textContent=name(STYLES,v);setTimeout(setOS,240,v)});
  else if(b.id==='snd'){SND.on=flip();store.set('sound',SND.on);$('#sv',el).disabled=!SND.on;if(SND.on)SND.play('on')}
  else if(b.id==='mus'){SND.music=flip();$('#mv',el).disabled=!SND.music}
  else if(b.id==='vib'){const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);SND.vib=v;store.set('vibrate',v);buzz(14)}
  else if(b.id==='hardup')hardUpdate(b)})}
/* everything is asked for first. The saved app is only let go once the new one has answered, so a bad connection can never leave an empty app */
async function hardUpdate(b){if(!navigator.onLine)return toast('Connect to the internet first.');const t=$('b',b),was=t.textContent;
 b.disabled=true;t.textContent='Getting the latest version...';
 try{const u=n=>n+'?t='+Date.now(),get=async(n,has)=>{const c=new AbortController(),k=setTimeout(()=>c.abort(),12000),r=await fetch(u(n),{cache:'no-store',signal:c.signal});clearTimeout(k);const x=await r.text();if(!r.ok||!x.includes(has))throw 0};
  await Promise.all([get('sw.js',"const CACHE='"),get('index.html','id="tabbar"')])}
 catch(e){b.disabled=false;t.textContent=was;return toast('The internet did not answer. Your saved app is still here.')}
 try{const scope=new URL('./',location.href).href,rs=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[];
  await Promise.all(rs.filter(r=>r.scope===scope).map(r=>r.unregister()));
  const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('study-guide-')||k.startsWith('net101-quiz-')).map(k=>caches.delete(k)))}catch(e){}
 location.replace(location.pathname+'?v='+Date.now()+'#/')}
