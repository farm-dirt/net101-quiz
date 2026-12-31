/* a shuffled bag: everything comes out once before anything repeats, even after closing the app */
function bag(key,list){let b=store.get('bag:'+key,[]).filter(i=>i<list.length);const last=store.get('bagl:'+key,-1);
 if(!b.length){b=shuf(list.map((_,i)=>i));if(list.length>1&&b[b.length-1]===last)b.unshift(b.pop())}
 const i=b.pop();store.set('bag:'+key,b);store.set('bagl:'+key,i);return list[i]}
const MLINES=[['Nice streak!','You are warming up.','Look at you go.','Three? Easy.','That was smooth.','The owl noticed.','Keep that rhythm.','Somebody reviewed.'],
 ['You are on fire!','Who is this genius?','Five and flying.','Your teacher should see this.','Nobody can stop you now.','Okay, show-off.','The owl is impressed. Slightly.','That is exam-ready.'],
 ['Unstoppable!','Legend.','Are you reading my mind?','Frame this one.','The reviewer fears you.','Perfect memory unlocked.','Save some points for the others.','The owl is speechless.']];
const between=(a,b)=>a+Math.random()*(b-a),times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const mText=(n,line)=>`<div class="mc"><h2>${n} in a row!</h2><p>${line} Bonus XP added.</p></div>`;
/* eight scenes. Each gets the streak n, its level (0, 1 or 2) and the line to say. No animals, so you can stay focused. */
const SCENES={
 star:(n,l,t)=>({html:`<div class="rays"></div><i class="m-hero">${STAR}</i>${mText(n,t)}${times(10+l*6,k=>{const a=Math.PI*2*k/(10+l*6),d=between(130,260);return `<i class="big" style="--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px;--rot:${between(-150,150)}deg;--dl:${between(250,450)}ms">${STAR}</i>`})}`}),
 stamps:(n,l,t)=>({html:`${[[18,20,-18],[80,17,14],[14,74,10],[84,76,-12],[50,12,4],[50,88,-6]].slice(0,4+l).map(([x,y,a],i)=>`<i class="m-pm" style="left:${x}%;top:${y}%;--a:${a}deg;--dl:${150+i*150}ms"><svg viewBox="0 0 120 80"><g fill="none" stroke="currentColor" stroke-width="3"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="25" stroke-width="1.6"/><path d="M74 24q8-7 16 0t16 0t12-2M77 36q8-7 16 0t16 0t9-2M77 48q8-7 16 0t16 0t9-2M74 60q8-7 16 0t16 0t12-2"/></g><text x="40" y="52" text-anchor="middle" font-family="Besley,Georgia,serif" font-size="32" fill="currentColor">${n}</text></svg></i>`).join('')}${mText(n,t)}`,
  fx:()=>[150,300,450,600].forEach(d=>setTimeout(()=>Q&&SND.play('thud'),d))}),
 fireworks:(n,l,t)=>({html:`${times(26,()=>`<b class="m-tw" style="left:${between(2,98)}%;top:${between(2,60)}%;--dl:${between(0,900)}ms"></b>`)}${[[24,24],[76,20],[50,14],[12,72],[88,70],[34,87],[68,89]].slice(0,3+l*2).map(([x,y],i)=>`<i class="m-fw" style="left:${x}%;top:${y}%;--c:${['#f0c765','#e98a6f','#9fd0c4','#f6eedb','#b9d08a','#f0a9b4','#8fb9dc'][i]};--dl:${i*(l?170:260)}ms">${times(14,k=>`<u style="--a:${k*360/14}deg;--d:${between(60,96)}px"></u>`)}</i>`).join('')}${mText(n,t)}`,
  fx:()=>setTimeout(()=>Q&&SND.play('fwork'),120)}),
 train:(n,l,t)=>({html:`<div class="m-track"></div><div class="m-train"><div class="m-puffs">${times(6,i=>`<u style="--dl:${i*230}ms"></u>`)}</div><svg viewBox="0 0 ${150+(3+l)*92} 90"><g stroke="#3b2f26" stroke-width="2.5" stroke-linejoin="round">${times(3+l,i=>`<g transform="translate(${i*92} 0)"><path d="M78 62h14" /><rect x="4" y="30" width="76" height="36" rx="5" fill="${['#c8752e','#4a6f9c','#5f8a3e','#8f4f6b','#c49a43'][i]}"/><rect x="26" y="18" width="32" height="26" rx="3" fill="#f6eedb"/><path d="M26 20l16 13 16-13" fill="none"/><circle class="wh" cx="22" cy="70" r="9" fill="#6f6354"/><circle class="wh" cx="62" cy="70" r="9" fill="#6f6354"/></g>`)}<g transform="translate(${(3+l)*92} 0)"><rect x="6" y="16" width="40" height="48" rx="4" fill="#b2412e"/><rect x="14" y="24" width="24" height="16" rx="2" fill="#f6eedb"/><path d="M0 14h52" stroke-width="6"/><rect x="46" y="32" width="66" height="32" rx="9" fill="#b2412e"/><path d="M88 32l-3-20h18l-3 20z" fill="#3b2f26"/><circle cx="64" cy="30" r="7" fill="#c49a43"/><path d="M112 62l20 12h-26z" fill="#c49a43"/><circle class="wh" cx="26" cy="68" r="12" fill="#6f6354"/><circle class="wh" cx="64" cy="71" r="9" fill="#6f6354"/><circle class="wh" cx="92" cy="71" r="9" fill="#6f6354"/></g></g></svg></div>${mText(n,t)}`,
  fx:()=>setTimeout(()=>Q&&SND.play('toot'),250)}),
 balloon:(n,l,t)=>({html:`${[[8,16,90],[62,9,120],[78,40,80],[2,52,110]].map(([x,y,w],i)=>`<u class="m-cloud" style="left:${x}%;top:${y}%;width:${w}px;--dl:${i*-1.3}s"></u>`).join('')}${times(1+l,i=>`<div class="m-bal b${i}" style="--dl:${i*220}ms"><svg viewBox="0 0 120 170"><g stroke="#3b2f26" stroke-width="2.5" stroke-linejoin="round"><path d="M44 112l6 28M76 112l-6 28" fill="none"/><path d="M60 4C24 4 6 30 6 56c0 26 24 44 38 58h32c14-14 38-32 38-58C114 30 96 4 60 4z" fill="${['#c8752e','#4a6f9c','#5f8a3e'][i]}"/><path d="M60 4C44 4 34 30 34 56c0 26 10 44 18 58h16c8-14 18-32 18-58C86 30 76 4 60 4z" fill="#f6eedb"/><rect x="46" y="138" width="28" height="22" rx="4" fill="#9c7545"/><path d="M46 146h28" /></g>${i?'':`<text x="60" y="72" text-anchor="middle" font-family="Besley,Georgia,serif" font-size="${n>9?36:46}" fill="#3b2f26">${n}</text>`}</svg></div>`)}${mText(n,t)}`,fx:()=>SND.play('whee')}),
 fire:(n,l,t)=>({html:`<div class="m-heat"></div><div class="m-fire"><svg viewBox="0 0 120 150"><path class="f1" d="M60 4c8 26 44 44 44 88 0 32-20 52-44 52S16 124 16 94c0-22 14-32 18-52 10 8 14 16 14 26C58 52 64 30 60 4z" fill="#c8502e"/><path class="f2" d="M62 40c6 18 28 32 28 60 0 24-14 38-30 38s-30-14-30-34c0-16 10-24 14-38 6 6 10 12 10 20 6-10 10-26 8-46z" fill="#e79a3a"/><path class="f3" d="M60 78c4 12 16 18 16 36 0 14-8 22-16 22s-18-8-18-20c0-12 8-16 10-26 4 4 6 8 6 12 2-6 4-14 2-24z" fill="#f7dc8a"/></svg></div>${times(14+l*8,()=>`<u class="m-ember" style="left:${between(22,78)}%;--dl:${between(0,1300)}ms;--dx:${between(-60,60)}px;--s:${between(4,9)}px"></u>`)}${mText(n,t)}`,fx:()=>SND.play('flame')}),
 board:(n,l,t)=>({html:`<div class="m-board">${[String(n),'IN','A','ROW'].map((w,i)=>`<span class="m-w${i?'':' num'}">${[...w].map(c=>`<i data-c="${c}">&nbsp;</i>`).join('')}</span>`).join('')}</div><div class="mc"><p>${t} Bonus XP added.</p></div>`,
  fx:m=>{const T=[...m.querySelectorAll('[data-c]')],AB='ABCDEFGHJKLMNPRSTUVWXYZ0123456789';T.forEach((e,i)=>{let k=0;const end=5+i*2,go=()=>{if(!e.isConnected)return;const fin=k++>=end;e.textContent=fin?e.dataset.c:AB[Math.floor(Math.random()*AB.length)];e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl');if(fin){e.classList.add('set');SND.play('tick',i)}else setTimeout(go,62)};setTimeout(go,180)})}}),
 planes:(n,l,t)=>{const W=innerWidth,H=innerHeight;return{html:`${times(3+l*2,i=>{const y=H*[.24,.84,.14,.92,.3,.78,.9][i],L=i%2,a=L?W+60:-60,b=L?-80:W+80,c=H*(i%2?.12:-.12),R=Math.min(W,H)*.13;
   const d=`M${a} ${y} C${W*(L?.8:.2)} ${y+c} ${W*(L?.62:.38)} ${y-c} ${W/2} ${y} c${L?-R:R} ${-R*.2} ${L?-R:R} ${-R*1.7} 0 ${-R*1.7} c${L?R:-R} 0 ${L?R:-R} ${R*1.5} 0 ${R*1.7} C${W*(L?.35:.65)} ${y+c*.4} ${W*(L?.2:.8)} ${y-c} ${b} ${y-c*1.4}`;
   return `<svg class="m-trail" width="${W}" height="${H}"><path d="${d}" pathLength="100" style="--dl:${i*170}ms"/></svg><i class="m-plane" style="offset-path:path('${d}');--dl:${i*170}ms"><svg viewBox="0 0 48 34"><g stroke="#3b2f26" stroke-width="2" stroke-linejoin="round"><path d="M2 4l44 13L2 30l8-13z" fill="#fdf8ea"/><path d="M10 17h36L2 30z" fill="${['#e9d3a2','#bcd0de','#cfe0bb','#efc4b2','#e0c3d0','#e9d3a2','#bcd0de'][i]}"/></g></svg></i>`})}${mText(n,t)}`,fx:()=>SND.play('flap')}}
};
function milestone(n){if(!Q)return;$('.mile')?.remove();if(!Q.cur||!Q.cur.done||Q.over)return;const l=n>=10?2:n>=5?1:0,line=bag('line'+l,MLINES[l]),name=reduce.matches?'star':bag('scene',Object.keys(SCENES)),sc=SCENES[name](n,l,line);
 const m=document.createElement('div');m.className='mile s-'+name+' l'+l;m.setAttribute('role','status');m.setAttribute('aria-label',`${n} in a row! ${line}`);m.innerHTML=sc.html;document.body.appendChild(m);
 SND.play('mile',n);buzz([14,70,14]);if(sc.fx&&!reduce.matches)sc.fx(m);if(l===2)confetti(40,.25);
 let gone=false;const close=()=>{if(gone)return;gone=true;m.classList.add('out');setTimeout(()=>m.remove(),320)};/* it never blocks: the first tap anywhere ends it, and still presses what is under it */
 addEventListener('pointerdown',close,{once:true,passive:true});setTimeout(close,l>1?1800:1500)}
/* a short meaning, written as a sentence of its own: "is a small unit" becomes "A small unit" */
const cap=x=>{x=String(x||'').trim().replace(/^(is|are)\s+/i,'');return esc(x.charAt(0).toUpperCase()+x.slice(1)+(/[.!?]$/.test(x)?'':'.'))};
const du=(g,label,title,body)=>({g,title,body,html:`<div class="du ${g?'g':'you'}"><small>${label}</small>${title?`<b class="dt">${title}</b>`:''}${body}</div>`});
/* two slips side by side: theirs at the left, the right one at the right, then what makes the two different.
   Where the slips would get too narrow to read, the names stay side by side and the meanings move under them. */
const duel=(a,b,more='')=>`<div class="duw"><div class="duel${a?'':' one'}">${a?a.html:''}${b.html}</div>${a&&a.title?`<div class="un">${[a,b].map(x=>`<div class="unx"><b>${x.title}</b>${x.body}</div>`).join('')}</div>`:''}</div>${more}`;
const inLesson=w=>{const a=String(w||'').trim().toLowerCase();return a.length>2&&C.terms.some(t=>(t.def+' '+(t.gist||'')).toLowerCase().split(/[^a-z0-9-]+/).includes(a))};
function wrongTerm(t,o,c,k){
 const right=du(1,c.skipped?'The answer':'Right answer',esc(t.term),`<p>${c.skipped||!o?esc(t.def):cap(t.gist)}</p>`);
 if(c.skipped)return duel('',right);
 if(!o)return duel(du(0,'You answered',esc(c.given),`<p>${inLesson(c.given)?'This word is in the lesson, but it is not a term to learn.':'This is not a term in this class.'}</p>`),right);
 const pair=C.pairs[[t.id,o.id].sort().join('|')],g=o.group===t.group&&o.week===t.week&&C.notes[t.week+':'+t.group],d=[pair,g].filter(Boolean).map(esc).join(' ');
 return duel(du(0,k==='mc'?'You picked':'You answered',esc(o.term),`<p>${cap(o.gist)}</p>`),right,d?`<div class="diff"><b>The difference</b><p>${d}</p></div>`:'')}
function next(){if(!Q)return;Q.i++;if(Q.i>=Q.items.length||(Q.boss&&Q.boss.over))return results();ask()}
function onQuizClick(e){
 if(!Q)return;
 const z=e.target.closest('[data-zoom]');if(z)return zoom(z.dataset.zoom,z.querySelector('img').alt);
 const o=e.target.closest('[data-o],[data-tf]');
 if(o){if(!Q.cur.done&&!o.disabled&&!e.target.closest('.sheet')){if(o.dataset.o)Q.cur.sel=o.dataset.o;else Q.cur.sel=o.dataset.tf==='1';check()}return}
 const b=e.target.closest('button');if(!b){if(Q.cur&&Q.cur.done&&!Q.over&&e.target.closest('.qcard'))peek();return}
 switch(b.id){
  case 'peek':return peek();
  case 'chk':return check();
  case 'skip':return check(true);
  case 'cont':return next();
  case 'qx':return Q.over||!Q.log.length?history.back():askLeave();
  case 'rclass':return history.back();
  case 'rrev':{const h=classHash(C.s)+'/cards';Q.leave=true;history.back();return void setTimeout(()=>{location.hash=h},60)}
  case 'rweek':return restart(null,{wk:b.dataset.w,n:10,mode:kindsOf(Q.pr.mode).length?Q.pr.mode:'mc'});
  case 'rretry':return restart(Q.log.filter(x=>!x.ok).map(x=>Q.items.find(y=>y.id===x.id&&y.k===x.k)).filter(Boolean));
  case 'ragain':return restart();
 }
}
/* the new questions are made first: if there are none, the results stay on screen instead of leaving an empty page */
function restart(only,more){const pr=Object.assign({},Q.pr,{retry:!!only},more);if(only?!only.length:!buildItems(pr).items.length)return toast('No mistakes left here. Pick something else to practice.');const q=$('.quiz:not(.closing)');if(q)q.remove();$('.confetti')?.remove();Q=null;startQuiz(pr,only,true)}
document.addEventListener('keydown',e=>{
 if(openSheet()||e.repeat)return;
 if(!Q||!Q.cur||Q.over)return;
 const inInput=e.target.matches&&e.target.matches('input');
 if(e.key==='Enter'){
  if(Q.cur.done){const b=$('#cont');if(b){e.preventDefault();b.click()}}
  else if(!inInput&&!$('#chk').disabled&&!$('#qf').hidden){e.preventDefault();check()}
  return}
 if(Q.cur.done||inInput)return;const it=Q.items[Q.i];
 if(it.k==='mc'){const k='1234'.indexOf(e.key);if(k>=0){const o=$$('.opt')[k];if(o)o.click()}}
 if(it.k==='tf'){const k=e.key.toLowerCase();if(k==='t'||k==='1')$('[data-tf="1"]').click();if(k==='f'||k==='2')$('[data-tf="0"]').click()}
});
function zoom(src,alt){sheet({label:'Picture',cls:'viewer',html:`<button class="ibtn" data-x aria-label="Close">${IC.close}</button><img data-x src="${esc(src)}" alt="${esc(alt)}">`})}
