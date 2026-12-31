/* ---------- game layer: daily deliveries, mail sack, mastery stamps, boss rounds, stamp album, promotions.
   Everything is saved on this device under "game". It only reads the lesson files; it never changes them. ---------- */
const gG=()=>{const g=store.get('game',{});g.st=g.st||{};g.bd=g.bd||{};g.boss=g.boss||{};g.bday=g.bday||{};g.seen=g.seen||{};g.gw=g.gw||{};return g};
const gS=g=>store.set('game',g);
const gRng=s=>{s=(s%2147483646)+1;return()=>(s=s*16807%2147483647)/2147483647};
/* a term's mastery: 1 right once, 2 still right two days later, 3 still right a week later (from Smart review) */
const termLv=e=>!e?0:e[0]>=3?3:e[0]>=2?2:e[0]>=1?1:0;
const STAMPN=['Not stamped yet','Bronze stamp','Silver stamp','Gold stamp'];
function gMastery(f,ids){const m=store.get('srs:'+f,{}),lv=[0,0,0,0];let sum=0;ids.forEach(id=>{const l=termLv(m[id]);sum+=l;lv[l]++});
 return{pct:ids.length?Math.round(sum/(3*ids.length)*100):0,lv,n:ids.length,stamp:!ids.length||lv[0]?0:lv[1]?1:lv[2]?2:3}}
function gClassPct(s){const n=s.weeks.reduce((a,w)=>a+w.count,0);if(!n)return 0;let sum=0;Object.values(store.get('srs:'+s.folder,{})).forEach(e=>sum+=termLv(e));return Math.min(100,Math.round(sum/(3*n)*100))}
const gGold=()=>IDX.subjects.reduce((a,s)=>a+Object.values(store.get('srs:'+s.folder,{})).filter(e=>termLv(e)===3).length,0);

/* ---- daily deliveries ---- */
function gSayLine(){const g=gG(),dq=gDay(g),left=dq.q.filter(q=>!q.done).length;gS(g);
 return dq.sack?'All done for today. New deliveries come tomorrow.':!left?'All 3 deliveries are done. Open your mail sack below!':`${many(left,'delivery','deliveries')} left today. Finish all 3 to open the mail sack.`}
const QDEF={
 right:{n:15,xp:25,t:()=>'Get 15 answers right',s:'Any class, any question type'},
 typed:{n:6,xp:30,t:()=>'Type 6 answers right',s:'Typing an answer from memory makes it stick better than tapping'},
 combo:{n:5,xp:25,t:()=>'Get 5 right in a row',s:'In any practice'},
 cards:{n:10,xp:20,t:()=>'Sort 10 swipe cards',s:'In Review or any class'},
 fix:{n:3,xp:30,t:()=>'Fix 3 old mistakes',s:'Answer right a question you missed before'},
 score:{n:1,xp:30,t:()=>'Score 80% or more',s:'On a practice of 10 or more questions'},
 boss:{n:1,xp:40,t:()=>'Beat a boss round',s:'Open a class and tap Boss round'},
 cls:{n:1,xp:25,t:q=>`Finish a practice in ${(subjectBy(q.f)||{code:'a class'}).code}`,s:'The class you have not studied in a while'}};
function gDay(g){const d=dayKey();if(g.dq&&g.dq.day===d&&g.dq.q.every(q=>q.k!=='cls'||subjectBy(q.f)))return g.dq;
 const r=gRng(dayNo()*7+3),subs=IDX.subjects.filter(s=>s.weeks.length);
 const cls=subs.map(s=>[g.seen[s.folder]||'',r(),s]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1])[0];
 const missy=IDX.subjects.some(s=>Object.keys(store.get('miss:'+s.folder,{})).length);
 const pool=['right','typed','combo','cards','score',...(missy?['fix','fix']:[]),...(r()<.3?['boss']:[])],out=[];
 while(out.length<2&&pool.length){const k=pool.splice(Math.floor(r()*pool.length),1)[0];if(!out.includes(k))out.push(k)}
 g.dq={day:d,q:[...out.map(k=>({k,p:0})),...(cls?[{k:'cls',f:cls[2].folder,p:0}]:[])],sack:0};return g.dq}
