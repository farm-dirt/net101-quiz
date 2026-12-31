/* ---------- class page: the open envelope of one class ---------- */
const KIND={mc:'Multiple choice',id:'Identification',tf:'True or false',enum:'Enumeration'};
/* what this page is about to practice, in a few words under Start */
const typesWord=ks=>ks.length===1?KIND[ks[0]].toLowerCase():ks.length===4?'all types mixed':`${ks.length} types mixed`;
const medalText='Bronze: you got it right. Silver: still right 2 days later. Gold: still right a week later. Review brings each term back on the right day.';
async function rClass(s,dir){if(dir===''&&OPEN.f===s.folder&&performance.now()-OPEN.t<600)dir='open';OPEN.f='';
 const rev=s.reviewers&&s.reviewers.length,pdf=()=>{const a=document.createElement('a');a.href=s.reviewers[s.reviewers.length-1].pdf;a.target='_blank';a.rel='noopener';a.click()};
 const bar=()=>{const more=!ios()&&s.weeks.length;
  setBar({title:s.code,back:'Classes',big:true,k:s.folder,act:(rev?`<button class="ibtn wide" id="rev">${IC.page}Reviewer</button>`:'')+(more?`<button class="ibtn" id="more" aria-label="More options" aria-haspopup="menu">${IC.dots}</button>`:'')});
  if(rev)$('#rev').onclick=()=>openReviewer(s);
  const m=$('#more');if(m)m.onclick=()=>menu(m,'More options',[...(rev?[{t:'Open the reviewer PDF',go:pdf}]:[]),{t:'Dress up '+petName(s.folder),go:()=>{location.hash='#/shop/'+encodeURIComponent(s.folder)}},{t:'What the medals mean',go:()=>askBox({h:'Bronze, silver and gold',p:medalText,yes:'Got it'})}])};
 const who=[s.name,s.teacher].filter(Boolean).join(', '),head=`<header class="top flap"><h1 class="lt">${esc(s.code)}</h1><p class="ti">${esc(who)}</p><div class="ledge" id="ledge"></div></header>`,scr=(h,d)=>screen(head+h,d,'',s.folder);
 if(!s.weeks.length){bar();scr(emptyHTML('sorting','No reviewer yet',`When a reviewer for ${esc(s.code)} is made, its practice questions show up here, week by week.`),dir);critterStart(s);return}
 /* the lesson is usually ready at once. If it is slow, say so instead of showing a blank page. */
 const slow=setTimeout(()=>{bar();scr(loadingHTML('Getting the lesson...'),dir);dir='still'},300);
 let d;try{d=await loadClass(s)}catch(e){clearTimeout(slow);if(route().folder!==s.folder)return;bar();
  const el=scr(emptyHTML('lost','This lesson did not load','Connect to the internet once so it can be saved on this device.','Try again','again'),dir);$('#again',el).onclick=()=>rClass(s,'still');return}
 clearTimeout(slow);const r0=route();if(r0.name!=='class'||r0.folder!==s.folder)return;C=d;
 const pk='prefs:'+s.folder,pr=Object.assign({wk:'all',mode:'mc',n:10},store.get(pk,{}));
 if(pr.wk!=='all'&&!s.weeks.some(w=>'w'+w.week===pr.wk))pr.wk='all';
 if(!kindsOf(pr.mode).length)pr.mode='mc';
 const misses=()=>Object.keys(store.get('miss:'+s.folder,{})).filter(k=>{const[kk,id]=k.split(':');return kk==='enum'?C.enumBy[id]:C.by[id]}).length;
 const mN=misses(),g=gG(),won=g.boss[s.folder]||0,today=g.bday[s.folder]===dayKey();
 const row=(attr,ic,t,sub)=>`<button class="lrow" ${attr}><span class="li">${ic}</span><span class="lt-t"><b>${t}</b><small>${sub}</small></span>${IC.chev}</button>`;
 const wks=s.weeks.length>1?[['all','All weeks'],...s.weeks.map(w=>['w'+w.week,'Week '+w.week])]:[];
 bar();
 const el=scr(`<div class="cols"><div class="c1">
 ${gGuide(s,mN)}
 <section class="card prac" aria-label="Practice">
  ${wks.length?`<div class="fld"><h2>Weeks</h2><div class="chips roll" role="radiogroup" aria-label="Weeks">${wks.map(([k,t])=>`<button class="chip" role="radio" aria-checked="${pr.wk===k}" data-wk="${k}">${t}</button>`).join('')}</div></div>`:''}
  <div class="fld"><h2 id="tcap">Question types <span>pick one or more</span></h2><div class="kinds" role="group" aria-labelledby="tcap">${KINDS.map(k=>`<button class="pick perf" aria-pressed="false" data-kind="${k}">${IC[k]}<span>${KIND[k]}</span></button>`).join('')}</div><p class="note" id="wkinfo" hidden></p></div>
  <div class="fld"><h2>How many</h2><div class="seg" role="radiogroup" aria-label="How many questions">${[10,20,'all'].map(n=>`<button role="radio" aria-checked="${pr.n==n}" data-n="${n}">${n==='all'?'All':n}</button>`).join('')}</div></div>
 </section>
 <div class="dock"><button class="btn" id="start"><span><span id="startt">Start practice</span><small id="startd" aria-live="polite"></small></span><kbd class="kbd">Enter</kbd></button></div>
 <section class="sec other"><h2 class="sec-h">Other ways to study</h2><div class="list">
  ${s.quiz?row('data-go2="long"',IC.long,esc(s.quiz.name),'<span id="lqsub"></span>'):''}
  <a class="lrow" href="${classHash(s)}/cards"><span class="li">${IC.cards}</span><span class="lt-t"><b>Swipe cards</b><small id="cardsub"></small></span>${IC.chev}</a>
  ${mN?row('data-go2="miss"',IC.miss,'My mistakes',`${many(mN,'question')} you missed. Get one right twice and it leaves this list.`):''}
  ${C.terms.length>=5?row('id="gboss" data-go2="boss"',bossSVG(s.color),'Boss round',`${won?`Beaten ${many(won,'time')}. `:''}Fight ${bossName(s)} with your ${Math.min(12,C.terms.length)} weakest terms. <span class="xps">+${today?25:80} XP</span>`):''}
 </div></section></div>
 <aside>${gMasteryHTML(s)}</aside></div>`,dir);
 const best=(wk,m)=>{const a=[store.get(`best:${s.folder}:${wk}:${m}`,null),store.get(`tbest:${s.folder}:${wk}:${m}`,null)].filter(v=>v!=null);return a.length?Math.max(...a):null};
 const sync=()=>{const ws=s.weeks.filter(w=>pr.wk==='all'||'w'+w.week===pr.wk),en=ws.reduce((a,w)=>a+(w.enum||0),0),tm=ws.reduce((a,w)=>a+w.count,0);
  const wkName=pr.wk==='all'?(s.weeks.length>1?'all weeks':'week '+s.weeks[0].week):'week '+pr.wk.slice(1);
  $('[data-kind="enum"]',el).disabled=!en;if(!en&&kindsOf(pr.mode).includes('enum'))pr.mode=kindsOf(pr.mode).filter(k=>k!=='enum').join('+')||'mc';
  const ks=kindsOf(pr.mode);$$('[data-kind]',el).forEach(b=>b.setAttribute('aria-pressed',ks.includes(b.dataset.kind)));
  $$('[data-wk]',el).forEach(b=>b.setAttribute('aria-checked',b.dataset.wk===pr.wk));$$('[data-n]',el).forEach(b=>b.setAttribute('aria-checked',b.dataset.n===String(pr.n)));
  const n=buildItems(pr).items.length,wi=$('#wkinfo',el);wi.hidden=!!en;wi.textContent=en?'':'No lists to enumerate here yet.';
  $('[data-n="all"]',el).textContent='All '+buildItems(Object.assign({},pr,{n:'all'})).items.length;
  $('#startd',el).textContent=`${many(n,'question')}, ${wkName}, ${typesWord(ks)}`;
  if(s.quiz){const pts=s.quiz.parts.reduce((a,[,k])=>a+k,0),short=s.quiz.parts.map(([k,q])=>{const h=k==='enum'?en:tm;return h<q?`${h} of ${q} ${KIND[k].toLowerCase()}`:''}).filter(Boolean);
   $('#lqsub',el).textContent=short.length?`Shorter for one week. Pick all weeks for the full ${pts} points.`:`${pts} points, like your teacher's: ${s.quiz.parts.map(([k,q])=>`${q} ${KIND[k].toLowerCase()}`).join(', ')}.`}
  const du=dueIds(s.folder).length;$('#cardsub',el).textContent=du?`${many(du,'term')} to review today.`:`Flip through ${wkName}, ${many(tm,'term')}.`;
  const sc=[...(s.quiz?['long']:[]),...KINDS].map(k=>[modeName(s,k),best(pr.wk,k)]).filter(x=>x[1]!=null);
  $('#scwk',el).textContent=sc.length?`Best scores, ${wkName}`:'Your best scores show here after a practice.';
  $('#sclist',el).innerHTML=sc.map(([t,v])=>`<div><dt>${esc(t)}</dt><dd>${v}%</dd></div>`).join('');
  store.set(pk,pr)};
 /* some lines change with the picked week. Keep the room of the longest one, so nothing under them moves */
 {const k0=pr.wk,m0=pr.mode,ids=['#lqsub','#cardsub'].map(q=>$(q,el)).filter(Boolean),h=ids.map(()=>0);let note=false;
  wks.forEach(([k])=>{pr.wk=k;pr.mode=m0;sync();ids.forEach((x,i)=>{x.style.display='block';h[i]=Math.max(h[i],x.offsetHeight)});note=note||!$('#wkinfo',el).hidden});
  ids.forEach((x,i)=>x.style.minHeight=h[i]+'px');if(note)$('#wkinfo',el).classList.add('keep');pr.wk=k0;pr.mode=m0}
 sync();critterStart(s);
 const on=$('.chips [aria-checked=true]',el);if(on&&on.offsetLeft>on.parentNode.clientWidth*.6)on.parentNode.scrollLeft=on.offsetLeft-60;
 const go=x=>startQuiz(Object.assign({},pr,x));
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.wk){pr.wk=b.dataset.wk;sync()}
  else if(b.dataset.kind){const k=b.dataset.kind,ks=kindsOf(pr.mode);
   if(ks.length===1&&ks[0]===k){if(!reduce.matches)b.animate([0,-4,4,-2,0].map(x=>({transform:`translateX(${x}px)`})),{duration:180});return toast('Keep at least one question type.')}
   pr.mode=KINDS.filter(x=>x===k?!ks.includes(k):ks.includes(x)).join('+');sync()}
  else if(b.dataset.n){pr.n=b.dataset.n==='all'?'all':+b.dataset.n;sync()}
  else if(b.id==='start')startQuiz(pr);
  else if(b.dataset.go2==='long')go({mode:'long'});
  else if(b.dataset.go2==='miss'){if(!misses())return toast('No mistakes left to practice.');go({mode:'miss',n:'all'})}
  else if(b.dataset.go2==='boss')startQuiz({wk:'all',mode:'boss',n:'all'})});
 gGoRun(s,pr,misses)}
