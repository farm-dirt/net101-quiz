/* ---------- data ---------- */
let IDX=null;const WEEKS=new Map();
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.json()}
async function loadClass(s){
 const ws=await Promise.all(s.weeks.map(w=>WEEKS.has(w.file)?WEEKS.get(w.file):getJSON(w.file).then(d=>{WEEKS.set(w.file,d);return d})));
 const terms=[],pairs={},notes={};
 ws.forEach(d=>{d.terms.forEach(t=>terms.push(Object.assign({week:d.week},t)));Object.assign(pairs,d.pairs||{});for(const[g,n]of Object.entries(d.groupNotes||{}))notes[d.week+':'+g]=n});
 const by={};terms.forEach(t=>by[t.id]=t);
 const enums=[];ws.forEach(d=>(d.enum||[]).forEach(e=>enums.push(Object.assign({week:d.week},e))));const enumBy={};enums.forEach(e=>enumBy[e.id]=e);
 const forms=new Map(terms.map(t=>{const f=new Set();for(const x of[t.term,t.key,...(t.accept||[])]){if(!x)continue;const n=norm(x);if(!n)continue;f.add(n);if(n.length>5)f.add(n.endsWith('s')?n.slice(0,-1):n+'s')}return[t.id,f]}));
 return{s,terms,by,pairs,notes,forms,enums,enumBy};
}
const subjectBy=f=>IDX.subjects.find(s=>s.folder===f);
const classHash=s=>'#/c/'+encodeURIComponent(s.folder);

