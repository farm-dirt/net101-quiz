/* ---------- the tabs: Classes, Review, Progress, Pet shop ----------
   They stay on every main page. The green button slides to the tapped tab when the finger lifts, so a swipe up from the
   bottom edge of the phone never changes the page by accident. The new page is built one frame later. */
const TB={tab:null,jump:false,dx:1,nav:0,pend:false,pill:$('#tbpill'),bar:$('#tabbar')},TABS=['home','review','goals','shop'];
/* Samsung keeps settings as a page of its own, without tabs, unless they stand at the side */
const tabOf=r=>TABS.includes(r.name)?r.name:r.name==='class'?'home':r.name==='settings'&&(ios()||innerWidth>=600)?'home':null;
const tabEl=t=>$(`.tb[data-tab="${t}"]`,TB.bar);
function tbPill(slide){const a=tabEl(TB.tab);if(!a||!a.offsetWidth)return;const rail=!ios()&&innerWidth>=600,I=ios(),w=I?a.offsetWidth-(rail?0:innerWidth>=740&&innerHeight>480?8:12):rail?a.offsetWidth:Math.min(a.offsetWidth-8,112),x=a.offsetLeft+(a.offsetWidth-w)/2,y=rail?a.offsetTop+(a.offsetHeight-TB.pill.offsetHeight)/2:0,p=TB.pill,from=getComputedStyle(p).transform;
 p.getAnimations().forEach(z=>z.cancel());p.style.width=w+'px';p.style.transform=`translate(${x}px,${y}px)`;
 if(slide&&!reduce.matches)p.animate([{transform:from},{transform:`translate(${x}px,${y}px)`}],{duration:I?300:240,easing:I?'cubic-bezier(.34,1.18,.64,1)':ONE})}
function tbMark(t,slide){if(TB.tab===t)return;TB.tab=t;$$('.tb',TB.bar).forEach(a=>{const on=a.dataset.tab===t;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});tbPill(slide)}
function tbBadge(){if(!IDX)return;const d=$('#tbdue'),k=dueAll(),g=gG(),dq=gDay(g),ready=dq.q.every(q=>q.done)&&!dq.sack,p=$('#tbgoal');
 d.hidden=!k;d.innerHTML=`${k>99?'99+':k}<span class="vh"> to review</span>`;p.hidden=!ready;p.innerHTML='!<span class="vh"> mail sack ready</span>'}
function tbSync(r){const t=tabOf(r),was=HTM.classList.contains('nav');HTM.classList.toggle('nav',!!t);HTM.classList.toggle('docked',r.name==='class');tbBadge();if(t){tbMark(t,was);if(!was)requestAnimationFrame(()=>tbPill(false))}}
function tbGo(a){const to=a.dataset.tab;if(TB.tab===to)return false;TB.dx=Math.sign(TABS.indexOf(to)-TABS.indexOf(TB.tab))||1;tbMark(to,true);return true}
/* the pressed look, only while the finger is down */
const tbUp=()=>$$('.tb.down',TB.bar).forEach(x=>x.classList.remove('down'));
TB.bar.addEventListener('pointerdown',e=>{const a=e.target.closest('.tb');if(a&&!(e.button>0))a.classList.add('down')});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,tbUp,{passive:true}));
/* iPhone: a tab takes the place of the page it leaves, so Back never walks through tabs.
   Samsung: Back from another tab first returns to Classes, and only then leaves the app. */
function tabTo(h){const keep=!ios()&&h!=='#/'&&TB.root==='#/'?1:0,n=HD-keep,put=()=>{TB.jump=true;if((location.hash||'#/')===h){HERE=null;render()}else swapTo(h)};
 if(n<0){TB.jump=true;location.hash=h;return}
 if(n===0)return put();
 SKIPR=performance.now()+800;const f=()=>{removeEventListener('popstate',f);HD=keep;setTimeout(()=>{SKIPR=0;put()},0)};addEventListener('popstate',f);history.go(-n)}
TB.bar.addEventListener('click',e=>{const a=e.target.closest('.tb');if(!a||!IDX)return;e.preventDefault();const h=a.getAttribute('href'),to=a.dataset.tab,r=route();
 /* tapping the open tab goes to the top of it, or back out of a class */
 if(r.name===to&&!(to==='shop'&&r.folder)){if(TB.pend){TB.nav++;TB.pend=false;tbGo(a)}else $('#view').scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});return}
 buzz(8);const same=tabOf(r)===to;tbGo(a);if(same&&!$('#back').hidden&&HD<=1&&TB.root==='#/')return $('#back').click();const tok=++TB.nav;TB.pend=true;
 requestAnimationFrame(()=>setTimeout(()=>{if(tok!==TB.nav)return;TB.pend=false;tabTo(h)},0))});
new ResizeObserver(()=>tbPill(false)).observe($('#tbin'));
