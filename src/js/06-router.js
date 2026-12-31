/* ---------- routing ---------- */
const DEPTH={home:0,review:0,goals:0,shop:0,class:1,settings:1,cards:2,quiz:3};
const PARENT={class:()=>'#/',settings:()=>'#/',cards:r=>classHash(subjectBy(r.folder))};
let lastDepth=0,Q=null,C=null,HERE=null;const SCROLL={};
function route(){if(!IDX)return{name:'home'};const h=location.hash.replace(/^#\/?/,'').split('/'),f=h[1]?decodeURIComponent(h[1]):'';
 if(h[0]==='c'&&f&&subjectBy(f))return{name:h[2]==='quiz'?'quiz':h[2]==='cards'&&subjectBy(f).weeks.length?'cards':'class',folder:f};
 if(h[0]==='shop')return{name:'shop',folder:f&&subjectBy(f)?f:null};
 if(h[0]==='review')return{name:'review'};
 if(h[0]==='progress')return{name:'goals'};
 if(h[0]==='settings')return{name:'settings'};
 return{name:'home'}}
function closeQuiz(){if(!Q)return;Q=null;HTM.classList.remove('qz','kbup');pageInert(false);if(GQ.length&&!gBusy)setTimeout(gNext,500);
 const q=$('.quiz:not(.closing)');if(q){q.classList.add('closing');q.inert=true;
  if(reduce.matches)q.remove();else q.animate([{transform:'none',opacity:1},{transform:'translateY(40px)',opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.then(()=>q.remove(),()=>q.remove())}
 $('.confetti')?.remove();$('.mile')?.remove()}
function render(){
 const r=route();
 /* the phone's Back button in the middle of a practice asks first, like the X does */
 if(r.name!=='quiz'&&Q&&!Q.over&&Q.log.length&&!Q.leave){history.pushState(null,'',classHash(C.s)+'/quiz');askLeave();return}
 const wasQ=!!Q;if(r.name!=='quiz')closeQuiz();
 if(r.name==='quiz'){if(!Q){history.replaceState(history.state,'',classHash(subjectBy(r.folder)));render()}return}
 const dir=wasQ?'still':TB.jump?'tabin':DEPTH[r.name]<lastDepth?'back':'';TB.jump=false;lastDepth=DEPTH[r.name];
 DK=null;critterStop();
 ({home:rHome,goals:rGoals,settings:rSettings,shop:rShop,cards:d=>rCards(r,d),review:d=>rCards(r,d),class:d=>rClass(subjectBy(r.folder),d)})[r.name](dir);
 tbSync(r)}
addEventListener('hashchange',()=>{if(IDX)render()});
$('#back').addEventListener('click',()=>{const r=route(),up=PARENT[r.name];if(history.state&&history.state.home&&up)location.hash=up(r);else history.back()});

/* the top bar. "big" pages have a large title of their own; the small one appears once that has scrolled away */
function setBar({title,sub='',back=false,big=false,act=''}){const b=$('#bar');$('#back').hidden=!back;b.className='bar'+(big?' big':'')+(back?'':' main')+(big&&!back?' root':'');
 $('#title').innerHTML=`<b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;$('#acts').innerHTML=act;document.title=title+' - Study Guide';barSync()}
function barSync(){const b=$('#bar'),v=$('#view'),t=$('.lt',v);b.classList.toggle('solid',v.scrollTop>2);b.classList.toggle('titled',!!t&&t.getBoundingClientRect().bottom<b.getBoundingClientRect().bottom)}
{let wait=false;$('#view').addEventListener('scroll',()=>{if(wait)return;wait=true;requestAnimationFrame(()=>{wait=false;barSync()})},{passive:true})}

/* puts a page on screen. Going back returns to where you were on that page. */
function screen(html,dir,cls){const el=document.createElement('div'),v=$('#view');el.className='screen'+(dir==='back'?' back':'')+($('#bar').classList.contains('root')?' root':'')+(cls?' '+cls:'');el.innerHTML=html;
 el.addEventListener('animationend',e=>{if(e.target===el)el.style.animation='none'});
 if(HERE)SCROLL[HERE]=v.scrollTop;HERE=location.hash;
 if(dir==='tabin')tabSwap(v,el);else{if(dir==='still')el.style.animation='none';ghostsOut();v.replaceChildren(el)}
 v.scrollTop=dir==='back'||dir==='still'?SCROLL[HERE]||0:0;syncRadios(el);requestAnimationFrame(barSync);return el}
function ghostsOut(){$$('.tabghost').forEach(g=>g.remove())}
/* switching tabs: the old page fades out while the new one slides in from the side of the tapped tab.
   Only opacity and transform move, so the phone's graphics chip does the work. */
function tabSwap(v,el){ghostsOut();const old=v.querySelector('.screen');
 if(!old||reduce.matches){v.replaceChildren(el);return}
 const dx=TB.dx||1,r=v.getBoundingClientRect(),st=v.scrollTop,gh=document.createElement('div');
 gh.className='tabghost';gh.setAttribute('aria-hidden','true');gh.style.cssText=`top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px`;
 old.getAnimations().forEach(a=>a.cancel());old.style.animation='none';old.style.transform=`translateY(${-st}px)`;old.inert=true;gh.append(old);v.after(gh);
 el.style.animation='none';v.replaceChildren(el);
 const done=()=>gh.remove();
 gh.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dx*24}px)`}],{duration:140,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.then(done,done);
 el.animate([{opacity:0,transform:`translateX(${dx*32}px)`},{opacity:1,transform:'none'}],{duration:300,delay:60,easing:'cubic-bezier(.16,.84,.26,1)',fill:'backwards'})}

/* ---------- sheets: one way to open every pop-up ----------
   They use the browser's own <dialog>, so the page behind is locked, focus stays inside and goes back after,
   and Escape or the phone's Back button closes the sheet instead of leaving the page. */
function sheet({label,html,cls='',first,onclose}){const from=document.activeElement,d=document.createElement('dialog');d.className='dlg '+cls;d.setAttribute('aria-label',label);d.innerHTML=`<div class="dlg-c">${html}</div>`;document.body.append(d);
 let done=false;const end=()=>{const t=$('#toast');if(d.contains(t))document.body.appendChild(t);d.remove();if(from&&from.isConnected&&HTM.classList.contains('kb'))from.focus({preventScroll:true})};
 const close=v=>{if(done)return;done=true;if(onclose)onclose(v);d.classList.add('out');setTimeout(()=>{if(d.open)d.close();end()},reduce.matches?0:220)};
 d.addEventListener('cancel',e=>{e.preventDefault();close()});d.addEventListener('close',()=>{if(!done){done=true;if(onclose)onclose();end()}});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))close()});
 d.showModal();const f=first&&d.querySelector(first);if(f)f.focus({preventScroll:true});else d.querySelector('.dlg-c').scrollTop=0;
 /* on a phone, pull the top of the sheet down to close it */
 const h=d.querySelector('.dlg-h'),c=d.querySelector('.dlg-c');if(h){let y0=null,t0=0;
  h.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||innerWidth>=640||e.target.closest('button'))return;y0=e.clientY;t0=e.timeStamp;h.setPointerCapture(e.pointerId);c.style.animation='none'});
  h.addEventListener('pointermove',e=>{if(y0!=null)c.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
  const up=e=>{if(y0==null)return;const dy=e.clientY-y0,v=dy/Math.max(1,e.timeStamp-t0);y0=null;c.style.transform='';if(dy>110||(v>.5&&dy>30))close();else if(dy>0&&!reduce.matches)c.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:260,easing:IOS})};
  h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}
 return{el:d,close}}
const sheetHead=t=>`<div class="dlg-h"><h2>${esc(t)}</h2><button class="ibtn" data-x aria-label="Close">${IC.close}</button></div>`;
const openSheet=()=>$('dialog[open]:not(.out)');

/* ---------- groups of choices: Tab reaches the picked one, the arrow keys move between them ---------- */
function syncRadios(root){$$('[role=radiogroup]',root).forEach(g=>{const o=$$('[role=radio]',g),on=o.find(x=>x.getAttribute('aria-checked')==='true')||o[0];o.forEach(x=>x.tabIndex=x===on?0:-1)})}
document.addEventListener('keydown',e=>{const o=e.target.closest&&e.target.closest('[role=radio]');if(!o)return;const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;
 const L=$$('[role=radio]',o.closest('[role=radiogroup]')).filter(x=>!x.disabled),n=L[(L.indexOf(o)+k+L.length)%L.length];e.preventDefault();e.stopPropagation();const q=[...n.attributes].find(a=>a.name.startsWith('data-'));n.click();
 (n.isConnected?n:$(`[${q.name}="${CSS.escape(q.value)}"]`))?.focus()});
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[role=radiogroup]');if(g)setTimeout(()=>syncRadios(document),0)});
