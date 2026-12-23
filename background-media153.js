/* Hyrule English Quest · custom wallpaper 153.
 * Available for guest and signed-in users. Files are stored on the current
 * device in IndexedDB under each profile and in private Supabase Storage.
 */
(()=>{
 'use strict';
 const DB='hyrule-background-media153',STORE='files';
 const MODES=new Set(['original','video','image','none']);
 const LIMIT={video:50*1024*1024,image:25*1024*1024};
 const CLOUD_BUCKET='hyrule-private-media',CLOUD_SLOT='background153|all',CLOUD_LIMIT=50*1024*1024;
 let databasePromise=null,layer=null,video=null,image=null,objectURL=null;
 let activeMode='original',owner='',applyToken=0,activeSlot=null,refreshToken=0;
 let cloudPromise=null,cloudLastOwner=null,cloudLastAt=0,cloudInventory={video:null,image:null};
 let libraryVideos=[],libraryOwner='',libraryRequest=0,libraryMessage='',libraryBusy=false,libraryAuthOwner='';
 let crop153=null,cropCandidate153=null,cropMatches153=0,cropTime153=-1,cropCanvas153=null;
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
 const speedKey=()=>profile()+':background153:speed';
 const clampRate=value=>{
  const number=Number(value);
  return Number.isFinite(number)?Math.min(2,Math.max(.25,Math.round(number*4)/4)):1;
 };
 const getRate=()=>{
  try{const stored=localStorage.getItem(speedKey());return stored===null?1:clampRate(stored)}
  catch{return 1}
 };
 function applyVideoRate153(){
  const rate=getRate();
  if(video){video.defaultPlaybackRate=rate;video.playbackRate=rate}
  const slider=activeSlot?.querySelector('.background-speed-slider156');
  const output=activeSlot?.querySelector('.background-speed-value156');
  if(slider)slider.value=String(rate);
  if(output)output.textContent=rate.toFixed(2)+'×';
  return rate;
 }
 function setPlaybackRate153(value,sync=true){
  const rate=clampRate(value);
  try{localStorage.setItem(speedKey(),String(rate))}catch{}
  applyVideoRate153();
  if(sync){
   const assigned=profile();
   const uid=assigned.startsWith('hyrule6:')&&assigned!=='hyrule6:guest'?assigned.slice(8):null;
   if(uid){
    const pending=cloudPending154(uid)||{};
    queueCloud154(uid,{...pending,mode:getMode(),rate});
    syncCloud154(true).catch(()=>{});
   }
  }
  return rate;
 }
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

 /* Supabase Storage and progress are private to the signed-in user.
    Guests retain the existing device-only IndexedDB behavior. */
 function cloudPath154(uid,kind){return uid+'/background153/'+kind}
 function cloudPendingKey154(uid){return 'hyrule6:'+uid+':background153:pending'}
 function cloudPending154(uid){
  try{return JSON.parse(localStorage.getItem(cloudPendingKey154(uid))||'null')}
  catch{return null}
 }
 function queueCloud154(uid,change){
  const pending={...change,nonce:Date.now()+'-'+Math.random().toString(36).slice(2)};
  localStorage.setItem(cloudPendingKey154(uid),JSON.stringify(pending));
  return pending;
 }
 function clearPending154(uid,nonce){
  if(cloudPending154(uid)?.nonce===nonce)localStorage.removeItem(cloudPendingKey154(uid));
 }
 function cloudStatus154(value){
  const label=activeSlot?.querySelector('.background-cloud154');
  if(label&&activeSlot.isConnected)label.textContent=value;
 }
 async function cloudAuth154(){
  if(!navigator.onLine)return null;
  const source=window.HYRULE_BACKGROUND_AUTH154?.();
  if(!source?.client||source.localFile)return null;
  const {data,error}=await source.client.auth.getSession();
  if(error)throw error;
  const uid=data?.session?.user?.id;
  if(!uid||source.profile!==uid||profile()!=='hyrule6:'+uid)return null;
  return {uid,client:source.client,storage:source.client.storage.from(CLOUD_BUCKET)};
 }
 async function cloudList154(ctx){
  const {data,error}=await ctx.storage.list(ctx.uid+'/background153',{limit:10,sortBy:{column:'name',order:'asc'}});
  if(error)throw error;
  const files={video:null,image:null};
  for(const item of data||[])if(item.name in files&&item.id)files[item.name]=item;
  cloudInventory=files;
  return files;
 }
 async function cloudMode154(ctx){
  const {data,error}=await ctx.client.from('hyrule_english_progress').select('state')
   .eq('user_id',ctx.uid).eq('slot',CLOUD_SLOT).maybeSingle();
  if(error)throw error;
  const mode=data?.state?.mode;
  return MODES.has(mode)?{mode,rate:data?.state?.rate===undefined?null:clampRate(data.state.rate)}:null;
 }
 async function saveCloudMode154(ctx,mode,rate=getRate()){
  const {data,error}=await ctx.client.from('hyrule_english_progress').upsert({
   user_id:ctx.uid,slot:CLOUD_SLOT,state:{mode,rate:clampRate(rate)},updated_at:new Date().toISOString()
  },{onConflict:'user_id,slot'}).select('slot').single();
  if(error)throw error;
  if(data?.slot!==CLOUD_SLOT)throw Error('Supabase did not confirm background mode');
 }
 async function uploadCloud154(ctx,kind,entry){
  if(!entry?.blob)throw Error(tr('No hay archivo local para subir.','No local file to upload.'));
  if(entry.blob.size>CLOUD_LIMIT)throw Error(tr('Supabase admite un máximo de 50 MB por fondo. Comprime el MP4.','Supabase accepts up to 50 MB per background. Compress the MP4.'));
  const contentType=entry.blob.type||entry.type|| (kind==='video'?'video/mp4':'image/jpeg');
  const {error}=await ctx.storage.upload(cloudPath154(ctx.uid,kind),entry.blob,{
   cacheControl:'60',upsert:true,contentType
  });
  if(error)throw error;
  const catalog=await cloudList154(ctx);
  if(!catalog[kind])throw Error(tr('Subida no confirmada en Supabase Storage.','Upload not confirmed in Supabase Storage.'));
  await write(kind,{...entry,cloudVersion:catalog[kind].updated_at||null,cloudSynced:true},'hyrule6:'+ctx.uid);
  return catalog[kind];
 }
 async function downloadCloud154(ctx,kind,remote,force=false){
  if(!remote)return null;
  const cache=await read(kind,'hyrule6:'+ctx.uid).catch(()=>null);
  if(!force&&cache?.blob&&cache.cloudSynced&&remote.updated_at&&cache.cloudVersion===remote.updated_at)return cache;
  const {data,error}=await ctx.storage.download(cloudPath154(ctx.uid,kind));
  if(error)throw error;
  if(!data?.size)throw Error(tr('Archivo en la nube vacío.','Empty cloud file.'));
  const entry={blob:data,name:cache?.cloudSynced?cache.name:(kind==='video'?'Video MP4 de Supabase':'Imagen de Supabase'),
   size:data.size,type:data.type,date:Date.now(),cloudSynced:true,cloudVersion:remote.updated_at||null};
  await write(kind,entry,'hyrule6:'+ctx.uid);
  return entry;
 }
 async function syncCloud154(force=false){
  if(cloudPromise){const previous=await cloudPromise;return force?syncCloud154(true):previous;}
  const auth=await cloudAuth154().catch(()=>null);
  if(!auth){
   cloudStatus154(tr('Modo local: inicia sesión para sincronizar con Supabase.','Local mode: sign in to sync with Supabase.'));
   return false;
  }
  if(!force&&cloudLastOwner===auth.uid&&Date.now()-cloudLastAt<30000)return true;
  cloudPromise=(async()=>{
   const ctx=auth,uid=ctx.uid,localOwner='hyrule6:'+uid;
   const pending=cloudPending154(uid);
   try{
    cloudStatus154(tr('Sincronizando fondo con Supabase…','Syncing background with Supabase…'));
    let inventory=await cloudList154(ctx);
    const cloudSettings=await cloudMode154(ctx);
    let serverMode=cloudSettings?.mode??null,serverRate=cloudSettings?.rate??null;
    if(profile()!==localOwner)return false;
    if(pending){
     if(pending.deleteKind){
      const {error}=await ctx.storage.remove([cloudPath154(uid,pending.deleteKind)]);
      if(error)throw error;
      inventory=await cloudList154(ctx);
     }
     if(pending.uploadKind){
      const local=await read(pending.uploadKind,localOwner);
      await uploadCloud154(ctx,pending.uploadKind,local);
      inventory=await cloudList154(ctx);
     }
     await saveCloudMode154(ctx,pending.mode,pending.rate??getRate());
     serverMode=pending.mode;serverRate=clampRate(pending.rate??getRate());
     clearPending154(uid,pending.nonce);
    }else if(serverMode===null){
     const localMode=getMode();
     if((localMode==='video'||localMode==='image')&&!inventory[localMode]){
      const local=await read(localMode,localOwner).catch(()=>null);
      if(local?.blob){
       cloudStatus154(tr('Migrando tu fondo local a Supabase…','Migrating local background to Supabase…'));
       await uploadCloud154(ctx,localMode,local);
       inventory=await cloudList154(ctx);
      }
     }
     if(localMode==='original'||localMode==='none'||inventory[localMode]){
      await saveCloudMode154(ctx,localMode,getRate());
      serverMode=localMode;serverRate=getRate();
     }
    }
    if(profile()!==localOwner)return false;
    if(!pending&&cloudPending154(uid))return false;
    if(serverMode!==null){
     localStorage.setItem(prefKey(),serverMode);
     if(serverRate!==null){localStorage.setItem(speedKey(),String(serverRate));applyVideoRate153()}
     if(serverMode==='video'||serverMode==='image'){
      if(inventory[serverMode])await downloadCloud154(ctx,serverMode,inventory[serverMode]);
      else cloudStatus154(tr('Falta el archivo de fondo en Supabase.','Background file missing from Supabase.'));
     }
     if(!cloudPending154(uid))await startMedia();
    }
    cloudInventory=inventory;
    cloudLastOwner=uid;cloudLastAt=Date.now();
    await refreshMediaDetails();
    updateModeButtons();
    cloudStatus154(tr('Supabase conectado · fondos privados sincronizados.','Supabase connected · private backgrounds synced.'));
    return true;
   }catch(error){
    cloudStatus154(tr('Sincronización pendiente: ','Sync pending: ')+(error?.message||String(error)));
    return false;
   }
  })().finally(()=>{cloudPromise=null});
  return cloudPromise;
 }
 async function ensureCloudLocal154(kind){
  let local=await read(kind,profile()).catch(()=>null);
  if(local?.blob)return local;
  const ctx=await cloudAuth154().catch(()=>null);
  if(!ctx)return local;
  const inventory=await cloudList154(ctx);
  if(inventory[kind])local=await downloadCloud154(ctx,kind,inventory[kind]).catch(()=>null);
  return local;
 }

 async function refreshLibrary153(){
  const assigned=profile(),stamp=++libraryRequest;
  libraryOwner=assigned;libraryBusy=true;libraryVideos=[];
  libraryMessage=tr('Cargando tus videos…','Loading your videos…');drawLibrary153();
  try{
   const cached=await read('library-videos',assigned).catch(()=>null);
   if(stamp!==libraryRequest||assigned!==profile())return;
   libraryVideos=cached?.items||[];
   const ctx=await cloudAuth154();
   if(stamp!==libraryRequest||assigned!==profile())return;
   libraryAuthOwner=ctx?.uid||'';
   if(ctx){
    const items=[];
    for(let from=0;;from+=100){
     const {data,error}=await ctx.client.from('hyrule_personal_media')
      .select('id,kind,title,storage_path,mime,bytes,created_at').eq('user_id',ctx.uid)
      .eq('kind','video').order('created_at',{ascending:false}).range(from,from+99);
     if(error)throw error;
     items.push(...(data||[]));
     if(!data||data.length<100)break;
    }
    if(stamp!==libraryRequest||assigned!==profile())return;
    libraryVideos=items.filter(item=>item.storage_path?.startsWith(ctx.uid+'/'));
    await write('library-videos',{items:libraryVideos},assigned);
    libraryMessage=libraryVideos.length?tr('Elige un video para usarlo en toda la pantalla.','Choose a video to cover the screen.'):
     tr('Todavía no tienes videos en Mi biblioteca.','You have no videos in My library yet.');
   }else libraryMessage=navigator.onLine?tr('Inicia sesión para ver los videos de tu biblioteca.','Sign in to see your library videos.'):
    tr('Sin conexión. Puedes usar los videos que ya guardaste en este dispositivo.','Offline. You can use videos already saved on this device.');
  }catch(error){libraryMessage=tr('No se pudo actualizar la biblioteca: ','Could not refresh the library: ')+(error?.message||String(error))}
  finally{if(stamp===libraryRequest&&assigned===profile()){libraryBusy=false;drawLibrary153()}}
 }
 async function useLibraryVideo153(item){
  const assigned=profile();
  if(libraryOwner!==assigned||!libraryVideos.some(video=>video.id===item.id))throw Error(tr('Actualiza tu biblioteca antes de elegir el video.','Refresh your library before selecting a video.'));
  announce(tr('Preparando video de la biblioteca…','Preparing library video…'));
  let entry=await read('library-video:'+item.id,assigned).catch(()=>null);
  if(!entry?.blob){
   const ctx=await cloudAuth154();
   if(!ctx||assigned!=='hyrule6:'+ctx.uid||!item.storage_path.startsWith(ctx.uid+'/'))throw Error(tr('Conéctate para guardar este video y poder usarlo sin conexión.','Connect to save this video for offline use.'));
   const {data,error}=await ctx.storage.download(item.storage_path);
   if(error)throw error;
   if(!data?.size)throw Error(tr('El video está vacío.','The video is empty.'));
   entry={blob:data,name:item.title,size:data.size,type:item.mime||data.type,date:Date.now(),libraryId:item.id,cloudSynced:false};
   await write('library-video:'+item.id,entry,assigned);
  }
  if(assigned!==profile())return;
  await write('video',{...entry,cloudSynced:false},assigned);
  if(assigned!==profile())return;
  localStorage.setItem(prefKey(),'video');
  const uid=assigned.startsWith('hyrule6:')&&assigned!=='hyrule6:guest'?assigned.slice(8):null;
  if(uid)queueCloud154(uid,{mode:'video',rate:getRate(),uploadKind:'video'});
  await startMedia();await refreshMediaDetails();updateModeButtons();
  announce(tr('Video aplicado a toda la pantalla y guardado para usarlo sin conexión.','Video applied to the entire screen and saved for offline use.'));
  if(uid)syncCloud154(true).catch(()=>{});
 }
 function drawLibrary153(){
  const host=activeSlot?.querySelector('.background-library-list153');
  if(!host||libraryOwner!==profile())return;
  host.replaceChildren();
  make('p',libraryMessage,host,'background-library-notice153');
  const reload=activeSlot.querySelector('.background-library-refresh153');
  if(reload)reload.disabled=libraryBusy;
  for(const item of libraryVideos){
   const row=make('div',null,host,'background-library-item153');
   make('span','▶',row,'background-library-symbol153').setAttribute('aria-hidden','true');
   const details=make('div',null,row,'background-library-details153');
   make('strong',item.title,details);
   make('small',fileSize(item.bytes||0),details);
   const button=make('button',tr('Usar de fondo','Use as background'),row,'background-library-use153');
   button.type='button';button.dataset.videoId=item.id;
   button.setAttribute('aria-label',tr('Usar de fondo: ','Use as background: ')+item.title);
   button.addEventListener('click',async()=>{
    button.disabled=true;
    try{await useLibraryVideo153(item)}catch(error){announce(error?.message||String(error))}
    finally{button.disabled=false}
   });
  }
 }

 function backgroundLayer(){
  if(layer?.isConnected)return;
  layer=document.getElementById('hyrule-parallax');
  if(!layer)return;
  const veil=layer.querySelector('.hyrule-veil');
  // Keep the wallpaper outside route surfaces, clipping and modal transitions.
  if(layer.parentElement!==document.body)document.body.prepend(layer);
  image=make('img',null,null,'hyrule-custom-image153');
  image.alt='';image.setAttribute('aria-hidden','true');image.hidden=true;image.decoding='async';
  video=make('video',null,null,'hyrule-custom-video153');
  video.autoplay=true;video.loop=true;video.muted=true;video.defaultMuted=true;
  video.playsInline=true;video.preload='auto';
  video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  video.setAttribute('muted','');video.setAttribute('loop','');
  video.disablePictureInPicture=true;video.setAttribute('aria-hidden','true');video.hidden=true;
  video.addEventListener('timeupdate',detectVideoBorders153);
  video.addEventListener('error',()=>{
   if(activeMode!=='video')return;
   const ui=activeSlot?.querySelector('.background-status153');
   if(ui)ui.textContent=tr('El MP4 no se pudo reproducir. Usa H.264 (AVC) y vuelve a subirlo.','MP4 playback failed. Re-encode to H.264 (AVC) and upload again.');
   document.body.dataset.hyruleBackground='original';
   video.hidden=true;
  });
  layer.insertBefore(image,veil);layer.insertBefore(video,veil);
 }
 function fitVideoContent153(){
  if(!crop153||!video?.videoWidth||!layer)return;
  const {width,height}=layer.getBoundingClientRect();
  const base=Math.max(width/video.videoWidth,height/video.videoHeight);
  const cover=Math.max(width/(video.videoWidth*crop153.width),height/(video.videoHeight*crop153.height));
  video.style.setProperty('--background-video-scale153',String(Math.max(1,cover/base)));
 }
 function detectVideoBorders153(){
  // Uploaded trailers can contain encoded cinema bars. object-fit alone cannot
  // remove them. Accept only symmetric, consistently black borders across
  // three distinct frames with a lit center; ignore black title/fade frames.
  if(crop153||!video||video.hidden||video.readyState<2||video.currentTime>120||video.currentTime-cropTime153<.5)return;
  cropTime153=video.currentTime;
  const w=160,h=Math.max(16,Math.min(160,Math.round(w*video.videoHeight/video.videoWidth)));
  cropCanvas153||=document.createElement('canvas');
  cropCanvas153.width=w;cropCanvas153.height=h;
  try{
   const ctx=cropCanvas153.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(video,0,0,w,h);
   const pixels=ctx.getImageData(0,0,w,h).data;
   const dark=(x,y)=>{const i=(y*w+x)*4;return Math.max(pixels[i],pixels[i+1],pixels[i+2])<20};
   const row=y=>{let n=0;for(let x=0;x<w;x++)if(dark(x,y))n++;return n/w>=.98};
   const col=x=>{let n=0;for(let y=0;y<h;y++)if(dark(x,y))n++;return n/h>=.98};
   let top=0,bottom=0,left=0,right=0;
   while(top<h*.24&&row(top))top++;
   while(bottom<h*.24&&row(h-1-bottom))bottom++;
   while(left<w*.24&&col(left))left++;
   while(right<w*.24&&col(w-1-right))right++;
   if(top>=h*.24||bottom>=h*.24||left>=w*.24||right>=w*.24)return;
   if(Math.abs(top-bottom)>2||Math.abs(left-right)>2)return;
   if(Math.min(top,bottom)<2)top=bottom=0;
   if(Math.min(left,right)<2)left=right=0;
   if(!top&&!left){cropCandidate153=null;cropMatches153=0;return}
   let lit=0,total=0;
   for(let y=Math.floor(h*.3);y<h*.7;y++)for(let x=Math.floor(w*.3);x<w*.7;x++){total++;if(!dark(x,y))lit++}
   if(lit/total<.3)return;
   const bounds=[top,bottom,left,right];
   cropMatches153=cropCandidate153&&bounds.every((n,i)=>Math.abs(n-cropCandidate153[i])<=1)?cropMatches153+1:1;
   cropCandidate153=bounds;
   if(cropMatches153<3)return;
   // Include one sample pixel at each detected edge to cover compression seams.
   crop153={width:(w-left-right-(left?2:0))/w,height:(h-top-bottom-(top?2:0))/h};
   fitVideoContent153();
  }catch{cropTime153=Infinity}
 }
 function clearMedia(){
  crop153=null;cropCandidate153=null;cropMatches153=0;cropTime153=-1;
  video?.style.removeProperty('--background-video-scale153');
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
   video.muted=true;video.loop=true;applyVideoRate153();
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
  const assigned=profile();
  if(mode==='video'||mode==='image'){
   let entry=null;
   try{entry=await ensureCloudLocal154(mode)}catch(error){announce(error.message);return}
   if(assigned!==profile())return;
   if(!entry?.blob){announce(tr('Primero sube un MP4 o una imagen.','Upload an MP4 or image first.'));return}
  }
  localStorage.setItem(prefKey(),mode);
  const uid=assigned.startsWith('hyrule6:')&&assigned!=='hyrule6:guest'?assigned.slice(8):null;
  if(uid)queueCloud154(uid,{mode,rate:getRate()});
  await startMedia();updateModeButtons();
  const cloud=uid?await syncCloud154(true):false;
  announce(cloud?tr('Preferencia guardada en Supabase.','Preference saved in Supabase.'):
   tr('Fondo aplicado localmente. Si inicias sesión, se sincronizará con Supabase.','Background applied locally. Sign in to sync with Supabase.'));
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
  if(!good){announce(tr('Formato no válido. Selecciona un archivo compatible.','Invalid format. Choose a supported file.'));return}
  if(file.size<=0||file.size>LIMIT[kind]){
   announce(tr('Archivo demasiado grande. Máximo: ','File too large. Maximum: ')+fileSize(LIMIT[kind])+'.');return;
  }
  const assigned=profile();
  announce(tr('Guardando copia local… ','Saving local copy… ')+fileSize(file.size));
  try{
   await write(kind,{blob:file,name:file.name,size:file.size,type:file.type,date:Date.now(),cloudSynced:false},assigned);
   if(assigned!==profile())return;
   navigator.storage?.persist?.().catch(()=>{});
   localStorage.setItem(prefKey(),kind);
   const uid=assigned.startsWith('hyrule6:')&&assigned!=='hyrule6:guest'?assigned.slice(8):null;
   if(uid)queueCloud154(uid,{mode:kind,rate:getRate(),uploadKind:kind});
   await startMedia();await refreshMediaDetails();updateModeButtons();
   if(uid){
    announce(tr('Subiendo a Supabase…','Uploading to Supabase…'));
    const ok=await syncCloud154(true);
    announce(ok?tr('Video o imagen guardado en Supabase y en este dispositivo.','Video or image saved in Supabase and on this device.'):
     tr('Guardado localmente; subida a Supabase pendiente. Revisa tu conexión y sesión.','Saved locally; Supabase upload pending. Check your connection and sign-in.'));
   }else announce(tr('Guardado localmente. Inicia sesión para subirlo a Supabase.','Saved locally. Sign in to upload it to Supabase.'));
  }catch(error){announce(tr('No se pudo guardar: ','Could not save: ')+(error?.message||error))}
 }
 async function remove(kind){
  const assigned=profile();
  try{
   await erase(kind,assigned);
   if(assigned!==profile())return;
   const current=getMode();
   const nextMode=current===kind?'original':current;
   if(current===kind)localStorage.setItem(prefKey(),'original');
   const uid=assigned.startsWith('hyrule6:')&&assigned!=='hyrule6:guest'?assigned.slice(8):null;
   if(uid)queueCloud154(uid,{mode:nextMode,rate:getRate(),deleteKind:kind});
   if(current===kind)await startMedia();
   await refreshMediaDetails();updateModeButtons();
   const synced=uid?await syncCloud154(true):false;
   announce(synced?tr('Archivo eliminado de Supabase y del dispositivo.','File removed from Supabase and this device.'):
    tr('Archivo eliminado localmente; eliminación de Supabase pendiente si corresponde.','File removed locally; cloud removal pending if applicable.'));
  }catch(error){announce(error?.message||String(error))}
 }
 async function refreshMediaDetails(){
  const slot=activeSlot,stamp=++refreshToken;
  if(!slot?.isConnected)return;
  const assigned=profile();
  for(const kind of ['video','image']){
   let entry=null;
   try{entry=await read(kind,assigned)}catch{}
   if(stamp!==refreshToken||slot!==activeSlot||assigned!==profile())return;
   const remote=cloudInventory[kind];
   const label=slot.querySelector('.background-file153[data-kind="'+kind+'"]');
   if(label)label.textContent=entry?.blob?(entry.name+' · '+fileSize(entry.size??entry.blob.size)+(entry.cloudSynced?' · Supabase':'')):
    remote?(tr('Disponible en Supabase','Available on Supabase')+' · '+kind):
    tr('Ningún archivo guardado','No saved file');
   const del=slot.querySelector('.background-remove153[data-kind="'+kind+'"]');
   if(del)del.disabled=!entry?.blob&&!remote;
  }
 }
 function mountSettings(slot){
  if(!slot||slot.dataset.backgroundMounted153==='1')return;
  slot.dataset.backgroundMounted153='1';activeSlot=slot;
  slot.replaceChildren();
  const title=make('h3',tr('Fondo de pantalla personalizado','Custom screen background'),slot);
  title.className='background-heading153';
  make('p',tr('Disponible para todas las cuentas. Cada persona elige su fondo. Con sesión iniciada, el MP4 y la imagen se guardan en Supabase Storage privado y se mantienen disponibles en otros dispositivos. Los invitados usan almacenamiento local.','Available to all accounts. Each user chooses their background. When signed in, videos and images sync to private Supabase Storage across devices. Guests use local storage.'),slot,'background-description153');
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
  const speedSection=make('div',null,slot,'background-speed156');
  const speedHeading=make('div',null,speedSection,'background-speed-heading156');
  const speedLabel=make('label',tr('Velocidad del video de fondo','Background video speed'),speedHeading,'background-speed-label156');
  const speedValue=make('output',getRate().toFixed(2)+'×',speedHeading,'background-speed-value156');
  speedValue.setAttribute('aria-live','off');
  const speedSlider=make('input',null,speedSection,'background-speed-slider156');
  speedSlider.type='range';speedSlider.id='background-speed-slider156';
  speedSlider.min='0.25';speedSlider.max='2';speedSlider.step='0.25';speedSlider.value=String(getRate());
  speedLabel.setAttribute('for','background-speed-slider156');
  speedSlider.setAttribute('aria-label',tr('Velocidad de reproducción del video','Video playback speed'));
  speedSlider.addEventListener('input',()=>setPlaybackRate153(speedSlider.value,false));
  speedSlider.addEventListener('change',()=>setPlaybackRate153(speedSlider.value,true));
  const speedTicks=make('div',null,speedSection,'background-speed-ticks156');
  for(const label of ['0.25×','0.5×','1×','1.5×','2×'])make('span',label,speedTicks);
  make('p',tr('Se aplica al instante, incluso si el video está reproduciéndose. 1× es la velocidad original. Se guarda por usuario y se sincroniza con Supabase al iniciar sesión.','Changes instantly, including while video is playing. 1× is the original speed. Saved per user and synced through Supabase when signed in.'),speedSection,'background-speed-description156');
  const library=make('section',null,slot,'background-library153');
  const libraryHead=make('div',null,library,'background-library-heading153');
  make('h4',tr('Videos de Mi biblioteca','Videos from My library'),libraryHead);
  const libraryRefresh=make('button',tr('Actualizar','Refresh'),libraryHead,'background-library-refresh153');
  libraryRefresh.type='button';libraryRefresh.addEventListener('click',refreshLibrary153);
  const libraryList=make('div',null,library,'background-library-list153');
  libraryList.setAttribute('aria-live','polite');
  const openLibrary=make('button',tr('Abrir Mi biblioteca','Open My library'),library,'background-library-open153');
  openLibrary.type='button';openLibrary.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('hyrule:open-private-library')));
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
  make('p',tr('El video se reproduce automáticamente sin sonido, en bucle, adaptado a toda la pantalla. Recomendado: 720p, H.264, 24 fps, 10–20 segundos y menos de 20 MB. Máximo en Supabase: 50 MB.','Video auto-plays muted in a loop, covering the screen. Recommended: 720p, H.264, 24 fps, 10–20 seconds and under 20 MB. Supabase maximum: 50 MB.'),slot,'background-tips153');
  const status=make('p','',slot,'background-status153');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const cloudNotice=make('p',tr('Invitado: guardado en este dispositivo. Inicia sesión para sincronizar en Supabase.','Guest: saved on this device. Sign in to sync with Supabase.'),slot,'background-cloud154');
  cloudNotice.setAttribute('role','status');
  const syncButton=make('button',tr('Sincronizar fondo con Supabase','Sync background with Supabase'),slot,'background-sync154');
  syncButton.type='button';
  syncButton.addEventListener('click',async()=>{
   cloudLastAt=0;await syncCloud154(true);
   const buttonMode=getMode();if(buttonMode==='video'||buttonMode==='image')await startMedia();
  });
  updateModeButtons();applyVideoRate153();refreshMediaDetails();
  refreshLibrary153();
  syncCloud154().catch(()=>{});
 }
 function checkOwner(){
  if(owner!==profile()){
   cloudLastOwner=null;cloudLastAt=0;cloudInventory={video:null,image:null};
   startMedia();if(activeSlot?.isConnected){updateModeButtons();refreshMediaDetails()}
   libraryVideos=[];libraryOwner='';libraryAuthOwner='';++libraryRequest;
   if(activeSlot?.isConnected)refreshLibrary153();
  }
  const readyUser=window.HYRULE_BACKGROUND_AUTH154?.()?.session?.user?.id;
  if(activeSlot?.isConnected&&!libraryBusy&&readyUser&&profile()==='hyrule6:'+readyUser&&libraryAuthOwner!==readyUser)refreshLibrary153();
  syncCloud154().catch(()=>{});
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){video?.pause();return}
  if(activeMode==='video'&&!video?.hidden){video.play().catch(()=>{})}
  checkOwner();
 });
 window.addEventListener('focus',checkOwner);
 window.addEventListener('resize',fitVideoContent153,{passive:true});
 window.addEventListener('online',()=>{cloudLastAt=0;syncCloud154(true).catch(()=>{});if(activeSlot?.isConnected)refreshLibrary153()});
 window.addEventListener('storage',event=>{if(event.key?.endsWith(':background153:mode'))startMedia()});
 window.addEventListener('hyrule:sync',checkOwner);
 window.addEventListener('hyrule:personal-media-updated',()=>{if(activeSlot?.isConnected)refreshLibrary153()});
 window.HYRULE_BG153={mountSettings,setMode,setPlaybackRate:setPlaybackRate153,refresh:startMedia,sync:()=>syncCloud154(true),
  useLibraryVideo:async item=>{await refreshLibrary153();const selected=libraryVideos.find(video=>video.id===item.id);if(!selected)throw Error(tr('Este video no está disponible en tu biblioteca.','This video is unavailable in your library.'));return useLibraryVideo153(selected)}
 };
 startMedia();setTimeout(()=>syncCloud154().catch(()=>{}),850);
})();
