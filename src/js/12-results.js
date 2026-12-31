/* ---------- results ---------- */
function confetti(count=44,delay=.3){if(reduce.matches)return;$('.confetti')?.remove();const c=document.createElement('div');c.className='confetti';c.setAttribute('aria-hidden','true');
 const cols=['#b2412e','#c49a43','#5f8a3e','#3f6684','#e3d3b0','#8a7259'];
 c.innerHTML=Array.from({length:count},()=>`<i style="--x:${Math.random()*100}vw;--w:${6+Math.random()*8}px;--c:${pick(cols)};--d:${2.2+Math.random()*1.6}s;--dl:${delay+Math.random()*.6}s;--dx:${(Math.random()-.5)*160}px;--rot:${(Math.random()-.5)*900}deg"></i>`).join('');
 (openSheet()||document.body).appendChild(c);setTimeout(()=>c.remove(),5200)}
/* the first practice of the day: what it did for the streak, and what comes back tomorrow */
const DAYL=['The owl is pretending not to be proud.','The owl nodded. That is a lot, for an owl.','Somewhere, an exam just got nervous.','Your future self says thanks.'];
function dayLine(first){const n=streakInfo().n,d=nextDue(),t=d&&d.days===1?`${many(d.n,'term comes','terms come')} back tomorrow.`:'';if(!first&&!t)return'';
 return `<p class="rs rday">${first?`<b>Day ${n} of your streak.</b> ${bag('day',DAYL)} `:''}${t}</p>`}
