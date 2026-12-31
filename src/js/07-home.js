/* ---------- home: only the classes ---------- */
const weeksLabel=s=>{const w=s.weeks.map(x=>x.week);return w.length===1?'Week '+w[0]:w.length===2?`Weeks ${w[0]} and ${w[1]}`:`Weeks ${w[0]} to ${w[w.length-1]}`};
function rHome(dir){
 setBar({title:'Classes',big:true});
 const have=IDX.subjects.filter(s=>s.weeks.length),none=IDX.subjects.filter(s=>!s.weeks.length);
 const card=(s,i)=>{const n=s.weeks.reduce((a,w)=>a+w.count,0),p=gClassPct(s),due=dueIds(s.folder).length;
  return `<a class="ccard" href="${classHash(s)}" data-c="${esc(s.folder)}"><kbd class="kbd">${i+1}</kbd>${pal(s,true,i)}<span class="cc-t"><b class="cc-n">${esc(s.code)}${due?`<span class="tag">${due} to review</span>`:''}</b><span class="cc-s">${esc(s.name||s.teacher)}</span><span class="cc-w">${weeksLabel(s)}, ${n} terms</span><span class="cc-p"><span class="meter"><i style="--w:${p}%"></i></span><span>${p}% mastered</span></span></span></a>`};
 const el=screen(`<div class="lt-row"><h1 class="lt">Classes</h1><button class="ibtn" id="gear" aria-label="Settings">${IC.gear}</button></div><div class="grid">${have.map(card).join('')}</div>
 ${none.length?`<section class="sec"><h2 class="sec-h">No reviewer yet</h2><div class="list">${none.map(s=>`<a class="lrow" href="${classHash(s)}" data-c="${esc(s.folder)}"><span class="li">${palHead(s)}</span><span class="lt-t"><b>${esc(s.code)}</b><small>${esc(s.name||s.teacher)}</small></span>${IC.chev}</a>`).join('')}</div></section>`:''}`,dir);
 $('#gear',el).onclick=()=>{buzz(8);location.hash='#/settings'}}
