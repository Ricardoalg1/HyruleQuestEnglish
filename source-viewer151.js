/* Hyrule English Quest · dictionary source viewer v10.36.30.
 * Third-party sites can decline iframe embedding through X-Frame-Options / CSP.
 * This module never bypasses provider restrictions or opens tabs automatically.
 */
(()=>{
 'use strict';
 const PROVIDERS=Object.freeze({
  wordreference:{label:'WordReference',url:term=>'https://www.wordreference.com/es/translation.asp?tranword='+encodeURIComponent(term)},
  reverso:{label:'Reverso Context',url:term=>'https://context.reverso.net/translation/english-spanish/'+encodeURIComponent(term)}
 });
 let dialog=null,frame=null,nativeArea=null,message=null,sourceTitle=null,sourceName=null,original=null,tabs=null;
 let loadToken=0,loadAbort=null;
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

 /* Native dictionary view: never impersonate WordReference or Reverso.
    The original providers disallow framing, so use published open APIs
    and entries already visible in the Hyrule vocabulary modal. */
 function localEntry151(term){
  const body=document.querySelector('#lookupBody');
  if(!body||document.querySelector('#overlay')?.hidden)return {meaning:'',definition:'',examples:[]};
  const heading=currentWord();
  if(heading.toLowerCase()!==term.toLowerCase())return {meaning:'',definition:'',examples:[]};
  const meaning=body.querySelector('input[placeholder*="traducción"],input[placeholder*="translation"]')?.value?.trim()||'';
  let definition=body.querySelector('.lookuptext91:not(.translation)')?.textContent?.trim()||'';
  if(/^(Consultando definición|Looking up definition)/i.test(definition))definition='';
  const examples=[...body.querySelectorAll('.translation.lookuptext91')].map(n=>{
    const words=[...n.childNodes].filter(child=>child.nodeType===3||child.matches?.('button.token')).map(child=>child.textContent||'').join(' ').replace(/\s+/g,' ').trim();
    return words||n.textContent?.split(/Ver traducción|Show translation/)[0].trim()||'';
  }).filter(x=>x.length>8&&x.length<600);
  return {meaning,definition,examples:[...new Set(examples)].slice(0,5)};
 }
 function cachedEntry151(term){
  try{const all=JSON.parse(localStorage.getItem('hyrule:source-dictionary151')||'{}');return all[term.toLowerCase()]||null}catch{return null}
 }
 function saveEntry151(term,value){
  try{
   const all=JSON.parse(localStorage.getItem('hyrule:source-dictionary151')||'{}');
   const key=term.toLowerCase();delete all[key];all[key]=value;
   const keys=Object.keys(all);while(keys.length>75)delete all[keys.shift()];
   localStorage.setItem('hyrule:source-dictionary151',JSON.stringify(all))
  }catch{}
 }
 async function getJson151(url,signal){
  const response=await fetch(url,{signal,headers:{Accept:'application/json'}});
  if(!response.ok)throw Error('HTTP '+response.status);
  return response.json();
 }
 function normalizeDictionary151(payload){
  if(!Array.isArray(payload))return {definitions:[],examples:[]};
  const definitions=[],examples=[];
  for(const entry of payload.slice(0,2)){
   for(const meaning of (entry.meanings||[]).slice(0,5)){
    const part=meaning.partOfSpeech||'';
    for(const def of (meaning.definitions||[]).slice(0,4)){
     if(typeof def.definition==='string'&&def.definition.trim())definitions.push((part?part+' · ':'')+def.definition.trim());
     if(typeof def.example==='string'&&def.example.trim())examples.push(def.example.trim());
    }
   }
  }
  return {definitions:[...new Set(definitions)].slice(0,7),examples:[...new Set(examples)].slice(0,6)};
 }
 function addSection151(parent,title,content){
  const section=text('section',null,parent,'source-section151');
  text('h3',title,section);
  if(!content?.length){text('p','No hay datos guardados para esta sección.',section,'source-muted151');return}
  for(const item of content){
   const node=text('p',item,section,'source-entry151');
   node.lang='en';
  }
 }
 function renderNative151(){
  if(!current||!nativeArea)return;
  const data=current.data||{},term=current.term;
  nativeArea.replaceChildren();
  const title=text('div',null,nativeArea,'source-word151');
  text('h2',term,title);
  text('small',current.provider==='wordreference'?'Vista integrada de traducción':'Vista integrada de ejemplos',title);
  const note=text('p','Esta vista utiliza el diccionario de Hyrule y servicios abiertos. No reproduce contenido de WordReference ni Reverso Context, porque sus páginas pueden bloquear los iframe.',nativeArea,'source-disclaimer151');
  note.setAttribute('role','note');
  const pending=current.loading;
  if(pending)text('p','Consultando traducciones y ejemplos…',nativeArea,'source-loading151');
  if(!navigator.onLine)text('p','Sin conexión · mostrando únicamente información guardada.',nativeArea,'source-loading151');
  const translations=[...new Set([data.meaning,data.machineTranslation].filter(Boolean))];
  const defs=[...new Set([data.definition,...(data.definitions||[])].filter(Boolean))];
  const contexts=[...new Set([...(data.examples||[]),...(data.remoteExamples||[])].filter(Boolean))].slice(0,8);
  if(current.provider==='wordreference'){
   const section=text('section',null,nativeArea,'source-section151');
   text('h3','Traducción al español',section);
   if(translations.length){
    translations.forEach((str,i)=>{
     const line=text('p',str,section,'source-translation151');
     text('small',i===0&&data.meaning?'Registrada en Hyrule':'Traducción automática · MyMemory',section,'source-credit151');
     line.lang='es';
    })
   }else text('p','No se encontró una traducción disponible.',section,'source-muted151');
   addSection151(nativeArea,'Definiciones en inglés',defs);
   addSection151(nativeArea,'Ejemplos',contexts.slice(0,3));
  }else{
   const section=text('section',null,nativeArea,'source-section151');
   text('h3','Oraciones en contexto',section);
   if(contexts.length){
    contexts.forEach(sentence=>{
     const row=text('div',null,section,'source-context151');
     const original=text('p',sentence,row,'source-example151');original.lang='en';
     const translated=data.contextTranslations?.[sentence];
     if(translated){const result=text('p',translated,row,'source-example-translation151');result.lang='es'}
     else if(navigator.onLine)text('small','Traducción no disponible todavía',row,'source-muted151');
    });
   }else text('p','No hay oraciones disponibles para esta palabra.',section,'source-muted151');
   const meaning=translations[0];
   if(meaning){const box=text('section',null,nativeArea,'source-section151');text('h3','Significado',box);const line=text('p',meaning,box,'source-translation151');line.lang='es'}
  }
  text('p','Fuentes de esta vista: Hyrule English Quest · Free Dictionary API · MyMemory. Las traducciones automáticas pueden contener errores.',nativeArea,'source-footnote151');
 }
 function refreshCurrent151(){
  if(!current)return;
  renderNative151();
 }
 async function fetchNative151(term,token){
  const local=localEntry151(term),saved=cachedEntry151(term);
  const data={...local,...(saved||{})};
  // A user-edited meaning in the modal takes precedence over the cache.
  if(local.meaning)data.meaning=local.meaning;
  if(local.definition)data.definition=local.definition;
  data.examples=[...new Set([...(local.examples||[]),...(data.examples||[])])].slice(0,6);
  current.data=data;
  if(!navigator.onLine){current.loading=false;refreshCurrent151();return}
  loadAbort?.abort();loadAbort=new AbortController();
  const signal=loadAbort.signal;
  current.loading=true;refreshCurrent151();
  const actions=[
   getJson151('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term),signal)
    .then(value=>{
     const parsed=normalizeDictionary151(value);
     Object.assign(data,{definitions:parsed.definitions,remoteExamples:parsed.examples});
    }),
   getJson151('https://api.mymemory.translated.net/get?q='+encodeURIComponent(term)+'&langpair=en%7Ces',signal)
    .then(value=>{
     const str=value?.responseData?.translatedText;
     if(value?.responseStatus===200&&typeof str==='string'&&str.trim()&&!/^MYMEMORY WARNING/i.test(str))
      data.machineTranslation=str.trim();
    })
  ];
  await Promise.allSettled(actions);
  if(token!==loadToken||!current||current.term!==term)return;
  // Context translations are optional and use the same public endpoint as
  // the existing Hyrule sentence-translation feature.
  const contexts=[...new Set([...(data.examples||[]),...(data.remoteExamples||[])])].slice(0,3);
  const translated=await Promise.allSettled(contexts.map(async sentence=>{
   if(data.contextTranslations?.[sentence])return [sentence,data.contextTranslations[sentence]];
   const json=await getJson151('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q='+encodeURIComponent(sentence),signal);
   const result=json?.[0]?.map(x=>x?.[0]||'').join('').trim();
   if(!result)throw Error('No translation');
   return [sentence,result];
  }));
  if(token!==loadToken||!current||current.term!==term)return;
  data.contextTranslations={...(data.contextTranslations||{})};
  for(const value of translated)if(value.status==='fulfilled')data.contextTranslations[value.value[0]]=value.value[1];
  current.loading=false;
  saveEntry151(term,data);
  refreshCurrent151();
 }

 function setup(){
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.id='hyrule-source-viewer151';dialog.className='hyrule-source-viewer151';
  dialog.setAttribute('aria-label','Fuente del diccionario');
  const shell=text('section',null,dialog,'source-shell151');
  const header=text('header',null,shell,'source-head151');
  const heading=text('div',null,header,'source-heading151');
  text('span','Biblioteca de Hyrule · consulta integrada',heading,'source-kicker151');
  sourceTitle=text('strong','Diccionario',heading,'source-title151');
  const close=button('×',closeViewer,header,'source-close151');
  close.setAttribute('aria-label','Cerrar visor y volver al diccionario');close.title='Cerrar visor';
  tabs=text('nav',null,shell,'source-tabs151');tabs.setAttribute('aria-label','Cambiar diccionario');
  const area=text('div',null,shell,'source-area151');
  frame=document.createElement('iframe');frame.className='source-frame151';frame.title='Diccionario externo';
  frame.loading='eager';frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.setAttribute('allow','clipboard-read; clipboard-write');
  area.appendChild(frame);
  frame.hidden=true;
  nativeArea=text('div',null,area,'source-native151');
  nativeArea.setAttribute('role','region');nativeArea.setAttribute('aria-label','Consulta integrada de vocabulario');
  const overlay=text('div',null,area,'source-empty151');
  overlay.hidden=true;
  text('strong','Consulta disponible desde Hyrule',overlay);
  text('p','Este sitio no se puede visualizar aquí cuando está sin conexión o rechaza los iframe. El diccionario de Hyrule permanece abierto detrás de este visor.',overlay);
  button('Volver al diccionario',closeViewer,overlay,'source-return151');
  const footer=text('footer',null,shell,'source-foot151');
  message=text('p','Consulta integrada · sin abrir pestañas automáticamente.',footer,'source-note151');
  sourceName=text('small','',footer,'source-domain151');
  const actions=text('div',null,footer,'source-actions151');
  button('Volver a Hyrule',closeViewer,actions,'source-back151');
  original=text('a','Abrir página original ↗',actions,'source-original151');
  original.target='_blank';original.rel='noopener noreferrer';
  original.setAttribute('aria-label','Abrir página original solo si el sitio bloquea el visor');
  text('p','El sitio original solo se abre si pulsas «Abrir página original». WordReference y Reverso pueden impedir su incorporación en un iframe.',footer,'source-help151');
  // We intentionally do not load a blocked third-party iframe.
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
  ++loadToken;loadAbort?.abort();loadAbort=null;
  if(frame){frame.removeAttribute('src');frame.src='about:blank'}
  nativeArea?.replaceChildren();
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
  // Render native content immediately. Providers block iframe embedding.
  frame.hidden=true;
  dialog.querySelector('.source-empty151').hidden=true;
  message.textContent='Vista integrada · origen externo disponible solo mediante apertura explícita.';
  renderNative151();
 }
 function open(source,anchor){
  setup();
  lastTrigger=anchor||document.activeElement;
  current={...source,originalProvider:source.provider,originalUrl:source.url,
    term:source.term||currentWord(),data:{},loading:false};
  if(!current.term){current.term='dictionary'}
  tabs.replaceChildren();
  for(const [id,data] of Object.entries(PROVIDERS)){
   const tab=button(data.label,()=>select(id),tabs,'source-tab151');
   tab.dataset.provider=id;
  }
  dialog.showModal();
  select(source.provider);
  const token=++loadToken;
  fetchNative151(current.term,token).catch(()=>{if(token===loadToken&&current){current.loading=false;renderNative151()}});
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
