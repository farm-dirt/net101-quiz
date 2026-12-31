/* ---------- progress: the streak, today's deliveries, rank and stamps ---------- */
function rGoals(dir){
 setBar({title:'Progress',big:true,sky:true});const st=streakInfo();
 const el=screen(`<header class="top hills"><h1 class="lt">Progress</h1><p class="ti">${RANKS[rankNo()][1]}, ${xpTotal().toLocaleString('en-US')} XP</p></header><div class="pg">${streakHTML()}<div id="gday">${gHomeHTML()}</div></div>`,dir);
 el.addEventListener('click',e=>{
  const qb=e.target.closest('[data-qq]');if(qb){answerQQ(qb);return}
  const o=e.target.closest('.owl');if(o&&o.closest('.hello')){if(Date.now()-(owlT.dragged||0)<350)return;owlTap(o);return}
  if($('#say.big'))say(gSayLine())});
 el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.owl')){e.preventDefault();owlTap(e.target.closest('.owl'))}});
 gHomeBind(el);const ow=$('.hello .owl',el);if(ow)setupOwl(ow);fitSay()}
