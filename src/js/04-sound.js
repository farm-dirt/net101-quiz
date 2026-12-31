/* ---------- sound (tiny tones made in the browser, no files) ---------- */
/* soft taps. Buttons in the same group always sound the same; different groups sound different.
   Each tap is [delay, body pitch, click pitch, length, loudness]. */
const TAPS={subject:[[0,250,1100,.075,.6]],back:[[0,720,2400,.03,.36],[.06,430,1500,.045,.42]],week:[[0,900,3000,.03,.42]],type:[[0,560,2000,.04,.5]],
 number:[[0,1300,4300,.024,.36]],start:[[0,400,1500,.045,.46],[.065,800,2700,.045,.46]],open:[[0,1050,3600,.024,.32],[.05,1050,3600,.024,.3]],
 answer:[[0,700,5200,.028,.48]],next:[[0,480,2200,.035,.4],[.05,640,2600,.04,.42]],skip:[[0,340,1700,.04,.42]],toggle:[[0,1650,5600,.02,.32]],shelf:[[0,1150,3900,.028,.4]],item:[[0,620,2900,.034,.46]],buy:[[0,520,2000,.04,.46],[.07,1040,3400,.05,.44]],card:[[0,430,1900,.04,.44]],door:[[0,300,1300,.06,.54]],other:[[0,800,2500,.03,.38]]};
const TAPFOR=[['shelf','[data-cat],[data-pet],.tb'],['item','[data-item]'],['buy','#buy,[data-w],[data-s]'],['card','#dkyes,#dkno,#dkun,#dkswap'],['back','#back,#qx,#rclass,#dkbk,[data-x],[data-a="go"]'],['subject','[data-c]'],['week','[data-wk]'],['type','[data-kind],[data-mode]'],['number','[data-n]'],
 ['start','#start,#ragain,#rretry,#dkag,[data-go2],[data-gg]'],['open','#rev,[data-ri],[data-zoom],.rv-pdf,.rv-page'],['answer','[data-o],[data-tf],[data-qq]'],['next','#chk,#cont,[data-a="stay"]'],['skip','#skip'],['toggle','[data-nt-k],[data-snd],[data-th],[data-ts]']];
function tapOn(c,out,noise,t,name){for(const[d,f,nf,len,v]of TAPS[name]){const a=t+d;
 const n=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();n.buffer=noise;bp.type='bandpass';bp.frequency.value=nf;bp.Q.value=1.1;
 g.gain.setValueAtTime(v*.8,a);g.gain.exponentialRampToValueAtTime(.0004,a+len*.45);n.connect(bp);bp.connect(g);g.connect(out);n.start(a);n.stop(a+len);
 const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(f*1.35,a);o.frequency.exponentialRampToValueAtTime(f,a+len*.35);
 og.gain.setValueAtTime(0,a);og.gain.linearRampToValueAtTime(v,a+.0015);og.gain.exponentialRampToValueAtTime(.0004,a+len);o.connect(og);og.connect(out);o.start(a);o.stop(a+len+.01)}}
