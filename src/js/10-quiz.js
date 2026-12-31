/* ---------- quiz ---------- */
/* a mode is "long", "miss", or one or more types joined with +, like "mc+tf" */
const KINDS=['mc','id','enum','tf'],kindsOf=m=>KINDS.filter(k=>String(m).split('+').includes(k));
const modeName=(s,m)=>{if(m==='boss')return'Boss round';if(m==='long')return s.quiz?s.quiz.name:'Long quiz';if(m==='miss')return'My mistakes';const a=kindsOf(m);return a.length===4?'All four types':a.map((k,i)=>i?KIND[k].toLowerCase():KIND[k]).join(' + ')||'Practice'};
/* a mix: one total shared evenly, each term used once before any comes back as another type, then everything shuffled */
function mixItems(ks,pool,epool,n){const tk=ks.filter(k=>k!=='enum'),out=[],hasE=ks.includes('enum');
 let total=n==='all'?pool.length+(hasE?epool.length:0):n,ne=hasE?(n==='all'?epool.length:Math.min(epool.length,Math.round(total/ks.length))):0;
 shuf(epool).slice(0,ne).forEach(e=>out.push({k:'enum',id:e.id}));
 const use={},seen=new Set(),order=shuf(tk);
 for(let i=0;i<total-ne;i++){const k=order[i%order.length],free=shuf(pool.filter(t=>!seen.has(k+t.id)));if(!free.length)continue;
  const t=free.reduce((a,b)=>(use[b.id]||0)<(use[a.id]||0)?b:a);use[t.id]=(use[t.id]||0)+1;seen.add(k+t.id);out.push(k==='tf'?makeTF(t,pool):{k,id:t.id})}
 return shuf(out)}
function makeTF(t,pool){if(Math.random()<.5)return{k:'tf',id:t.id,f:null};
 const same=pool.filter(o=>o.id!==t.id&&o.group===t.group&&o.week===t.week),any=pool.filter(o=>o.id!==t.id);
 const o=pick(same.length?same:any);return o?{k:'tf',id:t.id,f:o.id}:{k:'tf',id:t.id,f:null}}
function pickEnums(list,n){const out=[];let pts=0;for(const e of shuf(list)){if(pts+e.items.length<=n){out.push(e);pts+=e.items.length}}
 if(pts<n-1){const rest=list.filter(e=>!out.includes(e)).sort((a,b)=>Math.abs(pts+a.items.length-n)-Math.abs(pts+b.items.length-n));if(rest[0]&&pts+rest[0].items.length-n<=3)out.push(rest[0])}
 return out}
function buildItems(pr){
 if(pr.mode==='boss')return{pool:C.terms,items:bossItems()};
 const pool=C.terms.filter(t=>pr.wk==='all'||'w'+t.week===pr.wk),epool=C.enums.filter(e=>pr.wk==='all'||'w'+e.week===pr.wk);
 const lim=a=>pr.n==='all'?a:a.slice(0,pr.n);
 if(pr.mode==='long'){const out=[];C.s.quiz.parts.forEach(([k,n],p)=>{
   let part=k==='enum'?pickEnums(epool,n).map(e=>({k:'enum',id:e.id})):shuf(pool).slice(0,n).map(t=>k==='tf'?makeTF(t,pool):{k,id:t.id});
   part.forEach(x=>x.part=p);out.push(...part)});return{pool,items:out}}
 const ks=kindsOf(pr.mode);if(ks.length>1)return{pool,items:mixItems(ks,pool,epool,pr.n)};
 if(pr.mode==='enum')return{pool,items:lim(shuf(epool)).map(e=>({k:'enum',id:e.id}))};
 if(pr.mode==='miss'){const m=store.get('miss:'+C.s.folder,{});return{pool:C.terms,items:lim(shuf(Object.keys(m)).map(key=>{const[k,id]=key.split(':');if(k==='enum')return C.enumBy[id]?{k:'enum',id}:null;if(!C.by[id])return null;return k==='tf'?makeTF(C.by[id],C.terms):{k,id}}).filter(Boolean))}}
 return{pool,items:lim(shuf(pool)).map(t=>pr.mode==='tf'?makeTF(t,pool):{k:pr.mode,id:t.id})}}
