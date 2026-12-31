/* ---------- small shared pieces: a number in a circle, an empty page, a page that is loading ---------- */
const pmark=(big,small='',cls='')=>`<span class="pm ${cls}" aria-hidden="true"><b>${big}</b>${small?`<i>${small}</i>`:''}</span>`;
const shortDate=(d=new Date())=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
const emptyHTML=(sc,h,p,b='',id='')=>`<div class="card empty">${OWL}<h2>${h}</h2><p>${p}</p>${b?`<button class="btn"${id?` id="${id}"`:''}>${b}</button>`:''}</div>`;
const loadingHTML=t=>`<div class="loading" role="status">${OWL}<p>${t}</p></div>`;
/* which class a page or a card belongs to */
const kc=s=>`data-k="${esc(s.folder)}" style="--sc:${esc(s.color)}"`;
