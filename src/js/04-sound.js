/* ---------- sound: one small vintage post office ----------
   Wood, brass, a rubber stamp, a typewriter key, twine, paper and a soft music box. The files in sfx/ are computed by
   tools/make_sounds.py; every note comes from one scale (G A B D E), so sounds that overlap always agree.
   How it behaves on a phone:
   - only Web Audio, never an <audio> tag or a media session, so Android is not asked to stop the music of another app;
     on iPhone and iPad the session is "ambient": the silent switch is respected and other music keeps playing;
   - the audio engine starts on the first tap, sleeps after some quiet seconds, and wakes with the next touch;
   - a sound that cannot start right away is dropped. It never plays late. No sound can ever stop the app. */
const SFX={tap:4,key:3,seg:2,on:0,off:0,tab:3,back:2,open:0,start:0,ok:3,note:2,ding:0,bad:2,skip:0,next:2,xp:0,know:2,notyet:2,undo:0,flip:3,sheet:0,sheetx:0,toast:0,
 thud:2,earn:0,deliver:0,lid:0,mile3:0,mile5:0,mile10:0,rank:0,win:0,low:0,tick:2,buy:0,wear:2,paper:0,pop:0,glide:0,flap:2,fwork:0,toot:0,whee:0,flame:0,hoot:2,squeak:2,grr:0,chirp:0,hmph:0,dizzy:0,boing:0};
/* what plays for each moment: [file, loudness, small random pitch change, weight].
   Weight: 0 a tap, 1 a movement, 2 an event, 3 a reward. A heavier sound hushes the tap that started it. */
const MOMENT={tap:['tap',1,.04,0],choice:['key',1,.035,0],seg:['seg',1,.04,0],on:['on',1,.02,0],off:['off',1,.02,0],tab:['tab',1,.04,1],back:['back',1,.04,1],open:['open',1,.02,2],start:['start',1,.01,2],
 next:['next',1,.05,1],skip:['skip',1,.05,1],bad:['bad',1,.015,2],xp:['xp',.85,.03,1],know:['know',1,.04,2],notyet:['notyet',1,.04,2],undo:['undo',1,.03,2],flip:['flip',1,.05,2],
 sheet:['sheet',1,.04,1],sheetx:['sheetx',1,.04,1],toast:['toast',1,0,1],thud:['thud',1,.05,2],earn:['earn',1,0,3],deliver:['deliver',1,0,3],lid:['lid',1,.02,2],paper:['paper',1,.04,2],rank:['rank',1,0,3],
 win:['win',1,0,3],low:['low',1,0,3],pop:['pop',1,.04,2],glide:['glide',1,.04,1],buy:['buy',1,.02,3],wear:['wear',1,.05,2],flap:['flap',1,.05,1],fwork:['fwork',.8,.03,2],toot:['toot',.8,0,2],whee:['whee',.9,.04,2],
 flame:['flame',.9,.04,2],hoot:['hoot',.9,.03,2],squeak:['squeak',.9,.08,2],grr:['grr',.9,.04,2],chirp:['chirp',.9,.03,1],hmph:['hmph',.9,.04,2],dizzy:['dizzy',.9,.02,2],boing:['boing',.9,.04,2]};
/* old names that other files still use */
const SAME={stamp:'thud',bonk:'bad',select:'choice',done:'win',tryagain:'low',spark:'ding',hoot2:'hoot'};
/* which tap sound a button makes. The first match counts. A switch and a class are handled in tapName(). */
const TAPFOR=[['tab','.tb'],['','#dkyes,#dkno'],['undo','#dkun'],['back','#back,#rclass,#dkbk,[data-a="go"]'],['open','[data-c]'],['sheetx','[data-x]'],['start','#start,#ragain,#rretry,#dkag,[data-go2],[data-gg],[data-go]'],
 ['next','#cont,#dkswap'],['skip','#skip'],['flip','[data-zoom],.rv-page'],['choice','[data-o],[data-tf],[data-qq],[data-kind],[data-item]'],['seg','[role=radio]'],['tap','*']];