function startQuiz(pr,only,inPlace){
 const b=buildItems(pr),items=only?only.map(x=>Object.assign({},x)):b.items;
 if(!items.length)return toast('No questions for this choice yet.');
 Q={pr,pool:b.pool,items,i:0,log:[],cur:null,mode:pr.mode,streak:0,xp:0,label:pr.wk==='all'?(C.s.weeks.length>1?'All weeks':'Whole reviewer'):'Week '+pr.wk.slice(1)};
 if(!inPlace)history.pushState(null,'',classHash(C.s)+'/quiz');if(!only&&pr.mode!=='boss')store.set('last:'+C.s.folder,{wk:pr.wk,mode:pr.mode,n:pr.n});
 lastDepth=DEPTH.quiz;
 const q=document.createElement('div');q.className='quiz'+(inPlace?' again':'');q.setAttribute('role','main');
 q.innerHTML=`<div class="qtop"><button class="ibtn" id="qx" aria-label="Stop practice">${IC.close}</button><div class="meter prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${items.length}"><i id="pg"></i></div><span class="qn" id="qn"></span><span class="tag streak" id="stk" hidden></span></div>
 <div class="qbody" id="qb"></div>
 <div class="qfoot" id="qf"><div class="in" id="qctl"><button class="btn plain" id="skip">Skip</button><button class="btn" id="chk" disabled>Check</button></div><div class="sheet" id="sheet" role="status"></div></div>`;
 document.body.appendChild(q);if(pr.mode==='boss'&&!only)bossStart(q);critterStop();HTM.classList.add('qz');pageInert(true);
 q.addEventListener('click',onQuizClick);
 q.addEventListener('input',e=>{if(!Q||Q.cur.done)return;const it=Q.items[Q.i];
  if(e.target.id==='ans')Q.cur.given=e.target.value;
  else if(e.target.classList.contains('en'))Q.cur.entries=$$('.en').map(x=>x.value);
  else return;
  $('#chk').disabled=!(it.k==='enum'?Q.cur.entries.some(v=>v.trim()):Q.cur.given.trim())});
 q.addEventListener('submit',e=>{e.preventDefault();if(Q&&!Q.cur.done&&Q.cur.given.trim())check()});
 q.addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.classList.contains('en'))return;e.preventDefault();e.stopPropagation();
  const ins=$$('.en'),k=ins.indexOf(e.target);if(k<ins.length-1)ins[k+1].focus({preventScroll:true});else if(!$('#chk').disabled)check()});
 smoothBoxes(q);
 ask(true);
}
/* while a practice is open, the page under it cannot be reached with Tab or by a screen reader */
function pageInert(on){['#view','#bar','#tabbar'].forEach(x=>$(x).inert=on)}
function pickOpts(t){
 const others=Q.pool.filter(o=>o.id!==t.id),rest=C.terms.filter(o=>o.id!==t.id&&!others.includes(o));
 const seen=new Set([norm(t.term)]),out=[t];
 for(const o of[...shuf(others.filter(o=>o.group===t.group)),...shuf(others.filter(o=>o.group!==t.group)),...shuf(rest)]){if(out.length>=4)break;const n=norm(o.term);if(seen.has(n))continue;seen.add(n);out.push(o)}
 return shuf(out).map(o=>o.id)}
