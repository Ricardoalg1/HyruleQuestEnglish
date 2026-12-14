/* Gallery v11: approved assets, shared offline repository, progressive rendering. */
export function mountGallery(root,{api,offline,openArticle,manifest}){
 const d=root.ownerDocument, controller=new AbortController(), signal=controller.signal;
 const node=(tag,text,parent)=>{const n=d.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n};
 const button=(text,fn,parent)=>{const b=node('button',text,parent);b.type='button';b.onclick=fn;return b};
 root.replaceChildren();root.classList.add('wiki-gallery11');
 const style=node('style',null,root);style.textContent='.wiki-gallery11 .g11-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:12px}.wiki-gallery11 .g11-card{display:block;width:100%;overflow:hidden;border:1px solid #a68d594d;border-radius:12px;background:transparent;color:inherit;text-align:left;padding:8px}.wiki-gallery11 .g11-card img{width:100%;aspect-ratio:4/3;object-fit:contain;border-radius:8px;background:#7771;transition:transform .25s,opacity .25s}.wiki-gallery11 .g11-card:hover img{transform:scale(1.04)}.wiki-gallery11 .g11-card span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wiki-gallery11 .g11-toolbar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.wiki-gallery11 dialog{max-width:min(720px,92vw);max-height:85vh;overflow:auto;background:#20382e;color:#f4e6c7;border:1px solid #a68d59;border-radius:16px;padding:20px}.wiki-gallery11 dialog img{max-width:100%;max-height:48vh;display:block;margin:auto;object-fit:contain}.wiki-gallery11 dialog::backdrop{background:#0009}.wiki-gallery11 dialog a,.wiki-gallery11 dialog button{margin:5px}.wiki-gallery11 .g11-grid button:focus-visible{outline:2px solid #d4b779}@media(prefers-reduced-motion:reduce){.wiki-gallery11 *{transition:none!important;animation:none!important}}';
 node('h2','Galería de Hyrule',root);
 const tools=node('div',null,root);tools.className='g11-toolbar';
 const search=node('input',null,tools);search.type='search';search.placeholder='Buscar imágenes o artículos';search.setAttribute('aria-label','Buscar imágenes');
 const category=node('select',null,tools);category.setAttribute('aria-label','Categoría');
 const game=node('select',null,tools);game.setAttribute('aria-label','Videojuego');
 const local=node('label',null,tools);const only=node('input',null,local);only.type='checkbox';local.append(' Solo descargadas');
 const status=node('p','Cargando catálogo…',root);status.setAttribute('role','status');
 const progress=node('progress',null,root);progress.hidden=true;
 const grid=node('div',null,root);grid.className='g11-grid';
 const more=button('Mostrar más',()=>appendPage(),root);more.hidden=true;
 const dlg=node('dialog',null,root);const urls=new Set();let modalURL=null,observer=null,filtered=[],visible=0,entries=[],saved=new Set(),downloadController=null,disposed=false,revision=0;
 const urlFor=blob=>{const url=URL.createObjectURL(blob);urls.add(url);return url};
 const release=url=>{if(url){URL.revokeObjectURL(url);urls.delete(url)}};
 dlg.addEventListener('close',()=>{release(modalURL);modalURL=null});
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 const label=x=>x.links.find(l=>l.alt)?.alt||x.links[0]?.article.title||'Imagen';
 async function blobFor(x,network=true,s=signal){
  const cached=await offline.get('assets',x.sha256);
  if(cached?.hash===x.sha256&&cached.blob instanceof Blob)return cached.blob;
  if(!network||!navigator.onLine)throw Error('Imagen no descargada');
  const blob=await api.object(x.object_path,s);
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==x.sha256)throw Error('Integridad incorrecta');
  return blob;
 }
 async function save(x){
  const blob=await blobFor(x);await offline.put('assets',x.sha256,{blob,hash:x.sha256,meta:x});
  saved.add(x.sha256);status.textContent='Imagen guardada en este dispositivo';return blob;
 }
 async function show(x){
  release(modalURL);modalURL=null;dlg.replaceChildren();
  const title=node('h3',label(x),dlg);title.id='gallery11-title';dlg.setAttribute('aria-labelledby',title.id);
  button('Cerrar',()=>dlg.close(),dlg);
  const im=node('img',null,dlg);im.alt=label(x);
  const msg=node('p',saved.has(x.sha256)?'Disponible sin conexión':'Imagen de la Wiki',dlg);
  const first=x.links[0]?.article;
  node('p',first?.summary||'No hay una descripción específica disponible.',dlg);
  button('Guardar imagen offline',async()=>{try{await save(x);msg.textContent='Guardada sin conexión'}catch(e){msg.textContent=e.message}},dlg);
  node('h4','Artículos relacionados',dlg);
  for(const l of x.links){const b=button(l.article.title,()=>{dlg.close();openArticle(l.article.slug)},dlg);b.title=l.article.category||''}
  if(!dlg.open)dlg.showModal();
  try{const blob=await blobFor(x);if(dlg.open&&im.isConnected&&!disposed){modalURL=urlFor(blob);im.src=modalURL}}catch(e){if(im.isConnected)msg.textContent=e.message}
 }
 function appendPage(){
  const end=Math.min(visible+48,filtered.length);
  for(;visible<end;visible++){
   const x=filtered[visible],card=button('',()=>show(x),grid);card.className='g11-card';
   const im=node('img',null,card);im.alt=label(x);im.loading='lazy';im.decoding='async';
   node('span',label(x),card);node('small',x.links[0]?.article.category||'Imagen',card);
   const rev=revision;const load=async()=>{try{const blob=await blobFor(x);if(!disposed&&rev===revision&&im.isConnected)im.src=urlFor(blob)}catch{if(im.isConnected)im.alt=label(x)+' · no disponible'}};
   if(observer){im._galleryLoad=load;observer.observe(im)}else load();
  }
  more.hidden=visible>=filtered.length;status.textContent=visible+' de '+filtered.length+' imágenes';
 }
 function filter(){
  revision++;observer?.disconnect();for(const u of [...urls])if(u!==modalURL)release(u);
  grid.replaceChildren();visible=0;const q=search.value.trim().toLowerCase();
  filtered=entries.filter(x=>(!only.checked||saved.has(x.sha256))&&x.links.some(l=>(!category.value||l.article.category===category.value)&&(!game.value||(l.article.games||[]).includes(game.value))&&(!q||[l.alt,l.article.title,l.article.summary].join(' ').toLowerCase().includes(q))));
  appendPage();
 }
 if('IntersectionObserver'in globalThis)observer=new IntersectionObserver(items=>{for(const item of items)if(item.isIntersecting){observer.unobserve(item.target);item.target._galleryLoad?.()}},{rootMargin:'200px'});
 let timer;search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(filter,180)});
 for(const field of [category,game,only])field.addEventListener('change',filter);
 const download=button('Descargar imágenes del filtro',async()=>{
  if(downloadController||!filtered.length)return;
  const items=filtered.slice(),bytes=items.reduce((n,x)=>n+Number(x.bytes||0),0);
  if(!confirm('Guardar '+items.length+' imágenes ('+(bytes/1e6).toFixed(1)+' MB) en este dispositivo?'))return;
  downloadController=new AbortController();download.disabled=true;progress.hidden=false;
  try{await offline.persist();await offline.download({articles:[],assets:items,fetchObject:(p,s)=>api.object(p,s),signal:downloadController.signal,onProgress:p=>{progress.max=p.total;progress.value=p.completed;status.textContent='Descarga '+p.completed+'/'+p.total}});status.textContent='Descarga completa'}catch(e){status.textContent=e.name==='AbortError'?'Descarga pausada':e.message}finally{downloadController=null;download.disabled=false;saved=new Set(await offline.keys('assets'));if(!disposed)filter()}
 },tools);
 button('Pausar',()=>downloadController?.abort(),tools);
 const ready=(async()=>{
  try{
   let data=manifest;
   if(!data){
    try{data={articles:await api.catalog(signal),assets:await api.assets(signal),relations:await api.relations(signal)};await offline.put('catalog','gallery11',data)}
    catch(e){data=await offline.get('catalog','gallery11');if(!data)throw e}
   }else await offline.put('catalog','gallery11',data);
   if(disposed)return;
   const arts=new Map(data.articles.map(a=>[a.slug,a])),assets=new Map(data.assets.map(a=>[a.sha256,{...a,links:[]}]));
   for(const r of data.relations){const x=assets.get(r.sha256),a=arts.get(r.slug);if(x&&a)x.links.push({article:a,alt:r.alt||''})}
   entries=[...assets.values()].filter(x=>x.links.length);
   saved=new Set(await offline.keys('assets'));
   function options(select,values,first){const o=node('option',first,select);o.value='';for(const v of [...new Set(values.filter(Boolean))].sort()){const opt=node('option',v,select);opt.value=v}}
   options(category,data.articles.map(a=>a.category),'Todas las categorías');
   options(game,data.articles.flatMap(a=>a.games||[]),'Todos los juegos');
   filter();
  }catch(e){if(!disposed)status.textContent='Galería no disponible: '+e.message}
 })();
 return {ready,destroy(){disposed=true;controller.abort();downloadController?.abort();observer?.disconnect();clearTimeout(timer);if(dlg.open)dlg.close();for(const u of urls)URL.revokeObjectURL(u);urls.clear();root.replaceChildren()}};
}
