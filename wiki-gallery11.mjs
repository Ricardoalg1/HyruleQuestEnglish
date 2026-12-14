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
 let assets=[],filtered=[],downloaded=new Set(),committed=0,columns=[],columnHeight=[],colCount=0;
 let busy=false,disposed=false,scheduled=false,generation=0;
 let resizeObserver;
 function numberColumns(){const w=grid.getBoundingClientRect().width;return w>=900?4:w>=590?3:w>=350?2:1}
 function rebalance(){
  const n=numberColumns();if(n===colCount)return;
  colCount=n;
  const cards=[...grid.querySelectorAll('.g11-tile')];grid.replaceChildren();
  columns=[];columnHeight=[];
  for(let i=0;i<n;i++){columns.push(node('div',null,grid,'g11-column'));columnHeight.push(0)}
  for(const card of cards)place(card);
 }
 function place(card){
  if(!columns.length)rebalance();
  const index=columnHeight.indexOf(Math.min(...columnHeight));
  columns[index].append(card);columnHeight[index]+=Number(card.dataset.approx)||200;
 }
 function tile(a,r){
  const b=node('button',null,null,'g11-tile');b.type='button';
  b.setAttribute('aria-label','Abrir '+label(a));
  b.dataset.approx=String(Math.round(Math.min(490,Math.max(80,r.height/Math.max(1,r.width)*185+70))));
  const media=node('span',null,b,'g11-tile-media');
  const img=node('img',null,media,'g11-tile-image');img.src=r.url;img.alt=label(a);img.decoding='async';
  img.style.width=r.width+'px';img.style.height='auto';
  node('span',label(a),b,'g11-tile-caption');
  let timer=0,held=false,moved=false,sx=0,sy=0;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;held=false;moved=false;sx=e.clientX;sy=e.clientY;clearTimeout(timer);timer=setTimeout(()=>{held=true;show(a)},500)});
  b.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10){moved=true;clearTimeout(timer)}});
  for(const key of ['pointerup','pointercancel','pointerleave'])b.addEventListener(key,()=>clearTimeout(timer));
  b.onclick=()=>{if(held||moved){held=false;moved=false;return}show(a)};
  b.addEventListener('contextmenu',e=>{e.preventDefault();show(a)});
  return b;
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function reveal(){
  for(const card of grid.querySelectorAll('.g11-tile:not(.g11-shown)')){
   const r=viewport(card);
   if(r.top<r.height+180&&r.bottom>-180)card.classList.add('g11-shown');
  }
 }
 async function addBatch(){
  if(busy||disposed||committed>=filtered.length)return;
  busy=true;const token=generation;
  const batch=filtered.slice(committed,committed+15);committed+=batch.length;
  const results=new Array(batch.length);let cursor=0;
  await Promise.all(Array.from({length:Math.min(3,batch.length)},async()=>{
   while(cursor<batch.length&&!signal.aborted&&token===generation){
    const i=cursor++;
    try{results[i]=await resource(batch[i])}catch{results[i]=null}
   }
  }));
  if(disposed||token!==generation)return;
  for(let i=0;i<batch.length;i++)if(results[i])place(tile(batch[i],results[i]));
  busy=false;
  status.textContent=filtered.length+' imágenes · '+committed+' preparadas';
  reveal();schedule();
 }
 function scan(){
  scheduled=false;if(disposed)return;
  rebalance();reveal();
  const p=viewport(sentinel);
  if(!busy&&p.top<p.height+1400&&committed<filtered.length)void addBatch();
 }
 function schedule(){if(scheduled||disposed)return;scheduled=true;hostWin.requestAnimationFrame(scan)}
 function apply(){
  generation++;committed=0;busy=false;grid.replaceChildren();colCount=0;columns=[];columnHeight=[];rebalance();
  const q=search.value.trim().toLowerCase(),m=mime.value;
  filtered=assets.filter(a=>(!m||a.mime===m)&&(!onlyOffline.checked||downloaded.has(a.sha256))&&(!q||[label(a),a.source_url,a.object_path].join(' ').toLowerCase().includes(q)));
  status.textContent=filtered.length+' imágenes';void addBatch();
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
 return {destroy(){
  disposed=true;generation++;aborter.abort();
  hostWin.removeEventListener('scroll',schedule);hostWin.removeEventListener('resize',schedule);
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
