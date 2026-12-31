/* ---------- progress page: the streak, told by the owl ---------- */
function streakHTML(){const st=streakInfo(),now=new Date(),dow=(now.getDay()+6)%7,mon=new Date(now);mon.setDate(now.getDate()-dow);
 const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],sv=store.get('savers',0);
 const wk=names.map((l,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const on=st.days.has(dayKey(d));
  return `<li class="${on?'on':''}${i===dow?' now':''}${i>dow?' next':''}"><span class="vh">${l}: ${on?'studied':i>dow?'not yet':'no study'}</span><span aria-hidden="true">${l.slice(0,3)}</span>${on?`<i class="ok" aria-hidden="true">${IC.check||''}</i>`:`<i aria-hidden="true">${d.getDate()}</i>`}</li>`}).join('');
 return `<section class="card stk" aria-label="Your streak"><div class="hello" id="hello">${OWL.replace('<span class="owl"','<span class="owl live" role="button" tabindex="0"').replace(' aria-hidden="true"',' aria-label="The owl. Tap it."')}<div class="sayslot"><div class="speech" id="say" aria-live="polite"><span>${esc(streakLine(st))}</span></div></div></div>
 <div class="stk-n"><h2>${st.n?`${st.n}-day streak`:'No streak yet'}</h2>${sv?`<span class="tag">${many(sv,'streak saver')}</span>`:''}</div><ul class="wk">${wk}</ul></section>`}
const streakLine=st=>st.today?'Done for today. Go be a person.':st.n?`${many(st.n,'day')} so far. Today is open whenever you are.`:st.days.size?'Welcome back. I kept your seat warm.':'Finish one practice and I will start counting.';

/* ---------- the owl: a popping bubble, tap moods, drag and toss, pop quiz ---------- */
const WITTY=['Bold of you to poke me instead of studying.','I\'m an owl, not a snooze button.','Fun fact: tapping me is not on the exam.','You could be three questions into a quiz by now.','Hoot. That\'s owl for "go study".','Five minutes of review beats five hours of panic.','I read your reviewers. Twice. Your move.','Cramming is a lifestyle. Not a good one, but a lifestyle.','Your future self called. They said "study".'];
const ANNOY=['Okay, that\'s enough poking.','Personal space. Look it up.','Do you poke your teachers like this too?','One more tap and I\'m telling Sir Diego.'];
const DIZZY=['Whoa. The room is spinning. Not me. The room.','I see three of you. All three should study.','My feathers are dizzy. Is that a thing? It is now.'];
const GRUMP=['Hmph. Not talking to you until you finish a quiz.','Silent treatment: activated.','Feathers ruffled. Go study.'];
const TOSS=['Wheee! ...I mean, how dare you.','Flight test passed. Now pass a quiz.','I can fly, you know. You didn\'t have to help.','Perfect landing. Now land a perfect score.'];
let owlT={n:0,last:0,cool:0,dragged:0};
/* the owl's paper keeps one size, so nothing under it moves. Long words get a little smaller instead */
function fitSay(){const b=$('#say'),h=b&&b.parentNode.clientHeight;if(!h)return;b.style.fontSize='';if(b.classList.contains('big'))return;let v=parseFloat(getComputedStyle(b).fontSize);while(b.scrollHeight>h&&v>12.5){v-=.5;b.style.fontSize=v+'px'}}
addEventListener('resize',fitSay);
function say(t,html){const b=$('#say');if(!b)return;b.classList.toggle('big',!!html);if(html)b.innerHTML=`<div>${t}</div>`;else{const x=document.createElement('span');x.textContent=t;b.replaceChildren(x)}fitSay();if(reduce.matches)return;b.classList.remove('popb');void b.offsetWidth;b.classList.add('popb')}
function addStars(o){const h=$('#hello');if(!h||h.querySelector('.dstars'))return;const st=document.createElement('div');st.className='dstars';
 st.innerHTML=[0,120,240].map(a=>`<i style="left:${29+29*Math.cos(a*Math.PI/180)}px;top:${7+9*Math.sin(a*Math.PI/180)}px">${STAR}</i>`).join('');
 st.style.left=(o.offsetLeft+o.offsetWidth/2-35)+'px';st.style.top=(o.offsetTop-4)+'px';h.appendChild(st)}
function owlTap(o){const now=Date.now();if(now-owlT.last>2600)owlT.n=0;owlT.last=now;const n=++owlT.n;
 clearTimeout(owlT.cool);owlT.cool=setTimeout(()=>{owlT.n=0;o.classList.remove('annoyed','dizzy','grumpy');$('.dstars')?.remove()},6000);
 if(n>=9){o.classList.remove('dizzy','annoyed');$('.dstars')?.remove();if(!o.classList.contains('grumpy')){o.classList.add('grumpy');SND.play('hmph');say(pick(GRUMP))}return}
 if(n>=6){o.classList.remove('annoyed');o.classList.add('dizzy');addStars(o);if(n===6){SND.play('dizzy');say(pick(DIZZY))}return}
 if(n>=3){o.classList.add('annoyed');SND.play('grr');say(pick(ANNOY));return}
 mood(o,pick(['happy','spin']),1100);SND.play('hoot');
 if(n===1&&Math.random()<.4)return quickQ(o);
 say(pick(WITTY))}