function gEv(type,v=1,f){if(!IDX)return;const g=gG(),dq=gDay(g),got=[];
 dq.q.forEach(q=>{if(q.done)return;const D=QDEF[q.k];
  if(q.k==='cls'){if(type==='finish'&&f===q.f)q.p=1}else if(q.k===type)q.p=type==='combo'?Math.max(q.p,v):q.p+v;
  if(q.p>=D.n){q.p=D.n;q.done=1;got.push(q)}});
 gS(g);if(!got.length)return;
 got.forEach(q=>{giveXP(QDEF[q.k].xp);gPop({kind:'quest',title:QDEF[q.k].t(q),xp:QDEF[q.k].xp})});
 if(dq.q.every(q=>q.done))gPop({kind:'quest',title:'All 3 deliveries done',sub:'Your mail sack is ready.',sack:1});
 gRank()}

/* ---- stamps you collect ---- */
const BADGES=[
 ['first','First letter','Finish your first practice.','1','#4f7a30',g=>g.st.done>=1],
 ['perfect','Perfect paper','Score 100% on 10 or more questions.','100','#b2412e',g=>g.st.perfect>=1],
 ['combo10','Hot streak','Get 10 right in a row.','10','#c46a2b',g=>g.st.combo>=10],
 ['combo25','Unstoppable','Get 25 right in a row.','25','#8a3a7a',g=>g.st.combo>=25],
 ['day3','Three-day route','Study 3 days in a row.','3','#3f6684',()=>streakInfo().n>=3],
 ['day7','Weekly route','Study 7 days in a row.','7','#2b4a61',()=>streakInfo().n>=7],
 ['day30','Monthly route','Study 30 days in a row.','30','#1d3343',()=>streakInfo().n>=30],
 ['r100','Hundred right','Answer 100 questions right.','C','#4f7a30',g=>g.st.right>=100],
 ['r1000','Thousand right','Answer 1,000 questions right.','M','#3a5a22',g=>g.st.right>=1000],
 ['typed50','Sharp pen','Type 50 answers right from memory.','50','#7a5c2e',g=>g.st.typed>=50],
 ['fix20','Second chances','Fix 20 old mistakes.','20','#c49a43',g=>g.st.fixed>=20],
 ['gold1','Gold week','Get a gold stamp on every term of one week.','W','#b8860b',g=>g.st.goldWeek>=1],
 ['gold25','Memory vault','Get 25 terms to gold.','25','#9a7412',()=>gGold()>=25],
 ['boss1','Blot buster','Beat a boss round.','B','#2d2a33',g=>Object.values(g.boss).some(n=>n>0)],
 ['boss3','Boss hunter','Beat the boss in 3 different classes.','3B','#4a3f5c',g=>Object.values(g.boss).filter(n=>n>0).length>=3],
 ['sack7','Busy courier','Open the mail sack on 7 days.','7','#6b4f2a',g=>g.st.sacks>=7],
 ['early','Early bird','Study before 7 in the morning.','AM','#d08a3c',g=>g.st.early],
 ['night','Night owl','Study after 10 at night.','PM','#3b3f6e',g=>g.st.night],
 ['cls5','All-rounder','Finish a practice in 5 different classes.','5','#4f9a8a',g=>Object.keys(g.seen).length>=5]];
function stampArt(b,got){const[,,,gl,col]=b,fs=gl.length>2?16:gl.length>1?19:24;
 return `<svg class="gst${got?'':' lock'}" viewBox="0 0 64 76" aria-hidden="true"><rect x="3" y="3" width="58" height="70" rx="2" fill="#fbf6ea"/><rect x="3" y="3" width="58" height="70" rx="2" fill="none" stroke="#e6d8b8" stroke-width="5" stroke-dasharray="0 6.2" stroke-linecap="round"/><rect x="9" y="9" width="46" height="58" fill="${got?col:'#a39a90'}"/><rect x="12" y="12" width="40" height="52" fill="none" stroke="#fbf6ea" stroke-width="1.3" opacity=".75"/><circle cx="32" cy="34" r="15" fill="#fbf6ea" opacity=".16"/><text x="32" y="${34+fs*.36}" text-anchor="middle" font-family="Besley,Georgia,serif" font-weight="600" font-size="${fs}" fill="#fbf6ea">${got?esc(gl):'?'}</text><path d="M14 58h36" stroke="#fbf6ea" stroke-width="1.2" opacity=".6"/></svg>`}
