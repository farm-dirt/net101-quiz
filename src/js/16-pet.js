/* ---------- the class animal: it lives on a ledge at the top of the class page. It walks, naps, and reacts to a tap. ---------- */
const CRIT_LINES=['Hi. I live here now.','Pick a quiz. I\'ll judge quietly.','I\'m on break. Don\'t tell anyone.','Nice tap. Now tap Start.','Careful, I bite. Kidding. Mostly.','Do you mind? I was thinking.'];
const CRIT_ANNOY=['Okay, okay. I\'m moving.','Tap the Start button, not me.','I\'m not a button. Rude.'];
const CR={el:null,s:null,x:0,tm:0,n:0,last:0,bt:0,anim:null,drag:false};
function walkerSVG(s,as){const a=as||palArt(s.folder),f=a.fur||'#a39a90';
 return `<svg viewBox="0 -26 110 150" aria-hidden="true"><g class="bodyg">${a.back?`<g transform="translate(55 78)">${a.back}</g>`:''}<g transform="translate(${s.folder==='ipt101'?'16 -12':'-20 -14'})">${a.tail||''}</g><g class="lg lg1"><rect x="40" y="102" width="12" height="18" rx="6" fill="${f}" ${SK}/></g><g class="lg lg2"><rect x="58" y="102" width="12" height="18" rx="6" fill="${f}" ${SK}/></g>
 <ellipse cx="55" cy="80" rx="25" ry="27" fill="${f}" ${SK}/><ellipse cx="55" cy="86" rx="14" ry="15" fill="#fff" opacity=".3"/><ellipse cx="31" cy="80" rx="6" ry="11" fill="${f}" ${SK}/>
 <g transform="translate(0 13)"><g class="a-head">${a.head}</g></g>${a.hand?`<g transform="translate(84 88)">${a.hand}</g>`:''}<ellipse cx="79" cy="80" rx="6" ry="11" fill="${f}" ${SK}/><g class="a-zz" font-family="Georgia,serif" font-weight="700" fill="#6f6354"><text x="80" y="6" font-size="13">z</text><text x="89" y="-7" font-size="16">z</text><text x="98" y="-20" font-size="19">Z</text></g></g></svg>`}
const rnd=(a,b)=>a+Math.random()*Math.max(0,b-a);
/* the pet stands inside #ledge, a part of the page itself, so it scrolls with the page and never covers words */
const crMax=()=>{const L=$('#ledge');return L&&CR.el?Math.max(0,L.clientWidth-CR.el.offsetWidth):0};
function crPlace(x,y=0){CR.x=x;CR.el.style.transform=`translate(${x}px,${y}px)`}
function crSet(...c){const e=CR.el;if(e)['walk','sit','nap','look','joy','hop'].forEach(k=>e.classList.toggle(k,c.includes(k)))}
function crMove(tx,{hop=false,dur,y=0}={}){return new Promise(res=>{const e=CR.el;if(!e)return res();const fx=CR.x;if(Math.abs(tx-fx)>2)e.classList.toggle('l',tx<fx);
 if(reduce.matches){crPlace(tx);return res()}
 const T=(x,v)=>({transform:`translate(${x}px,${v}px)`}),d=dur||(hop?460:Math.max(500,Math.abs(tx-fx)/60*1000));
 crSet(hop?'hop':'walk');const a=e.animate(hop?[T(fx,y),{...T((fx+tx)/2,Math.min(y,0)-26),offset:.45},T(tx,0)]:[T(fx,0),T(tx,0)],{duration:d,easing:hop?'cubic-bezier(.3,.7,.4,1)':'linear'});CR.anim=a;
 const end=()=>{if(CR.anim===a)CR.anim=null;if(CR.el===e&&!CR.drag){crPlace(tx);crSet()}res()};a.finished.then(end,end)})}
function crBubble(t,ms=2400){const e=CR.el,L=$('#ledge');if(!e||!L)return;$('.cbub')?.remove();const b=document.createElement('div');b.className='cbub';b.setAttribute('role','status');b.textContent=t;L.appendChild(b);
 b.style.left=Math.min(Math.max(CR.x+e.offsetWidth/2-b.offsetWidth/2,0),Math.max(0,L.clientWidth-b.offsetWidth))+'px';clearTimeout(CR.bt);CR.bt=setTimeout(()=>b.remove(),ms)}
