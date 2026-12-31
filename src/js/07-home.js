/* ---------- home: only the classes. Each one is a letter; the postmark on its stamp is how many terms are due ---------- */
const weeksLabel=s=>{const w=s.weeks.map(x=>x.week);return w.length===1?'Week '+w[0]:w.length===2?`Weeks ${w[0]} and ${w[1]}`:`Weeks ${w[0]} to ${w[w.length-1]}`};
/* one line under the title: the most useful thing to know right now */
function homeLine(due){const g=gG(),dq=gDay(g),left=dq.q.filter(q=>!q.done).length;gS(g);
 return !xpTotal()&&!streakInfo().days.size?'Pick a class, then tap Start practice':!left&&!dq.sack?'Your mail sack is ready in Progress':due?`${many(due,'term')} to review today`:left?`${many(left,'delivery','deliveries')} left today`:'All done today. Go touch grass.'}
function rHome(dir){
 setBar({title:'Classes',big:true,sky:true,act:`<button class="ibtn" id="gear" aria-label="Settings">${IC.gear}</button>`});
 const have=IDX.subjects.filter(s=>s.weeks.length),none=IDX.subjects.filter(s=>!s.weeks.length),due=Object.fromEntries(have.map(s=>[s.folder,dueIds(s.folder).length])),
  all=have.reduce((a,s)=>a+due[s.folder],0),top=have.reduce((a,s)=>due[s.folder]>(a?due[a.folder]:0)?s:a,null);
 const card=(s,i)=>{const n=s.weeks.reduce((a,w)=>a+w.count,0),p=gClassPct(s),d=due[s.folder],nm=s.name||s.teacher;
  return `<a class="ccard env${s===top?' airmail':''}" href="${classHash(s)}" data-c="${esc(s.folder)}" ${kc(s)} aria-label="${esc(`${s.code}, ${nm}. ${d?`${many(d,'term')} to review. `:''}${p}% known. ${weeksLabel(s)}, ${n} terms.`)}"><kbd class="kbd">${i+1}</kbd><span class="cc-t"><b class="cc-n">${esc(s.code)}</b><span class="cc-s">${esc(nm)}</span><span class="cc-w">${weeksLabel(s)}, ${n}&nbsp;terms</span><span class="cc-p"><span class="meter"><i style="--w:${p}%"></i></span><span>${p}% known</span></span></span>${d?pmark(d>999?'999':d,'due','wave'):''}${pal(s,true,i)}</a>`};
 const el=screen(`<header class="top hills"><h1 class="lt">Classes</h1><p class="ti">${homeLine(all)}</p></header><div class="grid">${have.map(card).join('')}</div>
 ${store.off?'<p class="note warn">This browser does not let the app save. Your progress will be lost when you close it.</p>':''}
 ${none.length?`<section class="sec"><h2 class="sec-h">No reviewer yet</h2><div class="list">${none.map(s=>`<a class="lrow" href="${classHash(s)}" data-c="${esc(s.folder)}"><span class="li">${palHead(s)}</span><span class="lt-t"><b>${esc(s.code)}</b><small>${esc(s.name||s.teacher)}</small></span>${IC.chev}</a>`).join('')}</div></section>`:''}`,dir);
 $('#gear').onclick=()=>{buzz(8);location.hash='#/settings'};
 el.addEventListener('click',e=>{const c=e.target.closest('a.ccard');if(!c||e.metaKey||e.ctrlKey||e.button)return;if(OPEN.wait){e.preventDefault();return}
  /* the page changes a moment later, once the letter covers it, so the two never show through each other */
  const ms=opening(c);if(ms){e.preventDefault();OPEN.wait=setTimeout(()=>{OPEN.wait=0;OPEN.t=performance.now();if(route().name==='home')location.hash=c.getAttribute('href')},ms)}})}
