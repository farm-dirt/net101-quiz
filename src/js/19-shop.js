/* ---------- tricks ---------- */
function doTrick(el,id){if(!el||reduce.matches)return Promise.resolve();const t=(id||'').split(':')[1],E='cubic-bezier(.4,0,.3,1)';let a;
 if(t==='spin'){SND.file('whee',{gain:.7});a=el.animate([{transform:'rotateY(0)'},{transform:'translateY(-8px) rotateY(540deg)',offset:.6},{transform:'rotateY(1080deg)'}],{duration:1100,easing:E})}
 else if(t==='flip'){SND.file('boing',{gain:.7});a=el.animate([{transform:'none',transformOrigin:'50% 60%'},{transform:'scale(1.1,.82)',transformOrigin:'50% 100%',offset:.18},{transform:'translateY(-64px) rotate(-190deg)',transformOrigin:'50% 60%',offset:.55},{transform:'translateY(0) rotate(-360deg)',transformOrigin:'50% 60%',offset:.86},{transform:'rotate(-360deg)',transformOrigin:'50% 60%'}],{duration:1000,easing:'cubic-bezier(.4,.1,.5,1)'})}
 else if(t==='dance'){SND.file('toot',{gain:.5});const k=[];for(let i=0;i<=8;i++){const s=i%2?1:-1;k.push({transform:i===0||i===8?'none':`translate(${s*13}px,${i%2?-5:0}px) rotate(${s*11}deg) scale(${1+s*.03},${1-s*.04})`})}a=el.animate(k,{duration:1900,easing:'ease-in-out'})}
 else if(t==='moon'){SND.file('glide',{gain:.6});a=el.animate([{transform:'none'},{transform:'translateX(44px) skewX(-7deg)',offset:.2},{transform:'translateX(-44px) skewX(-7deg)',offset:.72},{transform:'none'}],{duration:1900,easing:'ease-in-out'})}
 else if(t==='poof'){SND.file('pop',{gain:.8});const p=document.createElement('i');p.className='puff';p.innerHTML=STAR+STAR+STAR+STAR+STAR;(el.parentNode||el).appendChild(p);setTimeout(()=>p.remove(),1500);
  a=el.animate([{transform:'none',opacity:1},{transform:'scale(1.12)',opacity:1,offset:.12},{transform:'scale(.1) rotate(40deg)',opacity:0,offset:.26},{transform:'scale(.1)',opacity:0,offset:.66},{transform:'scale(1.16)',opacity:1,offset:.86},{transform:'none',opacity:1}],{duration:1600,easing:'ease-out'});setTimeout(()=>SND.file('pop',{gain:.8,rate:1.2}),1050)}
 else a=el.animate([{transform:'none'},{transform:'scale(1.1,.88)',offset:.25},{transform:'translateY(-16px) scale(.95,1.07)',offset:.55},{transform:'none'}],{duration:520,easing:'ease-out'});
 return a.finished.catch(()=>{})}

/* ---------- pet shop page ---------- */
const SLOTS=[['hat','Hats'],['eyes','Glasses'],['neck','Neck'],['hand','Hands'],['back','Back'],['coat','Colors'],['room','Rooms'],['trick','Tricks'],['extra','Extras']];
const XT=[{id:'x:parcel',slot:'extra',name:'Mystery parcel',price:150},{id:'x:saver',slot:'extra',name:'Streak saver',price:200},{id:'x:card',slot:'extra',name:'Pet postcard',price:0}];
const XART={'x:parcel':`<g><rect x="-22" y="-16" width="44" height="34" rx="3" fill="#c79b68" ${SK}/><path d="M0-16v34M-22 0h44" stroke="#b2412e" stroke-width="3"/><path d="M0-16c-14-14-18 0 0 0 18 0 14-14 0 0z" fill="#b2412e" ${SK}/><text x="11" y="13" font-family="Besley,Georgia,serif" font-weight="700" font-size="13" fill="#3a2f27">?</text></g>`,
 'x:saver':`<g><path d="M0-24c10 12 17 18 17 28A17 17 0 01-17 4c0-7 4-10 7-15 2 4 4 5 5 5 0-7 1-12 5-18z" fill="#e0853f" ${SK}/><path d="M0-4c5 6 8 8 8 13A8 8 0 01-8 9c0-5 4-7 8-13z" fill="#f7dc8a"/><path d="M9 4l12 4v7c0 7-6 11-12 13-6-2-12-6-12-13V8z" fill="#4a6f9c" ${SK}/><path d="M4 15l4 4 7-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`,
 'x:card':`<g><rect x="-26" y="-18" width="52" height="36" rx="2" fill="#fbf6ea" ${SK}/><rect x="-22" y="-14" width="26" height="28" fill="#9cbdd2"/><path d="M-22 14V4q8-8 14 0 6-5 12 0v10z" fill="#8ba274"/><rect x="12" y="-14" width="10" height="12" fill="#b2412e"/><path d="M9 4h13M9 9h13" stroke="#bfae88" stroke-width="2"/></g>`};