const tapName=b=>b.getAttribute('role')==='switch'?(b.getAttribute('aria-checked')==='true'?'off':'on'):TAPFOR.find(([,q])=>b.matches(q))[0];
const NOTES=[493.88,587.33,659.26,783.99,880,987.77,1174.66,1318.51];

const SND={on:true,vib:null,ctx:null,out:null,files:{},loading:false,dead:false,live:[],bags:{},lastTap:null,heavy:-9,at:{},
 _vol:Math.min(1,Math.max(0,+store.get('sfxvol',1)||0)),_music:store.get('music',false)===true,_mvol:Math.min(1,Math.max(0,+store.get('musicvol',.5)||0)),
 get vol(){return this._vol},set vol(v){this._vol=Math.min(1,Math.max(0,+v||0));store.set('sfxvol',this._vol);if(this.out)this.out.gain.setTargetAtTime(this._vol*this._vol,this.ctx.currentTime,.02)},
 get music(){return this._music},set music(v){this._music=!!v;store.set('music',this._music);try{this._music?MUS.start():MUS.stop()}catch(e){}},
 get musicvol(){return this._mvol},set musicvol(v){this._mvol=Math.min(1,Math.max(0,+v||0));store.set('musicvol',this._mvol);MUS.level()},
 /* the audio engine. Only called from a tap. */
 init(){if(this.ctx||this.dead)return this.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){this.dead=true;return null}
  try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
  try{const c=new AC({latencyHint:'interactive'}),lim=c.createDynamicsCompressor(),post=c.createGain(),g=c.createGain();
   /* a safety net, not an effect: it only works when many sounds meet. "post" takes back the boost the browser adds after it. */
   lim.threshold.value=-6;lim.knee.value=5;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.12;post.gain.value=.735;
   g.gain.value=this._vol*this._vol;g.connect(lim);lim.connect(post);post.connect(c.destination);this.out=g;this.post=post;this.ctx=c;
   c.onstatechange=()=>{if(c.state==='interrupted'&&!document.hidden)c.resume().catch(()=>{})}}catch(e){this.dead=true}
  return this.ctx},
 /* fetched and unpacked before the first tap, without starting the audio engine */
 load(){if(this.loading)return;this.loading=true;const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return;
  let d;try{d=new OC(1,1,44100)}catch(e){return}
  const list=Object.entries(SFX).flatMap(([n,k])=>k?Array.from({length:k},(_,i)=>n+(i+1)):[n]);let i=0,tries=0;
  const one=async()=>{while(i<list.length){const n=list[i++];try{const r=await fetch('sfx/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer(),buf=await new Promise((ok,no)=>{const p=d.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)});
    /* mp3 files start with a little silence that some browsers keep: find where the sound really begins */
    const x=buf.getChannelData(0);let m=0,s=0;for(let k=0;k<x.length;k++){const a=Math.abs(x[k]);if(a>m)m=a}while(s<x.length&&Math.abs(x[s])<m*.004)s++;
    this.files[n]={buf,off:Math.max(0,s/buf.sampleRate-.001)}}catch(e){this.miss=(this.miss||0)+1}}};
  Promise.all([one(),one(),one(),one()]).then(()=>{if(this.miss&&!Object.keys(this.files).length){this.miss=0;this.loading=false}})},
 /* resume after sleep or an iPhone interruption, then run f, but only if that was quick */
 ready(f){if(document.hidden)return false;const c=this.init();if(!c)return false;this.nap();
  if(c.state==='running'){f(c);return true}
  const t=performance.now();c.resume().then(()=>{if(performance.now()-t<160&&!document.hidden)f(c)}).catch(()=>{});return true},
 nap(){clearTimeout(this.napT);this.napT=setTimeout(()=>{const c=this.ctx;if(c&&c.state==='running'&&!MUS.playing)c.suspend().catch(()=>{})},20000)},
 /* picks a version of a sound: each one comes out once before any repeats, and never the same one twice in a row */
 pick(n){const k=SFX[n];if(!k)return n;let b=this.bags[n]||(this.bags[n]={l:[],last:0});if(!b.l.length){b.l=shuf(Array.from({length:k},(_,i)=>i+1));if(b.l[b.l.length-1]===b.last)b.l.unshift(b.l.pop())}b.last=b.l.pop();return n+b.last},
 /* one voice. At most 14 at a time: the oldest one steps aside with a short fade. */
 voice(c,name,rate,gain,delay=0){const f=this.files[name];if(!f)return null;const t=c.currentTime,s=c.createBufferSource(),g=c.createGain();s.buffer=f.buf;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g);g.connect(this.out);
  s.start(delay?t+delay:0,f.off);const v={s,g,t:t+delay};this.live.push(v);s.onended=()=>{const i=this.live.indexOf(v);if(i>=0)this.live.splice(i,1);g.disconnect()};
  if(this.live.length>14)this.hush(this.live.shift(),0);return v},
 hush(v,to){try{const t=this.ctx.currentTime;v.g.gain.setTargetAtTime(v.g.gain.value*to,t,.008);if(!to)v.s.stop(t+.06)}catch(e){}},
 /* plays a moment. weight decides who gives way when two sounds belong to the same tap. */
 moment(c,m,{gain=1,rate=1,delay=0}={}){gain=Math.sqrt(gain);const [n,v,wob,w]=MOMENT[m],t=c.currentTime;
  if(t-(this.at[m]??-9)<.03)return true;                       /* the same moment twice at once */
  if(w<2&&!delay&&t-this.heavy<.07)return true;                /* its event is already sounding */
  if(w>=2){if(!delay)this.heavy=t;const l=this.lastTap;if(l&&t-l.t<.07)this.hush(l,.3);this.lastTap=null}
  this.at[m]=t;const ios=HTM.dataset.os==='ios',soft=w<2,x=this.voice(c,this.pick(n),rate*(1+(Math.random()-.5)*2*wob)*(soft?ios?1.05:.98:1),gain*v*(.92+Math.random()*.12)*(soft&&ios?.88:1),delay);
  if(!x)return false;if(w<2&&!delay)this.lastTap=x;if(w>=2)MUS.duck(w);return true},
 /* a right answer: the stamp, then two music box notes that climb the scale slowly with the streak */
 right(c,x){const s=Math.max(0,x-1),t=c.currentTime;if(t-(this.at.ok??-9)<.03)return;this.at.ok=t;this.heavy=t;if(this.lastTap&&t-this.lastTap.t<.07)this.hush(this.lastTap,.3);this.lastTap=null;MUS.duck(2);
  this.voice(c,this.pick('ok'),1+(Math.random()-.5)*.05,1);const a=Math.min(4,Math.floor(s*.6)),gap=.085+Math.random()*.02;let j;do{j=1+Math.floor(Math.random()*3)}while(j===this.lastJ);this.lastJ=j;
  const note=(i,d,g)=>{const f=NOTES[Math.min(i,7)],hi=f>780;this.voice(c,hi?'note2':'note1',f/(hi?987.77:587.33),g,d)};
  note(a,.055,.75);note(a+j,.055+gap,.95);if(x>=3)note(a+j+1,.055+gap*2,.6);if(x>=5)this.voice(c,'ding',1,.45,.055+gap*3)},
 fx(c,kind,x,o){kind=SAME[kind]||kind;
  if(kind==='ok')this.right(c,x);
  else if(kind==='mile'){const n=x>=10?'mile10':x>=5?'mile5':'mile3';this.heavy=c.currentTime;MUS.duck(3);this.voice(c,n,1,1)}
  else if(kind==='tick'){MUS.duck(1);this.voice(c,this.pick('tick'),1+Math.min(x,14)*.035,.9*(o&&o.gain||1))}
  else if(kind==='ding')this.voice(c,'ding',1,.6);
  else if(MOMENT[kind])this.moment(c,kind,o)},
 play(kind,x=0){if(!this.on)return;try{this.load();this.ready(c=>this.fx(c,kind,x))}catch(e){}},
 file(name,o={}){if(!this.on)return false;try{return this.ready(c=>this.fx(c,name,0,o))}catch(e){return false}},
 tap(name){if(this.on&&name)this.play(name)}};

