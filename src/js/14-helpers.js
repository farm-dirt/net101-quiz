/* ---------- helpers for the class page, home and pets ---------- */
const palHead=s=>`<svg class="bhead" viewBox="${wearOf(s.folder).hat?'14 -36 82 90':'20 -20 70 74'}" aria-hidden="true">${palArt(s.folder).head}</svg>`;
function noteMiss(it,ok){if(!C||!it)return;const k='miss:'+C.s.folder,m=store.get(k,{}),key=it.k+':'+it.id;
 if(ok){if(m[key]){m[key]-=1;if(m[key]<=0)delete m[key]}else return}else m[key]=2;store.set(k,m)}
const dayKey=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
function streakInfo(){const days=new Set([...store.get('days',[]),...store.get('kept',[])]),today=dayKey(),d=new Date();let n=0;if(!days.has(today))d.setDate(d.getDate()-1);
 while(days.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return{n,today:days.has(today),days}}
function markStudied(){useSavers();const a=store.get('days',[]),t=dayKey();if(!a.includes(t)){a.push(t);store.set('days',a.slice(-120))}gStudied();ntSync()}
/* a short question or note. Samsung: low on the screen, two words side by side. iPhone: a small card in the middle */
function askBox({h,p='',yes,no='',stop=false,go,label}){let ok=false;
 const s=sheet({label:label||h,cls:'alert',onclose:()=>{if(ok&&go)go()},html:`<h2>${esc(h)}</h2>${p?`<p>${esc(p)}</p>`:''}<div class="dlg-b${no?' two':''}">${no?`<button class="btn quiet" data-x data-a="stay">${esc(no)}</button>`:''}<button class="btn${stop?' quiet stop':''}" data-a="go" data-main>${esc(yes)}</button></div>`});
 s.el.querySelector('[data-a="go"]').onclick=()=>{ok=true;s.close()};return s}
function askLeave(){if(openSheet()||!Q)return;let go=false;const h='Stop this practice?',p=`You answered ${Q.log.length} of ${Q.items.length}. What you learned is kept, but this one won't count for your best score or your streak.`,out=()=>{if(go&&Q){Q.leave=true;history.back()}},sheetWay=ios()&&innerWidth<640;
 const s=sheet({label:h,cls:sheetWay?'choice':'alert',first:'[data-a="stay"]',onclose:out,
  html:sheetWay?`<div class="chx"><div><h2>${h}</h2><p>${p}</p></div><button data-a="go">Stop practice</button></div><div class="chx"><button class="stay" data-a="stay" data-x>Keep practicing</button></div>`
   :`<h2>${h}</h2><p>${p}</p><div class="dlg-b two"><button class="btn" data-a="stay" data-x data-main>Keep practicing</button><button class="btn quiet stop" data-a="go">Stop practice</button></div>`});
 s.el.querySelector('[data-a="go"]').onclick=()=>{go=true;s.close()}}
/* the reviewer pages, full screen */
function openReviewer(s){const R=s.reviewers||[];if(!R.length||openSheet())return;let ri=R.length-1;
 const v=sheet({label:s.code+' reviewer',cls:'rv',html:''}).el,c=v.querySelector('.dlg-c');
 const draw=()=>{const r=R[ri];
  c.innerHTML=`<div class="rv-top"><button class="ibtn" data-x aria-label="Close the reviewer">${ios()?IC.close:$('#back').innerHTML}</button><h1 class="rv-t"><b>${esc(s.code)}</b><span id="rvpg">${esc(r.label)}, page 1 of ${r.pages.length}</span></h1><a class="ibtn txt rv-pdf" href="${esc(r.pdf)}" target="_blank" rel="noopener">Open PDF</a></div>
  ${R.length>1?`<div class="rv-tabs seg" role="radiogroup" aria-label="Reviewer">${R.map((x,i)=>`<button role="radio" data-ri="${i}" aria-checked="${i===ri}">${esc(x.label)}</button>`).join('')}</div>`:''}
  <div class="rv-scroll" id="rvs" tabindex="0" role="region" aria-label="Pages"><div class="rv-pages">${r.pages.map((p,i)=>`<img class="rv-page" src="${esc(p)}" alt="Reviewer page ${i+1}" loading="${i<2?'eager':'lazy'}" decoding="async">`).join('')}</div><p class="rv-hint">Tap a page to zoom in. Tap again to zoom out.</p></div>`;
  const sc=$('#rvs',c),pg=$('#rvpg',c),pages=$$('.rv-page',c);let lastK=0;syncRadios(c);
  sc.addEventListener('scroll',()=>{const mid=sc.scrollTop+sc.clientHeight*.4;let k=0;pages.forEach((f,i)=>{if(f.offsetTop<=mid)k=i});if(k!==lastK){lastK=k;pg.textContent=`${r.label}, page ${k+1} of ${r.pages.length}`}},{passive:true})};
 draw();
 c.addEventListener('click',e=>{const t=e.target.closest('[data-ri]');if(t){ri=+t.dataset.ri;draw();return}
  const f=e.target.closest('.rv-page');if(f){const r=f.getBoundingClientRect(),kx=(e.clientX-r.left)/r.width,ky=(e.clientY-r.top)/r.height,p=$('.rv-pages',c),sc=$('#rvs',c);p.classList.toggle('zoomed');
   requestAnimationFrame(()=>{sc.scrollTop=f.offsetTop+f.offsetHeight*ky-sc.clientHeight/2;sc.scrollLeft=f.offsetLeft+f.offsetWidth*kx-sc.clientWidth/2})}})}
/* idle: bored after 15 seconds, asleep after 45. Any touch wakes them up. */
const BORED=['Psst. The quiz won\'t take itself.','Still here. Still waiting. Still an owl.','I\'m bored, and I sit on branches for a living.','Your streak is looking at you. Judging.','Five questions. That\'s it. I\'ll stop staring.'];
let idleA,idleB,lastPoke=0;
function poke(){const now=Date.now(),idle=HTM.classList.contains('bored')||HTM.classList.contains('sleepy');if(!idle&&now-lastPoke<600)return;lastPoke=now;
 const was=HTM.classList.contains('sleepy');HTM.classList.remove('bored','sleepy');clearTimeout(idleA);clearTimeout(idleB);
 if(idle){if($('#say'))say(was?'Huh? I was not sleeping. I was... resting my eyes.':pick(HELLO));critterWake()}
 if(was)$$('.owl').forEach(o=>mood(o,'wake',600));
 if(reduce.matches)return;
 idleA=setTimeout(()=>{HTM.classList.add('bored');if($('#say'))say(pick(BORED))},15000);
 idleB=setTimeout(()=>{HTM.classList.remove('bored');HTM.classList.add('sleepy');if($('#say'))say('Zzz... (Tap me. Or don\'t. I\'m comfy.)');critterNap()},45000)}
['pointerdown','keydown','wheel','scroll','touchstart'].forEach(t=>addEventListener(t,poke,{passive:true,capture:t==='scroll'}));