function results(){
 Q.over=true;gHold=true;$('.mile')?.remove();gResultsPre();const L=Q.log,n=L.reduce((a,x)=>a+x.max,0),k=L.reduce((a,x)=>a+x.pts,0),pct=Math.round(k/n*100),miss=L.filter(x=>!x.ok),good=L.filter(x=>x.ok);
 const key=`best:${C.s.folder}:${Q.pr.wk}:${Q.mode}`,prev=store.get(key,null);if(!Q.pr.retry&&(prev==null||pct>prev))store.set(key,pct);
 const kinds=[...new Set(L.map(x=>x.k))],sum=(kd,f)=>L.filter(x=>x.k===kd).reduce((s,x)=>s+x[f],0),first=!streakInfo().today;markStudied();
 /* a type inside a mix or the long quiz also counts toward that type's best score, if it had at least 5 points */
 if(!Q.pr.retry&&Q.mode!=='miss')kinds.forEach(kd=>{const b=sum(kd,'max'),key2=`tbest:${C.s.folder}:${Q.pr.wk}:${kd}`,v=Math.round(sum(kd,'pts')/b*100);if(b>=5&&v>(store.get(key2,null)??-1))store.set(key2,v)});
 /* stamps and deliveries earned along the way are shown here, all together, instead of popping up over the questions */
 gResultsPost(pct,L.length);gHold=false;Q.told=0;const got=GQ.splice(0),B=Q.boss;
 const item=x=>{let t,d,yo='';
  if(x.k==='enum'){const e=C.enumBy[x.id];t=e.prompt;d=e.items.join(', ');if(!x.ok)yo=x.skipped?'You skipped this':`You got ${x.pts} of ${x.max}`}
  else{const T=C.by[x.id],o=x.f&&C.by[x.f];t=x.k==='tf'?`${T.term}: ${o?'false':'true'}`:T.term;d=o?`The meaning shown was for ${o.term}. ${T.term} means: ${T.def}`:T.def;if(!x.ok)yo=x.skipped?'You skipped this':x.given?`You ${x.k==='id'?'wrote':'picked'} ${x.given}`:'No answer'}
  return `<li><b>${esc(t)}</b>${yo?`<span class="yo">${esc(yo)}</span>`:''}<p>${esc(d)}</p></li>`};
 const best=Math.max(pct,prev??0),bestLine=Q.pr.retry?'':prev==null?'':pct>prev?`New best. It was ${prev}% before.`:`Your best is ${best}%.`;
 const head=B?(B.win?`${B.name} is beaten!`:`${B.name} got away`):pct===100?'Perfect score!':pct>=85?'Great work!':pct>=70?'Good job!':pct>=50?'Almost there':'Keep going';
 const line=B?(B.win?'Your weakest terms just got stronger.':B.hearts<=0?'You ran out of hearts. Practice the missed terms, then try again.':'You ran out of questions. A longer run of right answers hits harder.')
  :pct>=70?'':'The missed ones are below. Trying them again is how they stick.';
 /* one clear next step: the missed ones, then what is due, then a week that needs work, else done */
 const due=dueIds(C.s.folder).filter(id=>C.by[id]).length,weak=C.s.weeks.map(w=>[gMastery(C.s.folder,C.terms.filter(t=>t.week===w.week).map(t=>t.id)).pct,w.week]).filter(x=>x[0]<50&&'w'+x[1]!==Q.pr.wk).sort((a,b)=>a[0]-b[0])[0],I=ios();
 const main=miss.length?`<button type="button" class="btn" id="rretry">${miss.length===1?'Practice the one you missed':`Practice the ${miss.length} you missed`}</button>`:due?`<button type="button" class="btn" id="rrev">Review ${many(due,'term')}</button>`:weak?`<button type="button" class="btn" id="rweek" data-w="w${weak[1]}">Practice week ${weak[1]}</button>`:'';
 const doneB=cls=>`<button type="button" class="${cls}" id="rclass">Done</button>`;
 $('.quiz:not(.closing)').innerHTML=`<div class="qbody"><div class="res">${I&&main?`<div class="rtop">${doneB('ibtn txt')}</div>`:''}
 <section class="rhero env"><div class="rh-l"><h1 tabindex="-1">${esc(head)}</h1><p class="rs"><b>${k} of ${n}</b> right in ${esc(C.s.code)}, ${esc(Q.label.toLowerCase())}, ${esc(modeName(C.s,Q.mode).toLowerCase())}.${bestLine?' '+bestLine:''}</p>${line?`<p class="rs">${line}</p>`:''}${Q.xp?`<p class="xpc">+${Q.xp} XP</p>`:''}${dayLine(first)}</div>
 <div class="rh-r">${B?bossSVG(C.s.color):OWL}<span class="pm score pre${pct>=80?' done':''}" id="rpm"><b id="rpct" aria-label="${pct}%">0%</b><i>${shortDate()}</i></span></div></section>
 ${got.length?`<section class="list rearn" aria-label="You earned">${got.map(p=>earnHTML(p,true)).join('')}</section>`:''}
 ${miss.length?`<section class="card rlist"><h2>Study these</h2><ul>${miss.map(item).join('')}</ul></section>`:''}
 ${kinds.length>1?`<section class="card rparts"><h2>By question type</h2><dl class="scl">${kinds.map(kd=>{const a=sum(kd,'pts'),b=sum(kd,'max');return `<div><dt>${KIND[kd]}</dt><dd>${a} of ${b}</dd><span class="meter"><i style="--w:${a/b*100}%"></i></span></div>`}).join('')}</dl></section>`:''}
 ${good.length?`<details class="card rlist"${miss.length?'':' open'}><summary><h2>You got these</h2><span>${good.length}</span>${IC.chev}</summary><ul>${good.map(item).join('')}</ul></details>`:''}
 <button type="button" class="btn plain ragain" id="ragain">Try all of it again</button>
 </div></div><div class="rdock">${I||!main?(main||doneB('btn')):doneB('btn plain')+main}</div>`;
 $('#ragain').hidden=Q.mode==='miss';hold();$('.res h1').focus({preventScroll:true});xpChip();updCheck();
 const ow=$('.rhero .owl');mood(ow,pct>=70?'cheer':'happy');setTimeout(()=>mood(ow,'happy'),2600);
 /* the score counts up, then the postmark lands with its sound. Buttons work from the first moment */
 const el=$('#rpct'),pm=$('#rpm'),land=()=>{el.textContent=pct+'%';pm.classList.remove('pre');if(!reduce.matches)pm.classList.add('land');SND.play(pct>=50?'done':'low',pct);buzz(20);if(pct>=70)confetti(pct===100?60:36,.05)};
 if(reduce.matches||pct<40){el.textContent=pct+'%';if(reduce.matches)land();else setTimeout(land,420)}
 else{const t0=performance.now();let lastT=-1;
  (function tick(now){if(!el.isConnected)return;const p=Math.min(1,Math.max(0,(now-t0)/700)),v=Math.round(p*(2-p)*pct);el.textContent=v+'%';const st=Math.floor(v/10);if(st>lastT&&v>0){lastT=st;SND.play('tick',st)}if(p<1)requestAnimationFrame(tick);else land()})(t0)}
}