function maskDef(t){let d=esc(t.def);for(const w of new Set([t.key,t.term].filter(Boolean))){const re=new RegExp('\\b'+esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','gi');d=d.replace(re,'<span class="blank" aria-label="blank"></span>')}return d}
function pics(t,when){const im=(t.img||[]).filter(p=>(p.when||'question')===when);return im.length?`<div class="pics">${im.map(p=>`<button type="button" data-zoom="${esc(p.src)}" aria-label="Enlarge picture: ${esc(p.alt)}"><img src="${esc(p.src)}" alt="${esc(p.alt)}"></button>`).join('')}</div>`:''}
function setStreak(bump){const s=$('#stk');if(!s)return;s.hidden=Q.streak<2;s.innerHTML=`${STAR}${Q.streak}<span class="vh"> right in a row</span>`;if(bump&&Q.streak>1&&!reduce.matches)s.animate([{transform:'scale(1.25)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.34,1.3,.64,1)'})}
function partLabel(it){const p=C.s.quiz.parts[it.part];return `Part ${it.part+1} of ${C.s.quiz.parts.length}: ${KIND[p[0]].toLowerCase()}`}
const progress=n=>{const p=$('#pg');p.style.setProperty('--w',Math.max(n/Q.items.length*100,2)+'%');p.parentNode.setAttribute('aria-valuenow',n)};
async function ask(first){
 const it=Q.items[Q.i],n=Q.items.length;Q.cur={opts:null,sel:null,given:'',entries:[],done:false};$('.mile')?.remove();
 progress(Q.i);$('#qn').textContent=`${Q.i+1} of ${n}`;
 const sh=$('#sheet');sh.classList.remove('show');
 const old=$('#qb .qin');if(old&&!first){old.classList.add('leave');await wait(130)}
 if(!Q)return;
 let week,head,body,extra='';
 if(it.k==='enum'){const e=C.enumBy[it.id];week=e.week;
  head=`<h2 class="qh">${esc(e.prompt)}</h2><p class="qask">One answer in each box${e.ordered?', in the right order':', in any order'}. Small spelling slips are okay.</p>`;
  body=`<div class="enums">${e.items.map((_,k)=>`<label class="enrow"><span class="k" aria-hidden="true">${k+1}</span><input class="en ans" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${k<e.items.length-1?'next':'done'}" aria-label="Answer ${k+1} of ${e.items.length}"></label>`).join('')}</div>`}
 else{const t=C.by[it.id];week=t.week;
  if(it.k==='tf'){const sd=C.by[it.f||it.id];
   head=`<p class="qask">True or false? This is the meaning of <b>${esc(t.term)}</b>:</p><h2 class="qdef">${it.f?maskDef(sd):esc(sd.def)}</h2>`;
   body=`<div class="opts two" role="group" aria-label="True or false"><button type="button" class="opt tfb" data-tf="1"><span>True</span><kbd class="kbd">T</kbd></button><button type="button" class="opt tfb" data-tf="0"><span>False</span><kbd class="kbd">F</kbd></button></div>`}
  else{head=`<p class="qask">${it.k==='mc'?'Which term means this?':'What is the term for this?'}</p><h2 class="qdef">${maskDef(t)}</h2>`;extra=pics(t,'question');
   if(it.k==='mc'){Q.cur.opts=pickOpts(t);body=`<div class="opts" role="group" aria-label="Choices">${Q.cur.opts.map((o,k)=>`<button type="button" class="opt" data-o="${esc(o)}"><span>${esc(C.by[o].term)}</span><kbd class="kbd">${k+1}</kbd></button>`).join('')}</div>`}
   else body='<form id="idf" autocomplete="off"><input class="ans" id="ans" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Type the term" aria-label="Your answer"><p class="note">Small spelling slips are okay.</p></form>'}}
 const tapped=it.k==='mc'||it.k==='tf';
 $('#qb').innerHTML=`<div class="qin${tapped?' tap':''}${first?'':' go'}"><div class="qq-t"><p class="qlabel">${Q.mode==='long'?esc(partLabel(it)):`Week ${week}`}</p>${head}${extra}</div>${body}</div>`;
 $('#qb').scrollTop=0;sh.className='sheet';sh.innerHTML='';
 $('#chk').hidden=tapped;$('#qctl').classList.toggle('solo',tapped);
 $('#qctl').inert=false;$('#qctl').style.visibility='';$('#chk').disabled=true;
 if(!first&&Q.mode==='long'&&Q.items[Q.i-1].part!==it.part)SND.play('chirp');
 if(!tapped)setTimeout(()=>{const a=$('#ans')||$('.en');if(a&&!$('.quiz .ans:focus'))a.focus({preventScroll:true})},first?400:80);
 else{const h=$('.qin h2');h.tabIndex=-1;h.focus({preventScroll:true})}
}
/* answer boxes: the phone's own jump to a tapped box is switched off, and we glide there instead.
   When the keyboard opens, the quiz moves into the space above it, so the question and the buttons stay on screen. */
const VV=window.visualViewport,kbOpen=()=>!!VV&&innerHeight-VV.height>120;
function glideTo(el){const b=$('#qb');if(!b||!el)return;const R=b.getBoundingClientRect(),t=(el.closest('.enrow')||el).getBoundingClientRect(),next=el.closest('.enrow')?.nextElementSibling,
  bottom=(next?next.getBoundingClientRect().bottom:t.bottom)+14,top=t.top-14;let d=0;if(bottom>R.bottom)d=bottom-R.bottom;if(top-d<R.top)d=top-R.top;if(Math.abs(d)<2)return;
 if(reduce.matches){b.scrollTop+=d;return}
 const from=b.scrollTop,to=Math.max(0,Math.min(b.scrollHeight-b.clientHeight,from+d)),t0=performance.now(),id=glideTo.id=(glideTo.id||0)+1;
 (function step(n){if(id!==glideTo.id)return;const k=Math.min(1,(n-t0)/320),e=1-Math.pow(1-k,3);b.scrollTop=from+(to-from)*e;if(k<1)requestAnimationFrame(step)})(t0)}
function fitKeyboard(){const q=$('.quiz:not(.closing)');if(!q||!VV)return;const open=kbOpen()&&Q&&!Q.over,f=$('#qf'),was=f&&f.getBoundingClientRect().top;
 if(!open&&!q.style.paddingBottom)return;
 HTM.classList.toggle('kbup',open);q.style.paddingTop=open?VV.offsetTop+'px':'';q.style.paddingBottom=open?Math.max(0,innerHeight-VV.offsetTop-VV.height)+'px':'';
 if(f&&!reduce.matches){const d=was-f.getBoundingClientRect().top;if(Math.abs(d)>24)f.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:260,easing:IOS})}
 const a=document.activeElement;if(open&&a&&a.classList.contains('ans'))glideTo(a)}
if(VV){VV.addEventListener('resize',fitKeyboard);VV.addEventListener('scroll',fitKeyboard)}
function smoothBoxes(q){let touch=false;
 q.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
 q.addEventListener('mousedown',e=>{const row=e.target.closest('.enrow'),a=e.target.closest('.ans')||(row&&row.querySelector('.ans'));if(!touch||!a||a.readOnly)return;
  const here=document.activeElement===a;if(here&&(kbOpen()||a.value))return; // already typing here: let the phone place the cursor
  e.preventDefault();if(here)a.blur();a.focus({preventScroll:true});const n=a.value.length;try{a.setSelectionRange(n,n)}catch(_){}});
 q.addEventListener('click',e=>{if(touch&&e.target.closest('.enrow')&&!e.target.closest('.ans'))e.preventDefault()});
 q.addEventListener('focusin',e=>{if(e.target.classList.contains('ans'))glideTo(e.target)})}
function burst(el,color){if(reduce.matches)return;const r=el.getBoundingClientRect();
 for(let i=0;i<12;i++){const s=document.createElement('i');s.className='spark';const a=Math.PI*2*i/12+Math.random()*.4,d=50+Math.random()*50;
  s.style.cssText=`--x:${30+Math.random()*(r.width-60)}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d*.6}px;--c:${pick([color,'var(--gold)','var(--green)'])}`;el.appendChild(s);setTimeout(()=>s.remove(),800)}}
function celebrate(el,streak){if(reduce.matches||!el)return;const host=el.tagName==='INPUT'?el.parentNode:el;
 if(streak%2){burst(host,'var(--green)');return}
 const r=host.getBoundingClientRect();for(let k=0;k<6;k++){const s=document.createElement('i');s.className='fstar';s.innerHTML=STAR;s.style.cssText=`--x:${20+Math.random()*(r.width-40)}px;--dx:${(Math.random()-.5)*50}px;--rot:${(Math.random()-.5)*120}deg;--dl:${k*45}ms`;host.appendChild(s);setTimeout(()=>s.remove(),1300)}}
function checkTyped(t,ans){const a=norm(ans);if(!a)return{ok:false};
 for(const o of C.terms)if(o.id!==t.id&&C.forms.get(o.id).has(a))return{ok:false,other:o};
 const f=C.forms.get(t.id);if(f.has(a))return{ok:true,exact:true};
 for(const x of f)if(lev(a,x)<=tol(x))return{ok:true,exact:false};
 for(const o of C.terms)if(o.id!==t.id)for(const x of C.forms.get(o.id))if(lev(a,x)<=tol(x))return{ok:false,other:o};
 return{ok:false}}
/* enumeration: each typed answer can match one list item; order matters only for ordered lists */
const iforms=(e,k)=>{const it=e.items[k],f=new Set([norm(it)]);for(const a of(e.accept||{})[it]||[])f.add(norm(a));for(const x of[...f])if(x.length>4)f.add(x.endsWith('s')?x.slice(0,-1):x+'s');f.delete('');return f};
function gradeEnum(e,entries){const used=new Set(),hit=entries.map(()=>-1),F=e.items.map((_,k)=>iforms(e,k));
 const tryMatch=(i,test)=>{const a=norm(entries[i]);if(!a||hit[i]>=0)return;const ks=e.ordered?[i]:e.items.map((_,k)=>k);for(const k of ks){if(used.has(k)||k>=e.items.length)continue;if(test(a,F[k],k)){hit[i]=k;used.add(k);return}}};
 const passes=[(a,f)=>f.has(a),(a,f)=>[...f].some(x=>lev(a,x)<=tol(x)),(a,f)=>[...f].some(x=>x.length>=3&&(a.startsWith(x)||a.endsWith(x)))];
 for(const p of passes)entries.forEach((_,i)=>tryMatch(i,p));
 return{hit,pts:used.size,missed:e.items.filter((_,k)=>!used.has(k))}}
function whyEntry(v,e){const a=norm(v);
 for(const o of C.terms)if(C.forms.get(o.id).has(a))return `<p><b>${esc(v)}</b> ${esc(o.gist)}. It is not part of this list.</p>`;
 for(const o of C.enums)if(o.id!==e.id&&o.items.some((_,k)=>iforms(o,k).has(a)))return `<p><b>${esc(v)}</b> belongs to a different list: "${esc(o.prompt)}"</p>`;
 if(e.ordered&&e.items.some((_,k)=>iforms(e,k).has(a)))return `<p><b>${esc(v)}</b> is on this list, but in a different place. The order matters here.</p>`;
 return `<p><b>${esc(v)}</b> is not on this list.</p>`}
const markOpt=(b,cls)=>{b.disabled=true;b.classList.add(cls);if(cls!=='dim')b.insertAdjacentHTML('beforeend',`<i class="mk">${cls==='ok'?IC.check:IC.cross}</i>`)};
function check(skipped){
 const c=Q.cur;if(c.done)return;const xp0=Q.xp,it=Q.items[Q.i],last=Q.i+1>=Q.items.length;let ok=false,exact=true,other=null,pts=0,max=1,why='',target=null,g=null;
 if(it.k==='enum'){const e=C.enumBy[it.id];max=e.items.length;g=gradeEnum(e,skipped?[]:c.entries);pts=g.pts;ok=pts===max;
  $$('.en').forEach((x,i)=>{x.readOnly=true;x.blur();if(x.value.trim())x.classList.add(g.hit[i]>=0?'ok':'bad')});target=$('.enums');
  Q.log.push({k:'enum',id:it.id,ok,pts,max,entries:c.entries.slice(),missed:g.missed,skipped:!!skipped});
  const wrong=c.entries.map((v,i)=>v.trim()&&g.hit[i]<0?whyEntry(v.trim(),e):'').filter(Boolean).join('');
  why=ok?`<p>All ${max}: ${e.items.map(esc).join(', ')}.</p>`
   :skipped?duel('',du(1,'The full list',`${max} answers`,`<p>${e.items.map(esc).join(', ')}</p>`))
   :duel(du(0,'You missed',`${g.missed.length} of ${max}`,`<p>${g.missed.map(esc).join(', ')}</p>`),du(1,'The full list',`You got ${pts}`,`<p>${e.items.map(esc).join(', ')}</p>`),wrong?`<div class="diff"><b>Why your other answers are wrong</b>${wrong}</div>`:'')}
 else{const t=C.by[it.id];
  if(it.k==='tf'){const truth=!it.f;ok=!skipped&&c.sel===truth;const o=it.f?C.by[it.f]:null;
   $$('.tfb').forEach(b=>{const v=b.dataset.tf==='1';markOpt(b,v===truth?'ok':v===c.sel?'bad':'dim')});target=$$('.tfb').find(b=>(b.dataset.tf==='1')===truth);
   const pair=o&&C.pairs[[t.id,o.id].sort().join('|')];
   const right=du(1,skipped?'The answer':'Right answer',truth?'True':'False',truth?`<p>The meaning fits <b>${esc(t.term)}</b>: it ${esc(t.gist)}.</p>`:`<p><b>${esc(t.term)}</b> really means: ${esc(t.def)}</p>`);
   Q.log.push({k:'tf',id:it.id,f:it.f,ok,pts:ok?1:0,max:1,given:skipped?'':c.sel?'True':'False',skipped:!!skipped});
   why=ok?(truth?`<p>True. This is what <b>${esc(t.term)}</b> means.</p>`:`<p>False. That meaning belongs to <b>${esc(o.term)}</b>, which ${esc(o.gist)}.</p><p><b>${esc(t.term)}</b> really means: ${esc(t.def)}</p>`)
    :duel(skipped?'':du(0,'You said',truth?'False':'True',truth?`<p>But nothing is wrong with this meaning.</p>`:`<p>But the meaning shown is for <b>${esc(o.term)}</b>, not <b>${esc(t.term)}</b>.</p>`),right,pair&&!skipped?`<div class="diff"><b>The difference</b><p>${esc(pair)}</p></div>`:'')}
  else{
   if(skipped)ok=false;else if(it.k==='mc'){ok=c.sel===t.id;other=ok?null:C.by[c.sel]}else{const r=checkTyped(t,c.given);ok=r.ok;exact=r.exact!==false;other=r.other||null}
   Q.log.push({k:it.k,id:t.id,ok,pts:ok?1:0,max:1,given:it.k==='mc'?(c.sel?C.by[c.sel].term:''):c.given,skipped:!!skipped});
   if(it.k==='mc'){$$('.opt').forEach(b=>{const o=b.dataset.o;markOpt(b,o===t.id?'ok':o===c.sel?'bad':'dim')});target=$$('.opt').find(b=>b.dataset.o===t.id)}
   else{const i=$('#ans');i.readOnly=true;i.blur();i.classList.add(ok?'ok':'bad');target=i}
   why=ok?`${exact?'':`<p><b>Accepted, but watch the spelling: ${esc(t.term)}</b></p>`}<p><b>${esc(t.term)}</b>: ${esc(t.def)}</p>${pics(t,'after')}`
    :`${wrongTerm(t,other,{given:c.given,skipped:!!skipped},it.k)}${pics(t,'after')}`}}
 Object.assign(c,{done:true,ok,skipped:!!skipped});const gp=gPre(it);noteMiss(it,ok);if(it.k!=='enum')srsNote(C.s.folder,it.id,ok);
 Q.streak=ok?Q.streak+1:0;setStreak(ok);const gb=gAns(it,ok,gp,Q.streak);
 const mile=ok&&(Q.streak===3||Q.streak===5||Q.streak===10||(Q.streak>10&&Q.streak%5===0));
 const gain=(it.k==='enum'?pts*2:ok?(it.k==='id'?15:10):0)+(mile?(Q.streak>=10?20:Q.streak>=5?10:5):0)+gb;
 if(gain)addXP(gain);
 if(ok){buzz(12);SND.play('ok',Q.streak);celebrate(target,Q.streak)}else{buzz(pts?12:28);if(!skipped)SND.play('bad')}
 /* three in a row is said in the answer panel. The full-screen scenes start at five, so they stay special. */
 if(mile&&Q.streak>=5)setTimeout(milestone,420,Q.streak);
 progress(Q.i+1);
 const sh=$('#sheet'),gx=Q.xp-xp0,title=ok?pick(PRAISE):skipped?'Skipped':pts?`${pts} of ${max} right`:'Not quite';
 sh.className='sheet '+(ok?'ok':'bad');
 sh.innerHTML=`<div class="in"><div class="head"><span class="badge">${ok?IC.check:IC.cross}</span><h3>${title}</h3>${mile?`<span class="tag">${STAR}${Q.streak} in a row</span>`:''}${gx>0?`<span class="xpg">+${gx} XP</span>`:''}</div><div class="body">${why}</div><div class="acts"><button type="button" class="btn" id="cont"><span>${last?'See results':'Continue'}</span><kbd class="kbd">Enter</kbd></button></div></div>`;
 sh.scrollTop=0;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{sh.classList.add('show')}));
 $('#qctl').inert=true;$('#qctl').style.visibility='hidden';if(Q.boss)bossHit(ok,it.k);
 setTimeout(()=>{const b=$('#cont');if(b)b.focus({preventScroll:true})},reduce.matches?0:380);
}
function addXP(n){Q.xp+=n;store.set('xp',xpTotal()+n);setTimeout(()=>SND.play('xp'),180)}
