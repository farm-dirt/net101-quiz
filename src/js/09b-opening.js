/* ---------- opening a class: the tapped letter comes to the front and opens, then the page is there ----------
   Five short scenes, drawn from a shuffled bag so they keep changing. The page under it is ready from the start and any tap ends
   the scene. The first time a class is opened in a session it takes 0.78 s; after that only 0.32 s, because it is opened so often.
   The "open" sound starts with the tap: flap at 0, the letter slides at 200 ms, it lands at 440 ms. */
const OPEN={f:'',t:0,seen:new Set()};
const OPENS=['postmark','flap','slot','flip','wire'];
function opening(card){const f=card.dataset.c,s=subjectBy(f);OPEN.f=f;OPEN.t=performance.now();if(!s||reduce.matches||NATIVE.ua)return 0;
 $('.opn')?.remove();const R=card.getBoundingClientRect(),full=!OPEN.seen.has(f),W=innerWidth,H=innerHeight,E=curve();OPEN.seen.add(f);
 const o=document.createElement('div');o.className='opn';o.setAttribute('aria-hidden','true');o.dataset.k=f;o.style.setProperty('--sc',s.color);
 const kind=full?bag('open',OPENS):'short',w=Math.min(300,W-56),h=Math.round(w*.62),cx=W/2,cy=Math.min(H*.42,H/2);
 o.innerHTML=`<i class="opn-bg"></i>${kind==='wire'?'<svg class="opn-wire" viewBox="0 0 400 80" preserveAspectRatio="none"><path d="M0 14q100 26 200 10t200-8" fill="none" stroke="currentColor" stroke-width="1.600" vector-effect="non-scaling-stroke"/></svg>':''}
 <div class="opn-l" style="width:${w}px;height:${h}px;left:${cx-w/2}px;top:${cy-h/2}px"><div class="opn-back env"></div><div class="opn-paper env"><b>${esc(s.code)}</b><small>${esc(s.name||s.teacher)}</small></div><i class="opn-pocket"></i><i class="opn-flap"></i><div class="opn-st">${pal(s,true,0)}</div>${pmark(shortDate().split(' ')[1],shortDate().split(' ')[0],'')}</div>${kind==='slot'?`<i class="opn-slot" style="top:${cy+h*.5}px"></i>`:''}`;
 document.body.append(o);const L=$('.opn-l',o),P=$('.opn-paper',o),F=$('.opn-flap',o),S=$('.opn-st',o),M=$('.pm',o),B=$('.opn-bg',o),K=$('.opn-pocket',o),an=(e,k,t)=>e.animate(k,Object.assign({fill:'both',easing:E},t));
 const from=`translate(${R.left+R.width/2-cx}px,${R.top+R.height/2-cy}px) scale(${R.width/w},${R.height/h})`;let gone=false;
 const end=()=>{if(gone)return;gone=true;removeEventListener('pointerdown',end,true);o.getAnimations({subtree:true}).forEach(a=>a.pause());o.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).finished.then(()=>o.remove(),()=>o.remove())};
 setTimeout(()=>{if(!gone)addEventListener('pointerdown',end,{capture:true,passive:true})},160);
 an(B,[{opacity:0},{opacity:1}],{duration:full?150:90});
 if(!full){an(L,[{transform:from},{transform:'none'}],{duration:220});an(S,[{transform:'none'},{transform:'translateY(-14px) scale(1.12)'}],{duration:180,delay:40});M.remove();F.remove();K.remove();setTimeout(end,250);return 90}
 an(L,[{transform:from},{transform:'none'}],{duration:200});
 if(kind!=='postmark')M.remove();if(kind!=='flap'){F.remove();K.remove()}
 if(kind==='postmark')an(M,[{opacity:0,transform:'rotate(-24deg) scale(2)'},{opacity:1,transform:'rotate(-9deg) scale(.95)',offset:.7},{opacity:1,transform:'rotate(-9deg) scale(1)'}],{duration:240,delay:250,easing:'cubic-bezier(.3,.9,.4,1)'}),an(L,[{transform:'none'},{transform:'translateY(5px) scale(.985)'},{transform:'none'}],{duration:130,delay:430,fill:'none'});
 /* the flap swings up behind, then the letter and its stamp slide out of the pocket */
 if(kind==='flap'){an(F,[{transform:'rotateX(0)'},{transform:'rotateX(180deg)'}],{duration:230,delay:90});setTimeout(()=>{F.style.zIndex=0},205);const up=[{transform:'none'},{transform:`translateY(${-h*.4}px)`}];an(P,up,{duration:260,delay:230});an(S,up,{duration:260,delay:230})}
 if(kind==='slot')an(L,[{transform:'none',clipPath:'inset(-60% -20% 0 -20%)'},{transform:'translateY(-22px)',clipPath:'inset(-60% -20% -12% -20%)',offset:.35},{transform:`translateY(${h*1.02}px)`,clipPath:`inset(-60% -20% 100% -20%)`}],{duration:380,delay:190,easing:'cubic-bezier(.5,0,.6,1)'});
 if(kind==='flip')an(S,[{transform:'rotateY(0) scale(1)'},{transform:'rotateY(180deg) scale(1.18)',offset:.5},{transform:'rotateY(360deg) scale(1.1)'}],{duration:400,delay:150});
 if(kind==='wire')an(L,[{transform:'none'},{transform:`translate(${-W*.06}px,-10px) rotate(-3deg)`,offset:.3},{transform:`translate(${W*1.05}px,-46px) rotate(5deg)`}],{duration:440,delay:180,easing:'cubic-bezier(.5,0,.75,.6)'});
 setTimeout(end,{slot:540,wire:570}[kind]||660);return 140}
