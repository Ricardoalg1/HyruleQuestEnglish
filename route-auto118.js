(()=>{
'use strict';
const modes=new Set(['quiz','flash','writing','listening']);
const enabled=()=>settings.routeAuto117!==false;
window.HYRULE_AUTO117={enabled};
let timer=0,scheduled=null;
function blocked(){return !$('overlay').hidden||window.HYRULE_SETTINGS105?.isOpen()||!!document.querySelector('#avatar-menu106')||(typeof drawer95==='boolean'&&drawer95)}
function active(){return modes.has(mode)&&!!state?.routeId&&!bankOnly}
function cancel(){clearTimeout(timer);timer=0;scheduled=null}
function control(){let g=$('study');if(!active())return;let b=g.querySelector('.route-auto117');if(!b){b=el('button','',null,'route-auto117');b.type='button';b.setAttribute('role','switch');b.onclick=()=>{settings.routeAuto117=!enabled();applySettings();cancel();refresh()};let steps=g.querySelector('.mission-steps111');if(steps)steps.after(b);else g.prepend(b)}let text=enabled()?tr('Avance automático: activado','Auto advance: on'):tr('Avance automático: desactivado','Auto advance: off');if(b.textContent!==text)b.textContent=text;b.setAttribute('aria-checked',String(enabled()));b.classList.toggle('on117',enabled());}
function refresh(){control();if(!active()||!enabled()||!state.answered||state.pos>=state.ids.length||mode==='flash'||state.errors.includes(state.ids[state.pos])){cancel();return}let b=[...$('bottom').querySelectorAll('button')].find(x=>!x.disabled&&/siguiente|next/i.test(x.textContent));if(!b){cancel();return}if(scheduled===b)return;cancel();scheduled=b;const ref=state,pos=state.pos,kind=mode;const run=()=>{if(!active()||!enabled()||state!==ref||state.pos!==pos||mode!==kind||!b.isConnected||b.disabled){cancel();return}if(blocked()||(kind==='quiz'&&window.HYRULE_DOUBLE118?.busy())){timer=setTimeout(run,200);return}cancel();b.click()};timer=setTimeout(run,kind==='listening'?1000:kind==='writing'?600:500)}
new MutationObserver(refresh).observe($('study'),{childList:true,subtree:true});new MutationObserver(refresh).observe($('bottom'),{childList:true,subtree:true});addEventListener('hyrule:settings-closed',refresh);refresh();
})();