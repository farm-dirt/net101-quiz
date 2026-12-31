/* the opening screen fades as soon as the first page is drawn */
const boot=$('#boot');if(boot){const [m,d]=shortDate().split(' ');$('.pm',boot).innerHTML=`<b>${d}</b><i>${m}</i>`}
function liftBoot(){if(!boot||!boot.isConnected||boot.dataset.off)return;boot.dataset.off=1;if(reduce.matches){boot.remove();return}
 const end=()=>boot.remove();boot.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'}).finished.then(end,end)}
setTimeout(liftBoot,2500);