function gCheck(){if(!IDX)return;const g=gG();let n=0;BADGES.forEach(b=>{if(!g.bd[b[0]]&&b[5](g)){g.bd[b[0]]=dayKey();n++;gPop({kind:'stamp',b})}});if(n)gS(g)}
function gStudied(){const g=gG(),h=new Date().getHours();if(h<7)g.st.early=1;if(h>=22)g.st.night=1;gS(g);gCheck()}

/* ---- promotions ---- */
function gRank(){if(!IDX)return;const g=gG(),r=rankNo();if(g.rank==null||r<g.rank){g.rank=r;gS(g);return}if(r>g.rank){g.rank=r;gS(g);
 const items=(typeof ITEMS!=='undefined'?ITEMS:[]).filter(i=>i.rank===r).length;gPop({kind:'rank',title:RANKS[r][1],sub:items?`${items} new ${items===1?'item':'items'} in the Pet shop.`:'Keep going for the next rank.'})}}

/* ---- what you earn: a small pop-up, one at a time. During a practice or a deck it waits, and the result page lists it instead. ---- */
const GQ=[];let gBusy=false,gHold=false;
const MEDAL=x=>`<svg class="gpi" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#c49a43" stroke="#6b4f1a" stroke-width="2.4"/><circle cx="24" cy="24" r="14" fill="none" stroke="#fbf1da" stroke-width="1.6" stroke-dasharray="2 3"/>${x?`<text x="24" y="31" text-anchor="middle" font-family="Besley,Georgia,serif" font-weight="600" font-size="19" fill="#4a3508">${x}</text>`:'<path d="M24 13l3.2 6.6 7.2 1-5.2 5 1.3 7.2L24 29.4l-6.5 3.4 1.3-7.2-5.2-5 7.2-1z" fill="#fbf1da"/>'}</svg>`;
const earnHTML=(p,open)=>{const T=open&&p.sack?'button':'div';const ic=p.kind==='stamp'?stampArt(p.b,true):p.kind==='rank'?MEDAL():p.sack?SACK(true):LETTER(true),head=p.kind==='stamp'?'New stamp':p.kind==='rank'?'New rank':p.sack?'Mail sack ready':'Delivery done',sub=p.kind==='stamp'?p.b[2]:p.sub||'';
 return `<${T} class="earn"${T==='button'?' type="button" data-sack':''}>${ic}<div><small>${head}</small><b>${esc(p.kind==='stamp'?p.b[1]:p.title)}</b>${sub?`<span>${esc(sub)}</span>`:''}</div>${p.xp?`<em class="tag">+${p.xp} XP</em>`:''}${T==='button'?'<span class="btn sm">Open</span>':''}</${T}>`};
function gSackRow(b){gSack();b.disabled=true;b.querySelector('.btn').replaceWith(Object.assign(document.createElement('em'),{className:'tag ok',textContent:'Opened'}))}
function gPop(p){GQ.push(p);if(gHold||Q&&!Q.over||DK)return;if(!gBusy)gNext()}
function gNext(){if(Q&&!Q.over){gBusy=false;return}const p=GQ.shift();if(!p){gBusy=false;return}gBusy=true;const el=document.createElement('button');el.type='button';el.className='gpop';el.innerHTML=`<span role="status">${earnHTML(p)}</span>`;
 (openSheet()||document.body).appendChild(el);SND.play(p.kind==='stamp'?'earn':p.kind==='rank'?'rank':'deliver');buzz(p.kind==='stamp'?[20,60,20]:14);
 let gone=false;const close=()=>{if(gone)return;gone=true;el.classList.add('out');setTimeout(()=>{el.remove();setTimeout(gNext,120)},240)};
 el.addEventListener('click',close);setTimeout(close,3400)}