const OPENSND=fetch('sfx/open.mp3').then(r=>r.arrayBuffer());OPENSND.catch(()=>{});
const SND={on:true,ctx:null,out:null,noise:null,last:-1,
 init(){if(this.ctx)return this.ctx;const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;const g=c.createGain();g.gain.value=.9;g.connect(comp);comp.connect(c.destination);this.out=g;
  const b=c.createBuffer(1,c.sampleRate*.25,c.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;this.noise=b;return c},
 /* a wooden click: a short knock of filtered noise plus a tiny tuned tock */
 wood(t,f,v){const c=this.ctx,n=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=7;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);n.connect(bp);bp.connect(g);g.connect(this.out);n.start(t);n.stop(t+.06);
  const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(f*.42,t);o.frequency.exponentialRampToValueAtTime(f*.3,t+.05);
  og.gain.setValueAtTime(v*.5,t);og.gain.exponentialRampToValueAtTime(.0005,t+.07);o.connect(og);og.connect(this.out);o.start(t);o.stop(t+.08)},
 /* a bell or music-box note: a few ringing overtones that fade */
 bell(t,f,v,len=.9,box=false){const c=this.ctx;const parts=box?[[1,1],[3.98,.18],[8.1,.05]]:[[1,1],[2.01,.35],[2.76,.22],[5.4,.08]];
  for(const[m,a]of parts){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m*(1+(Math.random()-.5)*.003);
   const L=len/(1+m*.35);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.006);g.gain.exponentialRampToValueAtTime(.0003,t+L);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+L+.05)}},
 /* sound files made with the vintage sound engine (tools/make_sounds.py). Loaded once, after the first tap. */
 files:{},loading:false,
 load(){if(this.loading)return;this.loading=true;const c=this.ctx;
  ['ok','spark','bonk','skip','tap','select','tick','glide','pop','paper','xp','stamp','fan3','fan5','fan10','win','tryagain','hoot','hoot2','grr','dizzy','whee','flap','hmph','squeak','chirp','boing','open','toot','fwork','flame']
  .forEach(n=>(n==='open'?OPENSND:fetch('sfx/'+n+'.mp3').then(r=>r.arrayBuffer())).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).then(buf=>{this.files[n]=buf}).catch(()=>{}))},
 file(n,{rate=1,gain=1,delay=0}={}){const b=this.files[n];if(!b)return false;const c=this.ctx,src=c.createBufferSource(),g=c.createGain();
  src.buffer=b;src.playbackRate.value=rate;g.gain.value=gain;src.connect(g);g.connect(this.out);src.start(c.currentTime+.005+delay);return true},
 fx(kind,x){const r=()=>.96+Math.random()*.08,F=(n,o)=>this.file(n,o);
  switch(kind){
   case 'tap':return F('tap',{rate:r(),gain:.9});
   case 'select':return F('select',{rate:r(),gain:.9});
   case 'glide':return F('glide',{rate:r(),gain:.7});
   case 'ok':{const st=Math.min(Math.max(x-1,0),8),ok=F('ok',{rate:Math.pow(2,st/12),gain:.95});if(ok&&x>=3)F('spark',{rate:Math.pow(2,st/24),gain:.6,delay:.12});return ok}
   case 'bad':return F('bonk',{gain:.95});
   case 'skip':return F('skip',{gain:.8});
   case 'done':return F('win',{gain:.9});
   case 'low':return F('tryagain',{gain:.85});
   case 'xp':return F('xp',{rate:r(),gain:.7});
   case 'tick':return F('tick',{rate:1+x*.045,gain:.8});
   case 'thud':return F('stamp',{gain:.95});
   case 'mile':return F(x>=10?'fan10':x>=5?'fan5':'fan3',{gain:.85,rate:bag('fan',[1,1.122,.944,1.06,1.189])});
   case 'lid':case 'paper':return F('paper',{rate:r(),gain:.85});
   case 'pop':return F('pop',{rate:r(),gain:.85});
   case 'chirp':return F('chirp',{rate:r(),gain:.6});
   case 'hoot':return F(Math.random()<.5?'hoot':'hoot2',{rate:r(),gain:.6});
   case 'grr':case 'dizzy':case 'whee':case 'flap':case 'hmph':return F(kind,{rate:r(),gain:.6});
   case 'squeak':return F('squeak',{rate:.9+Math.random()*.25,gain:.7});
   case 'toot':case 'fwork':case 'flame':return F(kind,{gain:.8});
   case 'open':return F('open',{gain:.9});
   case 'boing':return F('boing',{rate:r(),gain:.6});
  }return false},
 tap(name){if(!this.on)return;try{const c=this.init();if(c.state==='suspended')c.resume();this.load();tapOn(c,this.out,this.noise,c.currentTime+.004,name)}catch(e){}},
 play(kind,x=0){if(!this.on)return;try{const c=this.init();if(c.state==='suspended')c.resume();this.load();if(this.fx(kind,x))return;const t=c.currentTime+.01,r=()=>1+(Math.random()-.5)*.12;
  const S=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98,1760,2093];
  switch(kind){
   case 'tap':this.wood(t,2100*r(),.35);break;
   case 'lid':{const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;n.loop=true;f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(450,t);f.frequency.exponentialRampToValueAtTime(2600,t+.34);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.09);g.gain.exponentialRampToValueAtTime(.001,t+.42);n.connect(f);f.connect(g);g.connect(this.out);n.start(t);n.stop(t+.45);this.bell(t+.1,1046.5,.035,.7,true);break}
   case 'select':this.wood(t,1500*r(),.4);this.bell(t+.005,1568*r(),.05,.25,true);break;
   case 'chirp':this.bell(t,1975,.06,.18,true);this.bell(t+.07,2349,.06,.2,true);break;
   case 'ok':{ /* a happy chime: a random tune that starts higher with every answer in a row */
    const base=Math.min(x-1,5),tunes=[[0,2],[0,4],[0,2,4],[2,0,4],[0,4,2,5],[4,2,5]];let k;do{k=Math.floor(Math.random()*tunes.length)}while(k===this.last&&tunes.length>1);this.last=k;
    const tune=tunes[k],gap=.075+Math.random()*.03;tune.forEach((st,n)=>this.bell(t+n*gap,S[Math.min(base+st,S.length-1)],.16,.9));
    if(x>=3)this.bell(t+tune.length*gap,S[Math.min(base+7,10)],.08,1.1,true);
    if(x>=5)[0,1,2,3].forEach(n=>this.bell(t+tune.length*gap+.08+n*.05,S[Math.min(base+5+n,10)]*2,.035,.4,true));break}
   case 'bad':this.wood(t,520,.45);this.bell(t+.06,392,.07,.5,true);this.bell(t+.2,349.23,.07,.6,true);break;
   case 'skip':this.wood(t,700,.3);this.bell(t+.05,440,.05,.4,true);break;
   case 'done':{const m=x>=100?[0,2,4,5,7,9,10]:x>=70?[0,2,4,7]:[0,2,4];m.forEach((st,n)=>this.bell(t+n*.12,S[Math.min(st,10)],.14,1.2,true));if(x>=70)this.bell(t+m.length*.12+.05,S[Math.min(m[m.length-1]+2,10)],.12,1.6);break}
   case 'xp':this.bell(t,S[7]*r()*.94,.05,.3,true);this.bell(t+.05,S[9],.05,.35,true);break;
   case 'tick':this.wood(t,2600+x*40,.12);break;
   case 'thud':this.wood(t,260,.7);this.wood(t+.02,180,.5);break;
   case 'mile':{const lv=x>=10?2:x>=5?1:0,m=[[0,2,4,7],[0,4,7,9,11],[0,2,4,5,7,9,10]][lv];m.forEach((st,n)=>this.bell(t+n*.085,S[Math.min(st,10)],.15,1.1));[0,1,2,3,4].forEach(n=>this.bell(t+m.length*.085+.05+n*.045,S[Math.min(6+n,10)]*2,.03,.5,true));this.wood(t,300,.5);break}
   case 'low':[4,2,0].forEach((st,n)=>this.bell(t+n*.16,S[st]/2,.12,1,true));break;
  }}catch(e){}}};
const buzz=p=>{try{if(SND.on&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
const xpTotal=()=>store.get('xp',0);
function xpChip(){$$('.purse').forEach(c=>c.textContent=wallet().toLocaleString('en')+' XP')}
document.addEventListener('pointerdown',()=>{try{SND.init();SND.load()}catch(e){}},{once:true,capture:true});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a,.rv-page');if(!b||b.disabled||b.dataset.go||b.dataset.open)return;
 const g=TAPFOR.find(([,q])=>b.matches(q));SND.tap(g?g[0]:'other')},true);

