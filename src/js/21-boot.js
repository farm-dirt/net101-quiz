/* the opening screen fades as soon as the first page is drawn */
const boot=$('#boot');
function liftBoot(){if(!boot||!boot.isConnected||boot.dataset.off)return;boot.dataset.off=1;if(reduce.matches){boot.remove();return}
 const end=()=>boot.remove();boot.firstElementChild.animate([{transform:'none'},{transform:'scale(1.12)'}],{duration:260,easing:'ease-in',fill:'forwards'});boot.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'}).finished.then(end,end)}
setTimeout(liftBoot,2500);
