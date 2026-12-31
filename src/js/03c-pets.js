/* ---------- the animals: soft 3D toys ----------
   Each one is drawn ahead of time by tools/pets3d and saved as parts: ears, face, eyes, arms, feet, tail. The app puts the parts
   on top of each other and only slides and turns them, so the phone's graphics chip does the work and nothing is drawn again.
   Measured on a frame 110 wide and 150 tall. Feet stand near the bottom, the middle is at 55. */
const ANIMALS={net101:{name:'carrier pigeon',fur:'#8fa3b8',top:32},cc105:{name:'squirrel',fur:'#d0763a',top:22},ipt101:{name:'beaver',fur:'#8a5838',top:29},'gec-sts':{name:'hedgehog',fur:'#8d6b55',top:22},
 'gec-cworld':{name:'sea turtle',fur:'#7fb56e',top:38},'gec-art':{name:'cat',fur:'#eda54f',top:25},'pathfit-4':{name:'rabbit',fur:'#e2d3bb',top:6},_:{name:'mouse',fur:'#b3a9a3',top:28}};
/* where outfits sit: hat brim height, hat size, eye size */
const FIT={net101:{h:49,hs:1.42},cc105:{h:48},ipt101:{h:48},'gec-sts':{h:46,hs:1.55,es:1.36,e:68},'gec-cworld':{h:50},'gec-art':{h:49},'pathfit-4':{h:50},_:{h:49}};
/* the point each part turns around */
const PIV={al:[39,100],ar:[71,100],el:[38,50],er:[72,50],tail:[65,128],fl:[43.5,132],fr:[66.5,132],wl:[34,62],wr:[86,62]};
const wearOf=f=>store.get('wear:'+f,{});
const p3k=f=>P3[f]?f:'_';
const ROOT3=new URL('./',location.href.split('#')[0].split('?')[0]).href;
Object.keys(P3).forEach(k=>HTM.style.setProperty('--p-'+k,`url("${ROOT3}img/pets/${k}.webp")`));
P3.ipt101.L.sig[5]-=17;/* the hard hat sits a little higher, so the eyes show */
const LYC={};
function ly(k,n,c=''){const id=k+n+c;if(LYC[id])return LYC[id];const p=P3[k],q=p.L[n];if(!q)return'';const[ax,ay,w,h,x,y]=q,[fw,fh]=p.F,pc=(a,b)=>+(a/b*100).toFixed(3)+'%',v=k==='ipt101'&&n==='tail'?[43,128]:PIV[n];
 return LYC[id]=`<i class="ly ly-${n}${c?' '+c:''}" style="left:${pc(x,fw)};top:${pc(y,fh)};width:${pc(w,fw)};height:${pc(h,fh)};background-size:${pc(p.W,w)} ${pc(p.H,h)};background-position:${p.W>w?pc(ax,p.W-w):0} ${p.H>h?pc(ay,p.H-h):0}${v?`;transform-origin:${pc(v[0]*5-x,w)} ${pc(v[1]*5-y,h)}`:''}"></i>`}
/* one part on its own, filling its box */
const solo3=(k,n)=>{const p=P3[k],[ax,ay,w,h]=p.L[n];return `<i class="ly1" style="aspect-ratio:${w}/${h};background-size:${p.W/w*100}% ${p.H/h*100}%;background-position:${ax/(p.W-w)*100}% ${ay/(p.H-h)*100}%"></i>`};
/* an outfit at (x, y) on the frame */
const itemBox=(id,x,y,s)=>{const n=id.replace(':','-'),b=I3[n];return b&&{src:`img/items/${n}.webp`,x:x+b[0]*s,y:y+b[1]*s,w:b[2]*s,h:b[3]*s,ox:x,oy:y}};
const it3=(id,x,y,s,c='')=>{const b=id&&itemBox(id,x,y,s);return b?`<img class="it3 ${c}" src="${b.src}" alt="" draggable="false" style="left:${b.x/1.1}%;top:${b.y/1.5}%;width:${b.w/1.1}%;height:${b.h/1.5}%">`:''};
/* what an animal has on. Its own cap, glasses or scarf comes off when something is bought for that place. */
function look3(f,w){const k=p3k(f),F=Object.assign({hs:1.5,e:67,es:1.55},FIT[k]),sig=P3[k].sig,own=s=>sig===s&&!w[s];
 return{k,own,hat:[w.hat,55,F.h,F.hs],eyes:[w.eyes,55,F.e,F.es],neck:[w.neck,55,92,1.3],back:[w.back,55,106,1.18],hand:[w.hand,/balloon|umbrella|wand/.test(w.hand)?95:86,118,1.25]}}
const face3=(f,w)=>{const o=look3(f,w),k=o.k;
 return `${ly(k,'el')}${ly(k,'er')}${ly(k,'skull')}${ly(k,'face','mv')}${ly(k,'eyes','mv a-eye')}${ly(k,'joy','mv a-joy')}${o.own('face')||o.own('eyes')||o.own('hat')?ly(k,'sig','mh'):''}${it3(...o.eyes,'mv')}${it3(...o.hat,'mh')}`};