const TART={spin:'<path d="M38 12a17 17 0 11-8-5M31 2l1 7-7 1"/>',flip:'<path d="M7 34C7 8 37 4 38 28M32 23l6 6 5-7"/>',dance:'<path d="M14 34V10l20-4v22"/><circle cx="10" cy="34" r="4"/><circle cx="30" cy="28" r="4"/>',moon:'<path d="M30 6a15 15 0 100 28A18 18 0 0130 6zM4 20h8M2 28h8M4 12h8"/>',poof:'<path d="M22 4v8M22 30v8M5 21h8M31 21h8M10 9l6 6M28 27l6 6M34 9l-6 6M16 27l-6 6"/>'};
const SHOP={pet:null,cat:'hat',pick:null};
function tileArt(i,f){
 if(i.slot==='coat'){const a=dress(f,{coat:i.id});return `<svg viewBox="14 -26 82 88" aria-hidden="true">${a.head}</svg>`}
 if(i.slot==='room')return `<span class="rm">${roomSVG(i.id)}</span>`;
 if(i.slot==='trick')return `<svg class="tk" viewBox="0 0 44 42" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TART[i.id.split(':')[1]]}</svg>`;
 return `<svg class="fit" viewBox="-30 -30 60 60" aria-hidden="true"><g>${XART[i.id]||i.art}</g></svg>`}
function rShop(dir){
 const purse='<span class="xpc"><span class="vh">You have </span><span class="purse"></span></span>',all=IDX.subjects,fl=route().folder;
 setBar({title:'Pet shop',big:true,act:purse});
 SHOP.pet=fl||(SHOP.pet&&subjectBy(SHOP.pet)?SHOP.pet:store.get('shoppet',all[0].folder));if(!subjectBy(SHOP.pet))SHOP.pet=all[0].folder;SHOP.pick=null;
 const el=screen(`<div class="lt-row"><h1 class="lt">Pet shop</h1>${purse}</div><div class="shop"><div class="sh-top"><div class="sh-stage" id="stage"></div>
  <div class="sh-pets" role="radiogroup" aria-label="Choose a pet">${all.map(s=>`<button role="radio" data-pet="${esc(s.folder)}" aria-label="${esc(petName(s.folder)+', '+s.code)}"></button>`).join('')}</div></div>
  <div class="sh-side"><div class="sh-cats"><div class="chips" role="radiogroup" aria-label="Shop shelves">${SLOTS.map(([k,n])=>`<button class="chip" role="radio" data-cat="${k}" aria-checked="${k===SHOP.cat}">${n}</button>`).join('')}</div></div><div class="sh-grid" id="shgrid"></div></div></div><div class="sh-bar" id="shbar" role="region" aria-label="Picked item"></div>`,dir);
 xpChip();shopPetsDraw();shopStage();shopGrid();shopBar();syncRadios(el);
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const f=SHOP.pet;
  if(b.dataset.pet){if(b.dataset.pet===f)return;SHOP.pet=b.dataset.pet;store.set('shoppet',SHOP.pet);SHOP.pick=null;shopPetsDraw();shopStage(true);shopGrid();shopBar()}
  else if(b.dataset.cat){if(SHOP.cat===b.dataset.cat)return;SHOP.cat=b.dataset.cat;SHOP.pick=null;$$('[data-cat]',el).forEach(x=>x.setAttribute('aria-checked',x===b));
   const h=b.parentNode;h.scrollTo({left:b.offsetLeft-(h.clientWidth-b.offsetWidth)/2,behavior:reduce.matches?'auto':'smooth'});
   shopStage();shopGrid(true);shopBar();
   /* when the shelf buttons are stuck to the top, start the new shelf from its first item */
   const v=$('#view'),d=$('.sh-side',el).getBoundingClientRect().top-$('#bar').getBoundingClientRect().bottom;if(d<0)v.scrollTo({top:v.scrollTop+d,behavior:reduce.matches?'auto':'smooth'})}
  else if(b.dataset.item)shopTap(b.dataset.item);
  else if(b.id==='petname')nameAsk(f);
  else if(b.id==='petshow'){if(SHOP.cat!=='trick'||!SHOP.pick)doTrick($('#stage .pt'),wearOf(f).trick)}
  else if(b.id==='buy')shopBuy()})}
