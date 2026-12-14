export function mountGallery(root,{api,offline,openArticle,catalog=[]}){
 const d=root.ownerDocument;
 const controller=new AbortController(),signal=controller.signal;
 const objectURLs=new Set();
 const articleMap=new Map(catalog.map(a=>[a.slug,a]));
 const node=(tag,text,parent,cls)=>{const n=d.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;if(parent)parent.append(n);return n};
 const button=(text,fn,parent,cls)=>{const b=node('button',text,parent,cls);b.type='button';b.onclick=fn;return b};

 root.replaceChildren();
 root.classList.add('wiki-gallery11');

 const visual=node('div',null,root,'g11-visual');
 const canvas=node('canvas',null,visual,'g11-canvas');
 const content=node('div',null,root,'g11-content');
 node('h2','Galería de Hyrule',content);
 node('p','Desplázate para cargar imágenes progresivamente. Mantén presionada una imagen para ver opciones.',content,'g11-intro');

 const tools=node('div',null,content,'g11-toolbar');
 const search=node('input',null,tools,'g11-search');search.type='search';search.placeholder='Buscar imagen…';search.autocomplete='off';
 const mime=node('select',null,tools,'g11-select');mime.append(new Option('Todas las imágenes',''),new Option('WebP','image/webp'),new Option('PNG','image/png'),new Option('JPEG','image/jpeg'));
 const offlineOnly=node('label',null,tools,'g11-check');const ck=node('input',null,offlineOnly);ck.type='checkbox';offlineOnly.append(' Solo descargadas');
 let blurEnabled=false;
 const blurBtn=button('Blur: Off',()=>{blurEnabled=!blurEnabled;root.classList.toggle('g11-blur-on',blurEnabled);blurBtn.textContent=blurEnabled?'Blur: On':'Blur: Off'},tools,'g11-blur-btn');

 const status=node('div','Cargando galería…',content,'g11-status');
 const grid=node('div',null,content,'g11-grid');
 const sentinel=node('div','',content,'g11-sentinel');

 const sheet=node('dialog',null,content,'g11-sheet');
 const sheetClose=button('×',()=>sheet.close(),sheet,'g11-sheet-close');sheetClose.setAttribute('aria-label','Cerrar');
 const sheetImg=node('img',null,sheet,'g11-sheet-img');
 const sheetTitle=node('h3','',sheet,'g11-sheet-title');
 const sheetMeta=node('p','',sheet,'g11-meta');
 const sheetRelated=node('div',null,sheet,'g11-related');
 const sheetActions=node('div',null,sheet,'g11-sheet-actions');

 let assets=[],filtered=[],rendered=0,offlineKeys=new Set(),loadObserver=null,moreObserver=null;
 const BATCH=28;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let renderer=null,scene=null,camera=null,points=null,raf=0,last=0;

 async function mountThree(){
  if(reduced)return;
  try{
   const THREE=await import('/vendor112/three.module.js?v=1036.2');
   renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
   scene=new THREE.Scene();
   camera=new THREE.PerspectiveCamera(55,1,.1,100);camera.position.z=8;
   const count=90,pos=new Float32Array(count*3);
   for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*12;pos[i*3+1]=(Math.random()-.5)*9;pos[i*3+2]=(Math.random()-.5)*7}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
   const mat=new THREE.PointsMaterial({size:.05,transparent:true,opacity:.35});
   points=new THREE.Points(geo,mat);scene.add(points);
   const resize=()=>{const r=root.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(360,innerHeight*.65);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};resize();
   const ro=new ResizeObserver(resize);ro.observe(root);root._g11Resize=ro;
   const tick=t=>{if(t-last>34){last=t;points.rotation.y+=.0007;renderer.render(scene,camera)}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  }catch{}
 }
 void mountThree();

 async function cachedBlob(a){
  const row=await offline.get('assets',a.sha256);
  if(row?.blob)return row.blob;
  if(!navigator.onLine)throw Error('Esta imagen no está descargada.');
  return api.object(a.object_path,signal);
 }

 function labelFor(a){
  const raw=(a.source_url||'').split('/').pop()||a.object_path.split('/').pop()||'Imagen';
  let label='';
  try{label=decodeURIComponent(raw)}catch{label=raw}
  return label.replace(/^File:/i,'').replace(/\.(png|jpe?g|webp|gif)$/i,'').replace(/_/g,' ').trim();
 }

 async function loadCard(card,img,a){
  if(card.dataset.loaded)return;
  card.dataset.loaded='1';
  try{
   const blob=await cachedBlob(a),url=URL.createObjectURL(blob);
   objectURLs.add(url);
   img.onload=()=>{card.classList.add('loaded');img.onload=null};
   img.src=url;
  }catch{card.classList.add('failed');img.alt='Imagen no disponible'}
 }

 function openSheet(a){
  sheetTitle.textContent=labelFor(a);
  sheetMeta.textContent=Math.round(Number(a.bytes||0)/1024)+' KB';
  sheetRelated.replaceChildren();sheetActions.replaceChildren();sheetImg.removeAttribute('src');

  cachedBlob(a).then(blob=>{const u=URL.createObjectURL(blob);objectURLs.add(u);sheetImg.src=u;sheetImg.alt=labelFor(a)}).catch(()=>{});

  api.relationsForAsset(a.sha256,signal,40).then(rels=>{
   if(!rels.length){node('p','Sin artículos relacionados.',sheetRelated);return}
   node('h4','Artículos relacionados',sheetRelated);
   for(const r of rels){
    const meta=articleMap.get(r.slug);
    button(meta?.title||r.slug,()=>{sheet.close();openArticle(r.slug)},sheetRelated,'g11-related-btn');
   }
  }).catch(()=>{});

  if(!offlineKeys.has(a.sha256)){
   button('Guardar offline',async()=>{
    await offline.download({articles:[],assets:[a],fetchObject:(p,s)=>api.object(p,s),signal});
    offlineKeys.add(a.sha256);sheetMeta.textContent+=' · Guardada offline';
   },sheetActions,'g11-sheet-btn');
  }
  button(blurEnabled?'Quitar blur':'Aplicar blur',()=>{blurEnabled=!blurEnabled;root.classList.toggle('g11-blur-on',blurEnabled);blurBtn.textContent=blurEnabled?'Blur: On':'Blur: Off';sheet.close()},sheetActions,'g11-sheet-btn');
  button('Cerrar',()=>sheet.close(),sheetActions,'g11-sheet-btn secondary');
  sheet.showModal();
 }

 function attachLongPress(card,a){
  let timer=0,moved=false;
  const start=()=>{moved=false;clearTimeout(timer);timer=setTimeout(()=>{if(!moved)openSheet(a)},500)};
  const cancel=()=>{clearTimeout(timer);timer=0};
  card.addEventListener('pointerdown',start);
  card.addEventListener('pointermove',()=>{moved=true;cancel()});
  card.addEventListener('pointerup',cancel);
  card.addEventListener('pointercancel',cancel);
  card.addEventListener('pointerleave',cancel);
  card.addEventListener('contextmenu',e=>{e.preventDefault();openSheet(a)});
 }

 function card(a,index){
  const b=node('article',null,grid,'g11-card');
  b.style.setProperty('--delay',Math.min(index%10,7)*30+'ms');
  const frame=node('div',null,b,'g11-frame');
  const img=node('img',null,frame,'g11-card-img');img.alt=labelFor(a);img.loading='lazy';
  const body=node('div',null,b,'g11-card-body');
  node('div',labelFor(a),body,'g11-label');
  const open=button('Ver',()=>openSheet(a),body,'g11-open-btn');
  attachLongPress(b,a);
  b._asset=a;b._img=img;
  loadObserver.observe(b);
  requestAnimationFrame(()=>b.classList.add('visible'));
 }

 function renderMore(){
  if(rendered>=filtered.length)return;
  const end=Math.min(rendered+BATCH,filtered.length);
  for(let i=rendered;i<end;i++)card(filtered[i],i);
  rendered=end;
  status.textContent=filtered.length+' imágenes · '+rendered+' visibles';
 }

 function apply(){
  const q=search.value.trim().toLowerCase(),m=mime.value;
  filtered=assets.filter(a=>(!m||a.mime===m)&&(!ck.checked||offlineKeys.has(a.sha256))&&(!q||[labelFor(a),a.object_path,a.source_url].join(' ').toLowerCase().includes(q)));
  rendered=0;grid.replaceChildren();renderMore();
  status.textContent=filtered.length+' imágenes';
 }

 loadObserver=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){const card=e.target;loadObserver.unobserve(card);loadCard(card,card._img,card._asset)}
 },{rootMargin:'360px 0px'});

 moreObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))renderMore()},{rootMargin:'650px 0px'});
 moreObserver.observe(sentinel);

 search.oninput=apply;mime.onchange=apply;ck.onchange=apply;

 (async()=>{
  try{
   const cached=await offline.get('catalog','gallery11-v3');
   if(cached?.assets?.length)assets=cached.assets;
   if(!assets.length||navigator.onLine){
    try{assets=await api.assets(signal);await offline.put('catalog','gallery11-v3',{assets,at:Date.now()})}catch(e){if(!assets.length)throw e}
   }
   offlineKeys=new Set(await offline.keys('assets'));
   apply();
  }catch(e){status.textContent='Galería no disponible: '+e.message}
 })();

 return {destroy(){
  controller.abort();loadObserver?.disconnect();moreObserver?.disconnect();root._g11Resize?.disconnect();cancelAnimationFrame(raf);
  for(const u of objectURLs)URL.revokeObjectURL(u);
  try{points?.geometry?.dispose();points?.material?.dispose();renderer?.dispose()}catch{}
  root.replaceChildren();
 }};
}
