/* ---------- notifications: sent by OneSignal (tools/notify.py). Nothing loads until someone turns them on. ---------- */
const NT={cfg:null,os:null,loading:null};
const NTK=[['daily','Daily study reminder','Every day at 7:00 AM'],['class','Class coming up','45 minutes before class'],['streak','Streak about to end','8:00 PM, only if you have not studied'],['new','New lesson added','When a new week is in the app']];
const ntState=()=>Object.assign({on:false,nick:'',daily:1,class:1,streak:1,new:1},store.get('nt',{}));
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* what the sender needs to know: a nickname, which reminders are on (1 daily, 2 class, 4 streak, 8 new), and the last day studied */
function ntTags(){const n=ntState();return{nick:n.nick,p:String((n.daily?1:0)+(n.class?2:0)+(n.streak?4:0)+(n.new?8:0)),last:(store.get('days',[]).slice(-1)[0])||''}}
function ntLoad(){return NT.loading=NT.loading||new Promise((ok,no)=>{const base=location.pathname.replace(/[^/]*$/,'');window.OneSignalDeferred=window.OneSignalDeferred||[];
 window.OneSignalDeferred.push(async os=>{try{await os.init({appId:NT.cfg.appId,serviceWorkerPath:base.slice(1)+'push/onesignal/OneSignalSDKWorker.js',serviceWorkerParam:{scope:base+'push/onesignal/'},autoResubscribe:true,notifyButton:{enable:false},welcomeNotification:{disable:true}});NT.os=os;ok(os)}catch(e){no(e)}});
 const x=document.createElement('script');x.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';x.onerror=()=>no(new Error('load'));document.head.appendChild(x)}).catch(e=>{NT.loading=null;throw e})}
async function ntSync(){if(!NT.cfg||!ntState().on||!navigator.onLine)return;try{const os=await ntLoad();os.User.addTags(ntTags())}catch(e){}}
function ntRow(){const w=$('#ntw');if(!w)return;if(!NT.cfg||!NT.cfg.appId){w.innerHTML='';return}$('#ntsec').hidden=false;const n=ntState();
 w.innerHTML=`<button class="lrow" id="ntopen"><span class="li">${IC.bell}</span><span class="lt-t"><b>Notifications</b><small>Let the owl remind you to study.</small></span><span class="val">${n.on?'On':'Off'}</span>${IC.chev}</button>`;$('#ntopen').onclick=ntSheet}
function ntSheet(){const S=sheet({label:'Notifications',cls:'nt',html:'',onclose:ntRow}),a=S.el,close=S.close;
 const can='Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window;
 const draw=(msg='')=>{const n=ntState();let body;
  if(!can||(isIOS&&!standalone))body=isIOS?`<p>On iPhone and iPad, notifications only work from the Home Screen app.</p><ol><li>Open this page in Safari.</li><li>Tap Share, then Add to Home Screen.</li><li>Open Study Guide from your Home Screen and come back here.</li></ol><p class="note">The Home Screen app keeps its own progress. What you did in Safari stays in Safari.</p>`:`<p>This browser can't show notifications. Try Chrome on Android, or add the app to your Home Screen on iPhone.</p>`;
  else if(Notification.permission==='denied')body=`<p>Notifications are blocked for Study Guide. Open your phone's Settings, then Notifications, then Study Guide, and allow them. Then come back here.</p>`;
  else body=`<label class="ntn"><b>What should the owl call you?</b><input class="ans" id="ntnick" maxlength="18" placeholder="Nickname (optional)" autocomplete="off" value="${esc(n.nick)}"></label>
   <div class="list ntl">${NTK.map(([k,t,d])=>`<button class="lrow" role="switch" aria-checked="${!!n[k]}" data-nt-k="${k}"><span class="lt-t"><b>${t}</b><small>${k==='class'?d+'. For '+esc(NT.cfg.section)+'.':d}</small></span><i class="sw"></i></button>`).join('')}</div>`;
  const ok=body.includes('ntnick');
  $('.dlg-c',a).innerHTML=sheetBody('Notifications',`${body}<p class="ntm" role="status">${msg}</p>${ok?`<div class="dlg-b"><button class="btn" id="nton">${n.on?'Save':'Turn on'}</button>${n.on?'<button class="btn plain stop" id="ntx">Turn off</button>':''}</div>`:''}`)};
 const keep=x=>store.set('nt',Object.assign(ntState(),x));
 const nick=()=>($('#ntnick',a)?.value||'').replace(/[{}%<>]/g,'').trim();
 a.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ntK){const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',v);keep({[b.dataset.ntK]:v?1:0,nick:nick()});return}
  if(b.id==='ntx'){keep({on:false});try{(await ntLoad()).User.PushSubscription.optOut()}catch(_){}close();return setTimeout(toast,260,'Notifications are off.')}
  if(b.id==='nton'){keep({nick:nick()});if(!navigator.onLine)return draw('Connect to the internet first.');
   /* ask right on the tap: iPhone ignores the question if it comes later */
   const was=ntState().on,pm=Notification.permission==='granted'?Promise.resolve('granted'):Notification.requestPermission();b.disabled=true;b.textContent='One moment...';
   const res=await pm;if(res!=='granted')return draw(res==='denied'?'':'You need to tap Allow to get reminders.');
   try{const os=await ntLoad();await os.User.PushSubscription.optIn();os.User.addTags(ntTags());keep({on:true});close();setTimeout(toast,260,was?'Saved.':'Notifications are on. Huwag kang tamad, ha.')}catch(_){draw('That did not work. Check your internet and try again.')}}});
 draw();if(can&&(!isIOS||standalone)&&navigator.onLine)ntLoad().catch(()=>{})}
getJSON('data/notify.json').then(c=>{if(!c.appId)return;NT.cfg=c;ntRow();setTimeout(ntSync,3000)}).catch(()=>{});

