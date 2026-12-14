export function mountGallery(root,{api,offline,openArticle,catalog=[]}){
 const d=root.ownerDocument;
 const controller=new AbortController(),signal=controller.signal;
 const objectURLs=new Set();
 const articleMap=new Map(catalog.map(a=>[a.slug,a]));
 const node=(tag,text,parent,cls)=>{const n=d.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;if(parent)parent.append(n);return n};
 const button=(text,fn,parent,cls)=>{const b=node('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
 root.replaceChildren();root.classList.add('wiki-gallery11');

 const visual=node('div',null,root,'g11-visual');
 const canvas=node('canvas',null,visual,'g11-canvas');
 const content=node('div',null,root,'g11-content');
 node('h2','Galería de Hyrule',content);
 node('p','Las imágenes se cargan progresivamente al acercarse a tu pantalla. No necesitas descargar la galería completa.',content,'g11-intro');

 const tools=node('div',null,content,'g11-toolbar');
 const search=node('input',null,tools);search.type='search';search.placeholder='Buscar por archivo o fuente…';search.autocomplete='off';
 const mime=node('select',null,tools);mime.append(new Option('Todas las imágenes',''),new Option('WebP','image/webp'),new Option('PNG','image/png'),new Option('JPEG','image/jpeg'));
 const offlineOnly=node('label',null,tools,'g11-check');const ck=node('input',null,offlineOnly);ck.type='checkbox';offlineOnly.append(' Solo descargadas');
 const status=node('div','Cargando galería…',content,'g11-status');
 const grid=node('div',null,content,'g11-grid');
 const sentinel=node('div','',content,'g11-sentinel');

 const dialog=node('dialog',null,content,'g11-dialog');
 const close=button('×',()=>dialog.close(),dialog,'g11-close');close.setAttribute('aria-label','Cerrar');
 const dialogTitle=node('h3','',dialog);
 const dialogImg=node('img',null,dialog);dialogImg.alt='';
 const dialogMeta=node('p','',dialog,'g11-meta');
 const related=node('div',null,dialog,'g11-related');
 const dialogActions=node('div',null,dialog,'g11-actions');

 let assets=[],filtered=[],rendered=0,offlineKeys=new Set(),loadObserver=null,moreObserver=null,currentAsset=null;
 const BATCH=36;

 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let renderer=null,scene=null,camera=null,points=null,raf=0,last=0;
 async function mountThree(){
  if(reduced)return;
  try{
   const THREE=await import('/vendor112/three.module.js?v=1036.1');
   renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
   scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(55,1,.1,100);camera.position.z=8;
   const count=120,pos=new Float32Array(count*3);
   for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*12;pos[i*3+1]=(Math.random()-.5)*9;pos[i*3+2]=(Math.random()-.5)*7}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
   const mat=new THREE.PointsMaterial({size:.055,transparent:true,opacity:.5});
   points=new THREE.Points(geo,mat);scene.add(points);
   const resize=()=>{const r=root.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(360,innerHeight*.7);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};resize();
   const ro=new ResizeObserver(resize);ro.observe(root);root._g11Resize=ro;
   const tick=t=>{if(document.hidden){raf=requestAnimationFrame(tick);return}if(t-last>34){last=t;points.rotation.y+=.0009;points.rotation.x=Math.sin(t*.00015)*.08;renderer.render(scene,camera)}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
  }catch{}
 }
 void mountThree();

 async function cachedBlob(a){
  const row=await offline.get('assets',a.sha256);
  if(row?.blob)return row.blob;
  if(!navigator.onLine)throw Error('Esta imagen no está descargada.');
  return api.object(a.object_path,signal);
 }
 async function loadCard(card,img,a){
  if(card.dataset.loaded)return;
  card.dataset.loaded='1';
  try{
   const blob=await cachedBlob(a),url=URL.createObjectURL(blob);objectURLs.add(url);
   img.onload=()=>{card.classList.add('loaded');img.onload=null};
   img.src=url;
  }catch{card.classList.add('failed');img.alt='Imagen no disponible'}
 }
 function labelFor(a){
  const src=(a.source_url||'').split('/').pop();
  return decodeURIComponent((src||a.object_path.split('/').pop()||'Imagen').replace(/_/g,' '));
 }
 function card(a,index){
  const b=node('button',null,grid,'g11-card g11-reveal');b.type='button';
  b.style.setProperty('--delay',Math.min(index%12,8)*32+'ms');
  const frame=node('span',null,b,'g11-frame');
  const img=node('img',null,frame);img.alt=labelFor(a);img.loading='lazy';
  node('span',labelFor(a),b,'g11-label');
  b.onclick=()=>openAsset(a);
  loadObserver.observe(b);requestAnimationFrame(()=>b.classList.add('visible'));
 }
 function renderMore(){
  if(rendered>=filtered.length)return;
  const end=Math.min(rendered+BATCH,filtered.length);
  for(let i=rendered;i<end;i++)card(filtered[i],i);
  rendered=end;status.textContent=filtered.length+' imágenes · '+rendered+' preparadas';
 }
 function apply(){
  const q=search.value.trim().toLowerCase(),m=mime.value;
  filtered=assets.filter(a=>(!m||a.mime===m)&&(!ck.checked||offlineKeys.has(a.sha256))&&(!q||[a.object_path,a.source_url].join(' ').toLowerCase().includes(q)));
  rendered=0;grid.replaceChildren();renderMore();
  status.textContent=filtered.length+' imágenes';
 }
 async function openAsset(a){
  currentAsset=a;dialogTitle.textContent=labelFor(a);dialogMeta.textContent='Cargando imagen y artículos relacionados…';related.replaceChildren();dialogActions.replaceChildren();
  try{
   const blob=await cachedBlob(a),url=URL.createObjectURL(blob);objectURLs.add(url);dialogImg.src=url;dialogImg.alt=labelFor(a);
   const rels=await api.relationsForAsset(a.sha256,signal,80);
   const alts=[...new Set(rels.map(r=>r.alt).filter(Boolean))];dialogMeta.textContent=(alts[0]||labelFor(a))+' · '+Math.round(Number(a.bytes||0)/1024)+' KB';
   if(rels.length){
    node('h4','Artículos relacionados',related);
    for(const r of rels){const meta=articleMap.get(r.slug);button(meta?.title||r.slug,()=>{dialog.close();openArticle(r.slug)},related,'g11-related-btn')}
   }else node('p','Sin artículos relacionados visibles.',related);
  }catch(e){dialogMeta.textContent='No se pudo cargar: '+e.message}
  if(!offlineKeys.has(a.sha256))button('Guardar imagen offline',async()=>{
    try{await offline.download({articles:[],assets:[a],fetchObject:(p,s)=>api.object(p,s),signal});offlineKeys.add(a.sha256);dialogMeta.textContent+=' · Guardada offline'}catch(e){dialogMeta.textContent=e.message}
  },dialogActions,'g11-save');
  dialog.showModal();
 }
 loadObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){const card=e.target;loadObserver.unobserve(card);const idx=[...grid.children].indexOf(card);const a=filtered[idx];if(a)loadCard(card,card.querySelector('img'),a)}},{rootMargin:'420px 0px'});
 moreObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))renderMore()},{rootMargin:'700px 0px'});moreObserver.observe(sentinel);
 search.oninput=apply;mime.onchange=apply;ck.onchange=apply;

 (async()=>{
  try{
   const cached=await offline.get('catalog','gallery11-v2');
   if(cached?.assets?.length)assets=cached.assets;
   if(!assets.length||navigator.onLine){
    try{assets=await api.assets(signal);await offline.put('catalog','gallery11-v2',{assets,at:Date.now()})}catch(e){if(!assets.length)throw e}
   }
   offlineKeys=new Set(await offline.keys('assets'));apply();
  }catch(e){status.textContent='Galería no disponible: '+e.message}
 })();

 return {destroy(){
  controller.abort();loadObserver?.disconnect();moreObserver?.disconnect();root._g11Resize?.disconnect();cancelAnimationFrame(raf);
  for(const u of objectURLs)URL.revokeObjectURL(u);
  try{points?.geometry?.dispose();points?.material?.dispose();renderer?.dispose()}catch{}
  root.replaceChildren();
 }};
}