/* ---------- background sound: a warm, slow post office room ----------
   Off until it is switched on in Settings. 48 seconds are computed once on the device (no file to download) and loop without a seam:
   the end of the piece is folded back over its beginning. Wind outside, two chords that breathe, a few far music box notes, paper now and then. */
const MUS={buf:null,src:null,g:null,dk:null,playing:false,making:null,LEN:48,TAIL:7,ctx(){const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;for(const R of [24000,44100])try{return new OC(1,R*(this.LEN+this.TAIL),R)}catch(e){}return null},
 level(){if(this.g&&this.playing){const c=SND.ctx;this.g.gain.cancelScheduledValues(c.currentTime);this.g.gain.setTargetAtTime(SND._mvol*SND._mvol*2.6,c.currentTime,.1)}},
 make(){if(this.making)return this.making;const c=this.ctx();if(!c)return Promise.resolve();const R=c.sampleRate,L=this.LEN,T=this.TAIL;let q=1908;const rnd=()=>(q=(q*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
  const out=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;lp.Q.value=.3;out.connect(lp);lp.connect(c.destination);
  const nb=c.createBuffer(1,R*(L+T),R),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
  /* wind: in over the first seconds, out over the last, so the fold is even */
  {const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=nb;f.type='bandpass';f.Q.value=.8;f.frequency.value=380;for(let t=0;t<=L+T;t+=4)f.frequency.linearRampToValueAtTime(t<1||t>L?380:rr(280,560),t);
   const up=new Float32Array(64),dn=new Float32Array(64);for(let i=0;i<64;i++){up[i]=.05*Math.sin(i/63*Math.PI/2);dn[i]=.05*Math.cos(i/63*Math.PI/2)}g.gain.setValueCurveAtTime(up,0,T);g.gain.setValueCurveAtTime(dn,L,T);n.connect(f);f.connect(g);g.connect(out);n.start(0)}
  /* two chords, 12 seconds each, melting into one another: G with a ninth, then E minor with a seventh */
  [[196,293.66,440,493.88],[164.81,246.94,392,587.33],[196,293.66,493.88,659.26],[220,329.63,392,587.33]].forEach((ch,k)=>ch.forEach((f,i)=>{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),t=k*12+i*.5;o.type='triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*1.003;
   const v=[.030,.026,.017,.012][i];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+5.5);g.gain.linearRampToValueAtTime(v*.8,t+9.5);g.gain.linearRampToValueAtTime(0,t+16.5);o.connect(g);o2.connect(g);g.connect(out);o.start(t);o2.start(t);o.stop(t+16.6);o2.stop(t+16.6)}));
  /* far music box: eight single notes in 48 seconds, never a tune */
  [[3.4,783.99],[9.1,587.33],[15.8,493.88],[20.3,783.99],[27.6,659.26],[33.9,493.88],[34.6,587.33],[42.7,880]].forEach(([t,f])=>[[1,.030,1.5],[2,.004,.6],[6.27,.0015,.1]].forEach(([m,v,d])=>{if(f*m>5000)return;const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.setTargetAtTime(0,t+.008,d/2.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+4.5)}));
  /* paper at the far end of the room */
  [6.8,18.2,30.4,39.5].forEach(t=>{const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),d=rr(.5,.8);n.buffer=nb;f.type='bandpass';f.frequency.value=rr(1100,1500);f.Q.value=.9;g.gain.setValueAtTime(0,t);for(let k=1;k<=10;k++)g.gain.linearRampToValueAtTime(rr(.004,.016)*Math.sin(k/11*Math.PI),t+d*k/11);g.gain.linearRampToValueAtTime(0,t+d);n.connect(f);f.connect(g);g.connect(out);n.start(t,rr(0,20));n.stop(t+d+.02)});
  return this.making=new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();if(p&&p.then)p.then(ok,no)}).then(b=>{const s=b.getChannelData(0),n=R*L,o=new Float32Array(s.subarray(0,n));for(let i=n;i<s.length;i++)o[i-n]+=s[i];return this.buf={o,R}}).catch(()=>{this.making=null})},
 /* needs a tap first, so it never starts by itself when the app opens */
 start(){this.go().catch(()=>{})},
 async go(){if(this.playing||!SND._music||document.hidden)return;const c=SND.init();if(!c)return;const id=this.id=(this.id||0)+1;if(c.state!=='running')c.resume().catch(()=>{});
  await this.make();if(!this.buf||id!==this.id||!SND._music||document.hidden||this.playing)return;
  if(!this.g){this.g=c.createGain();this.dk=c.createGain();this.g.gain.value=0;this.g.connect(this.dk);this.dk.connect(SND.post);this.ab=c.createBuffer(1,this.buf.o.length,this.buf.R);this.ab.getChannelData(0).set(this.buf.o)}
  const s=this.src=c.createBufferSource(),t=c.currentTime;s.buffer=this.ab;s.loop=true;s.connect(this.g);s.start(0,this.pos||0);this.t0=t-(this.pos||0);this.playing=true;
  this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(0,t);this.g.gain.linearRampToValueAtTime(SND._mvol*SND._mvol*2.6,t+1.5)},
 stop(now){this.id=(this.id||0)+1;if(!this.playing)return;this.playing=false;const c=SND.ctx,t=c.currentTime,d=now?.25:1.5,s=this.src,v=this.g.gain.value;this.pos=(t-this.t0)%this.LEN;
  this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(v,t);this.g.gain.linearRampToValueAtTime(0,t+d);try{s.stop(t+d+.05)}catch(e){}SND.nap()},
 duck(w){if(!this.playing)return;const p=this.dk.gain,t=SND.ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(w>2?.35:.5,t,.03);p.setTargetAtTime(1,t+(w>2?1.6:.6),.5)}};

