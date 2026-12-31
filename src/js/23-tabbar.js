/* ---------- the tab bar: Classes, Review, Progress, Pet shop ----------
   It stays on every page except inside a practice or a deck of cards. The green button slides to the open tab,
   and answers the moment a finger touches it; the new page is built one frame later. */
const TB={tab:null,jump:false,dx:1,nav:0,pend:false,down:null,pill:$('#tbpill'),bar:$('#tabbar')},TABS=['home','review','goals','shop'];
const tabOf=r=>TABS.includes(r.name)?r.name:r.name==='class'||r.name==='settings'?'home':null;
const tabEl=t=>$(`.tb[data-tab="${t}"]`,TB.bar);
function tbPill(slide){const a=tabEl(TB.tab);if(!a)return;const w=Math.min(a.offsetWidth-6,132),x=a.offsetLeft+(a.offsetWidth-w)/2,p=TB.pill,from=getComputedStyle(p).transform;
 p.getAnimations().forEach(z=>z.cancel());p.style.width=w+'px';p.style.transform=`translateX(${x}px)`;
 if(slide&&!reduce.matches)p.animate([{transform:from},{transform:`translateX(${x}px)`}],{duration:340,easing:'cubic-bezier(.3,1.18,.5,1)'})}
function tbMark(t,slide){if(TB.tab===t)return;TB.tab=t;$$('.tb',TB.bar).forEach(a=>{const on=a.dataset.tab===t;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});tbPill(slide)}
function tbBadge(){if(!IDX)return;const d=$('#tbdue'),k=dueAll(),g=gG(),dq=gDay(g),ready=dq.q.every(q=>q.done)&&!dq.sack,p=$('#tbgoal');
 d.hidden=!k;d.innerHTML=`${k>99?'99+':k}<span class="vh"> to review</span>`;p.hidden=!ready;p.innerHTML='!<span class="vh"> mail sack ready</span>'}
function tbSync(r){const t=tabOf(r),was=HTM.classList.contains('nav');HTM.classList.toggle('nav',!!t);tbBadge();if(t)tbMark(t,was)}
function tbGo(a){const to=a.dataset.tab;if(TB.tab===to)return false;TB.dx=Math.sign(TABS.indexOf(to)-TABS.indexOf(TB.tab))||1;tbMark(to,true);return true}
const tbBack=()=>{TB.down=null;if(!TB.pend)tbSync(route())};
TB.bar.addEventListener('pointerdown',e=>{if(e.button>0||!e.isPrimary)return;const a=e.target.closest('.tb');if(a&&tbGo(a))TB.down=a.dataset.tab});
TB.bar.addEventListener('pointercancel',()=>{if(TB.down)tbBack()});
TB.bar.addEventListener('pointerup',()=>{if(TB.down)setTimeout(()=>{if(TB.down)tbBack()},450)});
TB.bar.addEventListener('click',e=>{const a=e.target.closest('.tb');if(!a||!IDX)return;e.preventDefault();TB.down=null;const h=a.getAttribute('href'),to=a.dataset.tab,r=route();
 /* tapping the open tab goes to the top of it, or back out of a class */
 if(r.name===to&&!(to==='shop'&&r.folder)){if(TB.pend){TB.nav++;TB.pend=false;tbGo(a)}else $('#view').scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});return}
 buzz(8);const same=tabOf(r)===to;tbGo(a);const tok=++TB.nav;TB.pend=true;
 requestAnimationFrame(()=>setTimeout(()=>{if(tok!==TB.nav)return;TB.pend=false;TB.jump=!same;if(tabOf(route())==='home')location.hash=h;else location.replace(h)},0))});
new ResizeObserver(()=>tbPill(false)).observe(TB.bar);
