/* ---------- short messages ---------- */
let toastT=0;
function toast(msg,btn,fn){const t=$('#toast'),b=$('#toastbtn');(openSheet()||document.body).appendChild(t);$('#toastmsg').textContent=msg;b.hidden=!btn;b.textContent=btn||'';b.onclick=()=>{t.classList.remove('show');if(fn)fn()};void t.offsetWidth;t.classList.add('show');SND.play('toast');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),btn?12000:2800)}
/* ---------- offline use and updates ---------- */
let updCheck=()=>{};
if(/[?&]v=/.test(location.search))history.replaceState(history.state,'',location.pathname+location.hash);
if('serviceWorker' in navigator){
 const had=!!navigator.serviceWorker.controller;let fresh=false;
 /* a new version never interrupts a practice, a deck or a sheet. It waits, and is offered on the results. */
 const swap=()=>{if(!fresh)return;if(Q&&Q.over&&!openSheet()&&!Q.told){Q.told=1;return toast('A new version is ready.','Refresh',()=>location.reload())}if(Q||DK||openSheet())return;fresh=false;location.reload()};
 updCheck=swap;setInterval(swap,5000);
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
  const chk=()=>reg.update().catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(fresh)swap();else chk()});
  setInterval(chk,20*60*1000);
  return navigator.serviceWorker.ready}).then(reg=>{
  /* ask the saved app to finish saving pictures and sounds in the background. Wait while a newer version is on its way:
     versions from before January 2027 would throw the new version's files away when they finish. */
  const fill=()=>{if(reg.installing||reg.waiting)return void setTimeout(fill,4000);try{(navigator.serviceWorker.controller||reg.active)?.postMessage('fill')}catch(e){}};setTimeout(fill,4000)}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){fresh=true;swap()}});
}
