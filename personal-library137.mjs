/* Hyrule English Quest — private personal media shelf.
 * Auth-guarded Storage, resumable TUS uploads, MP3 streaming and PDF.js reader.
 * Content is never served from the public site bundle.
 */
const BUCKET='hyrule-private-media', MAX_BYTES=50*1024*1024;
const PDFJS_VERSION='5.4.449';
const pdfModuleUrl='https://cdn.jsdelivr.net/npm/pdfjs-dist@'+PDFJS_VERSION+'/build/pdf.min.mjs';
const pdfWorkerUrl='https://cdn.jsdelivr.net/npm/pdfjs-dist@'+PDFJS_VERSION+'/build/pdf.worker.min.mjs';
const supabaseModule='https://esm.sh/@supabase/supabase-js@2.49.4';
// CDN resolves directly to lib.esm/browser/index.js. esm.sh default chooses Node's adapter.
const tusModule='https://cdn.jsdelivr.net/npm/tus-js-client@4.3.1/+esm';
function $el(tag,parent,cls,text){
 const e=document.createElement(tag);
 if(cls)e.className=cls;
 if(text!=null)e.textContent=String(text);
 parent?.append(e);
 return e;
}
function $button(label,parent,action,cls=''){
 const b=$el('button',parent,cls,label);b.type='button';b.addEventListener('click',action);return b;
}
function readable(bytes){return bytes>=1048576?(bytes/1048576).toFixed(1)+' MB':(bytes/1024).toFixed(0)+' KB'}
function errorText(e){return (e?.message||String(e)||'Error').slice(0,450)}
function safeFile(file){
 const types=[
  [/\.pdf$/i,'pdf','application/pdf','pdf'],
  [/\.mp3$/i,'audio','audio/mpeg','mp3'],
  [/\.png$/i,'image','image/png','png'],
  [/\.jpe?g$/i,'image','image/jpeg','jpg'],
  [/\.webp$/i,'image','image/webp','webp'],
  [/\.gif$/i,'image','image/gif','gif'],
  [/\.avif$/i,'image','image/avif','avif'],
  [/\.mp4$/i,'video','video/mp4','mp4'],
  [/\.webm$/i,'video','video/webm','webm'],
  [/\.mov$/i,'video','video/quicktime','mov']
 ];
 const match=types.find(([ext,kind,mime])=>ext.test(file.name)&&(!file.type||file.type===mime||(kind==='audio'&&file.type==='audio/mp3')));
 if(!match)throw Error('Solo se admiten MP3, PDF, imágenes (JPG/PNG/WebP/GIF/AVIF) o videos (MP4/WebM/MOV).');
 if(!file.size||file.size>MAX_BYTES)throw Error('Límite actual: 50 MB por archivo. Reduce el tamaño del video antes de subirlo.');
 return {kind:match[1],mime:match[2],ext:match[3]};
}
export async function mountPersonalLibrary(root,{projectUrl,key,openSettings=()=>{}}={}){
 let dead=false,client=null,user=null,currentUpload=null,currentReject=null,documents=[],player=null,currentDoc=null,pdf=null,pdfjs=null;
 let renderToken=0,selectionRects=null,chosenPage=1,scaleFactor=1,pdfCanvas=null,selectionQuote='',thumbObserver=null;
 root.classList.add('hyrule-private-library137');
 root.replaceChildren();
 const hero=$el('header',root,'media-hero137');
 $el('span',hero,'media-kicker137','HYRULE · PERSONAL LIBRARY');
 $el('h2',hero,null,'Mi biblioteca multimedia');
 $el('p',hero,null,'Discos MP3, enciclopedias, imágenes y videos privados de tus partidas. Acceso desde tu cuenta.');
 const status=$el('p',root,'media-status137','Conectando a tu biblioteca…');
 const controls=$el('section',root,'media-controls137');
 const pick=$el('input',controls,'media-file-input137');
 pick.type='file';pick.multiple=true;pick.accept='.mp3,audio/mpeg,.pdf,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.avif,.mp4,.webm,.mov,image/*,video/mp4,video/webm,video/quicktime';
 pick.setAttribute('aria-label','Subir MP3, PDF, imágenes o videos a Mi biblioteca');
 const progress=$el('progress',controls,'media-progress137');progress.max=100;progress.value=0;progress.hidden=true;
 const pause=$button('Pausar carga',controls,()=>{currentUpload?.abort(false);currentUpload=null;currentReject?.(new Error('Subida pausada. Vuelve a seleccionar el archivo para reanudarla.'));currentReject=null;status.textContent='Subida pausada. Selecciona de nuevo el archivo para reanudarla.'},'media-secondary137');
 pause.hidden=true;
 const reload=$button('Actualizar',controls,()=>loadList(),'media-secondary137');
 const tabs=$el('div',root,'media-tabs137');
 let filter='all';
 const list=$el('section',root,'media-list137');
 const viewer=$el('section',root,'media-viewer137');
 const tAll=$button('Todos',tabs,()=>{filter='all';drawList()},'active');
 const tAudio=$button('Discos MP3',tabs,()=>{filter='audio';drawList()});
 const tBooks=$button('Enciclopedia PDF',tabs,()=>{filter='pdf';drawList()});
 const tPhotos=$button('Imágenes',tabs,()=>{filter='image';drawList()});
 const tVideos=$button('Videos',tabs,()=>{filter='video';drawList()});
 function markTabs(){
  for(const [b,v] of [[tAll,'all'],[tAudio,'audio'],[tBooks,'pdf'],[tPhotos,'image'],[tVideos,'video']])b.classList.toggle('active',v===filter);
 }
 function setStatus(s){if(!dead)status.textContent=s}
 function requireUser(){if(!user)throw Error('Inicia sesión para acceder a tu biblioteca privada.')}
 async function connect(){
  const {createClient}=await import(supabaseModule);
  client=createClient(projectUrl,key);
  const result=await client.auth.getUser();
  if(result.error||!result.data?.user){
   pick.disabled=true;setStatus('Inicia sesión en Hyrule Quest para subir o leer tus archivos.');
   $button('Abrir cuenta y ajustes',controls,openSettings,'media-primary137');
   return;
  }
  user=result.data.user;await loadList();
 }
 async function loadList(){
  if(dead||!client||!user)return;
  setStatus('Cargando archivos…');
  const {data,error}=await client.from('hyrule_personal_media').select('id,kind,title,storage_path,mime,bytes,created_at').eq('user_id',user.id).order('created_at',{ascending:false});
  if(error)throw error;
  documents=data||[];
  setStatus(documents.length+' archivos en tu biblioteca.');
  drawList();
  dispatchEvent(new CustomEvent('hyrule:personal-media-updated'));
 }
 function drawList(){
  thumbObserver?.disconnect();thumbObserver=null;
  list.replaceChildren();markTabs();
  const subset=documents.filter(d=>filter==='all'||d.kind===filter);
  if(!subset.length){
   $el('p',list,'media-empty137','Todavía no hay archivos en esta sección. Sube tus MP3, PDF, fotos o videos.');
   return;
  }
  const observed=[];
  for(const d of subset){
   const card=$el('article',list,'media-item137');
   card.classList.add('media-kind-'+d.kind+'139');
   const visual=d.kind==='image'||d.kind==='video';
   if(visual){
    const thumb=$el('div',card,'media-thumb139');
    $el('span',thumb,'media-thumb-placeholder139',d.kind==='video'?'▶ Video':'Imagen');
    observed.push({thumb,d});
   }else{
    $el('div',card,'media-item-symbol137',d.kind==='pdf'?'PDF':'♪');
   }
   const info=$el('div',card,'media-item-detail137');
   $el('strong',info,null,d.title);
   const kindName={pdf:'Enciclopedia',audio:'Disco MP3',image:'Imagen',video:'Video'};
   $el('small',info,null,(kindName[d.kind]||'Archivo')+' · '+readable(d.bytes));
   const actions=$el('div',card,'media-item-actions137');
   const action={pdf:'Leer libro',audio:'Reproducir',image:'Ver imagen',video:'Ver video'};
   $button(action[d.kind]||'Abrir',actions,()=>openDocument(d),'media-primary137');
   if(d.kind==='video'){
    const useBackground=$button('Usar de fondo',actions,async()=>{
     useBackground.disabled=true;
     try{
      if(!window.HYRULE_BG153?.useLibraryVideo)throw Error('Vuelve a abrir la aplicación para actualizar el fondo.');
      await window.HYRULE_BG153.useLibraryVideo(d);
      setStatus('Video aplicado como fondo de toda la pantalla. También está disponible sin conexión.');
     }catch(error){setStatus(errorText(error))}
     finally{useBackground.disabled=false}
    },'media-secondary137');
   }
   $button('Eliminar',actions,()=>removeDoc(d),'media-danger137');
  }
  if(!observed.length)return;
  const findByElement=new Map(observed.map(x=>[x.thumb,x.d]));
  thumbObserver=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const thumb=entry.target,d=findByElement.get(thumb);
    thumbObserver?.unobserve(thumb);
    if(!d)continue;
    signedUrl(d).then(url=>{
     if(dead||!thumb.isConnected)return;
     thumb.replaceChildren();
     const media=$el(d.kind==='image'?'img':'video',thumb,'media-preview139');
     if(d.kind==='image'){media.loading='lazy';media.alt=d.title;media.decoding='async'}
     else {media.preload='metadata';media.muted=true;media.playsInline=true;media.setAttribute('aria-label','Vista previa: '+d.title)}
     media.src=url;
     media.addEventListener('error',()=>{thumb.replaceChildren();$el('span',thumb,'media-thumb-placeholder139','Vista previa no disponible')},{once:true});
    }).catch(()=>{if(thumb.isConnected)$el('span',thumb,'media-thumb-placeholder139','No se pudo cargar')});
   }
  },{rootMargin:'400px 0px'});
  for(const {thumb} of observed)thumbObserver.observe(thumb);
 }
 async function signedUrl(d){
  const {data,error}=await client.storage.from(BUCKET).createSignedUrl(d.storage_path,3600);
  if(error)throw error;
  return data.signedUrl;
 }
 async function removeDoc(d){
  if(!confirm('¿Eliminar "'+d.title+'" de tu biblioteca privada?'))return;
  const {error}=await client.storage.from(BUCKET).remove([d.storage_path]);
  if(error)throw error;
  const out=await client.from('hyrule_personal_media').delete().eq('id',d.id).eq('user_id',user.id);
  if(out.error)throw out.error;
  if(currentDoc?.id===d.id){viewer.replaceChildren();player?.pause();currentDoc=null}
  await loadList();
 }
 function fingerprint(file){return 'hyrule-personal-upload:'+file.name+':'+file.size+':'+file.lastModified}
 async function uploadOne(file){
  requireUser();
  const type=safeFile(file),fp=fingerprint(file);
  let path=localStorage.getItem(fp);
  if(!path||!path.startsWith(user.id+'/'))path=user.id+'/'+type.kind+'/'+crypto.randomUUID()+'.'+type.ext;
  localStorage.setItem(fp,path);
  const {data:{session}}=await client.auth.getSession();
  if(!session?.access_token)throw Error('Sesión caducada. Inicia sesión de nuevo.');
  const tus=await import(tusModule);
  const Upload=tus.Upload||tus.default?.Upload;
  if(!Upload)throw Error('No se pudo cargar el módulo de subida reanudable.');
  const projectId=new URL(projectUrl).hostname.split('.')[0];
  await new Promise((resolve,reject)=>{
   currentReject=reject;
   const upload=new Upload(file,{
    endpoint:'https://'+projectId+'.storage.supabase.co/storage/v1/upload/resumable',
    retryDelays:[0,3000,5000,10000,20000],
    headers:{authorization:'Bearer '+session.access_token,apikey:key},
    uploadDataDuringCreation:true,
    removeFingerprintOnSuccess:true,
    metadata:{bucketName:BUCKET,objectName:path,contentType:type.mime,cacheControl:'3600'},
    chunkSize:6*1024*1024,
    onProgress:(done,total)=>{if(dead)return;progress.value=Math.round(done/total*100);setStatus('Subiendo '+file.name+' · '+progress.value+' %')},
    onError:reject,onSuccess:resolve
   });
   currentUpload=upload;
   upload.findPreviousUploads().then(prev=>{
    if(prev.length)upload.resumeFromPreviousUpload(prev[0]);
    upload.start();
   }).catch(reject);
  });
  currentUpload=null;currentReject=null;
  const {error}=await client.from('hyrule_personal_media').insert({
   user_id:user.id,kind:type.kind,title:file.name.replace(/\.[^.]+$/,'').slice(0,250),
   storage_path:path,mime:type.mime,bytes:file.size
  });
  if(error)throw Error('Archivo enviado, pero no se registró en la biblioteca: '+error.message);
  localStorage.removeItem(fp);
 }
 pick.addEventListener('change',async()=>{
  const files=[...pick.files];if(!files.length)return;
  pick.disabled=true;pause.hidden=false;progress.hidden=false;
  try{
   for(let i=0;i<files.length;i++){
    progress.value=0;
    setStatus('Archivo '+(i+1)+' de '+files.length+': '+files[i].name);
    await uploadOne(files[i]);
   }
   setStatus('Subida completada.');await loadList();
  }catch(e){setStatus('Subida detenida: '+errorText(e))}
  finally{currentUpload=null;pause.hidden=true;pick.disabled=false;pick.value='';progress.hidden=true}
 });
 async function openDocument(d){
  const token=++renderToken;
  currentDoc=d;player?.pause();player=null;
  viewer.replaceChildren();
  if(d.kind==='audio'&&window.HYRULE_MUSIC138){
   const notice=$el('section',viewer,'media-audio-reader137');
   $el('h3',notice,null,d.title);
   $el('p',notice,null,'Reproducción continua desde el minicontrol superior derecho.');
   $button('⏮ Anterior',notice,()=>window.HYRULE_MUSIC138?.previous(),'media-secondary137');
   $button('⏯ Reproducir / Pausar',notice,()=>window.HYRULE_MUSIC138?.toggle(),'media-primary137');
   $button('Siguiente ⏭',notice,()=>window.HYRULE_MUSIC138?.next(),'media-secondary137');
   void window.HYRULE_MUSIC138.playUploadedTrack(d);
   return;
  }
  $el('div',viewer,'media-reader-loading137','Abriendo '+d.title+'…');
  try{
   const url=await signedUrl(d);
   if(dead||token!==renderToken)return;
   if(d.kind==='image'||d.kind==='video'){
    viewer.replaceChildren();
    const panel=$el('section',viewer,'media-visual-reader139');
    const headline=$el('header',panel,'media-visual-header139');
    $el('h3',headline,null,d.title);
    $button('Cerrar',headline,()=>{viewer.replaceChildren();++renderToken},'media-secondary137');
    const media=$el(d.kind==='image'?'img':'video',panel,'media-visual-full139');
    if(d.kind==='image'){media.alt=d.title;media.decoding='async'}
    else {media.controls=true;media.playsInline=true;media.preload='metadata'}
    media.src=url;
    viewer.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
   }else if(d.kind==='audio'){
    viewer.replaceChildren();
    const container=$el('section',viewer,'media-audio-reader137');
    $el('span',container,'media-audio-icon137','♫');
    $el('h3',container,null,d.title);
    $el('p',container,null,'Audio privado · '+readable(d.bytes));
    player=$el('audio',container,'media-audio137');player.controls=true;player.preload='metadata';player.src=url;
    player.setAttribute('controlsList','nodownload');
    $el('p',container,'media-hint137','El archivo se reproduce bajo demanda; no forma parte del paquete de instalación.');
   }else await openPdf(d,url,token);
  }catch(e){if(!dead&&token===renderToken){viewer.replaceChildren();$el('p',viewer,'media-error137','No se pudo abrir: '+errorText(e))}}
 }
 async function openPdf(d,url,token){
  if(!pdfjs){
   pdfjs=await import(pdfModuleUrl);
   pdfjs.GlobalWorkerOptions.workerSrc=pdfWorkerUrl;
  }
  if(dead||token!==renderToken)return;
  const task=pdfjs.getDocument({url,rangeChunkSize:65536});
  const loaded=await task.promise;
  if(dead||token!==renderToken){loaded.destroy();return}
  pdf?.destroy();pdf=loaded;
  chosenPage=1;scaleFactor=1;selectionRects=null;selectionQuote='';
  viewer.replaceChildren();
  const shell=$el('div',viewer,'media-pdf-reader137');
  const head=$el('header',shell,'media-pdf-header137');
  $el('h3',head,null,d.title);
  const toolbar=$el('div',shell,'media-pdf-toolbar137');
  const prev=$button('←',toolbar,()=>go(chosenPage-1),'media-secondary137');
  const pageInput=$el('input',toolbar,'media-page-input137');pageInput.type='number';pageInput.min='1';pageInput.max=String(pdf.numPages);
  const numberLabel=$el('span',toolbar,null,'/ '+pdf.numPages);
  const next=$button('→',toolbar,()=>go(chosenPage+1),'media-secondary137');
  pageInput.onchange=()=>go(+pageInput.value);
  const zoomOut=$button('A−',toolbar,()=>zoom(.85),'media-secondary137');
  const zoomIn=$button('A+',toolbar,()=>zoom(1.15),'media-secondary137');
  const search=$el('input',toolbar,'media-pdf-search137');search.type='search';search.placeholder='Buscar en el libro';
  const searchBtn=$button('Buscar',toolbar,()=>findText(),'media-secondary137');
  const highlight=$button('Resaltar selección',toolbar,()=>storeHighlight(false),'media-primary137');
  const note=$button('Nota',toolbar,()=>storeHighlight(true),'media-secondary137');
  const body=$el('div',shell,'media-pdf-layout137');
  const stage=$el('div',body,'media-pdf-stage137');
  const pageShell=$el('div',stage,'media-pdf-page137');
  const canvas=$el('canvas',pageShell,'media-pdf-canvas137');pdfCanvas=canvas;
  const textLayer=$el('div',pageShell,'textLayer media-pdf-text137');
  const annotations=$el('div',pageShell,'media-pdf-annotations137');
  const aside=$el('aside',body,'media-pdf-notes137');
  $el('h4',aside,null,'Resaltados y notas');
  const noteList=$el('div',aside,'media-note-list137');
  const pdfStatus=$el('p',shell,'media-pdf-status137','Preparando página…');
  const external=$el('a',shell,'media-pdf-original137','Abrir PDF original en otra pestaña');
  external.href=url;external.target='_blank';external.rel='noopener noreferrer';
  let currentRender=0,searchToken=0;
  const rows=async()=>{
   const {data,error}=await client.from('hyrule_personal_annotations').select('id,page_number,selected_text,rects,note,color,created_at').eq('media_id',d.id).eq('user_id',user.id).order('page_number',{ascending:true});
   if(error)throw error;
   return data||[];
  };
  let saved=await rows();if(dead||token!==renderToken)return;
  function showAnnotations(){
   annotations.replaceChildren();noteList.replaceChildren();
   for(const entry of saved){
    if(entry.page_number===chosenPage){
     for(const r of Array.isArray(entry.rects)?entry.rects:[]){
      if(![r.x,r.y,r.w,r.h].every(v=>Number.isFinite(v)))continue;
      const box=$el('span',annotations,'media-pdf-highlight137');
      box.style.cssText='left:'+(r.x*100)+'%;top:'+(r.y*100)+'%;width:'+(r.w*100)+'%;height:'+(r.h*100)+'%;background:'+(/^(#[a-f0-9]{6})$/i.test(entry.color)?entry.color:'#e6c873')+'77';
     }
    }
    const item=$el('div',noteList,'media-note-item137');
    $button('Pág. '+entry.page_number+' · '+(entry.selected_text||'Nota').slice(0,90),item,()=>go(entry.page_number),'media-note-link137');
    if(entry.note)$el('p',item,null,entry.note);
    $button('Editar',item,async()=>{
     const value=prompt('Editar nota:',entry.note||'');if(value===null)return;
     const {error}=await client.from('hyrule_personal_annotations').update({note:value.slice(0,10000),updated_at:new Date().toISOString()}).eq('id',entry.id).eq('user_id',user.id);
     if(error){pdfStatus.textContent=error.message;return}
     saved=await rows();showAnnotations();
    },'media-note-edit137');
    $button('×',item,async()=>{
     const {error}=await client.from('hyrule_personal_annotations').delete().eq('id',entry.id).eq('user_id',user.id);
     if(error){pdfStatus.textContent=error.message;return}
     saved=await rows();showAnnotations();
    },'media-note-delete137');
   }
  }
  async function go(n){
   if(!Number.isInteger(n)||n<1||n>pdf.numPages)return;
   chosenPage=n;pageInput.value=String(n);
   selectionRects=null;selectionQuote='';
   const id=++currentRender;
   pdfStatus.textContent='Renderizando página '+n+'…';
   const page=await pdf.getPage(n);
   if(id!==currentRender||token!==renderToken||dead)return;
   const sample=page.getViewport({scale:1});
   const available=Math.max(180,Math.min(stage.clientWidth-24,1000));
   const viewport=page.getViewport({scale:(available/sample.width)*scaleFactor});
   const dpr=Math.min(devicePixelRatio||1,2);
   canvas.width=Math.round(viewport.width*dpr);canvas.height=Math.round(viewport.height*dpr);
   canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';
   pageShell.style.width=viewport.width+'px';pageShell.style.height=viewport.height+'px';
   pageShell.style.setProperty('--scale-factor',viewport.scale);
   const ctx=canvas.getContext('2d');
   const renderTask=page.render({canvasContext:ctx,viewport,transform:dpr===1?null:[dpr,0,0,dpr,0,0]});
   await renderTask.promise;
   if(id!==currentRender||token!==renderToken||dead)return;
   textLayer.replaceChildren();
   try{
    const layer=new pdfjs.TextLayer({textContentSource:page.streamTextContent(),container:textLayer,viewport});
    await layer.render();
   }catch(err){console.warn('PDF text layer unavailable:',err)}
   if(id!==currentRender||token!==renderToken||dead)return;
   showAnnotations();
   prev.disabled=n===1;next.disabled=n===pdf.numPages;
   pdfStatus.textContent='Página '+n+' de '+pdf.numPages+' · Selecciona texto para resaltarlo.';
  }
  function zoom(x){scaleFactor=Math.max(.6,Math.min(2.5,scaleFactor*x));go(chosenPage)}
  textLayer.addEventListener('pointerup',()=>{
   setTimeout(()=>{
    const sel=window.getSelection();
    if(!sel||sel.isCollapsed||!sel.rangeCount||!textLayer.contains(sel.anchorNode)||!textLayer.contains(sel.focusNode))return;
    const p=pageShell.getBoundingClientRect();
    const rects=[...sel.getRangeAt(0).getClientRects()].map(r=>({
     x:Math.max(0,(r.left-p.left)/p.width),y:Math.max(0,(r.top-p.top)/p.height),
     w:Math.min(1,r.width/p.width),h:Math.min(1,r.height/p.height)
    })).filter(r=>r.w>0&&r.h>0&&r.x<1&&r.y<1);
    if(rects.length){selectionRects=rects;selectionQuote=sel.toString().slice(0,3000);pdfStatus.textContent='Selección preparada: '+selectionQuote.slice(0,80)}
   },0);
  });
  async function storeHighlight(withNote){
   const text=selectionQuote||'';
   if(!withNote&&!selectionRects?.length){pdfStatus.textContent='Selecciona texto en la página antes de pulsar Resaltar.';return}
   let noteValue='';
   if(withNote){const value=prompt('Nota para la página '+chosenPage+':','');if(value===null)return;noteValue=value.slice(0,10000)}
   const {error}=await client.from('hyrule_personal_annotations').insert({
    user_id:user.id,media_id:d.id,page_number:chosenPage,
    selected_text:text,rects:selectionRects||[],note:noteValue,color:'#e6c873'
   });
   if(error){pdfStatus.textContent='No se pudo guardar: '+error.message;return}
   selectionRects=null;selectionQuote='';window.getSelection()?.removeAllRanges();
   saved=await rows();showAnnotations();
   pdfStatus.textContent='Anotación guardada en tu cuenta.';
  }
  async function findText(){
   const value=search.value.trim().toLowerCase();
   if(!value)return;
   const id=++searchToken;pdfStatus.textContent='Buscando "'+value+'"…';
   for(let n=chosenPage;n<=pdf.numPages;n++){
    if(dead||token!==renderToken||id!==searchToken)return;
    const page=await pdf.getPage(n);
    const text=(await page.getTextContent()).items.map(x=>x.str||'').join(' ').toLowerCase();
    if(text.includes(value)){await go(n);pdfStatus.textContent='Coincidencia en página '+n+'.';return}
   }
   pdfStatus.textContent='Sin resultados desde esta página.';
  }
  await go(chosenPage);
 }
 try{await connect()}
 catch(e){setStatus('No se pudo conectar: '+errorText(e))}
 return {destroy(){
  dead=true;renderToken++;currentUpload?.abort(false);currentReject?.(new Error('Vista cerrada'));currentReject=null;
  player?.pause();pdf?.destroy();thumbObserver?.disconnect();
  root.replaceChildren();
 }};
}
