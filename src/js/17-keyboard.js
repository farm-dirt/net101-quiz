/* ---------- keyboard: hints and focus rings appear once a key is pressed, and go away with a tap ---------- */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
document.addEventListener('touchstart',()=>{},{passive:true}); // lets iPhone and iPad show the pressed look the moment you touch
addEventListener('pointerdown',()=>HTM.classList.remove('kb'),{passive:true});
document.addEventListener('keydown',e=>{
 const inInput=e.target.matches&&e.target.matches('input,textarea');
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&(e.key==='Tab'||e.key.startsWith('Arrow')||!inInput&&(e.key.length===1||e.key==='Enter'||e.key==='Escape')))HTM.classList.add('kb')},true);
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||openSheet())return;const inInput=e.target.matches&&e.target.matches('input,textarea'),r=route();
 if(e.metaKey&&e.key==='['){if(!Q&&!$('#back').hidden){e.preventDefault();$('#back').click()}return}
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape'){if(Q){e.preventDefault();$(Q.over?'#rclass':'#qx')?.click()}else if(!$('#back').hidden)$('#back').click();return}
 if(Q||inInput)return;
 if(r.name==='home'){const k=parseInt(e.key,10),c=k>=1&&$$('#view [data-c]')[k-1];if(c){e.preventDefault();c.click()}return}
 if(r.name==='class'&&e.key==='Enter'&&!(e.target.closest&&e.target.closest('button,a'))){const b=$('#start');if(b){e.preventDefault();b.click()}}
});
document.addEventListener('focusin',e=>{if(e.target.matches('input:not([type=range]),textarea'))HTM.classList.add('typing')});
document.addEventListener('focusout',()=>HTM.classList.remove('typing'));
