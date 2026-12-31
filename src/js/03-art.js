/* subject emblems: drawn like small engraved stamps */
const P='#f6eedb',K='#2e2a26',G='#c49a43';
const EM={
 net101:`<svg viewBox="0 0 48 48"><path d="M2 17q11 7 22 0t22 0" stroke="${P}" stroke-width="1.4" fill="none"/><path d="M24 9v35" stroke="${P}" stroke-width="3.4" stroke-linecap="round"/><path d="M14 15h20M16 21h16" stroke="${P}" stroke-width="2.6" stroke-linecap="round"/><circle cx="14" cy="13" r="2" fill="${G}"/><circle cx="34" cy="13" r="2" fill="${G}"/><path d="M38 28l3-5-5 1 3-5" stroke="${G}" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>`,
 cc105:`<svg viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="36" rx="2" fill="${P}"/><path d="M12 18h24M12 30h24" stroke="${K}" stroke-width="1.6"/><rect x="20" y="10" width="8" height="3" rx="1.5" fill="${G}"/><rect x="20" y="22" width="8" height="3" rx="1.5" fill="${G}"/><rect x="20" y="34" width="8" height="3" rx="1.5" fill="${G}"/></svg>`,
 ipt101:`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="13" fill="none" stroke="${P}" stroke-width="7" stroke-dasharray="4.6 3.6"/><circle cx="24" cy="24" r="11" fill="${P}"/><circle cx="24" cy="24" r="4.5" fill="${G}" stroke="${K}" stroke-width="1.4"/></svg>`,
 'gec-sts':`<svg viewBox="0 0 48 48"><g transform="rotate(-28 24 20)"><rect x="8" y="16" width="30" height="8" rx="2" fill="${P}"/><rect x="36" y="14.5" width="5" height="11" rx="1.5" fill="${G}"/><rect x="5" y="17.5" width="4" height="5" fill="${P}"/></g><path d="M24 24l-8 18M24 24l8 18M24 24v18" stroke="${P}" stroke-width="2" stroke-linecap="round"/><circle cx="38" cy="8" r="1.6" fill="${G}"/><circle cx="43" cy="15" r="1.1" fill="${P}"/></svg>`,
 'gec-cworld':`<svg viewBox="0 0 48 48"><circle cx="24" cy="21" r="14" fill="${P}"/><ellipse cx="24" cy="21" rx="6" ry="14" fill="none" stroke="${K}" stroke-width="1.3"/><path d="M10 21h28M12.5 14h23M12.5 28h23" stroke="${K}" stroke-width="1.1"/><path d="M8 21a16 16 0 0032 0" fill="none" stroke="${G}" stroke-width="2.2"/><path d="M24 37v5M17 43h14" stroke="${G}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
 'gec-art':`<svg viewBox="0 0 48 48"><path d="M24 7C12 7 5 15 5 24c0 9 7 16 15 16 4 0 4-3 3-5-1-3 1-5 4-5h5c6 0 11-4 11-10C43 13 35 7 24 7z" fill="${P}"/><circle cx="15" cy="20" r="3" fill="#b2412e"/><circle cx="22" cy="14" r="3" fill="${G}"/><circle cx="31" cy="15" r="3" fill="#3f6684"/><circle cx="35" cy="22" r="3" fill="#5f8a3e"/><circle cx="13" cy="29" r="3.4" fill="none" stroke="${K}" stroke-width="1.2"/></svg>`,
 'pathfit-4':`<svg viewBox="0 0 48 48"><rect x="14" y="22" width="20" height="4" rx="2" fill="${P}"/><rect x="7" y="14" width="7" height="20" rx="2.5" fill="${P}"/><rect x="34" y="14" width="7" height="20" rx="2.5" fill="${P}"/><rect x="3" y="18" width="4" height="12" rx="2" fill="${G}"/><rect x="41" y="18" width="4" height="12" rx="2" fill="${G}"/></svg>`,
 _:`<svg viewBox="0 0 48 48"><path d="M8 10q8-3 16 2v28q-8-5-16-2z" fill="${P}"/><path d="M40 10q-8-3-16 2v28q8-5 16-2z" fill="${P}"/><path d="M24 12v28" stroke="${K}" stroke-width="1.4"/><path d="M12 17q5-1 8 1M12 23q5-1 8 1M28 18q3-2 8-1M28 24q3-2 8-1" stroke="${G}" stroke-width="1.4" fill="none"/></svg>`
};
const stamp=s=>`<span class="stamp" style="--sc:${esc(s.color)}" aria-hidden="true"><i>${EM[s.folder]||EM._}</i></span>`;
const KL='#3a2f27',SK=`stroke="${KL}" stroke-width="1.4" stroke-linejoin="round"`;
/* ---------- the pet shop: everything XP can buy. The outfits themselves are drawn in tools/pets3d/items.json. ---------- */
const ST5='M0-7l2 4.4 4.8.6-3.5 3.3.9 4.7L0 3.7-4.2 6l.9-4.7L-6.8-2l4.8-.6z';
const ITEMS=[
 // hats
 ['party','hat','Party cone',60,''],
 ['beanie','hat','Knit beanie',80,''],
 ['straw','hat','Straw hat',90,''],
 ['salakot','hat','Salakot',120,''],
 ['flowers','hat','Flower crown',130,''],
 ['santa','hat','Santa hat',140,''],
 ['chef','hat','Chef hat',150,''],
 ['grad','hat','Graduation cap',220,''],
 ['witch','hat','Witch hat',240,''],
 ['tophat','hat','Top hat',260,''],
 ['phones','hat','Headphones',300,''],
 ['halo','hat','Halo',450,''],
 ['crown','hat','Royal crown',800,''],
 ['postcap','hat','Station master cap',0,'',4],
 // glasses
 ['round','eyes','Round glasses',70,''],
 ['nerd','eyes','Study glasses',90,''],
 ['threed','eyes','3D glasses',120,''],
 ['shades','eyes','Cool shades',140,''],
 ['hearts','eyes','Heart glasses',160,''],
 ['stars','eyes','Star glasses',180,''],
 ['mono','eyes','Monocle',200,''],
 // neck
 ['scarf','neck','Warm scarf',80,''],
 ['bow','neck','Bow tie',90,''],
 ['tie','neck','School necktie',100,''],
 ['bell','neck','Little bell',120,''],
 ['sampaguita','neck','Sampaguita garland',180,''],
 ['pearls','neck','Pearl necklace',230,''],
 ['medal','neck','Letter carrier medal',0,'',2],
 // back
 ['bag','back','School bag',160,''],
 ['cape','back','Hero cape',260,''],
 ['parol','back','Parol lantern',320,''],
 ['fairy','back','Fairy wings',400,''],
 ['jet','back','Jetpack',600,''],
 ['gold','back','Golden wings',0,'',6],
 // hold
 ['flag','hand','Little flag',60,''],
 ['pencil','hand','Big pencil',80,''],
 ['milktea','hand','Milk tea',90,''],
 ['sorbetes','hand','Sorbetes',90,''],
 ['balloon','hand','Red balloon',100,''],
 ['umbrella','hand','Umbrella',160,''],
 ['guitar','hand','Tiny guitar',220,''],
 ['wand','hand','Star wand',260,''],
 // colors: [main]
 ['snow','coat','Snow',150,'#eee7d8'],['rose','coat','Rose',150,'#dba2a3'],['mint','coat','Mint',180,'#9fc4ab'],['skyb','coat','Sky blue',180,'#9cbdd2'],['lilac','coat','Lilac',220,'#b8a5cc'],['night','coat','Midnight',260,'#5d6b80'],['honey','coat','Golden',500,'#e0b54d'],
 // rooms
 ['class','room','Classroom',120],['library','room','Library',200],['beach','room','Beach',240],['night','room','Starry night',240],['xmas','room','Christmas night',300],['fiesta','room','Fiesta',320],['stage','room','Concert stage',420],
 // tricks
 ['spin','trick','Spin',100,'Turns around like a top'],['flip','trick','Backflip',180,'A full flip in the air'],['dance','trick','Budots dance',220,'Side to side, feeling the beat'],['moon','trick','Moonwalk',280,'Slides back like a pro'],['poof','trick','Vanish',380,'Poof. Gone. Then back again']
].map(a=>({id:a[1]+':'+a[0],slot:a[1],name:a[2],price:a[3],art:a[1]==='trick'?a[4]:'',hex:a[1]==='coat'?a[4]:'',rank:a[5]||0}));
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
/* rooms: simple printed scenes behind the pet */
const ROOMS={
 _:`<rect width="400" height="260" fill="#cfdcd8"/><rect y="90" width="400" height="90" fill="#e8dfc8"/><path d="M0 168q90-40 190-12t210-10v114H0z" fill="#a8b892"/><path d="M0 200q130-26 400-6v66H0z" fill="#8ba274"/><circle cx="330" cy="50" r="20" fill="#f3dc9c"/><g fill="#fff" opacity=".7"><ellipse cx="90" cy="48" rx="34" ry="9"/><ellipse cx="112" cy="41" rx="20" ry="9"/></g>`,
 class:`<rect width="400" height="260" fill="#e9dcbd"/><rect x="60" y="24" width="280" height="120" rx="4" fill="#8d6a35"/><rect x="68" y="32" width="264" height="104" fill="#3f5a48"/><g stroke="#e9e6d2" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"><path d="M90 56h60M90 74h90M90 92h48"/><path d="M230 100l26-44 26 44zM300 60h14M300 76h14"/></g><rect y="196" width="400" height="64" fill="#c79b68"/><path d="M0 196h400M0 216h400M0 238h400M70 196v20M210 196v20M330 196v20M140 216v22M270 216v22" stroke="#a87b4a" stroke-width="2"/><rect x="286" y="134" width="60" height="8" fill="#a87b4a"/><rect x="300" y="128" width="16" height="6" rx="2" fill="#fff"/>`,
 library:`<rect width="400" height="260" fill="#6f4a2c"/>${[18,78,138].map((y,r)=>`<rect y="${y+46}" width="400" height="9" fill="#4f3420"/>${Array.from({length:26},(_,i)=>{const h=28+((i*7+r*5)%4)*5;return `<rect x="${i*15.5+3}" y="${y+46-h}" width="${10+((i+r)%3)*2}" height="${h}" fill="${['#b2412e','#4a6f9c','#5f8a3e','#c49a43','#8f4f6b','#e9dcbd'][(i*5+r*2)%6]}"/>`}).join('')}`).join('')}<rect y="196" width="400" height="64" fill="#b2412e"/><path d="M0 206h400M0 250h400" stroke="#f0c765" stroke-width="3"/>`,
 beach:`<rect width="400" height="260" fill="#bfe0e6"/><circle cx="70" cy="50" r="24" fill="#f7dc8a"/><rect y="118" width="400" height="70" fill="#5fa3ad"/><path d="M0 134q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0M0 156q20-8 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" stroke="#dff0ef" stroke-width="3" fill="none"/><path d="M0 184q200-22 400 0v76H0z" fill="#f0dcae"/><path d="M334 200c-6-50-2-80 10-108" stroke="#8d6a35" stroke-width="9" fill="none"/><g fill="#5f8a3e" stroke="#43662a" stroke-width="1.5"><path d="M344 92c-30-18-58-8-68 12 24-8 44-8 68-12zM344 92c26-22 52-14 60 4-22-4-38-4-60-4zM344 92c-18-34-44-38-58-28 24 4 40 14 58 28zM344 92c6-30 30-42 48-34-22 6-34 18-48 34z"/></g><path d="M56 214l14-30 14 30z" fill="#b2412e"/>`,
 night:`<rect width="400" height="260" fill="#26384e"/><rect y="130" width="400" height="80" fill="#3a5068"/><circle cx="320" cy="56" r="26" fill="#f6eedb"/><circle cx="310" cy="50" r="24" fill="#26384e"/>${Array.from({length:40},(_,i)=>`<circle cx="${(i*97)%400}" cy="${(i*53)%150}" r="${1+(i%3)*.7}" fill="#f6eedb" opacity="${.5+(i%4)*.15}"/>`).join('')}<path d="M0 186q90-44 190-12t210-10v96H0z" fill="#2b4238"/><path d="M0 212q130-24 400-6v54H0z" fill="#22362d"/>`,
 xmas:`<rect width="400" height="260" fill="#2d3f57"/>${Array.from({length:46},(_,i)=>`<circle cx="${(i*89+20)%400}" cy="${(i*47)%200}" r="${1.5+(i%3)}" fill="#fff" opacity=".85"/>`).join('')}<path d="M0 24q50 26 100 0t100 0 100 0 100 0" stroke="#5f8a3e" stroke-width="3" fill="none"/>${Array.from({length:16},(_,i)=>`<circle cx="${12+i*25}" cy="${[33,37,30,24][i%4]+4}" r="5" fill="${['#b2412e','#f0c765','#5fa3ad','#e0853f'][i%4]}"/>`).join('')}<g transform="translate(64 120)"><path d="M0-62l30 46H16l22 34H-38l22-34h-14z" fill="#3f6a44"/><rect x="-6" y="18" width="12" height="60" fill="#6f4a2c"/></g><g transform="translate(330 96)"><path transform="scale(5)" d="${ST5}" fill="#e0853f"/><path transform="scale(3)" d="${ST5}" fill="#f0c765"/></g><path d="M0 200q200-30 400 0v60H0z" fill="#eef1ee"/>`,
 fiesta:`<rect width="400" height="260" fill="#f3d59a"/><rect y="150" width="400" height="50" fill="#eec27c"/>${[16,54].map((y,r)=>`<path d="M0 ${y}q200 34 400 0" stroke="#8d6a35" stroke-width="2" fill="none"/>${Array.from({length:14},(_,i)=>{const x=8+i*29,yy=y+17-Math.pow((x-200)/200,2)*17;return `<path d="M${x} ${yy}h20l-10 22z" fill="${['#b2412e','#4a6f9c','#5f8a3e','#e0853f','#8f4f6b','#f6eedb'][(i+r*2)%6]}"/>`}).join('')}`).join('')}<path d="M0 196h400v64H0z" fill="#c98b4e"/><g><path d="M28 196v-64l34-24 34 24v64z" fill="#e9dcbd" stroke="#8d6a35" stroke-width="2"/><rect x="52" y="156" width="20" height="40" fill="#8d6a35"/><path d="M20 136l42-32 42 32" stroke="#b2412e" stroke-width="7" fill="none"/></g><g><path d="M308 196v-64l34-24 34 24v64z" fill="#dfe6d0" stroke="#8d6a35" stroke-width="2"/><rect x="332" y="156" width="20" height="40" fill="#8d6a35"/><path d="M300 136l42-32 42 32" stroke="#4a6f9c" stroke-width="7" fill="none"/></g>`,
 stage:`<rect width="400" height="260" fill="#3a2436"/><path d="M110 0l-70 200h150z" fill="#f7dc8a" opacity=".22"/><path d="M290 0l70 200H210z" fill="#e6b3c4" opacity=".22"/><path d="M200 0l-60 210h120z" fill="#fff" opacity=".16"/><path d="M0 0h60q-10 120-36 200H0zM400 0h-60q10 120 36 200h24z" fill="#a8342a"/><path d="M18 0q-2 110-10 200M38 0q-4 110-22 196M382 0q2 110 10 200M362 0q4 110 22 196" stroke="#7a231c" stroke-width="3" fill="none"/><path d="M0 0h400v22q-25 20-50 0-25 20-50 0-25 20-50 0-25 20-50 0-25 20-50 0-25 20-50 0-25 20-50 0-25 20-50 0z" fill="#b2412e"/><rect y="200" width="400" height="60" fill="#8d6a35"/><path d="M0 214h400M0 236h400" stroke="#6f4a2c" stroke-width="2"/>${[40,120,200,280,360].map(x=>`<circle cx="${x}" cy="252" r="6" fill="#f7dc8a"/>`).join('')}`
};
const roomSVG=id=>`<svg class="roomart" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ROOMS[(id||'').split(':')[1]]||ROOMS._}</svg>`;
function mood(el,m,ms){if(!el)return;clearTimeout(el._mt);el.classList.remove('happy','sad','think','cheer','spin','wave','wake');void el.getBoundingClientRect();if(m)el.classList.add(m);if(ms)el._mt=setTimeout(()=>el.classList.remove(m),ms)}
const PRAISE=['Correct!','Nice work!','Well done!','You got it!','Splendid!'];
const HELLO=['Pick a class and let us practice.','Ready for a little review?','A few questions a day keeps the exam fear away.','Which class are we studying today?'];
const CHEER=['Hoo! You can do this.','Every try makes you sharper.','Take your time, then tap Check.'];

