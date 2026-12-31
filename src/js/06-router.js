/* ---------- routing ---------- */
const DEPTH={home:0,review:0,goals:0,shop:0,class:1,settings:1,cards:2,quiz:3};
const PARENT={class:()=>'#/',settings:()=>'#/',cards:r=>classHash(subjectBy(r.folder))};
let lastDepth=0,Q=null,C=null,HERE=null;const SCROLL={};
const TABHASH={home:'#/',review:'#/review',goals:'#/progress',shop:'#/shop'};
function route(){if(!IDX)return{name:'home'};const h=location.hash.replace(/^#\/?/,'').split('/');let f='';try{f=h[1]?decodeURIComponent(h[1]):''}catch(e){}
 if(h[0]==='c'&&f&&subjectBy(f))return{name:h[2]==='quiz'?'quiz':h[2]==='cards'&&subjectBy(f).weeks.length?'cards':'class',folder:f};
 if(h[0]==='shop')return{name:'shop',folder:f&&subjectBy(f)?f:null};
 if(h[0]==='review')return{name:'review'};
 if(h[0]==='progress')return{name:'goals'};
 if(h[0]==='settings')return{name:'settings'};
 return{name:'home'}}
function closeQuiz(){if(!Q)return;Q=null;
 /* the second half of a double tap on Done would land on the Classes tab underneath, so taps rest for a moment */
 document.body.style.pointerEvents='none';setTimeout(()=>{document.body.style.pointerEvents=''},350);
 HTM.classList.remove('qz','kbup');pageInert(false);if(GQ.length&&!gBusy)setTimeout(gNext,500);
 const q=$('.quiz:not(.closing)');if(q){q.classList.add('closing');q.inert=true;
  if(reduce.matches)q.remove();else q.animate([{transform:'none',opacity:1},ios()?{transform:'translateY(100%)',opacity:1}:{transform:'translateY(40px)',opacity:0}],{duration:ios()?300:180,easing:ios()?IOS:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.then(()=>q.remove(),()=>q.remove())}
 $('.confetti')?.remove();$('.mile')?.remove()}
/* every step of Back has a number (HD), kept in the browser's history: 0 is where the app was opened */
let HD=0,REP=false,SKIPR=0;
function countStep(){let s=history.state;if(!s||s.d==null){s=Object.assign({},s,{d:REP?HD:HD+1});history.replaceState(s,'')}HD=s.d;REP=false;if(!HD)TB.root=location.hash||'#/'}
const swapTo=h=>{REP=true;location.replace(h)};
function render(){
 const r=route();if(r.name!=='quiz')countStep();
 /* the phone's Back button in the middle of a practice asks first, like the X does */
 if(r.name!=='quiz'&&Q&&!Q.over&&Q.log.length&&!Q.leave){history.pushState(null,'',classHash(C.s)+'/quiz');const d=openSheet();if(d&&d._close)d._close();else askLeave();return}
 const wasQ=!!Q;if(r.name!=='quiz')closeQuiz();
 if(r.name==='quiz'){if(!Q){history.replaceState(history.state,'',classHash(subjectBy(r.folder)));render()}return}
 let dir=wasQ?'still':TB.jump?'tabin':DEPTH[r.name]<lastDepth?'back':'';TB.jump=false;lastDepth=DEPTH[r.name];
 /* the phone already slid the page by itself (the swipe from the edge): a second slide from us would look broken */
 if(dir==='back'&&NATIVE.skip())dir='swiped';
 DK=null;critterStop();
 ({home:rHome,goals:rGoals,settings:rSettings,shop:rShop,cards:d=>rCards(r,d),review:d=>rCards(r,d),class:d=>rClass(subjectBy(r.folder),d)})[r.name](dir);
 tbSync(r)}
addEventListener('hashchange',()=>{if(performance.now()<SKIPR){SKIPR=0;return}if(IDX)render()});
/* a swipe from the edge of the screen, or Back while a sheet is open */
const NATIVE={x:99,t:0,ua:false,skip(){const y=this.ua||this.x<30&&performance.now()-this.t<900;this.ua=false;return y}};
document.addEventListener('touchstart',e=>{NATIVE.x=e.touches[0]?Math.min(e.touches[0].clientX,innerWidth-e.touches[0].clientX):99;NATIVE.t=performance.now()},{passive:true,capture:true});
addEventListener('popstate',e=>{NATIVE.ua=e.hasUAVisualTransition===true;
 const d=openSheet();if(d&&d._close&&HERE!=null&&location.hash!==HERE){SKIPR=performance.now()+400;history.pushState({d:HD},'',HERE||'#/');d._close()}});
$('#back').addEventListener('click',()=>{const r=route(),up=PARENT[r.name];if(HD===0&&up)swapTo(up(r));else history.back()});

/* the top bar. "big" pages have a large title of their own; the small one takes over once that has scrolled away. k = a class color */
let TOPC='--bg';
function setBar({title,sub='',back=false,big=false,act='',k='',sky=false}){const b=$('#bar'),bk=$('#back');bk.hidden=!back;bk.setAttribute('aria-label',back===true||!back||HD>1||TB.root!=='#/'&&HD?'Back':'Back to '+back);b.className='bar'+(big?' big':'')+(back?'':' main');
 if(k)b.dataset.k=k;else delete b.dataset.k;const s=k&&subjectBy(k);b.style.setProperty('--sc',s?s.color:'');b.style.setProperty('--k',0);TOPC=k?'--c':sky?'--sky':'--bg';
 $('#title').innerHTML=`<b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;$('#title').setAttribute('aria-hidden',big);$('#acts').innerHTML=act;document.title=title+' - Study Guide';topColor()}
/* the strip behind the phone's clock takes the color of the top of the page */
function topColor(){const c=getComputedStyle($('#bar')).getPropertyValue(TOPC).trim(),m=$('#tcolor');if(c&&/^#/.test(c)&&m.content!==c)m.content=c}
/* --k tells how far the tall title has folded: 0 open, 1 closed */
let foldT=0;
function barSync(){const b=$('#bar'),v=$('#view'),t=$('.screen>.top',v),y=v.scrollTop;b.classList.toggle('solid',y>2);
 if(!t){b.classList.toggle('titled',!!$('.lt',v)&&y>40);return}
 const bh=b.offsetHeight,lt=$('.lt',t),end=t.classList.contains('hills')?t.offsetHeight-bh-14:t.offsetHeight-bh,k=Math.min(1,Math.max(0,y/Math.max(1,end)));
 if(!ios())t.style.setProperty('--k',k.toFixed(3));
 b.classList.toggle('titled',ios()?lt.getBoundingClientRect().bottom<b.getBoundingClientRect().bottom-8:k>.5);
 if(TOPC==='--sky'){const c=b.classList.contains('titled')?'--bg':'--sky';if(c!==TOPNOW){TOPNOW=c;const o=TOPC;TOPC=c;topColor();TOPC=o}}}
let TOPNOW='';
{let w=false,touch=false;const v=$('#view');
 v.addEventListener('scroll',()=>{if(!w){w=true;requestAnimationFrame(()=>{w=false;barSync()})}clearTimeout(foldT);foldT=setTimeout(foldSnap,140)},{passive:true});
 v.addEventListener('touchstart',()=>{touch=true},{passive:true});['touchend','touchcancel'].forEach(t=>v.addEventListener(t,()=>{touch=false;clearTimeout(foldT);foldT=setTimeout(foldSnap,160)},{passive:true}));
 /* Samsung: a title left half folded goes to the nearer end */
 function foldSnap(){if(ios()||touch)return;const t=$('.screen>.top',v);if(!t||innerHeight<580)return;const end=t.offsetHeight-$('#bar').offsetHeight-(t.classList.contains('hills')?14:0),y=v.scrollTop;
  if(y<4||y>=end-1||v.scrollHeight-v.clientHeight<end)return;v.scrollTo({top:y<end/2?0:end,behavior:reduce.matches?'auto':'smooth'})}}

/* puts a page on screen. Going back returns to where you were on that page, and every tab remembers its own place.
   dir: '' forward, back, tabin, still (no movement, same place), swiped (the phone moved it), open (a class opens with its own scene) */
function screen(html,dir,cls,k){const el=document.createElement('div'),v=$('#view');el.className='screen'+(cls?' '+cls:'');if(k){el.dataset.k=k;const s=subjectBy(k);if(s)el.style.setProperty('--sc',s.color)}el.innerHTML=html;
 if(HERE!=null)SCROLL[HERE]=v.scrollTop;const same=HERE===location.hash;HERE=location.hash;
 const old=v.querySelector('.screen'),st=v.scrollTop;ghostsOut();
 const move=old&&!same&&!reduce.matches&&(dir===''||dir==='back'||dir==='tabin');
 if(move)pageMove(v,old,el,dir,st);else{v.replaceChildren(el);if(reduce.matches&&!same)el.animate([{opacity:0},{opacity:1}],{duration:120})}
 v.scrollTop=dir===''||dir==='open'?0:SCROLL[HERE]||0;syncRadios(el);TOPNOW='';barSync();
 if(dir!=='still'){hold(dir==='tabin'?0:350);const h=$('h1',el);if(h){h.tabIndex=-1;if(!same)h.focus({preventScroll:true})}}
 return el}
function ghostsOut(){$$('.tabghost').forEach(g=>g.remove())}
/* the old page leaves while the new one comes in. Only opacity and transform move, so the phone's graphics chip does the work.
   iPhone: a push slides over from the right and the old page sinks back a little; tabs cross-fade.
   Samsung: the old page fades first, the new one fades in and settles; tabs also move a little toward the tapped tab. */
function pageMove(v,old,el,dir,st){const r=v.getBoundingClientRect(),gh=document.createElement('div'),I=ios(),done=()=>{gh.remove();el.classList.remove('moving')};
 gh.className='tabghost';gh.setAttribute('aria-hidden','true');gh.style.cssText=`top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px`;
 old.getAnimations().forEach(a=>a.cancel());old.style.transform=`translateY(${-st}px)`;old.inert=true;$$('[id]',old).forEach(x=>x.removeAttribute('id'));gh.append(old);v.replaceChildren(el);
 const go=(a,b,o)=>a.animate(b,Object.assign({fill:'backwards'},o));let end;
 if(dir==='tabin'){v.after(gh);const dx=TB.dx||1;
  if(I){go(gh,[{opacity:1},{opacity:0}],{duration:120,fill:'forwards'});end=go(el,[{opacity:0},{opacity:1}],{duration:160,delay:40})}
  else{go(gh,[{opacity:1},{opacity:0}],{duration:90,fill:'forwards'});end=go(el,[{opacity:0,transform:`translateX(${dx*16}px)`},{opacity:1,transform:'none'}],{duration:230,delay:50,easing:ONE})}}
 else if(I){const fwd=dir==='';['#back','#title','#acts'].forEach(q=>go($(q),[{opacity:0},{opacity:1}],{duration:200,delay:120}));(fwd?v.before(gh):v.after(gh));el.classList.add('moving');gh.classList.add('moving');const W=r.width;
  if(fwd){go(gh,[{transform:'none',filter:'none'},{transform:`translateX(${-W*.28}px)`}],{duration:380,easing:IOS,fill:'forwards'});end=go(el,[{transform:`translateX(${W}px)`},{transform:'none'}],{duration:380,easing:IOS})}
  else{go(gh,[{transform:'none'},{transform:`translateX(${W}px)`}],{duration:340,easing:IOS,fill:'forwards'});end=go(el,[{transform:`translateX(${-W*.28}px)`},{transform:'none'}],{duration:340,easing:IOS})}}
 else{v.after(gh);const fwd=dir==='';
  if(fwd){go(gh,[{opacity:1},{opacity:0}],{duration:90,fill:'forwards'});end=go(el,[{opacity:0,transform:'translateX(24px) scale(.98)'},{opacity:1,transform:'none'}],{duration:240,delay:60,easing:ONE})}
  else{go(gh,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.94)'}],{duration:130,easing:ONE,fill:'forwards'});end=go(el,[{opacity:0,transform:'scale(1.03)'},{opacity:1,transform:'none'}],{duration:240,delay:40,easing:ONE})}}
 end.finished.then(done,done)}

/* ---------- sheets: one way to open every pop-up ----------
   They use the browser's own <dialog>, so the page behind is locked, focus stays inside and goes back after,
   and Escape or the phone's Back closes the sheet instead of leaving the page.
   cls: '' a sheet, 'alert' a short question, 'choice' leaving a practice, 'big' a prize, 'menu' a small menu, 'tall' opens half way on iPhone */
function sheet({label,html,cls='',first,onclose}){const from=document.activeElement,d=document.createElement('dialog');d.className='dlg '+cls;d.setAttribute('aria-label',label);d.innerHTML=`<div class="dlg-c">${html}</div>`;document.body.append(d);
 let done=false;const c=d.querySelector('.dlg-c'),end=()=>{const t=$('#toast');if(d.contains(t))document.body.appendChild(t);$$('.gpop',d).forEach(g=>document.body.appendChild(g));d.remove();if(from&&from.isConnected&&from!==document.body)from.focus({preventScroll:true})};
 const close=v=>{if(done)return;done=true;if(!/menu/.test(cls))SND.play('sheetx');d.classList.add('out');if(onclose)onclose(v);setTimeout(()=>{if(d.open)d.close();end()},reduce.matches?0:240)};d._close=close;
 d.addEventListener('cancel',e=>{e.preventDefault();close()});d.addEventListener('close',()=>{if(!done){done=true;d.classList.add('out');if(onclose)onclose();end()}});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))close()});
 d.showModal();if(!/menu/.test(cls)){hold(200);SND.play('sheet')}const f=first&&d.querySelector(first);if(f)f.focus({preventScroll:true});else{c.scrollTop=0;c.tabIndex=-1;c.focus({preventScroll:true})}
 if(!/alert|big|choice|menu|rv|viewer/.test(cls))sheetPull(d,c,close,ios()&&/tall/.test(cls));
 return{el:d,close}}
/* iPhone: the sheet follows the finger. Long ones stop half way first; pull up for all of it, down to close. */
function sheetPull(d,c,close,tall){if(innerWidth>=640)return;const H=()=>c.offsetHeight;let half=tall&&H()>innerHeight*.7&&innerHeight>560,g=null;const rest=()=>half?H()-innerHeight*.56:0;
 const put=(y,ms)=>{const a=getComputedStyle(c).transform;c.style.animation='none';c.getAnimations().forEach(x=>x.cancel());c.style.transform=y?`translateY(${y}px)`:'';if(ms&&!reduce.matches)c.animate([{transform:a},{transform:y?`translateY(${y}px)`:'none'}],{duration:ms,easing:IOS})};
 if(half){c.style.overflow='hidden';c.style.animation='none';put(rest());if(!reduce.matches)c.animate([{transform:`translateY(${H()}px)`},{transform:`translateY(${rest()}px)`}],{duration:380,easing:IOS})}
 c.addEventListener('touchstart',e=>{if(e.target.closest('input'))return;g={y:e.touches[0].clientY,ly:e.touches[0].clientY,t:e.timeStamp,v:0,on:false,top:c.scrollTop}},{passive:true});
 c.addEventListener('touchmove',e=>{if(!g)return;const y=e.touches[0].clientY,dy=y-g.y;if(!g.on){if(Math.abs(dy)<6)return;if(!half&&(dy<0||c.scrollTop>0)){g=null;return}g.on=true}
  e.preventDefault();g.v=g.v*.5+(y-g.ly)/Math.max(1,e.timeStamp-g.t)*.5;g.ly=y;g.t=e.timeStamp;let p=rest()+dy;if(p<0)p*=.25;g.p=p;c.style.animation='none';c.style.transform=`translateY(${p}px)`},{passive:false});
 const up=()=>{if(!g)return;const z=g;g=null;if(!z.on)return;const h=H(),r=rest();
  if(half){if(z.v<-.4||z.p<r*.55){half=false;c.style.overflow='';return put(0,280)}if(z.v>.5||z.p>r+h*.16){c.style.transition='';return close()}return put(r,280)}
  if(z.v>.5||z.p>h*.25)return close();put(0,280)};
 c.addEventListener('touchend',up);c.addEventListener('touchcancel',up)}
/* a sheet with a title. iPhone closes it with an X or a pull; Samsung with a word at the bottom, near the thumb */
const sheetBody=(t,html)=>ios()?`<div class="dlg-h"><h2>${esc(t)}</h2><button class="ibtn" data-x aria-label="Close">${IC.close}</button></div>${html}`
 :`<div class="dlg-h"><h2>${esc(t)}</h2></div>${html}<div class="dlg-x"><button class="btn plain" data-x>Close</button></div>`;
const openSheet=()=>$('dialog[open]:not(.out)');
/* a small menu under its button. items: {t, ic, on (a checkbox or a picked line), go} */
function menu(btn,label,items){const S=sheet({label,cls:'menu',html:`<div role="menu">${items.map((x,i)=>`<button role="${x.on==null?'menuitem':x.radio?'menuitemradio':'menuitemcheckbox'}" ${x.on==null?'':`aria-checked="${x.on}"`} data-m="${i}"${x.id?` id="${x.id}"`:''}>${x.ic?x.ic:''}<span>${esc(x.t)}</span>${x.on==null?'':ios()?x.on?IC.check.replace('<svg','<svg width="20"'):'':`<i class="cbx">${IC.check}</i>`}</button>`).join('')}</div>`}),c=S.el.firstChild,b=btn.getBoundingClientRect();
 c.style.top=b.bottom+4+'px';if(b.left+b.width/2>innerWidth/2){c.style.right=Math.max(10,innerWidth-b.right)+'px';c.style.transformOrigin='100% 0'}else{c.style.left=Math.max(10,b.left)+'px';c.style.transformOrigin='0 0'}
 btn.setAttribute('aria-expanded',true);const L=$$('[data-m]',c);L[0].focus({preventScroll:true});
 c.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();L[(L.indexOf(document.activeElement)+k+L.length)%L.length].focus()});
 c.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(!m)return;const x=items[+m.dataset.m];if(x.on!=null&&!x.radio)m.setAttribute('aria-checked',!x.on);
  setTimeout(()=>{S.close();btn.setAttribute('aria-expanded',false);x.go()},x.on!=null&&!ios()?140:0)});
 S.el.addEventListener('close',()=>btn.setAttribute('aria-expanded',false));return S}

/* ---------- groups of choices: Tab reaches the picked one, the arrow keys move between them ---------- */
function syncRadios(root){$$('[role=radiogroup]',root).forEach(g=>{const o=$$('[role=radio]',g),on=o.find(x=>x.getAttribute('aria-checked')==='true')||o[0];o.forEach(x=>x.tabIndex=x===on?0:-1);if(g.classList.contains('seg'))segThumb(g,o,on)})}
/* iPhone: one paper thumb slides under the picked word */
function segThumb(g,o,on){let t=g.querySelector('.seg-th');if(!t){t=document.createElement('i');t.className='seg-th';g.prepend(t)}const n=o.length,i=Math.max(0,o.indexOf(on));t.style.width=`calc((100% - 4px)/${n})`;t.style.transform=`translateX(${i*100}%)`}
/* and it can be dragged across */
document.addEventListener('pointerdown',e=>{const g=ios()&&e.target.closest&&e.target.closest('.seg');if(!g||e.button>0||!e.target.closest('[aria-checked=true]'))return;const x0=e.clientX,o=$$('[role=radio]',g);let on=false,last=null;
 const mv=v=>{if(!on&&Math.abs(v.clientX-x0)<8)return;on=true;g.classList.add('drag');const r=g.getBoundingClientRect(),i=Math.min(o.length-1,Math.max(0,Math.floor((v.clientX-r.left)/r.width*o.length)));if(o[i]!==last){last=o[i];segThumb(g,o,last)}},
  up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);g.classList.remove('drag');if(on&&last&&last.getAttribute('aria-checked')!=='true')last.click();else if(on)syncRadios(g.parentNode)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)},{passive:true});
document.addEventListener('keydown',e=>{const o=e.target.closest&&e.target.closest('[role=radio]');if(!o)return;const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;
 const L=$$('[role=radio]',o.closest('[role=radiogroup]')).filter(x=>!x.disabled),n=L[(L.indexOf(o)+k+L.length)%L.length];e.preventDefault();e.stopPropagation();const q=[...n.attributes].find(a=>a.name.startsWith('data-'));n.click();
 (n.isConnected?n:$(`[${q.name}="${CSS.escape(q.value)}"]`))?.focus()});
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[role=radiogroup]');if(g)setTimeout(()=>syncRadios(document),0)});
/* Samsung: a ripple grows from the finger. It is only drawn on things that can be pressed, and never moves them */
document.addEventListener('pointerdown',e=>{if(ios()||reduce.matches||e.button>0)return;const b=e.target.closest&&e.target.closest('button,a.lrow,a.btn,a.ccard,summary');if(!b||b.disabled||b.closest('.critter,.dk-card,.tb-in,.pics,.mile')||b.matches('.critter,#petshow,.seg-th'))return;
 if(getComputedStyle(b).position==='static')b.style.position='relative';const r=b.getBoundingClientRect(),i=document.createElement('i');i.className='rip';i.innerHTML=`<b style="left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;--rs2:${Math.ceil(Math.hypot(r.width,r.height)/9)}"></b>`;b.append(i);
 const off=()=>{i.classList.add('off');setTimeout(()=>i.remove(),220);removeEventListener('pointerup',off);removeEventListener('pointercancel',off)};addEventListener('pointerup',off);addEventListener('pointercancel',off);setTimeout(off,900)},{passive:true});
