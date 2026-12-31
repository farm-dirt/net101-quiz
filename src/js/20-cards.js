/* ---------- swipe cards: every card is the class animal itself. Its coat, belly and paws come from the animal. ---------- */
const enc=s=>`url('data:image/svg+xml,${encodeURIComponent(s).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29')}')`,tile=(w,h,b)=>enc(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`);
const D='#2b1f16';
const SKIN={
 net101:()=>tile(44,32,`<g fill="none" stroke="${D}" stroke-opacity=".3" stroke-width="1.8"><path d="M0 0a22 15 0 0044 0M-22 16a22 15 0 0044 0M22 16a22 15 0 0044 0"/></g><g fill="#fff" fill-opacity=".16"><ellipse cx="22" cy="7" rx="12" ry="5"/><ellipse cx="0" cy="23" rx="12" ry="5"/><ellipse cx="44" cy="23" rx="12" ry="5"/></g>`),
 cc105:()=>tile(84,84,`<g stroke="${D}" stroke-opacity=".24" stroke-width="2" stroke-linecap="round" fill="none"><path d="M8 12q4 5 2 11M30 6q4 5 2 11M70 22q4 5 2 11M12 56q4 5 2 11M44 72q4 5 2 8M56 8q3 4 1 8"/></g><g transform="translate(44 40) rotate(18)"><path d="M-8-3q0 15 8 17 8-2 8-17z" fill="#e0b06a" fill-opacity=".85"/><path d="M-10-3q0-8 10-8t10 8z" fill="${D}" fill-opacity=".5"/><path d="M0-11v-4" stroke="${D}" stroke-opacity=".5" stroke-width="2.4"/></g>`),
 ipt101:()=>tile(30,30,`<path d="M0 15L15 0l15 15-15 15z" fill="#000" fill-opacity=".1" stroke="${D}" stroke-opacity=".5" stroke-width="1.6"/><path d="M8 15l7-7 7 7" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.6"/>`),
 'gec-sts':()=>tile(30,44,`<g fill="#5e4e3e" stroke="${D}" stroke-opacity=".5" stroke-width="1"><path d="M3 20L8 1l5 19zM18 42l5-19 5 19z"/></g><g fill="#cdb996"><path d="M6.5 7L8 1l1.5 6zM21.5 29l1.5-6 1.5 6z"/></g>`),
 'gec-cworld':()=>tile(60,104,`<g fill="#000" fill-opacity=".13" stroke="${D}" stroke-opacity=".45" stroke-width="2.2" stroke-linejoin="round"><path d="M30 3l26 15v32L30 65 4 50V18z"/><path d="M0 55l26 15v34M60 55L34 70v34M0 0"/></g><path d="M30 15l15 9v19l-15 9-15-9V24z" fill="#fff" fill-opacity=".12"/>`),
 'gec-art':()=>tile(130,120,`<g fill="${D}" fill-opacity=".3"><path d="M0 12q30-8 46 4-18 4-46 6zM130 40q-32-8-50 4 20 6 50 6zM0 76q26-6 40 4-16 4-40 6zM130 100q-26-8-42 2 16 6 42 6z"/></g><g fill="#fff3dc" fill-opacity=".5" transform="translate(66 78) rotate(-14)"><ellipse rx="8" ry="6.5"/><circle cx="-9" cy="-8" r="3"/><circle cx="-3" cy="-11" r="3"/><circle cx="4" cy="-11" r="3"/><circle cx="10" cy="-8" r="3"/></g><circle cx="86" cy="18" r="6" fill="#4a6f9c" fill-opacity=".7"/><circle cx="96" cy="26" r="3" fill="#4a6f9c" fill-opacity=".7"/><circle cx="24" cy="50" r="5" fill="#b2412e" fill-opacity=".7"/><circle cx="32" cy="44" r="2.5" fill="#b2412e" fill-opacity=".7"/>`),
 'pathfit-4':()=>tile(110,110,`<g fill="${D}" fill-opacity=".17"><ellipse cx="22" cy="20" rx="5" ry="11"/><ellipse cx="38" cy="20" rx="5" ry="11"/><circle cx="26" cy="40" r="3.5"/><circle cx="34" cy="46" r="3.5"/></g><g transform="translate(78 78) rotate(28)"><path d="M-7-10q7-5 14 0L0 20z" fill="#e0853f" fill-opacity=".9"/><path d="M0-11q-9-8-7-14 7 4 7 12 0-9 5-14 4 8-5 16z" fill="#5f8a3e" fill-opacity=".9"/><path d="M-4-2h5M0 6h4" stroke="${D}" stroke-opacity=".35" stroke-width="1.5"/></g>`),
 _:()=>tile(90,90,`<g transform="translate(40 40)"><path d="M-18 8L16-10q6 6 4 18z" fill="#f0c765" fill-opacity=".9"/><circle cx="-2" cy="3" r="3" fill="${D}" fill-opacity=".3"/><circle cx="9" cy="-2" r="2.5" fill="${D}" fill-opacity=".3"/></g><g stroke="${D}" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"><path d="M8 10l3 7M74 14l3 7M14 70l3 7M72 72l3 7"/></g>`)};
