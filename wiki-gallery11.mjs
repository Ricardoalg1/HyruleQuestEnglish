/* v10.36: viewport-aware, native-resolution Pinterest gallery. */
export function mountGallery(root,{api,offline,openArticle,catalog=[]}){
 const doc=root.ownerDocument,aborter=new AbortController(),signal=aborter.signal;
 const articleMap=new Map(catalog.map(a=>[a.slug,a]));
 const urls=new Set(),promises=new Map();
 const node=(tag,text,parent,cls)=>{
  const n=(parent?.ownerDocument||doc).createElement(tag);
  if(text!=null)n.textContent=String(text);
  if(cls)n.className=cls;
  parent?.append(n);
  return n;
 };
 const button=(s,parent,click,cls)=>{const b=node('button',s,parent,cls);b.type='button';b.onclick=click;return b};
 root.replaceChildren();root.classList.add('wiki-gallery11','g11-pinterest');
 const content=node('div',null,root,'g11-content');
 node('h2','Galería de Hyrule',content);
 const toolbar=node('div',null,content,'g11-toolbar');
 const search=node('input',null,toolbar,'g11-search');search.type='search';search.placeholder='Buscar imágenes…';
 const mime=node('select',null,toolbar,'g11-select');
 for(const [name,value] of [['Todas las imágenes',''],['WebP','image/webp'],['PNG','image/png'],['JPEG','image/jpeg']])mime.append(new Option(name,value));
 const check=node('label',null,toolbar,'g11-check'),onlyOffline=node('input',null,check);
 onlyOffline.type='checkbox';check.append(' Solo descargadas');
 let blur=false;
 const blurBtn=button('Blur: Off',toolbar,()=>{blur=!blur;root.classList.toggle('g11-blur-on',blur);blurBtn.textContent='Blur: '+(blur?'On':'Off')},'g11-blur-btn');
 const status=node('div','Preparando galería…',content,'g11-status');
 const grid=node('div',null,content,'g11-masonry');
 const sentinel=node('div',null,content,'g11-sentinel');
 // The wiki is embedded inside a tall same-origin iframe. Mount the lightbox
 // in the OUTERMOST accessible document so its fixed coordinates always refer
 // to the screen the visitor is looking at, never to the iframe's scroll area.
 let hostWin=window;
 try{
  while(hostWin.parent!==hostWin){
   const next=hostWin.parent;
   if(!next.document?.documentElement)break;
   hostWin=next;
  }
 }catch{}
 const hostDoc=hostWin.document;
 const style=node('style',[
  '.g11-portal{position:fixed!important;inset:auto!important;display:none!important;align-items:center;justify-content:center;box-sizing:border-box;z-index:2147483647!important;background:rgba(0,0,0,.77);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);overscroll-behavior:contain;touch-action:none}',
  '.g11-portal.g11-visible{display:flex!important}',
  '.g11-portal-panel{box-sizing:border-box;position:relative!important;display:block;width:min(760px,calc(100% - 26px));max-width:calc(100% - 26px);max-height:calc(100% - 26px);margin:0!important;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:14px 18px 18px;border:1px solid #bba06c;border-radius:20px;background:#10251f;color:#f5ebd5;box-shadow:0 25px 80px #000a}',
  '.g11-portal.g11-light .g11-portal-panel{background:#fff6df;color:#2c3025;border-color:#bdac80}',
  '.g11-portal.g11-light .g11-portal-picture{background:#eee1bf}',
  '.g11-portal.g11-light .g11-portal-meta{color:#605c50}',
  '.g11-portal-top{display:flex;justify-content:flex-end}',
  '.g11-portal-close{width:40px;height:40px;border:1px solid #668373;border-radius:12px;background:#244435;color:#fff;font-size:24px;cursor:pointer}',
  '.g11-portal-picture{display:flex;align-items:center;justify-content:center;min-height:80px;max-height:min(57dvh,550px);background:#19332a;border-radius:12px;overflow:hidden}',
  '.g11-portal-picture img{display:block;width:auto;height:auto;max-width:100%;max-height:min(57dvh,550px);object-fit:contain}',
  '.g11-portal-title{font:600 1.07rem/1.35 system-ui;margin:14px 0 5px;overflow-wrap:anywhere}',
  '.g11-portal-meta{font:.84rem/1.4 system-ui;color:#bdcfc3;margin:0 0 14px}',
  '.g11-portal-actions{display:flex;gap:9px;flex-wrap:wrap}',
  '.g11-portal-actions button{font:600 .9rem system-ui;padding:11px 14px;border-radius:12px;cursor:pointer;border:1px solid #d2b779;background:#daba71;color:#172b21}',
  '.g11-portal-actions button:disabled{opacity:.55;cursor:not-allowed}',
  '.g11-portal-actions .secondary{background:#244435;color:#f5ebd5;border-color:#567461}',
  '@media(max-width:520px){.g11-portal-panel{padding:10px 12px 14px;border-radius:18px}.g11-portal-picture,.g11-portal-picture img{max-height:53dvh}}'
 ].join('\n'),hostDoc.head);
 const modal=node('div',null,hostDoc.documentElement,'g11-portal');
 modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');
 modal.setAttribute('aria-label','Visor de imágenes de Hyrule');
 modal.setAttribute('aria-hidden','true');
 const panel=node('div',null,modal,'g11-portal-panel');
 const header=node('div',null,panel,'g11-portal-top');
 button('×',header,closeViewer,'g11-portal-close').setAttribute('aria-label','Cerrar');
 const imageArea=node('div',null,panel,'g11-portal-picture');
 const large=node('img',null,imageArea);
 const title=node('p','',panel,'g11-portal-title');
 const details=node('p','',panel,'g11-portal-meta');
 const actions=node('div',null,panel,'g11-portal-actions');
 const goto=button('Ir al artículo',actions,()=>{},'primary');
 const save=button('Guardar offline',actions,()=>{},'secondary');
 let requestId=0,isViewerOpen=false;
 const visualViewport=hostWin.visualViewport;
 function positionViewer(){
  if(!isViewerOpen)return;
  // VisualViewport coordinates account for iOS Safari's collapsing address
  // bar and pinch zoom; use the OUTER window, not the embedded wiki window.
  const vp=visualViewport;
  modal.style.left=(vp?.offsetLeft||0)+'px';
  modal.style.top=(vp?.offsetTop||0)+'px';
  modal.style.width=(vp?.width||hostWin.innerWidth)+'px';
  modal.style.height=(vp?.height||hostWin.innerHeight)+'px';
 }
 function openViewer(){
  if(!isViewerOpen){
   isViewerOpen=true;
   modal.setAttribute('aria-hidden','false');
   modal.classList.add('g11-visible');
  }
  positionViewer();
  hostWin.requestAnimationFrame(positionViewer);
 }
 function closeViewer(){
  if(!isViewerOpen)return;
  isViewerOpen=false;
  requestId++;
  modal.classList.remove('g11-visible');
  modal.setAttribute('aria-hidden','true');
  large.removeAttribute('src');
 }
 function onEscape(e){
  if(e.key==='Escape'&&isViewerOpen){e.preventDefault();closeViewer()}
 }
 hostDoc.addEventListener('keydown',onEscape);
 modal.addEventListener('click',e=>{if(e.target===modal)closeViewer()});
 visualViewport?.addEventListener('resize',positionViewer,{passive:true});
 visualViewport?.addEventListener('scroll',positionViewer,{passive:true});
 hostWin.addEventListener('orientationchange',positionViewer,{passive:true});

 function label(a){let s=(a.source_url||'').split('/').pop()||a.object_path?.split('/').pop()||'Imagen';try{s=decodeURIComponent(s)}catch{}return s.replace(/^File:/i,'').replace(/\.(png|jpe?g|webp|gif|svg)$/i,'').replace(/_/g,' ').trim()}
 function viewport(el){
  const r=el.getBoundingClientRect();
  if(hostWin!==window){
   try{const f=window.frameElement.getBoundingClientRect();return {top:f.top+r.top,bottom:f.top+r.bottom,height:hostWin.innerHeight}}catch{}
  }
  return {top:r.top,bottom:r.bottom,height:innerHeight};
 }
 async function resource(a){
  if(promises.has(a.sha256))return promises.get(a.sha256);
  const job=(async()=>{
   const stored=await offline.get('assets',a.sha256);
   const blob=stored?.blob||(navigator.onLine?await api.object(a.object_path,signal):null);
   if(!blob)throw Error('No disponible offline');
   const url=URL.createObjectURL(blob);urls.add(url);
   const img=new Image();img.src=url;
   try{await img.decode()}catch{URL.revokeObjectURL(url);urls.delete(url);throw Error('Imagen incompatible')}
   return {url,width:img.naturalWidth,height:img.naturalHeight};
  })();
  promises.set(a.sha256,job);
  try{return await job}catch(e){promises.delete(a.sha256);throw e}
 }
 function matchArticle(rels,a){
  if(!rels?.length)return null;
  const q=label(a).toLowerCase();
  return rels.map(r=>({slug:r.slug,score:(articleMap.get(r.slug)?.title||r.slug||'').toLowerCase().split(/\W+/).filter(s=>s.length>3&&q.includes(s)).length})).sort((x,y)=>y.score-x.score)[0]?.slug||null;
 }
 function show(a){
  const id=++requestId;
  title.textContent=label(a);details.textContent='Imagen original · '+Math.round(Number(a.bytes||0)/1024)+' KB';
  large.removeAttribute('src');large.alt=label(a);
  goto.disabled=true;goto.textContent='Buscando artículo…';
  save.hidden=downloaded.has(a.sha256);
  save.onclick=async()=>{
   save.disabled=true;
   try{await offline.download({articles:[],assets:[a],fetchObject:(p,s)=>api.object(p,s),signal});
    downloaded.add(a.sha256);save.hidden=true;details.textContent='Guardada offline';
   }catch(e){details.textContent='No se pudo guardar: '+e.message}finally{save.disabled=false}
  };
  modal.classList.toggle('g11-light',doc.documentElement.classList.contains('theme-light11'));
  openViewer();
  resource(a).then(result=>{if(id!==requestId)return;large.src=result.url;large.style.width=result.width+'px';large.style.height='auto'}).catch(()=>{if(id===requestId)details.textContent='Imagen no disponible'});
  api.relationsForAsset(a.sha256,signal,60).then(rels=>{
   if(id!==requestId)return;
   const slug=matchArticle(rels,a);goto.disabled=!slug;
   goto.textContent=slug?'Ir al artículo':'Sin artículo relacionado';
   goto.onclick=()=>{if(slug){closeViewer();try{window.frameElement?.scrollIntoView({behavior:'smooth',block:'start'})}catch{}openArticle(slug)}};
   if(slug)goto.title=articleMap.get(slug)?.title||slug;
  }).catch(()=>{if(id===requestId){goto.disabled=true;goto.textContent='Sin artículo relacionado'}});
 }

 // Cards get a stable bento-sized slot BEFORE any request is started. The
 // network only replaces a skeleton inside that slot, so decoding cannot
 // modify the document height or move the reader during scrolling.
 let assets=[],filtered=[],downloaded=new Set(),committed=0,columns=[],columnHeight=[],colCount=0;
 let slots=[],queue=[],activeLoads=0,loaded=0,disposed=false,scheduled=false,generation=0;
 let resizeObserver=null;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const INITIAL_CARDS=72,EXTRA_CARDS=60,MAX_PARALLEL=5;
 const imageGap=14;
 function windowHeight(){return hostWin.visualViewport?.height||hostWin.innerHeight||800}
 function numberColumns(){
  const w=grid.getBoundingClientRect().width;
  return w>=1250?6:w>=1010?5:w>=760?4:w>=520?3:w>=305?2:1;
 }
 function place(slot){
  const index=columnHeight.indexOf(Math.min(...columnHeight));
  columns[index].append(slot.card);
  columnHeight[index]+=slot.totalHeight+imageGap;
 }
 function rebalance(){
  const n=numberColumns();
  if(n===colCount)return;
  colCount=n;
  grid.style.setProperty('--g11-cols',String(n));
  grid.replaceChildren();
  columns=[];columnHeight=[];
  for(let i=0;i<n;i++){
   columns.push(node('div',null,grid,'g11-column'));
   columnHeight.push(0);
  }
  for(const slot of slots)place(slot);
 }
 function dimensions(a,index){
  // Deterministic varied heights create a compact bento masonry layout even
  // before network image dimensions are known. No image is ever scaled up.
  const seed=parseInt(String(a.sha256||'').slice(0,6),16)||index*37+13;
  const variants=[174,214,263,198,316,234,183,274];
  return {height:variants[seed%variants.length],totalHeight:variants[seed%variants.length]+43};
 }
 function tile(a,index){
  const size=dimensions(a,index);
  const b=node('button',null,null,'g11-tile g11-reserved');
  b.type='button';b.setAttribute('aria-label','Abrir '+label(a));
  b.style.setProperty('--g11-media-h',size.height+'px');
  const media=node('span',null,b,'g11-tile-media');
  const skeleton=node('span',null,media,'g11-tile-skeleton');
  skeleton.setAttribute('aria-hidden','true');
  node('span',label(a),b,'g11-tile-caption');
  let timer=0,held=false,moved=false,sx=0,sy=0;
  b.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse')return;
   held=false;moved=false;sx=e.clientX;sy=e.clientY;
   clearTimeout(timer);
   timer=setTimeout(()=>{held=true;show(a)},500);
  });
  b.addEventListener('pointermove',e=>{
   if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10){
    moved=true;clearTimeout(timer);
   }
  });
  for(const key of ['pointerup','pointercancel','pointerleave'])
   b.addEventListener(key,()=>clearTimeout(timer));
  b.onclick=()=>{
   if(held||moved){held=false;moved=false;return}
   show(a);
  };
  b.addEventListener('contextmenu',e=>{e.preventDefault();show(a)});
  return {a,card:b,media,skeleton,totalHeight:size.totalHeight,queued:false,ready:false,shown:false};
 }
 function reservePage(n){
  if(disposed||committed>=filtered.length)return false;
  const end=Math.min(filtered.length,committed+n);
  for(let i=committed;i<end;i++){
   const slot=tile(filtered[i],i);
   slots.push(slot);place(slot);
  }
  committed=end;
  return true;
 }
 function updateStatus(){
  status.textContent=filtered.length+' imágenes · '+loaded+' preparadas';
 }
 async function fill(slot,token){
  const r=await resource(slot.a);
  if(disposed||token!==generation||!slot.card.isConnected)return;
  const img=doc.createElement('img');
  img.className='g11-tile-image';
  img.alt=label(slot.a);
  img.decoding='async';img.loading='eager';
  img.width=r.width;img.height=r.height;
  img.style.width=r.width+'px';img.style.height=r.height+'px';
  img.src=r.url;
  try{await img.decode()}catch{return}
  if(disposed||token!==generation||!slot.card.isConnected)return;
  slot.media.append(img);
  slot.skeleton.remove();
  slot.ready=true;
  slot.card.classList.remove('g11-reserved');
  slot.card.classList.add('g11-ready');
  loaded++;
  if(loaded%5===0||loaded===filtered.length)updateStatus();
 }
 function animateSlot(slot){
  if(slot.shown||!slot.ready)return;
  slot.shown=true;
  slot.card.classList.add('g11-shown');
  const media=slot.media;
  if(reduce||!media?.animate)return;
  // Animate the media container (not the image's !important visibility
  // rules). This works reliably in WebKit, Chromium and Firefox.
  const fx=media.animate([
   {opacity:0,transform:'translate3d(0,13px,0) scale(.975)',filter:'blur(5px)'},
   {opacity:1,transform:'translate3d(0,0,0) scale(1)',filter:'blur(0px)'}
  ],{duration:660,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
  fx.onfinish=()=>fx.cancel();
 }
 function pump(){
  if(root.hidden||!root.isConnected)return;
  while(!disposed&&activeLoads<MAX_PARALLEL&&queue.length){
   const slot=queue.shift(),token=generation;
   if(!slot||!slot.card.isConnected||slot.ready)continue;
   activeLoads++;
   fill(slot,token).catch(()=>{
    if(token===generation&&slot.card.isConnected){
     slot.card.classList.add('g11-failed');
     slot.skeleton.textContent='No disponible';
    }
   }).finally(()=>{
    activeLoads--;
    if(!disposed){
     schedule();
     pump();
    }
   });
  }
 }
 function scan(){
  scheduled=false;if(disposed||root.hidden||!root.isConnected)return;
  rebalance();
  const h=windowHeight(),preload=h*6.5;
  // Large prefetch distance: loading starts several screens in advance,
  // without waiting for the visitor to reach the last visible item.
  for(const slot of slots){
   if(slot.shown&&slot.ready)continue;
   const r=viewport(slot.card);
   if(slot.ready){
    if(r.top<h*1.25&&r.bottom>-h*.55)animateSlot(slot);
   }else if(!slot.queued&&r.top<h+preload&&r.bottom>-h*2){
    slot.queued=true;queue.push(slot);
   }
  }
  queue.sort((a,b)=>{
   const mid=h*.55;
   return Math.abs(viewport(a.card).top-mid)-Math.abs(viewport(b.card).top-mid);
  });
  pump();
  const p=viewport(sentinel);
  if(p.top<h*5.5&&committed<filtered.length){
   reservePage(EXTRA_CARDS);
   schedule();
  }
 }
 function schedule(){
  if(scheduled||disposed)return;
  scheduled=true;
  hostWin.requestAnimationFrame(scan);
 }
 function apply(){
  generation++;committed=0;loaded=0;queue=[];slots=[];
  grid.replaceChildren();colCount=0;columns=[];columnHeight=[];
  const q=search.value.trim().toLowerCase(),m=mime.value;
  filtered=assets.filter(a=>(!m||a.mime===m)&&
   (!onlyOffline.checked||downloaded.has(a.sha256))&&
   (!q||[label(a),a.source_url,a.object_path].join(' ').toLowerCase().includes(q)));
  rebalance();
  reservePage(INITIAL_CARDS);
  updateStatus();
  if(!filtered.length)node('p','No hay imágenes para este filtro.',grid,'g11-empty');
  schedule();
 }
 search.oninput=apply;mime.onchange=apply;onlyOffline.onchange=apply;
 hostWin.addEventListener('scroll',schedule,{passive:true});
 hostWin.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(root);
 (async()=>{try{
  const stored=await offline.get('catalog','gallery11-v3');
  if(stored?.assets?.length)assets=stored.assets;
  if(!assets.length||navigator.onLine){
   try{assets=await api.assets(signal);await offline.put('catalog','gallery11-v3',{assets,at:Date.now()})}
   catch(e){if(!assets.length)throw e}
  }
  downloaded=new Set(await offline.keys('assets'));apply();
 }catch(e){status.textContent='Galería no disponible: '+e.message}})();
 return {refresh:schedule,destroy(){
  disposed=true;generation++;aborter.abort();
  hostWin.removeEventListener('scroll',schedule);
  hostWin.removeEventListener('resize',schedule);
  window.removeEventListener('resize',schedule);resizeObserver?.disconnect();
  closeViewer();
  hostDoc.removeEventListener('keydown',onEscape);
  visualViewport?.removeEventListener('resize',positionViewer);
  visualViewport?.removeEventListener('scroll',positionViewer);
  hostWin.removeEventListener('orientationchange',positionViewer);
  modal.remove();style.remove();
  for(const url of urls)URL.revokeObjectURL(url);root.replaceChildren();
 }};
}