/* leaving the app: everything fades and the engine sleeps. Coming back: the background sound returns if it was on. */
document.addEventListener('visibilitychange',()=>{try{const c=SND.ctx;if(!c)return;if(document.hidden){MUS.stop(true);SND.live.forEach(v=>SND.hush(v,.0001));setTimeout(()=>{if(document.hidden&&c.state==='running')c.suspend().catch(()=>{})},320)}
 else if(SND._music)MUS.start()}catch(e){}});
/* vibration has its own switch, saved as studyguide:vibrate. Until that is used it follows the sound switch, as before. */
const buzz=p=>{try{const v=SND.vib??store.get('vibrate',null)??SND.on;if(v&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
const xpTotal=()=>store.get('xp',0);
function xpChip(){$$('.purse').forEach(c=>c.textContent=wallet().toLocaleString('en')+' XP')}
/* get the sounds once the page has settled; wake the engine the moment a finger touches the screen, before the click that needs it */
{const go=()=>{if(SND.on)SND.load()};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else setTimeout(go,900)}
const wake=e=>{try{if(!SND.on&&!SND._music)return;if(!SND.ctx&&e.type==='pointerdown'&&e.pointerType!=='mouse')return; /* a touch may start sound only when the finger lifts */
 const c=SND.init();if(!c)return;if(SND.on)SND.load();if(c.state!=='running')c.resume().catch(()=>{});SND.nap();if(SND._music&&!MUS.playing)MUS.start()}catch(e){}};
['pointerdown','pointerup','keydown'].forEach(t=>document.addEventListener(t,wake,{capture:true,passive:true}));
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a,.rv-page');if(!b||b.disabled)return;try{SND.tap(tapName(b))}catch(x){}},true);
