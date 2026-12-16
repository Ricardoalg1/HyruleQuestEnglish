/* Hyrule English Quest · dictionary source viewer v10.36.28.
 * Third-party sites can decline iframe embedding through X-Frame-Options / CSP.
 * This module never bypasses provider restrictions or opens tabs automatically.
 */
(()=>{
 'use strict';
 const PROVIDERS=Object.freeze({
  wordreference:{label:'WordReference',url:term=>'https://www.wordreference.com/es/translation.asp?tranword='+encodeURIComponent(term)},
  reverso:{label:'Reverso Context',url:term=>'https://context.reverso.net/translation/english-spanish/'+encodeURIComponent(term)}
 });
 let dialog=null,frame=null,message=null,sourceTitle=null,sourceName=null,original=null,tabs=null;
 let lastTrigger=null,current=null;
 const text=(tag,content,parent,className='')=>{
  const n=document.createElement(tag);
  if(className)n.className=className;
  if(content!==null&&content!==undefined)n.textContent=content;
  parent.appendChild(n);return n;
 };
 const button=(label,callback,parent,className='')=>{
  const n=text('button',label,parent,className);
  n.type='button';n.addEventListener('click',callback);
  return n;
 };
 function getSource(href){
  let url;
  try{url=new URL(href,location.href)}catch{return null}
  if(url.protocol!=='https:')return null;
  const domain=url.hostname.toLowerCase();
  if(domain==='wordreference.com'||domain==='www.wordreference.com'){
   if(!url.pathname.startsWith('/es/translation.asp')&&!url.pathname.startsWith('/es/'))return null;
   const term=url.searchParams.get('tranword')||url.searchParams.get('spen')||'';
   return {provider:'wordreference',term:term.trim(),url:url.href};
  }
  if(domain==='context.reverso.net'){
   const m=url.pathname.match(/^\/translation\/english-spanish\/([^/?#]+)/i);
   if(!m)return null;
   let term=m[1];
   try{term=decodeURIComponent(term)}catch{}
   return {provider:'reverso',term:term.trim(),url:url.href};
  }
  return null;
 }
 function currentWord(){
  const heading=document.getElementById('lookupTitle');
  const visible=heading&&!document.getElementById('overlay')?.hidden;
  const direct=visible?[...heading.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim():'';
  return direct||document.querySelector('#lookupBody input.search')?.value?.trim()||'';
 }
 function setup(){
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.id='hyrule-source-viewer151';dialog.className='hyrule-source-viewer151';
  dialog.setAttribute('aria-label','Fuente del diccionario');
  const shell=text('section',null,dialog,'source-shell151');
  const header=text('header',null,shell,'source-head151');
  const heading=text('div',null,header,'source-heading151');
  text('span','Biblioteca de Hyrule · consulta externa',heading,'source-kicker151');
  sourceTitle=text('strong','Diccionario',heading,'source-title151');
  const close=button('×',closeViewer,header,'source-close151');
  close.setAttribute('aria-label','Cerrar visor y volver al diccionario');close.title='Cerrar visor';
  tabs=text('nav',null,shell,'source-tabs151');tabs.setAttribute('aria-label','Cambiar diccionario');
  const area=text('div',null,shell,'source-area151');
  frame=document.createElement('iframe');frame.className='source-frame151';frame.title='Diccionario externo';
  frame.loading='eager';frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.setAttribute('allow','clipboard-read; clipboard-write');
  area.appendChild(frame);
  const overlay=text('div',null,area,'source-empty151');
  overlay.hidden=true;
  text('strong','Consulta disponible desde Hyrule',overlay);
  text('p','Este sitio no se puede visualizar aquí cuando está sin conexión o rechaza los iframe. El diccionario de Hyrule permanece abierto detrás de este visor.',overlay);
  button('Volver al diccionario',closeViewer,overlay,'source-return151');
  const footer=text('footer',null,shell,'source-foot151');
  message=text('p','La página externa puede bloquear su visualización en iframe.',footer,'source-note151');
  sourceName=text('small','',footer,'source-domain151');
  const actions=text('div',null,footer,'source-actions151');
  button('Volver a Hyrule',closeViewer,actions,'source-back151');
  original=text('a','Abrir página original ↗',actions,'source-original151');
  original.target='_blank';original.rel='noopener noreferrer';
  original.setAttribute('aria-label','Abrir página original solo si el sitio bloquea el visor');
  text('p','Si el proveedor muestra «rechazó la conexión», usa Volver a Hyrule. No podemos modificar las restricciones de WordReference o Reverso.',footer,'source-help151');
  frame.addEventListener('load',()=>{
   // A blocked iframe can also dispatch load; do not claim success from it.
   if(current)message.textContent='Vista externa: si ves una página bloqueada, vuelve al diccionario de Hyrule.';
  });
  dialog.addEventListener('close',cleanup);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeViewer()});
  dialog.addEventListener('keydown',e=>{
   // Do not let the main dictionary's global Escape handler close both layers.
   if(e.key==='Escape'){e.stopPropagation();e.preventDefault();closeViewer()}
   else e.stopPropagation();
  });
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const bounds=dialog.getBoundingClientRect();
   if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)closeViewer();
  });
  document.body.appendChild(dialog);
 }
 function cleanup(){
  if(frame){frame.removeAttribute('src');frame.src='about:blank'}
  current=null;
  lastTrigger?.focus?.({preventScroll:true});
  lastTrigger=null;
 }
 function closeViewer(){if(dialog?.open)dialog.close()}
 function select(provider){
  if(!current||!PROVIDERS[provider])return;
  current.provider=provider;
  const target=PROVIDERS[provider].url(current.term);
  if(provider==='wordreference'&&current.originalProvider==='wordreference')current.url=current.originalUrl;
  else if(provider==='reverso'&&current.originalProvider==='reverso')current.url=current.originalUrl;
  else current.url=target;
  sourceTitle.textContent=PROVIDERS[provider].label+' · '+current.term;
  sourceName.textContent=new URL(current.url).hostname;
  original.href=current.url;
  for(const [key,label] of Object.entries(PROVIDERS)){
   const node=tabs.querySelector('[data-provider="'+key+'"]');
   if(!node)continue;
   node.setAttribute('aria-current',key===provider?'page':'false');
   node.classList.toggle('active151',key===provider);
  }
  const offline=!navigator.onLine;
  const fallback=dialog.querySelector('.source-empty151');
  fallback.hidden=!offline;
  frame.hidden=offline;
  if(offline){frame.removeAttribute('src');message.textContent='Sin conexión · consulta las traducciones guardadas en Hyrule.';return}
  message.textContent='Abriendo '+PROVIDERS[provider].label+'…';
  frame.src=current.url;
 }
 function open(source,anchor){
  setup();
  lastTrigger=anchor||document.activeElement;
  current={...source,originalProvider:source.provider,originalUrl:source.url,
    term:source.term||currentWord()};
  if(!current.term){current.term='dictionary'}
  tabs.replaceChildren();
  for(const [id,data] of Object.entries(PROVIDERS)){
   const tab=button(data.label,()=>select(id),tabs,'source-tab151');
   tab.dataset.provider=id;
  }
  dialog.showModal();
  select(source.provider);
  dialog.querySelector('.source-close151')?.focus({preventScroll:true});
 }
 document.addEventListener('click',event=>{
  const anchor=event.target?.closest?.('a[href]');
  if(!anchor||dialog?.contains(anchor))return;
  const source=getSource(anchor.href);
  if(!source)return;
  // Only intercept source links inside a Hyrule dictionary/modal.
  const insideModal=anchor.closest('#overlay,.listen-dictionary130,.modalwrap,.reader-shelf114');
  if(!insideModal)return;
  event.preventDefault();event.stopImmediatePropagation();
  open(source,anchor);
 },true);
 // Safe integration point for dictionary links rendered as buttons later.
 window.HYRULE_SOURCE_VIEWER151={openUrl(url){
  const source=getSource(url);
  if(!source)return false;
  open(source,document.activeElement);return true;
 }};
})();