function critterStart(s){critterStop();const L=$('#ledge');if(!L)return;
 const e=document.createElement('button');e.className='critter';e.type='button';e.setAttribute('aria-label',`${petName(s.folder)}, the ${s.code} pet`);
 e.innerHTML=`<span class="cb">${walkerSVG(s)}</span>`;L.appendChild(e);CR.el=e;CR.s=s;crPlace(rnd(crMax()*.35,crMax()));critterDrag(e);
 e.addEventListener('keydown',v=>{if(v.key==='Enter'||v.key===' '){v.preventDefault();v.stopPropagation();critterTap()}});
 if(HTM.classList.contains('sleepy'))crSet('nap');crLoop()}
function critterStop(){clearTimeout(CR.tm);if(CR.anim)CR.anim.cancel();if(CR.el)CR.el.remove();$('.cbub')?.remove();CR.el=CR.s=CR.anim=null;CR.drag=false}
const crFree=e=>CR.el===e&&!CR.anim&&!CR.drag;
function crLoop(){clearTimeout(CR.tm);if(CR.el&&!reduce.matches)CR.tm=setTimeout(crAct,2600+Math.random()*4200)}
async function crAct(){const e=CR.el;if(!e)return;if(!crFree(e)||document.hidden||$('.cbub')||HTM.classList.contains('sleepy')||$('#view').scrollTop>200)return crLoop();
 const r=Math.random();
 if(r<.45)await crMove(rnd(0,crMax()));
 else if(r<.75){crSet('look');setTimeout(()=>{if(crFree(e))crSet()},1700)}
 else{crSet('sit');if(Math.random()<.3)crBubble(pick(CRIT_LINES));setTimeout(()=>{if(crFree(e))crSet()},3200)}
 crLoop()}
/* hold and drag: the pet hangs from your finger, then drops back on its ledge */
function critterDrag(e){let d=null;
 e.addEventListener('pointerdown',v=>{if(v.button>0||d)return;d={id:v.pointerId,x:v.clientX,y:v.clientY,x0:CR.x,on:false}});
 e.addEventListener('pointermove',v=>{if(!d||v.pointerId!==d.id)return;const dx=v.clientX-d.x,dy=v.clientY-d.y;
  if(!d.on){if(Math.hypot(dx,dy)<8)return;d.on=true;CR.drag=true;try{e.setPointerCapture(d.id)}catch(_){}if(CR.anim)CR.anim.cancel();$('.cbub')?.remove();e.classList.remove('l');crSet('joy');e.classList.add('held');SND.play('squeak')}
  poke();d.dy=dy;crPlace(d.x0+dx,dy)});
 const up=v=>{if(!d||v.pointerId!==d.id)return;const g=d;d=null;if(!g.on){if(v.type==='pointerup')critterTap();return}
  e.classList.remove('held');CR.drag=false;crMove(Math.min(Math.max(CR.x,0),crMax()),{hop:true,y:g.dy||0})};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
function critterTap(){const e=CR.el;if(!e||CR.anim)return;const now=Date.now();CR.n=now-CR.last<2500?CR.n+1:1;CR.last=now;poke();
 SND.play('squeak');const tk=wearOf(CR.s.folder).trick,done=()=>{if(crFree(e))crSet()};crSet('joy');
 if(tk)doTrick($('.cb svg',e),tk).then(done);else crMove(CR.x,{hop:true,dur:420}).then(done);
 crBubble(CR.n>=4?pick(CRIT_ANNOY):pick(CRIT_LINES))}
function critterNap(){if(CR.el&&!CR.drag){if(CR.anim)CR.anim.cancel();crSet('nap')}}
function critterWake(){const e=CR.el;if(e&&e.classList.contains('nap')){crSet('joy');setTimeout(()=>{if(crFree(e))crSet()},600)}}
addEventListener('resize',()=>{if(CR.el&&!CR.anim)crPlace(Math.min(CR.x,crMax()))});
