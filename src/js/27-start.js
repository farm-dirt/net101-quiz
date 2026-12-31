/* ---------- start ---------- */
if(!history.state||!history.state.home)history.replaceState({home:true},'',location.href);
getJSON('data/index.json').then(d=>{IDX=d;srsSeed();useSavers();render();poke();requestAnimationFrame(()=>requestAnimationFrame(liftBoot))}).catch(e=>{if(IDX)throw e;setBar({title:'Study Guide',big:true});
 screen(`<div class="card empty">${OWL}<h2>The study guide did not open</h2><p>Connect to the internet once so your lessons can be saved on this device.</p><button class="btn" id="again">Try again</button></div>`);$('#again').onclick=()=>location.reload();liftBoot()});
