/* ---------- results ---------- */
function confetti(count=44,delay=.3){if(reduce.matches)return;$('.confetti')?.remove();const c=document.createElement('div');c.className='confetti';c.setAttribute('aria-hidden','true');
 const cols=['#b2412e','#c49a43','#5f8a3e','#3f6684','#e3d3b0','#8a7259'];
 c.innerHTML=Array.from({length:count},()=>`<i style="--x:${Math.random()*100}vw;--w:${6+Math.random()*8}px;--c:${pick(cols)};--d:${2.2+Math.random()*1.6}s;--dl:${delay+Math.random()*.6}s;--dx:${(Math.random()-.5)*160}px;--rot:${(Math.random()-.5)*900}deg"></i>`).join('');
 (openSheet()||document.body).appendChild(c);setTimeout(()=>c.remove(),5200)}
function results(){
 Q.over=true;$('.mile')?.remove();gResultsPre();const L=Q.log,n=L.reduce((a,x)=>a+x.max,0),k=L.reduce((a,x)=>a+x.pts,0),pct=Math.round(k/n*100),miss=L.filter(x=>!x.ok),good=L.filter(x=>x.ok);
 const key=`best:${C.s.folder}:${Q.pr.wk}:${Q.mode}`,prev=store.get(key,null);if(!Q.pr.retry&&(prev==null||pct>prev))store.set(key,pct);
 const kinds=[...new Set(L.map(x=>x.k))],sum=(kd,f)=>L.filter(x=>x.k===kd).reduce((s,x)=>s+x[f],0);markStudied();
 /* a type inside a mix or the long quiz also counts toward that type's best score, if it had at least 5 points */
 if(!Q.pr.retry&&Q.mode!=='miss')kinds.forEach(kd=>{const b=sum(kd,'max'),key2=`tbest:${C.s.folder}:${Q.pr.wk}:${kd}`,v=Math.round(sum(kd,'pts')/b*100);if(b>=5&&v>(store.get(key2,null)??-1))store.set(key2,v)});
 /* stamps and deliveries earned along the way are shown here, all together, instead of popping up over the questions */
 gHold=true;gResultsPost(pct,L.length);gHold=false;const got=GQ.splice(0),B=Q.boss;
 const item=x=>{let t,d,yo='';
  if(x.k==='enum'){const e=C.enumBy[x.id];t=e.prompt;d=e.items.join(', ');if(!x.ok)yo=x.skipped?'You skipped this.':`You got ${x.pts} of ${x.max}. Missed: ${x.missed.join(', ')}`}
  else{const T=C.by[x.id],o=x.f&&C.by[x.f];t=x.k==='tf'?`${T.term}: ${o?'false':'true'}`:T.term;d=o?`The meaning shown was for ${o.term}. ${T.term} means: ${T.def}`:T.def;if(!x.ok)yo=x.skipped?'You skipped this.':x.given?`You answered: ${x.given}`:'No answer'}
  return `<li><b>${esc(t)}</b><p>${esc(d)}</p>${yo?`<p class="yo">${esc(yo)}</p>`:''}</li>`};
 const best=Math.max(pct,prev??0),bestLine=Q.pr.retry?'':prev==null?'':pct>prev?`New best. It was ${prev}% before.`:`Your best is ${best}%.`;
 const head=B?(B.win?`${B.name} is beaten!`:`${B.name} got away`):pct===100?'Perfect score!':pct>=85?'Great work!':pct>=70?'Good job!':pct>=50?'Almost there':'Keep going';
 const line=B?(B.win?'Your weakest terms just got stronger.':B.hearts<=0?'You ran out of hearts. Practice the missed terms, then try again.':'You ran out of questions. A longer run of right answers hits harder.')
  :pct>=70?'':'Go over the missed ones below, then try them again. That is how they stick.';
 $('.quiz:not(.closing)').innerHTML=`<div class="qbody"><div class="res">
 <div class="hero">${B?bossSVG(C.s.color):OWL}<div class="ring"><svg viewBox="0 0 160 160" aria-hidden="true"><circle class="bg" cx="80" cy="80" r="70"/><circle class="fg${pct<70?' gold':''}" id="rfg" cx="80" cy="80" r="70"/></svg><b id="rpct" aria-label="${pct}%">0%</b></div></div>
 <h1 tabindex="-1">${esc(head)}</h1><p class="rs"><b>${k} of ${n}</b> right in ${esc(C.s.code)}, ${esc(Q.label.toLowerCase())}, ${esc(modeName(C.s,Q.mode).toLowerCase())}.${bestLine?' '+bestLine:''}</p>${line?`<p class="rs">${line}</p>`:''}
 ${Q.xp?`<p><span class="xpc">+${Q.xp} XP</span></p>`:''}
 ${got.length?`<section class="list rearn" aria-label="You earned">${got.map(earnHTML).join('')}</section>`:''}
 <div class="racts">${miss.length?`<button type="button" class="btn" id="rretry">Practice the ${miss.length} missed</button>`:''}<div class="r2"><button type="button" class="btn ${miss.length?'quiet':''}" id="ragain">Try again</button><button type="button" class="btn quiet" id="rclass">Done</button></div></div>
 ${kinds.length>1?`<section class="card rparts"><h2>By question type</h2><dl class="scl">${kinds.map(kd=>{const a=sum(kd,'pts'),b=sum(kd,'max');return `<div><dt>${KIND[kd]}</dt><dd>${a} of ${b}</dd><span class="meter${a/b>=.7?'':' gold'}"><i style="--w:${a/b*100}%"></i></span></div>`}).join('')}</dl></section>`:''}
 ${miss.length?`<section class="card rlist"><h2>Study these</h2><ul>${miss.map(item).join('')}</ul></section>`:''}
 ${good.length?`<details class="card rlist"${miss.length?'':' open'}><summary><h2>You got these</h2><span>${good.length}</span>${IC.chev}</summary><ul>${good.map(item).join('')}</ul></details>`:''}
 </div></div>`;
 $('.res h1').focus({preventScroll:true});xpChip();
 const ow=$('.hero .owl');mood(ow,pct>=70?'cheer':'happy');setTimeout(()=>mood(ow,'happy'),2600);
 const fg=$('#rfg'),len=2*Math.PI*70,el=$('#rpct');fg.style.strokeDasharray=len;fg.style.strokeDashoffset=len;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{fg.style.strokeDashoffset=len*(1-pct/100)}));
 const t0=performance.now(),dur=reduce.matches?1:800;let lastT=-1;
 (function tick(now){const p=Math.min(1,Math.max(0,(now-t0)/dur)),v=Math.round(p*(2-p)*pct);el.textContent=v+'%';const st=Math.floor(v/10);if(st>lastT&&v>0){lastT=st;SND.play('tick',st)}if(p<1)requestAnimationFrame(tick)})(t0);
 setTimeout(()=>{SND.play(pct>=50?'done':'low',pct);buzz(20)},850);
 if(pct>=70)confetti(pct===100?60:36);
}
