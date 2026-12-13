/* PWA install prompt: no offline caching of authentication or alliance data. */
(()=>{'use strict';let promptEvent=null;
const button=()=>document.getElementById('acc-pwa-install');const hint=()=>document.getElementById('acc-pwa-hint');
function standalone(){return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function update(){const b=button();if(!b)return;const label=window.ACCSmartHome?.labels?.[document.documentElement.lang]||window.ACCSmartHome?.labels?.it;
 if(standalone()){b.hidden=true;if(hint())hint().hidden=true;return}
 b.hidden=false;b.textContent=label?.install||'Installa ACC';const h=hint();if(h)h.textContent=promptEvent?'':label?.installHint||'Installa dal menu del browser';}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;update()});
window.addEventListener('appinstalled',()=>{promptEvent=null;try{localStorage.setItem('acc.pwa.installed','1')}catch{}update()});
document.addEventListener('DOMContentLoaded',()=>{button()?.addEventListener('click',async()=>{if(promptEvent){const p=promptEvent;promptEvent=null;await p.prompt();await p.userChoice.catch(()=>{});update()}else{const h=hint();if(h)h.hidden=false;update()}});update();
 // Register the already-in-use push worker, without touching subscriptions.
 if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./acc-push-sw.js',{scope:'./'}).catch(err=>console.warn('ACC PWA worker registration',err));
 });
window.ACCPWA={update};
})();