/* its colors. A bought color is mixed on the phone once, then kept. Until it is ready the normal color shows. */
const TINT={};
const coatVar=(k,c)=>{const i=c&&ITEM[c];if(!i)return`var(--p-${k})`;const id=k+'-'+c.split(':')[1];if(!TINT[id])TINT[id]=tint3(k,i.hex).then(u=>{HTM.style.setProperty('--p-'+id,`url("${u}")`);return u},()=>{delete TINT[id]});return`var(--p-${id},var(--p-${k}))`};
const img3=src=>{const i=new Image();i.src=src;return i.decode().then(()=>i)};
async function tint3(k,hex){const[a,m]=await Promise.all([img3(`img/pets/${k}.webp`),img3(`img/pets/${k}-m.webp`)]),c=document.createElement('canvas');c.width=a.naturalWidth;c.height=a.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});
 const w=c.width,h=c.height,part=y=>{x.clearRect(0,0,w,h);x.drawImage(m,0,y,w,h,0,0,w,h);return x.getImageData(0,0,w,h).data},G=part(0),M=part(h);x.clearRect(0,0,w,h);x.drawImage(a,0,0);
 /* G is light and shade on plain grey, M is how much of each spot is fur */
 const D=x.getImageData(0,0,w,h),d=D.data,n=parseInt(hex.slice(1),16),col=[n>>16,n>>8&255,n&255];
 for(let i=0;i<d.length;i+=4){const f=M[i]/255;if(!d[i+3]||f<.02)continue;const s=G[i]/205;for(let j=0;j<3;j++){const v=s<1?col[j]*s:col[j]+(255-col[j])*Math.min(1,(s-1)*1.5);d[i+j]+=(v-d[i+j])*f}}
 x.putImageData(D,0,0);return URL.createObjectURL(await new Promise(r=>c.toBlob(r,'image/webp',.9)))}
const ZZ='<span class="a-zz" aria-hidden="true"><b>z</b><b>z</b><b>Z</b></span>';
/* the whole animal, standing */
function pet3(f,w=wearOf(f),cls=''){const o=look3(f,w),k=o.k;
 return `<span class="p3 ${cls}" data-pk="${k}" style="--a:${coatVar(k,w.coat)}" aria-hidden="true"><span class="bodyg">${it3(...o.back,'bk')}${ly(k,'tail')}${ly(k,'fl','lg lg1')}${ly(k,'fr','lg lg2')}${ly(k,'body')}${ly(k,'al')}${it3(...o.neck)}${o.own('neck')?ly(k,'sig'):''}<span class="hdg">${face3(f,w)}</span>${o.own('hand')?ly(k,'sig','hn'):''}${it3(...o.hand,'hn')}${ly(k,'ar')}</span>${ZZ}</span>`}
const walkerSVG=(s,w,cls)=>pet3(s.folder,w,cls);
/* only the head, framed so the ears and the hat fit. W and H are the shape of its box. */
function head3(f,w=wearOf(f),cls='bhead',W=44,H=46){const a=ANIMALS[p3k(f)],b=w.hat&&itemBox(...look3(f,w).hat),t=Math.min(a.top,b?b.y:99)-1,u=Math.max(74,(98-t)*W/H),h=u*H/W;
 return `<span class="${cls}" aria-hidden="true"><span class="p3 hd" data-pk="${p3k(f)}" style="--a:${coatVar(p3k(f),w.coat)};width:${11000/u}%;left:${-(55-u/2)/u*100}%;top:${-(98-h)/h*100}%"><span class="hdg">${face3(f,w)}</span></span></span>`}
/* an animal looking over its class stamp, with its paws on the edge */
function pal(s,withStamp=true,i=0){const f=s.folder,w=wearOf(f),o=look3(f,w),k=o.k;
 return `<span class="pal" aria-hidden="true" title="${(ANIMALS[f]||ANIMALS._).name}" style="--a:${coatVar(k,w.coat)}"><span class="p3 up" data-pk="${k}">${it3(...o.back,'bk')}${ly(k,'tail')}${it3(...o.neck)}${o.own('neck')?ly(k,'sig'):''}<span class="hdg">${face3(f,w)}</span>${ZZ}</span>${withStamp?stamp(s):''}<span class="p3 up a-front">${ly(k,'pl')}${ly(k,'pr')}${it3(w.hand,96,104,1.05,'hn')}</span></span>`}
/* the owl: a messenger owl in a postman's cap */
const OWL=`<span class="owl" aria-hidden="true" style="--a:var(--p-owl)"><i class="o-shd"></i><span class="o-all">${ly('owl','feet')}<span class="o-body">${ly('owl','body')}${ly('owl','wl','o-wl')}${ly('owl','wr','o-wr')}<span class="o-face">${ly('owl','eyes','mv o-open')}${ly('owl','joy','mv o-joy')}${ly('owl','brows','mv o-brows')}${ly('owl','beak','mv')}</span>${ly('owl','hat')}</span></span><span class="o-zz"><b>z</b><b>z</b><b>Z</b></span></span>`;
const bossSVG=()=>`<span class="gbs" aria-hidden="true" style="--a:var(--p-boss)"><span class="gbs-b">${ly('boss','b')}</span></span>`;
/* a pet drawn on a canvas, for the postcard */
async function drawPet(x,f,left,top,u){const w=wearOf(f),o=look3(f,w),k=o.k,p=P3[k],src=w.coat&&ITEM[w.coat]?await tint3(k,ITEM[w.coat].hex):`img/pets/${k}.webp`,A=await img3(src);
 const L=n=>{const q=p.L[n];if(q)x.drawImage(A,q[0],q[1],q[2],q[3],left+q[4]/5*u,top+q[5]/5*u,q[2]/5*u,q[3]/5*u)},I=async a=>{const b=a[0]&&itemBox(...a);if(b)x.drawImage(await img3(b.src),left+b.x*u,top+b.y*u,b.w*u,b.h*u)};
 await I(o.back);['tail','fl','fr','body','al'].forEach(L);await I(o.neck);if(o.own('neck'))L('sig');['el','er','skull','face','eyes'].forEach(L);if(o.own('face')||o.own('eyes')||o.own('hat'))L('sig');await I(o.eyes);await I(o.hat);if(o.own('hand'))L('sig');await I(o.hand);L('ar')}
