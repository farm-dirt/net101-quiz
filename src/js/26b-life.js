/* ---------- small signs of life ----------
   An animal you can meet does something every few seconds: looks around, flicks an ear, wags, waves, tilts its head.
   Never the same thing twice in a row. Only .live animals do this, and only while they are on screen. */
const kf=(el,k,o)=>el&&el.animate(k,Object.assign({duration:600,easing:'ease-in-out'},o));
const p3Look=(p,x,y)=>{p.style.setProperty('--lx',x);p.style.setProperty('--ly',y)};
const ACTS={
 look(p){const d=Math.random()<.5?-1:1;p3Look(p,d,.1);setTimeout(()=>p3Look(p,-d*.8,-.1),900);setTimeout(()=>p3Look(p,0,0),1900)},
 up(p){p3Look(p,.35,-1);setTimeout(()=>p3Look(p,0,0),1300)},
 blink2(p){const e=$('.a-eye,.o-open',p);kf(e,[{scale:'1 1'},{scale:'1.08 .08',offset:.15},{scale:'1 1',offset:.35},{scale:'1.08 .08',offset:.55},{scale:'1 1',offset:.75},{scale:'1 1'}],{duration:520})},
 ear(p){const r=Math.random()<.5,e=$(r?'.ly-er':'.ly-el',p),d=r?1:-1;kf(e,[0,14,-4,10,0].map(a=>({transform:`rotate(${a*d}deg)`})),{duration:520})},
 tail(p){kf($('.ly-tail',p),[0,13,-9,12,-7,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:1000})},
 wave(p){const r=$('.ly-ar,.o-wr',p);kf(r,[0,-118,-88,-122,-88,-118,0].map(a=>({transform:`rotate(${a}deg)`})),{duration:1500});p3Look(p,.25,-.2);setTimeout(()=>p3Look(p,0,0),1400)},
 tilt(p){const d=Math.random()<.5?-1:1;kf($('.hdg,.o-face',p),[{transform:'none'},{transform:`rotate(${9*d}deg)`,offset:.25},{transform:`rotate(${9*d}deg)`,offset:.75},{transform:'none'}],{duration:1500})},
 bounce(p){kf($('.bodyg,.o-body',p),[{transform:'none'},{transform:'scale(1.06,.92)',offset:.2},{transform:'translateY(-5%) scale(.97,1.04)',offset:.5},{transform:'scale(1.04,.95)',offset:.78},{transform:'none'}],{duration:620})}};
function p3Act(p,name){if(!p||reduce.matches)return;let k=name;if(!k){const can=Object.keys(ACTS).filter(a=>a!==p._act&&(a!=='ear'||$('.ly-el',p))&&(a!=='tail'||$('.ly-tail',p)));k=pick(can)}p._act=k;ACTS[k](p)}
(function tick(){setTimeout(tick,1700+Math.random()*1900);if(document.hidden||reduce.matches||HTM.classList.contains('sleepy')||Date.now()-idleScroll<700)return;
 const on=$$('.p3.live,.owl.live').filter(p=>{if(p.classList.contains('joy')||p.closest('.held,.walk,.nap,.flying,.grumpy'))return false;const r=p.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight});if(on.length)p3Act(pick(on))})();
/* in the pet shop the pet watches your finger */
document.addEventListener('pointermove',e=>{const s=e.target.closest&&e.target.closest('.sh-stage');if(!s)return;const p=$('.p3',s);if(!p)return;const r=p.getBoundingClientRect(),c=(v,m)=>Math.max(-1,Math.min(1,v/m)).toFixed(2);p3Look(p,c(e.clientX-r.left-r.width/2,r.width*.8),c(e.clientY-r.top-r.height*.45,r.height*.6));clearTimeout(s._t);s._t=setTimeout(()=>p3Look(p,0,0),1100)},{passive:true});
/* arms up and smiling eyes, for a moment */
function p3Joy(el,ms=700){const p=el&&(el.matches('.p3')?el:$('.p3',el));if(!p)return;p.classList.add('joy');clearTimeout(p._j);p._j=setTimeout(()=>p.classList.remove('joy'),ms)}
