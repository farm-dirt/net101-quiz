/* ---------- start ---------- */
if(!history.state||history.state.d==null)history.replaceState({d:0},'',location.href);HD=history.state.d;
getJSON('data/index.json').then(d=>{IDX=d;srsSeed();useSavers();render();poke();requestAnimationFrame(()=>requestAnimationFrame(liftBoot))}).catch(e=>{if(IDX)throw e;setBar({title:'Study Guide'});
 screen(emptyHTML('lost','The study guide did not open','Connect to the internet once so your lessons can be saved on this device.','Try again','again'));$('#again').onclick=()=>location.reload();liftBoot()});

/* the app can stay open for days. When a new day starts, the streak saver, the deliveries and the terms due are counted again */
let TODAY=dayKey();
function newDay(){if(!IDX||document.hidden||dayKey()===TODAY)return;TODAY=dayKey();useSavers();tbBadge();if(!Q&&!DK&&!openSheet()&&['home','goals','review','class'].includes(route().name))render()}
document.addEventListener('visibilitychange',newDay);setInterval(newDay,30000);