/* the little drawing in the corners of each belly, and the line an animal would say */
const MARK={
 net101:`<path d="M2 24L38 4 28 36 18 27l-4 8-2-10z" fill="#fbf6ea" ${SK}/><path d="M12 25L38 4 18 27" fill="none" stroke="${KL}" stroke-width="1.3"/><path d="M1 34q5-3 8 0M3 39q4-2 7 0" stroke="#4a6f9c" stroke-width="1.8" fill="none"/>`,
 cc105:`<g transform="translate(20 18)"><path d="M-11-2q0 18 11 22 11-4 11-22z" fill="#d9a05a" ${SK}/><path d="M-13-2q0-11 13-11t13 11z" fill="#7a5236" ${SK}/><path d="M0-13v-5" stroke="${KL}" stroke-width="2.6"/></g>`,
 ipt101:`<g transform="translate(20 22)"><rect x="-16" y="-8" width="32" height="16" rx="8" fill="#b98a55" ${SK}/><ellipse cx="11" rx="6" ry="8" fill="#e6c794" ${SK}/><ellipse cx="11" rx="2.8" ry="4" fill="none" stroke="#8d6a35" stroke-width="1.3"/><path d="M-11-3h12M-9 3h9" stroke="#7a5236" stroke-width="1.5"/></g>`,
 'gec-sts':`<g fill="rgba(180,215,230,.6)" stroke="#8a6420" stroke-width="2.6"><circle cx="17" cy="17" r="11"/><path d="M25 25l11 11" stroke-width="5" stroke-linecap="round"/></g><path d="M11 14q3-5 8-5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
 'gec-cworld':`<g transform="translate(20 20)"><circle r="15" fill="#9cbdd2" ${SK}/><path d="M-13-6q8-6 12 0t-4 8-8-2zM2 4q8-3 10 2-3 7-8 6zM3-13q6 0 8 4l-6 2z" fill="#86a374" stroke="${KL}" stroke-width="1"/></g>`,
 'gec-art':`<path d="M20 4C9 4 2 11 2 20s7 15 14 15c5 0 3-5 4-7 2-3 7-1 12-2 5-2 6-6 6-9C38 9 30 4 20 4z" fill="#e6c794" ${SK}/><circle cx="12" cy="15" r="3.2" fill="#b2412e"/><circle cx="20" cy="11" r="3.2" fill="#f0c765"/><circle cx="29" cy="14" r="3.2" fill="#4a6f9c"/><circle cx="10" cy="24" r="3.2" fill="#5f8a3e"/>`,
 'pathfit-4':`<g transform="translate(18 20) rotate(24)"><path d="M-7-8q7-5 14 0L0 22z" fill="#e0853f" ${SK}/><path d="M0-9q-9-6-7-13 7 3 7 11 0-9 5-13 4 8-5 15z" fill="#5f8a3e" ${SK}/><path d="M-5 0h5M0 8h4" stroke="${KL}" stroke-width="1.3"/></g>`,
 _:`<path d="M3 30L34 8q5 8 3 22z" fill="#f0c765" ${SK}/><circle cx="18" cy="25" r="3" fill="#c99a33"/><circle cx="29" cy="20" r="3" fill="#c99a33"/>`};
const SKSZ={cc105:'58px',ipt101:'26px','gec-art':'98px','pathfit-4':'70px',_:'56px'};
const BODY={'gec-sts':'#8d7861'};
/* arms that hold the belly letter: wings, flippers or paws */
function arm(f,fur){const p={net101:`<path d="M30 4C10 14 2 44 10 76q10 4 16-6 8 4 12-8 4-30-8-58z" fill="${fur}" ${SK}/><path d="M12 60q8 2 14-4M11 48q10 2 18-5M14 36q9 1 16-5" stroke="${KL}" stroke-width="1.5" fill="none"/>`,
  'gec-cworld':`<path d="M34 6C8 12-2 48 8 78q16-2 24-24 6-20 2-48z" fill="${fur}" ${SK}/><g fill="${D}" opacity=".2"><circle cx="22" cy="28" r="4"/><circle cx="15" cy="44" r="4.5"/><circle cx="24" cy="50" r="3"/><circle cx="13" cy="62" r="3"/></g>`}[f];
 return `<svg viewBox="0 0 44 84" aria-hidden="true">${p||`<path d="M34 4C14 10 4 36 8 62q2 16 16 16t15-16q3-30-5-58z" fill="${fur}" ${SK}/><path d="M17 77v-8M24 79v-9M31 77v-8" stroke="${KL}" stroke-width="1.6" stroke-linecap="round"/>`}</svg>`}
function cardHTML({s,t},flip){const f=SKIN[s.folder]?s.folder:'_',w=wearOf(s.folder),a=dress(s.folder,w),body=w.coat?a.fur:BODY[f]||a.fur,foot=`<svg viewBox="0 0 120 26" aria-hidden="true"><g fill="${a.fur}" ${SK}><rect x="10" y="-14" width="38" height="36" rx="16"/><rect x="72" y="-14" width="38" height="36" rx="16"/></g><path d="M22 21v-7M31 22v-8M84 21v-7M93 22v-8" stroke="${KL}" stroke-width="1.6" stroke-linecap="round"/></svg>`;
 const face=(side,inner)=>`<div class="dk-face ${side}"><svg class="dk-tail t-${f}" viewBox="0 -24 110 164" aria-hidden="true">${a.back?`<g transform="translate(55 70) scale(1.3)">${a.back}</g>`:''}${a.tail}</svg><span class="dk-foot">${foot}</span><div class="dk-body" style="background-color:${body};background-image:${SKIN[f]()};background-size:${SKSZ[f]||'auto'}"></div><div class="dk-belly">${inner}</div><span class="dk-arm l">${arm(f,a.fur)}</span><span class="dk-arm r">${arm(f,a.fur)}</span><svg class="dk-head" viewBox="14 -34 82 96" aria-hidden="true">${a.head}</svg></div>`;
 const mk=`<svg class="mk" viewBox="0 0 40 42" aria-hidden="true">${MARK[f]}</svg>`,top=`<div class="dk-tp"><span class="pmk"><b>W${t.week}</b></span><span class="cd">${esc(s.code)}</span>${stamp(s)}</div>`;
 const term=`${top}<div class="dk-tx"><b class="tm" style="--lw:${Math.max(...t.term.split(/[\s-]+/).map(w=>w.length+.6*(w.match(/[mwA-Z]/g)||[]).length))}">${esc(t.term)}</b></div><div class="dk-ft">${mk}<span>Tap to flip</span>${mk}</div>`,im=(t.img||[])[0],
  def=`${top}<div class="dk-tx"><small>${esc(t.term)}</small><p>${esc(t.def)}</p>${im?`<img src="${esc(im.src)}" alt="${esc(im.alt)}">`:''}</div><div class="dk-ft">${mk}<span>Did you know it?</span>${mk}</div>`,
  q=`${top}<div class="dk-tx"><p>${esc(t.def)}</p></div><div class="dk-ft">${mk}<span>Which term is it?</span>${mk}</div>`;
 return `<div class="dk-flip">${flip?face('front',q)+face('back',def):face('front',term)+face('back',def)}</div><span class="dk-st yes">I know this</span><span class="dk-st no">Not yet</span>`}
let DK=null;
async function rCards(r,dir){const s=r.folder?subjectBy(r.folder):null;
 setBar({title:s?'Cards':'Review',sub:s?s.code:'Terms due today',back:s?s.code:false});
 const el=screen(`<h1 class="vh">${s?`Swipe cards, ${esc(s.code)}`:'Review'}</h1><div class="deck"></div>`,dir,'full'),host=el.lastChild;DK=null;setTimeout(()=>{if(!host.firstChild)host.innerHTML=loadingHTML('Getting your cards...')},300);
 const empty=(sc,h,p,b,go)=>{host.innerHTML=emptyHTML(sc,h,p,b);$('.btn',host).onclick=go};
 let list=[];try{if(s){const d=await loadClass(s);srsClean(s.folder,d.by);const wk=store.get('prefs:'+s.folder,{}).wk||'all',m=store.get('srs:'+s.folder,{}),now=dayNo();let T=d.terms.filter(t=>wk==='all'||'w'+t.week===wk);if(!T.length)T=d.terms;
   const rank=t=>{const e=m[t.id];return !e?1:e[1]<=now?0:1+e[1]-now};list=shuf(T).sort((x,y)=>rank(x)-rank(y)).slice(0,20).map(t=>({s,t}))}
  else for(const x of IDX.subjects){if(!x.weeks.length||!dueIds(x.folder).length)continue;const d=await loadClass(x);srsClean(x.folder,d.by);dueIds(x.folder).forEach(id=>list.push({s:x,t:d.by[id]}))}}
 catch(e){if(el.isConnected)empty('lost','The cards did not load','Connect to the internet once so your lessons can be saved on this device.','Try again',()=>rCards(r,'still'));return}
 if(!el.isConnected)return;
 if(!list.length){const n=nextDue();empty('mailbox','Nothing to review today',n?`${many(n.n,'term comes','terms come')} back ${inDays(n.days)}.`:'Do a practice or swipe some cards first. The terms you meet come back here right before you would forget them.','Pick a class',()=>tabEl('home').click());
  /* no dead end: a deck from any class, right here */
  if(!s){el.classList.remove('full');host.insertAdjacentHTML('beforeend',`<section class="sec anyway"><h2 class="sec-h">Swipe a deck anyway</h2><div class="list">${IDX.subjects.filter(x=>x.weeks.length).map(x=>`<a class="lrow" href="${classHash(x)}/cards" data-deck="${esc(x.folder)}"><span class="li">${palHead(x)}</span><span class="lt-t"><b>${esc(x.code)}</b><small>${many(x.weeks.reduce((a,w)=>a+w.count,0),'term')}</small></span>${IC.chev}</a>`).join('')}</div></section>`)}return}
 const all=list.length;list=shuf(list).slice(0,s?20:25);
 DK={s,host,q:list,n:list.length,done:0,first:0,miss:new Set(),hist:[],xp:0,left:all-list.length,flip:store.get('cardflip',0),busy:false};
 host.innerHTML=`<div class="dk-bar"><span class="meter" role="progressbar" aria-label="Cards done" aria-valuemin="0" aria-valuemax="${list.length}"><i></i></span><b id="dkn"></b></div><div class="dk-zone" id="dkz"></div><div class="dk-btns"><button class="btn quiet" id="dkno">Not yet</button><button class="ibtn" id="dkun" aria-label="Undo the last card">${IC.undo}</button><button class="btn" id="dkyes">I know this</button></div>`;
 const turn=()=>{if(!DK||DK.busy)return;DK.flip=DK.flip?0:1;store.set('cardflip',DK.flip);dkDraw()};
 /* which side comes first: a word with arrows on iPhone, a box to tick in the menu on Samsung */
 $('#acts').innerHTML=ios()?`<button class="ibtn txt" id="dkmenu" aria-haspopup="menu"></button>`:`<button class="ibtn" id="dkmenu" aria-label="More options" aria-haspopup="menu">${IC.dots}</button>`;
 $('#dkmenu').onclick=()=>{if(!DK||DK.busy)return;menu($('#dkmenu'),'Card options',ios()?[{t:'Term first',on:!DK.flip,radio:true,id:'dkterm',go:()=>DK&&DK.flip&&turn()},{t:'Meaning first',on:!!DK.flip,radio:true,id:'dkmean',go:()=>DK&&!DK.flip&&turn()}]:[{t:'Show meaning first',on:!!DK.flip,id:'dkswap',go:turn},{t:'Settings',go:()=>{location.hash='#/settings'}}])};
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!DK)return;if(b.id==='dkyes')dkGo(true);else if(b.id==='dkno')dkGo(false);else if(b.id==='dkun')dkUndo()});
 dkDraw(true)}
function dkInfo(){const K=DK,m=$('.dk-bar .meter'),w=$('#dkmenu');$('#dkn').textContent=`${K.done} of ${K.n}`;m.firstChild.style.setProperty('--w',K.done/K.n*100+'%');m.setAttribute('aria-valuenow',K.done);$('#dkun').disabled=!K.hist.length;
 if(ios()&&w){w.innerHTML=(K.flip?'Meaning first':'Term first')+IC.updown;w.setAttribute('aria-label',`Showing the ${K.flip?'meaning':'term'} first. Change.`)}}
function dkDraw(first){const z=$('#dkz');if(!z||!DK)return;dkInfo();z.replaceChildren();
 DK.q.slice(0,3).reverse().forEach((c,i,a)=>{const k=a.length-1-i,e=document.createElement('div');e.className='dk-card'+(k?' under u'+k:'');if(k)e.setAttribute('aria-hidden','true');e.innerHTML=cardHTML(c,DK.flip);z.appendChild(e);if(!k)dkTop(e,first)})}
function dkFit(e){$$('.dk-tx',e).forEach(x=>{const t=x.querySelector('.tm,p');if(!t)return;let v=parseFloat(getComputedStyle(t).fontSize);while((x.scrollHeight>x.clientHeight+1||t.scrollWidth>t.clientWidth+1)&&v>14){v-=1;t.style.fontSize=v+'px'}})}
function dkTop(e,first){DK.top=e;DK.up=false;dkFit(e);const im=e.querySelector('img');if(im)im.addEventListener('load',()=>dkFit(e));
 const b=e.querySelector('.front');e.setAttribute('role','button');e.setAttribute('tabindex','0');dkSay();
 if(!reduce.matches)$$('.dk-head',b).forEach(h=>h.animate([{transform:'translate(-50%,60%) scale(.8)'},{transform:'translate(-50%,0)'}],{duration:first?520:340,delay:first?180:0,fill:'backwards',easing:'cubic-bezier(.34,1.4,.64,1)'}));
 let d=null;const mv=(x,y)=>{e.style.transform=`translate(${x}px,${y*.35}px) rotate(${Math.max(-14,Math.min(14,x/18))}deg)`;const k=Math.min(1,Math.max(0,(Math.abs(x)-24)/72));e.querySelector('.yes').style.opacity=x>0?k:0;e.querySelector('.no').style.opacity=x<0?k:0};
 e.addEventListener('pointerdown',v=>{if(v.button>0||DK.busy||v.pointerType!=='mouse'&&(v.clientX<24||v.clientX>innerWidth-24))return;d={id:v.pointerId,x:v.clientX,y:v.clientY,on:false,lx:v.clientX,lt:v.timeStamp,vx:0}});
 e.addEventListener('pointermove',v=>{if(!d||v.pointerId!==d.id)return;const x=v.clientX-d.x,y=v.clientY-d.y;if(!d.on){if(Math.abs(x)<9||Math.abs(x)<Math.abs(y))return;d.on=true;e.classList.add('drag');try{e.setPointerCapture(d.id)}catch(_){}}
  const dt=Math.max(1,v.timeStamp-d.lt);d.vx=d.vx*.6+(v.clientX-d.lx)/dt*.4;d.lx=v.clientX;d.lt=v.timeStamp;mv(x,y)});
 const up=v=>{if(!d||v.pointerId!==d.id)return;const g=d,x=v.clientX-g.x;d=null;e.classList.remove('drag');
  if(!g.on){if(v.type==='pointerup'&&Math.hypot(x,v.clientY-g.y)<9)dkFlip();return}
  if(v.type==='pointerup'&&(Math.abs(x)>Math.min(110,innerWidth*.24)||Math.abs(g.vx)>.55&&Math.sign(g.vx)===Math.sign(x)))return dkGo(x>0);
  mv(0,0);e.style.transform=''};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
/* what a screen reader says: only the side that is showing */
function dkSay(){const K=DK,{t}=K.q[0],back=K.up;K.top.setAttribute('aria-label',(back?`${t.term}. ${t.def}`:K.flip?`Which term is it? ${t.def}`:t.term)+(back?'':' Tap to flip.'))}
function dkFlip(){if(!DK||DK.busy||!DK.top)return;DK.up=!DK.up;DK.top.classList.toggle('up',DK.up);dkSay();SND.play('flip')}
function dkGo(ok){const K=DK;if(!K||K.busy||!K.q.length)return;K.busy=true;const c=K.q[0],k='srs:'+c.s.folder,key=c.s.folder+':'+c.t.id,m=store.get(k,{});
 const h={q:K.q.slice(),e:m[c.t.id],k,id:c.t.id,done:K.done,first:K.first,miss:new Set(K.miss),xp:0};
 if(ok){if(!K.miss.has(key)){K.first++;if(srsNote(c.s.folder,c.t.id,true)){h.xp=3;K.xp+=3;giveXP(3)}}K.q.shift();K.done++}
 else{if(!K.miss.has(key))srsNote(c.s.folder,c.t.id,false);K.miss.add(key);K.q.shift();K.q.splice(Math.min(4,K.q.length),0,c)}
 K.hist.push(h);gCard(ok);const e=K.top;e.querySelector(ok?'.yes':'.no').style.opacity=1;SND.play(ok?'know':'notyet');buzz(ok?10:6);
 const next=()=>{K.busy=false;if(DK!==K||!K.host.isConnected)return;if(!K.q.length)return dkEnd();dkDraw()};
 if(reduce.matches)return next();
 const T=e.style.transform||'none',X=(innerWidth/2+e.offsetWidth)*(ok?1:-1);
 $$('.dk-card.under',K.host).forEach(u=>u.classList.add('rise'));
 e.animate([{transform:T},{transform:`translate(${X}px,30px) rotate(${ok?20:-20}deg)`}],{duration:T==='none'?380:260,easing:'cubic-bezier(.4,0,.8,.6)',fill:'forwards'}).finished.then(next,next)}
function dkUndo(){const K=DK;if(!K||K.busy||!K.hist.length)return;const h=K.hist.pop(),m=store.get(h.k,{});if(h.e)m[h.id]=h.e;else delete m[h.id];store.set(h.k,m);if(h.xp){giveXP(-h.xp);K.xp-=h.xp}
 gCard(false,-1);SND.play('undo');Object.assign(K,{q:h.q,done:h.done,first:h.first,miss:h.miss});dkDraw();if(!reduce.matches)K.top.animate([{transform:'translateY(-40px) scale(.94)',opacity:.2},{transform:'none',opacity:1}],{duration:280,easing:'ease-out'})}
function dkEnd(){const K=DK;gHold=true;DK=null;markStudied();const s=K.s||pick(K.hist).q[0].s,w=wearOf(s.folder),m=K.miss.size,again=K.s||K.left>0,bonus=K.s?0:store.get('srday','')!==dayKey()?15:0;
 if(bonus){store.set('srday',dayKey());giveXP(bonus)}const xp=K.xp+bonus;gDeckEnd();gHold=false;const got=GQ.splice(0);$('#acts').innerHTML='';hold();
 K.host.innerHTML=`<div class="dk-end"><div class="card"><div class="dk-room">${roomSVG(w.room)}<span class="pt">${walkerSVG(s)}</span></div><h1 tabindex="-1">${m?'Deck done!':'You knew them all!'}</h1>
 <p>You knew ${K.first} of ${K.n} on the first try. ${m?`${m===1?'The other one comes':`The other ${m} come`} back tomorrow.`:'They come back later, so you keep them.'}</p>${xp?`<p><span class="xpc">+${xp} XP</span></p>`:''}
 <div class="dlg-b">${again?`<button class="btn" id="dkag">${K.s?'Another deck':`Review ${K.left} more`}</button>`:''}<button class="btn${again?' quiet':''}" id="dkbk">${K.s?'Back to '+esc(K.s.code):'Done'}</button></div></div>${got.length?`<section class="list rearn" aria-label="You earned">${got.map(p=>earnHTML(p,true)).join('')}</section>`:''}</div>`;
 K.host.parentNode.classList.remove('full');$('.screen>h1.vh')?.remove();$('.dk-end h1').focus({preventScroll:true});
 SND.play('done',100);if(!m)confetti();setTimeout(()=>doTrick($('.dk-room .pt'),w.trick),500);
 const sk=$('.dk-end [data-sack]');if(sk)sk.onclick=()=>gSackRow(sk);const ag=$('#dkag');if(ag)ag.onclick=()=>rCards(route(),'');$('#dkbk').onclick=()=>K.s?$('#back').click():tabEl('home').click()}
document.addEventListener('keydown',e=>{if(!DK||openSheet()||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
 if(k==='ArrowRight'){e.preventDefault();dkGo(true)}else if(k==='ArrowLeft'){e.preventDefault();dkGo(false)}else if(k==='z'||k==='u')dkUndo();
 else if((k===' '||k==='Enter')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();dkFlip()}});
addEventListener('resize',()=>{if(DK&&DK.top&&!DK.busy){$$('.tm,.dk-tx p',DK.top).forEach(x=>x.style.fontSize='');dkFit(DK.top)}});