const itemOf=id=>ITEM[id]||XT.find(x=>x.id===id);
function shopPetsDraw(){$$('[data-pet]').forEach(b=>{const f=b.dataset.pet;b.setAttribute('aria-checked',f===SHOP.pet);b.innerHTML=palHead({folder:f})})}
/* what the pet looks like with the picked item on */
const shopLook=()=>{const w=Object.assign({},wearOf(SHOP.pet)),p=SHOP.pick&&ITEM[SHOP.pick];if(p&&p.slot!=='trick')w[p.slot]=p.id;return w};
function shopStage(pop){const f=SHOP.pet,w=shopLook(),s=subjectBy(f);
 $('#stage').innerHTML=`${roomSVG(w.room)}<button id="petshow" aria-label="${esc(petName(f))}. Tap to see a trick."><i class="shd"></i><span class="pt">${walkerSVG(s,dress(f,w))}</span></button><button id="petname" class="sh-name" aria-label="${esc(petName(f))}, ${esc(s.code)}. Change the name."><b>${esc(petName(f))}</b><small>${esc(s.code)}</small>${IC.pen}</button>`;
 if(pop&&!reduce.matches)$('#stage .pt').animate([{transform:'translateY(24px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.34,1.3,.64,1)'})}
function shopGrid(fresh){const f=SHOP.pet,w=wearOf(f),L=SHOP.cat==='extra'?XT:ITEMS.filter(i=>i.slot===SHOP.cat),g=$('#shgrid'),x=wallet();
 const onWord={trick:'Ready',room:'Here now',coat:'On'};
 const state=i=>{if(i.id==='x:saver')return `<small>${store.get('savers',0)} of 2 kept</small>`;if(i.id==='x:card')return '<small class="own">Free</small>';
  if(i.slot!=='extra'){if(w[i.slot]===i.id)return `<small class="on">${IC.check}${onWord[i.slot]||'Wearing'}</small>`;if(ownsIt(i))return '<small class="own">Yours</small>';if(i.rank)return `<small>${RANKS[i.rank][1]} gift</small>`}
  return `<small class="pr${i.price>x?' far':''}">${i.price} XP</small>`};
 g.innerHTML=L.map(i=>`<button class="sh-it" data-item="${i.id}" aria-pressed="${SHOP.pick===i.id}"><span class="ar">${tileArt(i,f)}</span><b>${i.name}</b>${state(i)}</button>`).join('');
 fitSVGs($$('svg.fit',g));if(fresh&&!reduce.matches)g.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})}
/* each tile picture is framed to fit its drawing. The frame only depends on the item, so it is worked out once and kept;
   and all the measuring is done before any frame is set, so the phone lays the page out once instead of once per tile. */
const FITVB=new Map();
function fitSVGs(list){const todo=[];
 for(const v of list){const k=v.closest('[data-item]')?.dataset.item,c=k&&FITVB.get(k);if(c)v.setAttribute('viewBox',c);else todo.push([v,k])}
 const bb=todo.map(([v])=>{try{return v.firstChild.getBBox()}catch(e){return null}});
 todo.forEach(([v,k],n)=>{const b=bb[n];if(!b)return;const m=Math.max(b.width,b.height)+6,vb=`${b.x+b.width/2-m/2} ${b.y+b.height/2-m/2} ${m} ${m}`;v.setAttribute('viewBox',vb);if(k&&b.width)FITVB.set(k,vb)})}
