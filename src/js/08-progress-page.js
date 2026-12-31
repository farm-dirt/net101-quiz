/* ---------- progress: the streak, today's deliveries, rank and stamps ---------- */
function rGoals(dir){
 setBar({title:'Progress',big:true});
 const el=screen(`<h1 class="lt">Progress</h1><div class="pg">${streakHTML()}<div id="gday">${gHomeHTML()}</div></div>`,dir);
 el.addEventListener('click',e=>{
  const qb=e.target.closest('[data-qq]');if(qb){answerQQ(qb);return}
  const o=e.target.closest('.owl');if(o&&o.closest('.hello')){if(Date.now()-(owlT.dragged||0)<350)return;owlTap(o);return}
  if($('#say.big'))say(gSayLine())});
 gHomeBind(el);const ow=$('.hello .owl',el);if(ow)setupOwl(ow)}
