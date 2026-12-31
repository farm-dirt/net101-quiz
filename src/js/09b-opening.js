/* ---------- opening a class: the tapped card comes to the front, its animal pops up, then the page is there ----------
   A third of a second. The page under it is ready from the start, and a tap ends it early. */
const OPEN={f:'',t:0};
function opening(card){const f=card.dataset.c,s=subjectBy(f);OPEN.f=f;OPEN.t=performance.now();if(!s||reduce.matches||NATIVE.ua)return 0;
 $('.opn')?.remove();const R=card.getBoundingClientRect(),W=innerWidth,H=innerHeight,E=curve();
 const o=document.createElement('div');o.className='opn';o.setAttribute('aria-hidden','true');
 const w=Math.min(300,W-56),h=Math.round(w*.5),cx=W/2,cy=Math.min(H*.42,H/2);
 o.innerHTML=`<i class="opn-bg"></i><div class="opn-l env" style="width:${w}px;height:${h}px;left:${cx-w/2}px;top:${cy-h/2}px"><div class="opn-st">${pal(s,true,0)}</div><div class="opn-t"><b>${esc(s.code)}</b><small>${esc(s.name||s.teacher)}</small></div></div>`;
 document.body.append(o);const L=$('.opn-l',o),S=$('.opn-st',o),up=$$('.p3',S),an=(e,k,t)=>e.animate(k,Object.assign({fill:'both',easing:E},t));
 const from=`translate(${R.left+R.width/2-cx}px,${R.top+R.height/2-cy}px) scale(${R.width/w},${R.height/h})`;let gone=false;
 const end=()=>{if(gone)return;gone=true;removeEventListener('pointerdown',end,true);o.getAnimations({subtree:true}).forEach(a=>a.pause());o.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).finished.then(()=>o.remove(),()=>o.remove())};
 setTimeout(()=>{if(!gone)addEventListener('pointerdown',end,{capture:true,passive:true})},160);
 an($('.opn-bg',o),[{opacity:0},{opacity:1}],{duration:90});an(L,[{transform:from},{transform:'none'}],{duration:220});
 up.forEach(e=>an(e,[{transform:'none'},{transform:'translateY(-9%) scale(1.02,1.05)',offset:.55},{transform:'translateY(-4%)'}],{duration:260,delay:40}));
 setTimeout(end,310);return 90}
