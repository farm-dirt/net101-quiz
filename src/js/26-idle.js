/* ---------- calm idle motion ----------
   The owl and the class pets blink, peek and breathe. Left running, those little loops made the phone redraw the
   whole screen 60 times a second even when nothing happened, which is what made Android feel laggy.
   Now each loop is paused as soon as it starts, and every few seconds one pet on screen plays a single blink or bob. */
const IDLE=new Set(["blink","blinkpet","bob","gbob"]);
document.addEventListener('animationstart',e=>{if(!IDLE.has(e.animationName))return;
 for(const a of e.target.getAnimations())if(a.animationName===e.animationName&&a.playState==='running'){a.pause();a._idle=1}},true);
let idleScroll=0;addEventListener('scroll',()=>{idleScroll=Date.now()},{passive:true,capture:true});
function idleOne(){if(document.hidden||reduce.matches||Date.now()-idleScroll<900)return;
 const vh=innerHeight,list=[];
 for(const a of document.getAnimations())if(a._idle&&a.playState==='paused'&&!a._busy){const t=a.effect&&a.effect.target;if(!t||!t.isConnected)continue;
  const r=(t.ownerSVGElement||t).getBoundingClientRect();if(r.bottom>0&&r.top<vh&&r.width)list.push(a)}
 if(!list.length)return;
 const pick=new Set();for(let i=0;i<Math.min(list.length>3?2:1,list.length);i++)pick.add(list[Math.random()*list.length|0]);
 for(const a of pick){const d=a.effect.getComputedTiming().duration||1000,blink=a.animationName.startsWith('blink');
  a._busy=1;a.currentTime=blink?d*.43:0;a.play();
  setTimeout(()=>{a._busy=0;if(a.effect&&a.playState==='running'){a.pause();a.currentTime=blink?d*.52:0}},blink?d*.09:d)}}
(function tick(){idleOne();setTimeout(tick,2200+Math.random()*1800)})();
