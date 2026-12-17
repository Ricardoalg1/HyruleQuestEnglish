/* Hyrule English Quest · custom wallpaper 153.
 * Available for guest and signed-in users. Files are stored on the current
 * device in IndexedDB under each profile; no media is uploaded to a server.
 */
(()=>{
 'use strict';
 const DB='hyrule-background-media153',STORE='files';
 const MODES=new Set(['original','video','image','none']);
 const LIMIT={video:150*1024*1024,image:25*1024*1024};
 let databasePromise=null,layer=null,video=null,image=null,objectURL=null;
 let activeMode='original',owner='',applyToken=0,activeSlot=null,refreshToken=0;
 const lang=()=>document.documentElement.lang==='en'?'en':'es';
 const tr=(es,en)=>lang()==='en'?en:es;
 const make=(tag,content,parent,cls)=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(content!==undefined&&content!==null)node.textContent=content;
  parent?.appendChild(node);return node;
 };
 const fileSize=n=>n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
 const profile=()=>{
  try{return typeof scope==='function'?scope():'hyrule6:guest'}
  catch{return 'hyrule6:guest'}
 };
 const prefKey=()=>profile()+':background153:mode';
 const storageKey=(kind,forProfile=profile())=>forProfile+'::'+kind;
 function getMode(){
  try{const m=localStorage.getItem(prefKey())||'original';return MODES.has(m)?m:'original'}catch{return 'original'}
 }
 function db(){
  if(databasePromise)return databasePromise;
  if(!('indexedDB' in window))return Promise.reject(Error('IndexedDB no disponible'));
  databasePromise=new Promise((resolve,reject)=>{
   const request=indexedDB.open(DB,1);
   request.onupgradeneeded=()=>{const base=request.result;if(!base.objectStoreNames.contains(STORE))base.createObjectStore(STORE)};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error||Error('No se pudo abrir la base local'));
   request.onblocked=()=>reject(Error('Cierra otras pestañas de Hyrule y reintenta'));
  }).catch(error=>{databasePromise=null;throw error});
  return databasePromise;
 }
 async function read(kind,forProfile=profile()){
  const base=await db();
  return new Promise((resolve,reject)=>{
   const tx=base.transaction(STORE,'readonly'),req=tx.objectStore(STORE).get(storageKey(kind,forProfile));
   req.onsuccess=()=>resolve(req.result||null);
   req.onerror=()=>reject(req.error||Error('No se pudo leer el archivo'));
  });
 }
 async function write(kind,value,forProfile=profile()){
  const base=await db();
  return new Promise((resolve,reject)=>{
   const tx=base.transaction(STORE,'readwrite');
   tx.objectStore(STORE).put(value,storageKey(kind,forProfile));
   tx.oncomplete=resolve;
   tx.onerror=()=>reject(tx.error||Error('No se pudo guardar el archivo'));
   tx.onabort=()=>reject(tx.error||Error('Almacenamiento insuficiente'));
  });
 }
 async function erase(kind,forProfile=profile()){
  const base=await db();
  return new Promise((resolve,reject)=>{
   const tx=base.transaction(STORE,'readwrite');
   tx.objectStore(STORE).delete(storageKey(kind,forProfile));
   tx.oncomplete=resolve;
   tx.onerror=()=>reject(tx.error||Error('No se pudo eliminar el archivo'));
  });
 }
 function backgroundLayer(){
  if(layer?.isConnected)return;
  layer=document.getElementById('hyrule-parallax');
  if(!layer)return;
  const veil=layer.querySelector('.hyrule-veil');
  image=make('img',null,null,'hyrule-custom-image153');
  image.alt='';image.setAttribute('aria-hidden','true');image.hidden=true;image.decoding='async';
  video=make('video',null,null,'hyrule-custom-video153');
  video.autoplay=true;video.loop=true;video.muted=true;video.defaultMuted=true;
  video.playsInline=true;video.preload='auto';
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.setAttribute('muted','');video.setAttribute('loop','');
  video.disablePictureInPicture=true;video.setAttribute('aria-hidden','true');video.hidden=true;
  video.addEventListener('error',()=>{
   if(activeMode!=='video')return;
   const ui=activeSlot?.querySelector('.background-status153');
   if(ui)ui.textContent=tr('El MP4 no se pudo reproducir. Usa H.264 (AVC) y vuelve a subirlo.','MP4 playback failed. Re-encode to H.264 (AVC) and upload again.');
   document.body.dataset.hyruleBackground='original';
   video.hidden=true;
  });
  layer.insertBefore(image,veil);layer.insertBefore(video,veil);
 }
 function clearMedia(){
  if(video){video.pause();video.hidden=true;video.removeAttribute('src');video.load()}
  if(image){image.hidden=true;image.removeAttribute('src')}
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
 }
 async function startMedia(){
  const stamp=++applyToken;
  const requestedOwner=profile();
  owner=requestedOwner;
  const requested=getMode();
  activeMode=requested;
  backgroundLayer();
  clearMedia();
  document.body.dataset.hyruleBackground='original';
  if(requested==='none'){document.body.dataset.hyruleBackground='none';return}
  if(requested==='original'||!layer)return;
  let entry=null;
  try{entry=await read(requested,requestedOwner)}catch(error){
   announce(tr('No fue posible leer el fondo almacenado.','Could not load the saved background.')+' '+(error?.message||''));
   return;
  }
  if(stamp!==applyToken||requestedOwner!==profile()||requested!==getMode())return;
  if(!entry?.blob){announce(tr('No hay archivo guardado. Sube un MP4 o una imagen.','No file saved. Upload an MP4 or image.'));return}
  objectURL=URL.createObjectURL(entry.blob);
  const media=requested==='video'?video:image;
  media.hidden=false;
  media.src=objectURL;
  document.body.dataset.hyruleBackground=requested;
  if(requested==='video'){
   video.muted=true;video.loop=true;
   try{await video.play()}catch(error){
    if(stamp!==applyToken)return;
    announce(tr('Reproducción automática bloqueada. Pulsa «Activar video» en Ajustes.','Autoplay blocked. Press Enable video in Settings.'));
   }
  }
 }
 function announce(message){
  const node=activeSlot?.querySelector('.background-status153');
  if(node&&activeSlot.isConnected)node.textContent=message;
 }
 async function setMode(mode){
  if(!MODES.has(mode))return;
  const currentOwner=profile();
  if(mode==='video'||mode==='image'){
   let available=null;
   try{available=await read(mode,currentOwner)}catch(error){announce(error.message);return}
   if(currentOwner!==profile())return;
   if(!available?.blob){announce(tr('Primero selecciona un archivo en «Subir».','Choose a file in Upload first.'));return}
  }
  try{localStorage.setItem(prefKey(),mode)}catch(error){announce(error.message);return}
  await startMedia();
  updateModeButtons();
  announce(mode==='original'?tr('Paisaje original restaurado.','Original landscape restored.'):
   mode==='none'?tr('Fondo desactivado.','Background disabled.'):
   mode==='video'?tr('Video activado: bucle continuo y sin sonido.','Video active: silent continuous loop.'):
   tr('Imagen estática activada.','Static image enabled.'));
 }
 function updateModeButtons(){
  if(!activeSlot?.isConnected)return;
  const current=getMode();
  for(const node of activeSlot.querySelectorAll('.background-option153')){
   const yes=node.dataset.mode===current;
   node.setAttribute('aria-pressed',String(yes));
   node.classList.toggle('active153',yes);
  }
 }
 async function upload(kind,file){
  if(!file)return;
  const good=kind==='video'?(/\.mp4$/i.test(file.name)&&file.type!=='video/quicktime'):
   (/\.(png|jpe?g|webp|avif)$/i.test(file.name));
  if(!good){announce(tr('Archivo no válido. Selecciona '+(kind==='video'?'MP4':'JPG, PNG, WebP o AVIF')+'.','Unsupported format. Choose '+(kind==='video'?'MP4':'JPG, PNG, WebP or AVIF')+'.'));return}
  if(file.size<=0||file.size>LIMIT[kind]){
   announce(tr('Archivo demasiado grande. Máximo: ','File too large. Maximum: ')+fileSize(LIMIT[kind])+'.');return;
  }
  const assigned=profile();
  announce(tr('Guardando en este dispositivo… ','Saving on this device… ')+fileSize(file.size));
  try{
   await write(kind,{blob:file,name:file.name,size:file.size,type:file.type,date:Date.now()},assigned);
   if(assigned!==profile())return;
   // Request best-effort persistent origin storage after explicit upload.
   navigator.storage?.persist?.().catch(()=>{});
   localStorage.setItem(prefKey(),kind);
   await startMedia();
   await refreshMediaDetails();
   updateModeButtons();
   announce(tr('Guardado en este dispositivo: ','Saved on this device: ')+file.name+
    (kind==='video'?tr(' · reproduciendo sin sonido en bucle.',' · playing muted on a loop.'):'.'));
  }catch(error){
   announce(tr('No se pudo guardar. Libera espacio o comprime el archivo. ','Could not save. Free up space or compress the file. ')+(error?.message||''));
  }
 }
 async function remove(kind){
  const assigned=profile();
  try{
   await erase(kind,assigned);
   if(assigned!==profile())return;
   if(getMode()===kind){localStorage.setItem(prefKey(),'original');await startMedia()}
   await refreshMediaDetails();updateModeButtons();
   announce(tr('Archivo eliminado del dispositivo.','File removed from device.'));
  }catch(error){announce(error.message||String(error))}
 }
 async function refreshMediaDetails(){
  const slot=activeSlot,stamp=++refreshToken;
  if(!slot?.isConnected)return;
  const assigned=profile();
  for(const kind of ['video','image']){
   let entry=null;
   try{entry=await read(kind,assigned)}catch{}
   if(stamp!==refreshToken||slot!==activeSlot||assigned!==profile())return;
   const label=slot.querySelector('.background-file153[data-kind="'+kind+'"]');
   if(label)label.textContent=entry?.blob?(entry.name+' · '+fileSize(entry.size??entry.blob.size)):
    tr('Ningún archivo guardado','No saved file');
   const del=slot.querySelector('.background-remove153[data-kind="'+kind+'"]');
   if(del)del.disabled=!entry?.blob;
  }
 }
 function mountSettings(slot){
  if(!slot||slot.dataset.backgroundMounted153==='1')return;
  slot.dataset.backgroundMounted153='1';activeSlot=slot;
  slot.replaceChildren();
  const title=make('h3',tr('Fondo de pantalla personalizado','Custom screen background'),slot);
  title.className='background-heading153';
  make('p',tr('Disponible para todas las cuentas. Cada persona elige su fondo. Los archivos se guardan en este dispositivo, no se suben a la nube.','Available to all accounts. Each user chooses their background. Files stay on this device and are not uploaded to the cloud.'),slot,'background-description153');
  const options=make('div',null,slot,'background-modes153');
  const values=[
   ['original','Paisaje original','Original landscape'],
   ['video','Video MP4','MP4 video'],
   ['image','Imagen estática','Static image'],
   ['none','Sin fondo','No background']
  ];
  for(const [value,es,en] of values){
   const b=make('button',tr(es,en),options,'background-option153');
   b.type='button';b.dataset.mode=value;
   b.addEventListener('click',()=>setMode(value));
  }
  const groups=make('div',null,slot,'background-uploads153');
  for(const kind of ['video','image']){
   const block=make('div',null,groups,'background-upload153');
   make('strong',kind==='video'?tr('Video de fondo','Background video'):tr('Imagen de fondo','Background image'),block);
   const label=make('label',tr(kind==='video'?'Elegir MP4':'Elegir imagen',kind==='video'?'Choose MP4':'Choose image'),block,'background-pick153');
   const input=make('input',null,label);
   input.type='file';input.accept=kind==='video'?'video/mp4,.mp4':'image/jpeg,image/png,image/webp,image/avif,.jpg,.jpeg,.png,.webp,.avif';
   input.setAttribute('aria-label',kind==='video'?tr('Subir video MP4','Upload MP4 video'):tr('Subir imagen de fondo','Upload background image'));
   input.addEventListener('change',()=>{const value=input.files?.[0];input.value='';if(value)upload(kind,value)});
   const row=make('div',null,block,'background-file-row153');
   const file=make('small',tr('Ningún archivo guardado','No saved file'),row,'background-file153');
   file.dataset.kind=kind;
   const del=make('button',tr('Eliminar','Remove'),row,'background-remove153');
   del.type='button';del.dataset.kind=kind;del.disabled=true;
   del.addEventListener('click',()=>remove(kind));
  }
  make('p',tr('El video se reproduce automáticamente sin sonido, en bucle, adaptado a toda la pantalla. Recomendado: 720p, H.264, 24 fps, 10–20 segundos y menos de 20 MB. Máximo permitido: 150 MB.','Video auto-plays muted in a loop, covering the screen. Recommended: 720p, H.264, 24 fps, 10–20 seconds and under 20 MB. Maximum allowed: 150 MB.'),slot,'background-tips153');
  const status=make('p','',slot,'background-status153');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  updateModeButtons();refreshMediaDetails();
 }
 function checkOwner(){
  if(owner===profile())return;
  startMedia();if(activeSlot?.isConnected){updateModeButtons();refreshMediaDetails()}
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){video?.pause();return}
  if(activeMode==='video'&&!video?.hidden){video.play().catch(()=>{})}
  checkOwner();
 });
 window.addEventListener('focus',checkOwner);
 window.addEventListener('storage',event=>{if(event.key?.endsWith(':background153:mode'))startMedia()});
 window.addEventListener('hyrule:sync',checkOwner);
 window.HYRULE_BG153={mountSettings,setMode,refresh:startMedia};
 startMedia();
})();