const unowned=()=>ITEMS.filter(i=>!i.rank&&i.price<=500&&!ownsIt(i));
/* the buy bar only shows when something is picked. It always sits in the same place, with a small picture of the pet wearing it. */
function shopBar(){const b=$('#shbar'),i=SHOP.pick&&itemOf(SHOP.pick),x=wallet(),have=store.get('savers',0),f=SHOP.pet;b.closest('.screen').classList.toggle('picked',!!i);b.inert=!i;if(!i)return;
 const owned=i.slot!=='extra'&&ownsIt(i),on=wearOf(f)[i.slot]===i.id,short=i.price-x;let sub,btn,dis=false;
 if(i.id==='x:parcel'){const n=unowned().length;sub=n?'A surprise you do not have yet':'You have everything already';btn=`Buy for ${i.price} XP`;dis=!n}
 else if(i.id==='x:saver'){sub='Saves your streak if you miss a day';btn=have>=2?'Full':`Buy for ${i.price} XP`;dis=have>=2}
 else if(i.id==='x:card'){sub=`A picture of ${petName(f)} to share`;btn='Make it'}
 else if(owned){sub=on?'On right now':i.slot==='trick'?i.art:'It is yours';btn=on?(i.slot==='trick'?'Stop using':i.slot==='room'?'Leave room':'Take off'):(i.slot==='trick'?'Use it':i.slot==='room'?'Move in':'Wear it')}
 else if(i.rank){sub=`A gift when you become ${RANKS[i.rank][1]}`;btn=`${RANKS[i.rank][0]-xpTotal()} XP to go`;dis=true}
 else{sub=i.slot==='trick'?i.art:'Buy once, all pets can use it';btn=`Buy for ${i.price} XP`}
 if(!owned&&!i.rank&&i.price&&short>0&&!dis){dis=true;btn=`${short} XP more`}
 const mini=i.slot==='extra'?`<svg class="fit" viewBox="-30 -30 60 60">${XART[i.id]}</svg>`:walkerSVG(subjectBy(f),dress(f,shopLook()));
 b.innerHTML=`<span class="sh-mini" aria-hidden="true">${mini}</span><span class="tx"><b>${i.name}</b><small>${esc(sub)}</small></span><button class="btn sm${on?' quiet':''}" id="buy"${dis?' disabled':''}>${esc(btn)}</button>`}
function shopTap(id){const i=itemOf(id);if(SHOP.pick===id){if(i.slot==='trick')doTrick($('#stage .pt'),id);else{SHOP.pick=null;shopStage();shopMark();shopBar()}return}
 SHOP.pick=id;shopMark();shopStage();if(i.slot==='trick')doTrick($('#stage .pt'),id);else if(i.slot!=='extra')doTrick($('#stage .pt'));shopBar()}
