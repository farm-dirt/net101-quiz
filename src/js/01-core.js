const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z0-9]/g,'');
const lev=(a,b)=>{let q=null,p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(q&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],q[j-2]+1)}q=p;p=c}return p[b.length]};
const tol=x=>x.length<=5?0:x.length<=9?1:2;
/* what is saved on this device. If a saved value is damaged (the wrong kind of thing), the usual one is used instead of stopping the app. */
const kindOf=v=>v===null?'null':Array.isArray(v)?'list':typeof v;
const store={off:false,get(k,d){try{const v=localStorage.getItem('studyguide:'+k);if(v==null)return d;const x=JSON.parse(v),a=kindOf(d),b=kindOf(x);if(b==='null')return d;return (a==='list'||a==='object'||a==='number')&&a!==b?d:x}catch(e){return d}},
 set(k,v){try{localStorage.setItem('studyguide:'+k,JSON.stringify(v))}catch(e){this.off=true}}};
try{localStorage.setItem('studyguide:try','1');localStorage.removeItem('studyguide:try')}catch(e){store.off=true}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,reduce.matches?0:ms));
const STAR='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const HTM=document.documentElement;
const IOS='cubic-bezier(.32,.72,0,1)',ONE='cubic-bezier(.22,.25,0,1)';
/* which of the two designs is on: 'ios' (iPhone, iPad, Mac) or 'oneui' (Samsung and everything else) */
const ios=()=>HTM.dataset.os==='ios',curve=()=>ios()?IOS:ONE;
/* the second tap of a double tap must not press something on the screen that just appeared. New screens, questions and
   answers call hold(); taps in that short moment are dropped. The tabs stay free, because people do tap them fast. */
let holdTill=0;const hold=(ms=350)=>{holdTill=performance.now()+ms};
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail!==0&&performance.now()<holdTill&&!(e.target.closest&&e.target.closest('.tb'))){e.stopImmediatePropagation();e.preventDefault()}},true);
const many=(n,one,more)=>`${n} ${n===1?one:more||one+'s'}`;