/* ---- little pictures ---- */
const LETTER=done=>`<svg class="gqi" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(-6 20 20)"><rect x="5" y="10" width="30" height="21" rx="2" fill="#fbf6ea" stroke="#5f5446" stroke-width="2"/><path d="M6 11l14 11 14-11" fill="none" stroke="#5f5446" stroke-width="2" stroke-linejoin="round"/><rect x="26" y="13" width="6" height="7" fill="#b2412e"/></g>${done?'<circle cx="31" cy="29" r="8" fill="#4f7a30" stroke="#fbf6ea" stroke-width="2"/><path d="M27.5 29l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`;
const SACK=open=>`<svg class="gsk" viewBox="0 0 80 84" aria-hidden="true"><path d="M22 28c-12 10-16 26-12 40 3 10 14 13 30 13s27-3 30-13c4-14 0-30-12-40z" fill="#b48a55" stroke="#4a3420" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 52c10 4 34 4 44 0M15 64c12 5 38 5 50 0" stroke="#8a6436" stroke-width="2" fill="none" stroke-dasharray="3 4"/>${open?'<g transform="rotate(-14 30 16)"><rect x="18" y="6" width="22" height="15" rx="1.5" fill="#fbf6ea" stroke="#4a3420" stroke-width="2"/><path d="M19 7l10 8 10-8" fill="none" stroke="#4a3420" stroke-width="1.8"/></g><g transform="rotate(12 50 14)"><rect x="40" y="5" width="20" height="14" rx="1.5" fill="#e6d3a8" stroke="#4a3420" stroke-width="2"/><rect x="53" y="7" width="5" height="6" fill="#3f6684"/></g>':''}<path d="M24 26c6-4 26-4 32 0l-3 5c-7-3-19-3-26 0z" fill="#9c7444" stroke="#4a3420" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 30c-3 4-9 5-12 3M46 30c3 4 9 5 12 3" stroke="#b2412e" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="30" y="44" width="20" height="14" rx="2" fill="#fbf1da" stroke="#4a3420" stroke-width="1.8"/><path d="M34 49h12M34 53h8" stroke="#8a6436" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const BOSSN=['Smudge','Blotch','Splodge','Inkwell','Drip','Splat','Murk'];
const bossName=s=>BOSSN[Math.max(0,IDX.subjects.indexOf(s))%BOSSN.length];
const bossSVG=c=>`<svg class="gbs" viewBox="0 0 100 104" aria-hidden="true"><g class="gbs-b"><path d="M30 84q-3 12 2 15 5-3 2-15M66 86q-2 9 2 11 4-2 2-11M48 90q-1 6 2 7 3-1 2-7" fill="#24212b" stroke="#120f14" stroke-width="2"/><path d="M50 7c9 0 13 8 21 9 10 1 17 6 18 15 1 8-6 12-5 19 1 8 9 12 6 21-3 10-14 9-21 14-7 4-9 11-19 11s-12-7-19-11c-7-5-18-4-21-14-3-9 5-13 6-21 1-7-6-11-5-19 1-9 8-14 18-15 8-1 12-9 21-9z" fill="#2d2a35" stroke="#120f14" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 30c5-9 14-12 22-12" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/><ellipse cx="71" cy="70" rx="6" ry="3.5" fill="${c}" opacity=".5"/>
<g class="gbs-e"><ellipse cx="37" cy="45" rx="9" ry="10" fill="#fbf6ea"/><ellipse cx="63" cy="45" rx="9" ry="10" fill="#fbf6ea"/><circle cx="39" cy="47" r="4.3" fill="#120f14"/><circle cx="61" cy="47" r="4.3" fill="#120f14"/><circle cx="40.5" cy="45.5" r="1.4" fill="#fff"/><circle cx="62.5" cy="45.5" r="1.4" fill="#fff"/></g>
<path d="M27 33l15 6M73 33l-15 6" stroke="#120f14" stroke-width="4" stroke-linecap="round"/>
<path class="gbs-m" d="M35 64q15 10 30 0q-15 4-30 0z" fill="#fbf6ea" stroke="#120f14" stroke-width="2" stroke-linejoin="round"/><path d="M41 66.5l2 3M50 67.5v3.5M59 66.5l-2 3" stroke="#120f14" stroke-width="1.6"/></g></svg>`;
const HEART=on=>`<svg class="ght${on?'':' off'}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.5S2 14.4 2 7.6A5 5 0 0112 5.3a5 5 0 0110 2.3c0 6.8-10 12.9-10 12.9z" fill="${on?'#b2412e':'#a39a90'}" stroke="#4a2018" stroke-width="1.6"/></svg>`;

/* ---- Progress page ---- */
function gHomeHTML(){const g=gG(),dq=gDay(g);if(g.rank==null)g.rank=rankNo();gS(g);
 const r=rankNo(),x=xpTotal(),nx=RANKS[r+1],lo=RANKS[r][0],pc=nx?Math.round((x-lo)/(nx[0]-lo)*100):100,done=dq.q.filter(q=>q.done).length,all=dq.q.length,ready=done===all&&!dq.sack,nb=Object.keys(g.bd).length;
 const rows=dq.q.map((q,i)=>{const D=QDEF[q.k],in_=`<span class="li">${LETTER(q.done)}</span><span class="lt-t"><b>${esc(D.t(q))}</b><small>${q.done?`Delivered, <span class="xps">+${D.xp} XP</span>`:`<span class="xps">+${D.xp} XP</span>. ${esc(D.s)}`}</small>${q.done||D.n===1?'':`<span class="gp"><span class="meter"><i style="--w:${q.p/D.n*100}%"></i></span>${q.p} of ${D.n}</span>`}</span>`;
  return q.done?`<div class="lrow gdone">${in_}</div>`:`<button class="lrow" data-go="${i}">${in_}${IC.chev}</button>`}).join('');
 const won=BADGES.filter(b=>g.bd[b[0]]).sort((a,b)=>g.bd[a[0]]<g.bd[b[0]]?1:-1).slice(0,4);
 return `<section class="sec" aria-label="Today's deliveries"><h2 class="sec-h">Today's deliveries<span>${done} of ${all} done</span></h2><div class="list">${rows}
 ${ready?`<button class="lrow gsack ready" data-gsack><span class="li">${SACK(true)}</span><span class="lt-t"><b>Your mail sack is ready</b><small>Open it to see your prize.</small></span><span class="btn sm">Open</span></button>`:`<div class="lrow gsack"><span class="li">${SACK(!!dq.sack)}</span><span class="lt-t"><b>Mail sack</b><small>${dq.sack?'Opened. New deliveries come tomorrow.':'Finish all 3 deliveries to open it.'}</small></span></div>`}</div>${done===all&&dq.sack?`<div class="alld">${SCENE.delivered}<p>Everything is delivered. See you tomorrow.</p></div>`:''}</section>
 <div class="pg2"><section class="sec"><h2 class="sec-h">Rank</h2><div class="card rank">${MEDAL(r+1)}<div><b>${esc(RANKS[r][1])}</b><span class="meter gold"><i style="--w:${pc}%"></i></span><p class="note">${nx?`${(nx[0]-x).toLocaleString('en')} XP to ${nx[1]}`:'The highest rank'}</p></div></div></section>
 <section class="sec"><h2 class="sec-h">Stamp album<span>${nb} of ${BADGES.length}</span></h2><button class="card albumb" data-galb aria-label="Open the stamp album. ${nb} of ${BADGES.length} stamps.">${won.concat(BADGES.filter(b=>!g.bd[b[0]])).slice(0,6).map(b=>stampArt(b,!!g.bd[b[0]])).join('')}${IC.chev}</button></section></div>`}
const gRefresh=()=>{const h=$('#gday');if(h)h.innerHTML=gHomeHTML();tbBadge()};
function gHomeBind(el){el.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(go){const q=gDay(gG()).q[+go.dataset.go];if(q&&!q.done){buzz(8);gGo(q)}return}
 if(e.target.closest('[data-gsack]'))gSack();else if(e.target.closest('[data-galb]'))gAlbum()})}
/* ---- Go buttons on deliveries ---- */
let GO=null;
function gGoClass(q){const g=gG(),dq=gDay(g),subs=IDX.subjects.filter(s=>s.weeks.length);
 if(q.k==='cls')return subjectBy(q.f);
 if(q.k==='fix'){const m=subs.map(s=>[Object.keys(store.get('miss:'+s.folder,{})).length,s]).sort((a,b)=>b[0]-a[0])[0];if(m&&m[0])return m[1]}
 const c=dq.q.find(x=>x.k==='cls'&&!x.done);if(c&&subjectBy(c.f))return subjectBy(c.f);
 const last=subs.map(s=>[g.seen[s.folder]||'',s]).sort((a,b)=>a[0]<b[0]?1:a[0]>b[0]?-1:0)[0];return last?last[1]:subs[0]}
function gGo(q){if(q.k==='cards'&&dueAll()){location.hash='#/review';return}
 const s=gGoClass(q);if(s&&q.k==='cards'){location.hash=classHash(s)+'/cards';return} // nothing is due: open a deck instead of an empty page
if(!s)return toast('No class has questions yet.');
 GO={f:s.folder,k:q.k,t:Date.now()};location.hash=classHash(s)}
function gGoRun(s,pr,misses){if(!GO||GO.f!==s.folder||Date.now()-GO.t>8000){GO=null;return}const k=GO.k;GO=null;
 const base=pr.mode==='long'||pr.mode==='miss'?'mc':pr.mode;
 const P=k==='typed'?{mode:'id',n:10}:k==='fix'?(misses()?{mode:'miss',n:'all'}:{mode:base,n:10}):k==='score'?{mode:base,n:10}:k==='right'?{mode:base,n:20}:k==='boss'?{wk:'all',mode:'boss',n:'all'}:{mode:base,n:10};
 if(k==='boss'&&C.terms.length<5)return startQuiz(Object.assign({},pr,{mode:base,n:10}));
 if(k==='fix'&&!misses())toast('No mistakes left here. Here is a practice instead.');
 setTimeout(()=>{if(route().name==='class'&&route().folder===s.folder&&!Q)startQuiz(Object.assign({},pr,P))},260)}

function gSack(){const g=gG(),dq=gDay(g);if(dq.sack||!dq.q.every(q=>q.done)){gS(g);gRefresh();return toast('A new day started, so there are new deliveries.')}
 const r=Math.random();let xp=40+Math.floor(Math.random()*81),saver=0,big=0;if(r<.08&&store.get('savers',0)<2){saver=1;xp=50}else if(r<.2){big=1;xp=150+Math.floor(Math.random()*101)}
 dq.sack=1;g.st.sacks=(g.st.sacks||0)+1;gS(g);giveXP(xp);if(saver)store.set('savers',Math.min(2,store.get('savers',0)+1));
 const S=sheet({label:'Mail sack',cls:'big sk',first:'[data-x]',onclose:()=>{gRefresh();if($('#say'))say(gSayLine());gCheck();gRank()},
  html:`<div class="gsk-w">${SACK(false)}</div><h2>${big?'A heavy sack!':saver?'Something rare!':'Your mail sack'}</h2><p class="skx"><span class="xpc">+${xp} XP</span></p>${saver?'<p>And a streak saver. It covers a day you miss.</p>':''}<p>Three new deliveries come tomorrow.</p><div class="dlg-b"><button class="btn" data-x>Nice</button></div>`});
 /* the sack arrives closed, shakes, then opens */
 setTimeout(()=>{const w=$('.gsk-w',S.el);if(!w)return;w.innerHTML=SACK(true);S.el.classList.add('open')},reduce.matches?0:480);
 SND.play('lid');setTimeout(()=>{SND.play('done',big||saver?100:70);confetti(big?60:36,.1)},550);buzz([10,40,10,40,30])}
function gAlbum(){const g=gG(),nb=Object.keys(g.bd).length;
 sheet({label:'Stamp album',cls:'galbum tall',html:sheetBody('Stamp album',`<p class="note">${nb} of ${BADGES.length} collected. Each one tells you how to get it.</p><ul class="gal-g">${BADGES.map(b=>`<li class="${g.bd[b[0]]?'got':''}">${stampArt(b,!!g.bd[b[0]])}<b>${esc(b[1])}</b><small>${esc(b[2])}</small></li>`).join('')}</ul>`)})}

/* ---- class page ---- */
/* one plain next step, only when there is one: terms that are due today, or mistakes to fix */
function gGuide(s,mN){const du=dueIds(s.folder).length;if(!du&&!mN)return'';
 return `<section class="tip airmail" aria-label="Next step"><div><b>${du?`${many(du,'term')} to review`:`${many(mN,'mistake')} to fix`}</b><p>${du?'Reviewing on time turns them gold.':'Get each one right twice and it leaves the list.'}</p></div>${du?`<a class="btn sm quiet" href="${classHash(s)}/cards">Review</a>`:'<button class="btn sm quiet" data-go2="miss">Fix them</button>'}</section>`}
function gMasteryHTML(s){const ws=s.weeks.map(w=>{const ids=C.terms.filter(t=>t.week===w.week).map(t=>t.id),m=gMastery(s.folder,ids);
  const parts=[[3,'gold'],[2,'silver'],[1,'bronze']].filter(([k])=>m.lv[k]).map(([k,n])=>`${m.lv[k]} ${n}`);if(m.lv[0])parts.push(`${m.lv[0]} to go`);
  return `<div class="gmw">${pmark(m.pct+'%','known',`s${m.stamp}`)}<div><b>Week ${w.week}<span class="vh">, ${STAMPN[m.stamp]}</span></b><span class="meter"><i style="--w:${m.pct}%"></i></span><small>${parts.join(', ')}</small></div></div>`}).join('');
 return `<section class="card gmast"><h2>How well you know it</h2>${ws}<div class="tear"></div><h3 id="scwk"></h3><dl id="sclist"></dl><details><summary>What do bronze, silver and gold mean?${IC.chev}</summary><p>${medalText}</p></details></section>`}

/* ---- boss round: your weakest terms against an ink blot. Right answers hit it (harder in a row and when typed), wrong ones cost a heart. ---- */
function bossItems(){const f=C.s.folder,m=store.get('srs:'+f,{}),mi=store.get('miss:'+f,{}),now=dayNo(),missed=new Set(Object.keys(mi).map(k=>k.slice(k.indexOf(':')+1)));
 const sc=t=>{const e=m[t.id];let v=Math.random()*1.5;if(missed.has(t.id))v+=3;if(!e)v+=1.2;else{if(e[1]<=now)v+=2;v+=(3-Math.min(3,e[0]))*.7}return v};
 const ts=C.terms.map(t=>[sc(t),t]).sort((a,b)=>b[0]-a[0]).slice(0,Math.min(12,C.terms.length)).map(x=>x[1]);
 return shuf(ts).map(t=>{const r=Math.random();return r<.2?makeTF(t,C.terms):{k:r<.6?'mc':'id',id:t.id}})}
function bossStart(q){const n=Q.items.length,need=Math.max(3,Math.ceil(n*.7));Q.boss={hp:100,dmg:Math.ceil(100/need),hearts:3,over:0,win:0,name:bossName(C.s)};
 q.querySelector('.prog').insertAdjacentHTML('beforebegin',`<div class="gbb" id="gbb">${bossSVG(C.s.color)}<div class="gbb-m"><b>${esc(Q.boss.name)}</b><div class="meter gbb-hp" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i id="gbbhp" style="--w:100%"></i></div></div><span class="gbb-h" id="gbbh" role="img" aria-label="3 hearts left">${HEART(1)+HEART(1)+HEART(1)}</span></div>`);
 q.classList.add('bossq');SND.play('grr')}
function bossHit(ok,k){const B=Q.boss;if(!B||B.over)return;const bb=$('#gbb');if(!bb)return;const bs=bb.querySelector('.gbs');
 if(ok){const mult=(Q.streak>=5?2:Q.streak>=3?1.5:1)*(k==='id'||k==='enum'?1.25:1),d=Math.round(B.dmg*mult);B.hp=Math.max(0,B.hp-d);
  const f=document.createElement('span');f.className='gdmg';f.textContent='-'+d+(mult>1?` x${mult}`:'');bb.appendChild(f);setTimeout(()=>f.remove(),1100);
  bs.classList.remove('hit','laugh');void bs.offsetWidth;bs.classList.add('hit');setTimeout(()=>SND.play('pop'),120);
  if(B.hp<=0){B.over=1;B.win=1;bs.classList.add('poof');setTimeout(()=>{SND.play('fwork');confetti(50,.1)},300)}}
 else{B.hearts--;bs.classList.remove('hit','laugh');void bs.offsetWidth;bs.classList.add('laugh');setTimeout(()=>SND.play('hmph'),200);
  const h=$('#gbbh');if(h){h.innerHTML=[0,1,2].map(i=>HEART(i<B.hearts)).join('');h.setAttribute('aria-label',`${B.hearts} ${B.hearts===1?'heart':'hearts'} left`);const lost=h.children[B.hearts];if(lost)lost.classList.add('lose')}
  if(B.hearts<=0)B.over=1}
 if(!B.over&&Q.i+1>=Q.items.length)B.over=1;
 const hp=$('#gbbhp');if(hp){hp.style.setProperty('--w',B.hp+'%');hp.parentNode.setAttribute('aria-valuenow',B.hp);hp.parentNode.classList.toggle('low',B.hp<=30)}
 if(B.over){const c=$('#cont');if(c)c.firstChild.textContent='See results'}}

/* ---- hooks the quiz calls ---- */
function gPre(it){if(!C)return{};const id=it.id,mi=store.get('miss:'+C.s.folder,{}),e=store.get('srs:'+C.s.folder,{})[id];return{miss:Object.keys(mi).some(k=>k.slice(k.indexOf(':')+1)===id),lv:termLv(e)}}
function gAns(it,ok,pre,streak){if(!C)return 0;const g=gG(),st=g.st,typed=it.k==='id'||it.k==='enum';let bonus=0;
 if(ok){st.right=(st.right||0)+1;if(typed)st.typed=(st.typed||0)+1;if(pre.miss){st.fixed=(st.fixed||0)+1;bonus=5}st.combo=Math.max(st.combo||0,streak)}
 if(ok&&it.k!=='enum'&&pre.lv<3&&termLv(store.get('srs:'+C.s.folder,{})[it.id])===3){const t=C.by[it.id],key=C.s.folder+':'+t.week;
  if(!g.gw[key]&&gMastery(C.s.folder,C.terms.filter(x=>x.week===t.week).map(x=>x.id)).stamp===3){g.gw[key]=1;st.goldWeek=(st.goldWeek||0)+1;gPop({kind:'quest',title:`Gold stamp for ${C.s.code} week ${t.week}`,sub:'You remembered every term of the week for over a week.'})}}
 gS(g);
 if(ok){gEv('right');if(typed)gEv('typed');if(pre.miss)gEv('fix')}gEv('combo',ok?streak:0);gCheck();return bonus}
function gCard(ok,n=1){const g=gG();g.st.cards=Math.max(0,(g.st.cards||0)+n);if(n<0)gDay(g).q.forEach(q=>{if(q.k==='cards'&&!q.done)q.p=Math.max(0,q.p+n)});gS(g);if(n>0)gEv('cards')}
function gResultsPre(){if(!Q||!Q.boss||Q.boss.paid)return;const B=Q.boss,g=gG(),f=C.s.folder;B.paid=1;
 if(B.win){B.xp=g.bday[f]===dayKey()?25:80;g.bday[f]=dayKey();g.boss[f]=(g.boss[f]||0)+1;gS(g);Q.xp+=B.xp;giveXP(B.xp)}}
function gResultsPost(pct,n){if(!Q||!C)return;const g=gG(),f=C.s.folder;g.st.done=(g.st.done||0)+1;g.seen[f]=dayKey();if(pct===100&&n>=10)g.st.perfect=(g.st.perfect||0)+1;gS(g);
 if(Q.boss&&Q.boss.win)gEv('boss');
 gEv('finish',1,f);if(pct>=80&&n>=10)gEv('score');gCheck();gRank()}
function gDeckEnd(){gCheck();gRank()}