const QQ={};
async function quickQ(o){const subs=IDX.subjects.filter(x=>x.weeks.length);if(!subs.length)return say(pick(WITTY));const s=pick(subs);
 try{QQ[s.folder]=QQ[s.folder]||await loadClass(s)}catch(e){return say(pick(WITTY))}
 const d=QQ[s.folder],t=pick(d.terms);if(!t)return say(pick(WITTY));
 const same=d.terms.filter(x=>x.id!==t.id&&x.group===t.group),pool=shuf(same.length>=2?same:d.terms.filter(x=>x.id!==t.id)).slice(0,2);
 const ch=shuf([t,...pool]),m=String(t.def||t.gist||'').replace(/\s+/g,' ');
 QQ.cur={s,t};say(`<b>Pop quiz, ${esc(s.code)}.</b> Which term is “${esc(m.length>120?m.slice(0,117)+'...':m)}”<span class="qq">${ch.map(c=>`<button type="button" data-qq="${esc(c.id)}">${esc(c.term)}</button>`).join('')}</span>`,true)}
function answerQQ(b){const c=QQ.cur;if(!c||b.parentNode.dataset.done)return;b.parentNode.dataset.done=1;const ok=b.dataset.qq===c.t.id,o=$('.hello .owl');
 $$('[data-qq]').forEach(x=>{if(x.dataset.qq===c.t.id)x.classList.add('ok');else if(x===b)x.classList.add('no')});
 if(ok){SND.play('ok',1);mood(o,'spin',1100);giveXP(5);setTimeout(()=>say('Correct. +5 XP. Fine, you\'re smarter than you look.'),1300)}
 else{SND.play('bad');mood(o,'sad',1200);setTimeout(()=>say(`Nope. It's ${c.t.term}. Now you know.`),1500)}}
function setupOwl(o){let d=null;
 o.addEventListener('pointerdown',e=>{if(e.button>0)return;d={x0:e.clientX,y0:e.clientY,dx:0,dy:0,on:false,vx:0,vy:0,lt:performance.now(),lx:e.clientX,ly:e.clientY};try{o.setPointerCapture(e.pointerId)}catch(_){}});
 o.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0;if(!d.on&&Math.hypot(dx,dy)<9)return;
  if(!d.on){d.on=true;o.classList.add('flying');o.style.position='relative';o.style.zIndex=50;$('#view').style.zIndex=21;SND.play('flap')}
  const now=performance.now(),dt=Math.max(8,now-d.lt);d.vx=(e.clientX-d.lx)/dt*1000;d.vy=(e.clientY-d.ly)/dt*1000;d.lx=e.clientX;d.ly=e.clientY;d.lt=now;d.dx=dx;d.dy=dy;o.style.translate=`${dx}px ${dy}px`});
 const up=()=>{if(!d)return;const g=d;d=null;if(!g.on)return;owlT.dragged=Date.now();fling(o,g)};
 o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up)}
function fling(o,g){const r0=o.getBoundingClientRect();let x=g.dx,y=g.dy,vx=Math.max(-2600,Math.min(2600,g.vx)),vy=Math.max(-2600,Math.min(2600,g.vy));
 const bL=r0.left-x,bT=r0.top-y,w=r0.width,h=r0.height,t0=performance.now();let last=t0;if(Math.hypot(vx,vy)>450)SND.play('whee');
 const home=()=>{SND.play('flap');const a=o.animate([{translate:`${x}px ${y}px`},{translate:`${x*.45}px ${Math.min(y*.45,y*.45-50)}px`,offset:.5},{translate:'0px 0px'}],{duration:reduce.matches?1:720,easing:'cubic-bezier(.34,1.2,.64,1)'});
  const end=()=>{o.style.translate='';o.style.zIndex='';$('#view').style.zIndex='';o.classList.remove('flying');mood(o,'happy',900);say(pick(TOSS))};a.finished.then(end,end)};
 if(reduce.matches)return home();
 (function step(now){const dt=Math.min(.033,(now-last)/1000);last=now;vy+=2400*dt;x+=vx*dt;y+=vy*dt;const L=bL+x,T=bT+y;
  if(L<0){x=-bL;vx=-vx*.6}if(L+w>innerWidth){x=innerWidth-w-bL;vx=-vx*.6}if(T<0){y=-bT;vy=-vy*.6}if(T+h>innerHeight){y=innerHeight-h-bT;vy=-vy*.5;vx*=.85}
  o.style.translate=`${x}px ${y}px`;if(now-t0<1200&&(Math.abs(vx)+Math.abs(vy)>80||now-t0<250))requestAnimationFrame(step);else home()})(last)}

