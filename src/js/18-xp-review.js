/* ---------- XP you can spend, and mail ranks. "xp" is everything ever earned, "spent" is what went to the shop. ---------- */
function wallet(){return Math.max(0,xpTotal()-store.get('spent',0))}
const RANKS=[[0,'New clerk'],[300,'Stamp sorter'],[1000,'Letter carrier'],[2500,'Mail rider'],[5000,'Station master'],[8000,'Mail train captain'],[12000,'Postmaster']];
const rankNo=()=>{const x=xpTotal();let r=0;RANKS.forEach(([n],i)=>{if(x>=n)r=i});return r};
function giveXP(n){store.set('xp',xpTotal()+n);xpChip()}
const ownsIt=i=>i.rank?rankNo()>=i.rank:store.get('own',[]).includes(i.id);
const petName=f=>store.get('name:'+f,'')||(ANIMALS[f]||ANIMALS._).name.replace(/^(a|an|the) /i,'').replace(/^./,c=>c.toUpperCase());

/* ---------- Smart review: every term has a step and a day it comes back. Wrong: tomorrow. Right: later and later. ---------- */
const GAP=[1,2,4,8,16,32],dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function srsNote(f,id,ok){setTimeout(tbBadge,0);const k='srs:'+f,m=store.get(k,{}),e=m[id],now=dayNo();
 if(!ok)m[id]=[0,now+1];else if(!e)m[id]=[1,now+GAP[1]];else if(e[1]<=now){const b=Math.min(5,e[0]+1);m[id]=[b,now+GAP[b]]}else return false;
 store.set(k,m);return true}
const dueIds=f=>{const now=dayNo();return Object.entries(store.get('srs:'+f,{})).filter(([,e])=>e[1]<=now).map(([id])=>id)};
const dueAll=()=>IDX.subjects.reduce((a,s)=>a+(s.weeks.length?dueIds(s.folder).length:0),0);
function nextDue(){const now=dayNo();let d=null,n=0;IDX.subjects.forEach(s=>Object.values(store.get('srs:'+s.folder,{})).forEach(e=>{if(e[1]<=now)return;if(d==null||e[1]<d){d=e[1];n=1}else if(e[1]===d)n++}));return d==null?null:{days:d-now,n}}
const inDays=n=>n===1?'tomorrow':`in ${n} days`;
/* the first time: the mistakes already saved on this device are ready to review today */
function srsSeed(){if(store.get('srs1',0))return;store.set('srs1',1);IDX.subjects.forEach(s=>{const m=store.get('srs:'+s.folder,{});Object.keys(store.get('miss:'+s.folder,{})).forEach(k=>{const i=k.indexOf(':'),id=k.slice(i+1);if(k.slice(0,i)!=='enum'&&!m[id])m[id]=[0,dayNo()]});if(Object.keys(m).length)store.set('srs:'+s.folder,m)})}
/* terms that were removed from a reviewer also leave the list */
function srsClean(f,by){const m=store.get('srs:'+f,{});let c=false;Object.keys(m).forEach(id=>{if(!by[id]){delete m[id];c=true}});if(c)store.set('srs:'+f,m)}

/* ---------- streak saver: fills in a missed day by itself ---------- */
function useSavers(){const have=store.get('savers',0);if(!have)return;const {days}=streakInfo(),d=new Date(),gap=[];if(days.has(dayKey(d)))return;d.setDate(d.getDate()-1);
 while(!days.has(dayKey(d))){gap.push(dayKey(d));if(gap.length>have)return;d.setDate(d.getDate()-1)}
 if(!gap.length)return;store.set('kept',[...store.get('kept',[]),...gap].slice(-60));store.set('savers',have-gap.length);
 setTimeout(()=>toast(gap.length===1?'Your streak saver covered the day you missed.':`Your streak savers covered the ${gap.length} days you missed.`),1500)}