function shopMark(){$$('[data-item]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.item===SHOP.pick))}
function spend(n){store.set('spent',store.get('spent',0)+n);xpChip()}
function wearIt(f,i){const w=Object.assign({},wearOf(f));if(w[i.slot]===i.id)delete w[i.slot];else w[i.slot]=i.id;store.set('wear:'+f,w)}
function shopBuy(){const i=itemOf(SHOP.pick);if(!i)return;const f=SHOP.pet;
 if(i.id==='x:card')return postcard(f);
 if(i.slot!=='extra'&&ownsIt(i)){wearIt(f,i);SND.file('flap',{gain:.5})}
 else{if(wallet()<i.price||i.rank)return;
  if(i.id==='x:parcel'){const it=pick(unowned());if(!it)return;spend(i.price);store.set('own',[...store.get('own',[]),it.id]);parcel(it,f);shopBar();return}
  spend(i.price);SND.file('stamp',{gain:.8});buzz(14);
  if(i.id==='x:saver'){store.set('savers',Math.min(2,store.get('savers',0)+1));SHOP.pick=null;shopGrid();shopBar();toast('Saved. If you miss a day, it works by itself.');return}
  store.set('own',[...store.get('own',[]),i.id]);wearIt(f,i);SND.file('xp',{delay:.15});confetti(22,0)}
 const tr=i.slot==='trick';SHOP.pick=null;shopPetsDraw();shopStage();shopGrid();shopBar();doTrick($('#stage .pt'),tr?i.id:'')}
const shopFresh=()=>{SHOP.pick=null;if(route().name==='shop'&&$('#stage')){shopPetsDraw();shopStage(true);shopGrid();shopBar()}};
/* the mystery parcel shakes, then opens */
function parcel(it,f){const s=sheet({label:'Mystery parcel',cls:'alert prc',onclose:shopFresh,
  html:`<div class="bx"><svg class="pk" viewBox="-28 -34 56 60" aria-hidden="true">${XART['x:parcel']}</svg><span class="got">${tileArt(it,f)}</span></div><div role="status"><h2>Something is inside...</h2><p>&nbsp;</p></div><div class="dlg-b" style="visibility:hidden"><button class="btn" data-w>${it.slot==='room'?'Move in':it.slot==='trick'?'Use it':'Put it on'}</button><button class="btn quiet" data-x>Keep it for later</button></div>`}),a=s.el;
 fitSVGs($$('.got svg.fit',a));
 SND.file('paper');if(!reduce.matches)$('.pk',a).animate([0,-7,7,-9,9,-6,6,0].map(r=>({transform:`rotate(${r}deg)`})),{duration:560,iterations:2});
 $('[data-w]',a).onclick=()=>{if(wearOf(f)[it.slot]!==it.id)wearIt(f,it);s.close()};
 setTimeout(()=>{if(!a.isConnected)return;a.classList.add('open');SND.file('pop');SND.file('win',{gain:.6,delay:.1});confetti(40,0);$('h2',a).textContent=it.name+'!';$('p',a).textContent=`Worth ${it.price} XP. It is yours now.`;$('.dlg-b',a).style.visibility='';$('[data-w]',a).focus({preventScroll:true})},reduce.matches?60:1150)}
function nameAsk(f){const s=sheet({label:'Name your pet',cls:'alert',first:'input',html:`<form>${palHead({folder:f})}<h2>Give it a name</h2><input class="ans" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Pet name" placeholder="${esc(petName(f))}" value="${esc(store.get('name:'+f,''))}"><div class="dlg-b"><button class="btn" type="submit">Save</button><button class="btn quiet" type="button" data-x>Cancel</button></div></form>`});
 $('form',s.el).addEventListener('submit',e=>{e.preventDefault();store.set('name:'+f,$('input',s.el).value.trim());s.close();shopStage()})}
/* a postcard picture of the pet, made on this device */
async function postcard(f){const s=subjectBy(f),w=wearOf(f),W=1200,H=840;
 const room=roomSVG(w.room).replace('class="roomart"','x="40" y="40" width="1120" height="640"'),pet=walkerSVG(s).replace('<svg ','<svg x="390" y="120" width="420" height="573" overflow="visible" ');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>.a-lid,.a-joy,.a-zz{display:none}</style><rect width="${W}" height="${H}" fill="#f6eedb"/>${room}<ellipse cx="600" cy="668" rx="120" ry="14" opacity=".2"/>${pet}<rect x="40" y="40" width="1120" height="640" fill="none" stroke="#8a7259" stroke-width="4"/></svg>`;
 let url,file;try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(im,0,0);
  x.fillStyle='#2e2a26';x.textBaseline='middle';await document.fonts.load('600 66px Besley').catch(()=>{});x.font='600 66px Besley, Georgia, serif';x.fillText(petName(f),56,738);x.font='700 28px Nunito, sans-serif';x.fillStyle='#5f5446';x.fillText(`${RANKS[rankNo()][1]}, ${s.code}`,58,796);
  const st=streakInfo().n;x.textAlign='right';x.fillText('Study Guide',1144,796);if(st){x.fillStyle='#2e2a26';x.font='600 40px Besley, Georgia, serif';x.fillText(`${st}-day streak`,1144,742)}
  const bl=await new Promise(r=>c.toBlob(r,'image/png'));url=URL.createObjectURL(bl);file=new File([bl],petName(f).replace(/[^\w-]+/g,'-')+'-postcard.png',{type:'image/png'})}catch(e){return toast('The picture could not be made on this device.')}
 const d=sheet({label:'Pet postcard',cls:'pcd',onclose:()=>setTimeout(()=>URL.revokeObjectURL(url),1000),html:`${sheetHead('Your postcard')}<img src="${url}" alt="Postcard of ${esc(petName(f))}"><div class="dlg-b"><button class="btn" data-s>Save or share</button></div>`});SND.file('stamp',{gain:.7});
 $('[data-s]',d.el).onclick=async()=>{try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return}}catch(_){return}const l=document.createElement('a');l.href=url;l.download=file.name;l.click()}}
