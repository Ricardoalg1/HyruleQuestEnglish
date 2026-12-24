import {WikiAPI} from '/wiki-api11.mjs';
import {WikiOffline} from '/wiki-offline11.mjs';

const SUPABASE_URL='https://gfuhbsorsvhbilijkixu.supabase.co';
const SUPABASE_KEY='sb_publishable_ihQdYzbQmVZJra8vuxpFJQ_qoZQP0lp';
const api=new WikiAPI({url:SUPABASE_URL,publishableKey:SUPABASE_KEY});
const offline=new WikiOffline();
const $=id=>document.getElementById(id);
const node=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;if(parent)parent.append(n);return n};
const button=(text,fn,parent,cls)=>{const b=node('button',text,parent,cls);b.type='button';b.onclick=fn;return b};
const downIcon=()=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 19h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function iconButton(label,fn,parent,cls='icon-btn11'){const b=button('',fn,parent,cls);b.innerHTML=downIcon();b.title=label;b.setAttribute('aria-label',label);return b}
function allBranchArticles(branches){return [...branches.values()].flat()}
let downloadDialog=null,downloadTitle=null,downloadText=null,downloadProgress=null,downloadStart=null,downloadCancel=null,downloadItemsPending=[],downloadLabel='';
function ensureDownloadDialog(){
 if(downloadDialog)return;
 downloadDialog=node('dialog',null,document.body,'download-dialog11');
 const card=node('section',null,downloadDialog,'download-card11');
 const head=node('div',null,card,'download-head11');
 downloadTitle=node('h3','Descargar offline',head);
 const close=button('×',()=>downloadDialog.close(),head,'download-close11');close.setAttribute('aria-label','Cerrar');
 downloadText=node('p','',card,'download-copy11');
 downloadProgress=node('progress',null,card,'download-progress11');downloadProgress.max=1;downloadProgress.value=0;downloadProgress.hidden=true;
 const actions=node('div',null,card,'download-actions11');
 downloadCancel=button('Cancelar',()=>{if(bulkController)bulkController.abort();else downloadDialog.close()},actions,'secondary');
 downloadStart=button('Descargar',()=>startDialogDownload(),actions,'primary');
}
function openDownloadDialog(items,label='Artículos'){
 ensureDownloadDialog();
 downloadItemsPending=items.filter(x=>!offlineSlugs.has(x.slug));downloadLabel=label;
 const bytes=downloadItemsPending.reduce((n,x)=>n+Number(x.body_bytes||0),0);
 downloadTitle.textContent='Guardar '+label+' offline';
 downloadText.textContent=downloadItemsPending.length?downloadItemsPending.length+' artículos · '+(bytes/1024/1024).toFixed(1)+' MB comprimidos':'Todo este contenido ya está descargado.';
 downloadProgress.hidden=true;downloadProgress.value=0;downloadProgress.max=Math.max(1,downloadItemsPending.length);
 downloadStart.disabled=!downloadItemsPending.length;downloadStart.textContent='Descargar';
 downloadCancel.textContent='Cancelar';
 downloadDialog.showModal();
}
async function startDialogDownload(){
 if(bulkController||!downloadItemsPending.length)return;
 const items=[...downloadItemsPending];
 bulkController=new AbortController();
 downloadStart.disabled=true;downloadCancel.textContent='Pausar';downloadProgress.hidden=false;downloadProgress.max=items.length;downloadProgress.value=0;
 try{
  await offline.persist();
  await offline.download({articles:items,assets:[],fetchObject:(p,s)=>api.object(p,s),signal:bulkController.signal,onProgress:p=>{downloadProgress.value=p.completed;downloadText.textContent='Descargando '+p.completed+' de '+p.total+' · '+downloadLabel}});
  offlineSlugs=new Set(await offline.keys('articles'));
  downloadText.textContent='Descarga completada · '+items.length+' artículos disponibles offline';
  downloadCancel.textContent='Cerrar';downloadCancel.onclick=()=>downloadDialog.close();
  renderStats();applyFilter();
 }catch(e){
  offlineSlugs=new Set(await offline.keys('articles'));renderStats();applyFilter();
  downloadText.textContent=e.name==='AbortError'?'Descarga pausada.':'Error: '+e.message;
  downloadCancel.textContent='Cerrar';downloadCancel.onclick=()=>downloadDialog.close();
 }finally{bulkController=null;downloadStart.disabled=false}
}
const safeUrl=x=>{try{const u=new URL(x,location.href);return /^https?:$/.test(u.protocol)?u.href:null}catch{return null}};
const textOf=x=>{
 if(x==null)return '';
 if(typeof x==='string'||typeof x==='number'||typeof x==='boolean')return String(x);
 if(Array.isArray(x))return x.map(textOf).filter(Boolean).join(' ');
 if(typeof x==='object')return textOf(x.text??x.value??x.title??x.label??x.name??x.content??'');
 return '';
};

const embedded=new URLSearchParams(location.search).get('embedded')==='1';
if(embedded){document.documentElement.classList.add('embedded');document.body?.classList.add('embedded-mode')}

const els={
 search:$('wikiSearch'),category:$('categoryFilter'),game:$('gameFilter'),offlineOnly:$('offlineOnly'),
 welcome:$('welcome'),catalog:$('articleCatalog'),article:$('articleView'),gallery:$('galleryView'),
 title:$('articleTitle'),summary:$('articleSummary'),tags:$('articleTags'),body:$('articleBody'),source:$('articleSource'),
 status:$('articleStatus'),download:$('downloadArticle'),remove:$('removeArticle'),
 bulk:$('downloadFilter'),pause:$('pauseDownload'),progress:$('bulkProgress'),bulkStatus:$('bulkStatus'),
 stats:$('catalogStats'),dialog:$('storageDialog'),storageInfo:$('storageInfo')
};
let catalog=[],filtered=[],offlineSlugs=new Set(),current=null,bulkController=null,galleryHandle=null,aliases=new Map();

function setNet(){const online=navigator.onLine;$('netState').textContent=online?'Online':'Offline';$('netState').dataset.online=String(online)}
addEventListener('online',()=>{setNet();loadCatalog(true)});addEventListener('offline',setNet);setNet();

function fillSelect(select,values,label){
 select.replaceChildren();const first=node('option',label,select);first.value='';
 for(const v of [...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'es'))){const o=node('option',v,select);o.value=v}
}
function downloadState160(b,done,name){
 b.innerHTML=done?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':downIcon();
 b.title=(done?'Disponible sin conexión · ':'Descargar ')+name;
 b.setAttribute('aria-label',b.title);b.classList.toggle('saved160',done);b.disabled=done;
}
function syncDownload160(){
 if(!current)return;
 const done=offlineSlugs.has(current.slug);
 downloadState160(els.download,done,current.title);els.remove.hidden=!done;
}
function atlas160(){return embedded && window.parent.Atlas160 || window.Atlas160}
function renderStats(){
 syncDownload160();
 els.stats.replaceChildren();
 for(const [n,v] of [['Artículos',catalog.length],['Offline',offlineSlugs.size],['Categorías',new Set(catalog.map(x=>x.category)).size]]){
  const s=node('div',null,els.stats,'stat');node('strong',v,s);s.append(' '+n);
 }
}
function matches(a,q){
 if(!q)return true;
 const hay=[a.title,a.summary,a.slug,a.category,a.branch,...(a.games||[])].join(' ').toLowerCase();
 return hay.includes(q)||aliases.get(q)===a.slug;
}
function applyFilter(){
 const q=els.search.value.trim().toLowerCase(),cat=els.category.value,game=els.game.value;
 filtered=catalog.filter(a=>(!cat||a.category===cat)&&(!game||(a.games||[]).includes(game))&&(!els.offlineOnly.checked||offlineSlugs.has(a.slug))&&matches(a,q));
 if(q){
  const rank=a=>a.title.toLowerCase()===q?0:a.title.toLowerCase().startsWith(q)?1:a.title.toLowerCase().includes(q)?2:3;
  filtered.sort((a,b)=>rank(a)-rank(b));
 }
 renderCatalog();els.bulkStatus.textContent=filtered.length+' artículos visibles';
}

/* Non-blocking progressive category batches: abandon stale renders when filters change. */
let catalogBuild11=0,articleJob11=0;
function staggerGroups11(entries,parent,create,isCurrent){
 let pos=0;
 const step=()=>{
  if(!isCurrent()||!parent.isConnected)return;
  const end=Math.min(entries.length,pos+3);
  for(;pos<end;pos++){
   const card=create(entries[pos],pos);
   if(card){
    card.classList.add('wiki-reveal-pending11');
    requestAnimationFrame(()=>{if(card.isConnected)card.classList.add('wiki-reveal-visible11')});
   }
  }
  if(pos<entries.length)requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}
function outerLoading11(){
 let doc=document;
 try{
  let win=window;
  while(win.parent!==win&&win.parent.document?.body){win=win.parent;doc=win.document}
 }catch{}
 let overlay=doc.getElementById('hyrule-article-loading-host11');
 if(!overlay){
  const style=doc.createElement('style');
  style.textContent='.hyrule-article-loading-host11{position:fixed;z-index:2147483600;inset:0;display:grid;place-items:center;background:rgba(5,15,12,.66);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);color:#f5ead2;font:600 17px system-ui,sans-serif}.hyrule-article-loading-host11[hidden]{display:none!important}.hyrule-article-loading-box11{display:grid;gap:10px;justify-items:center;text-align:center;padding:30px 35px;background:#172c24;border:1px solid #bda56e;border-radius:20px;box-shadow:0 24px 65px #0009;max-width:calc(100vw - 32px)}.hyrule-article-loading-wheel11{width:43px;height:43px;border:3px solid #d6b56c44;border-top-color:#d6b56c;border-radius:50%;animation:hyrule-article-spin11 .8s linear infinite}@keyframes hyrule-article-spin11{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.hyrule-article-loading-wheel11{animation-duration:2s}}';
  doc.head.append(style);
  overlay=doc.createElement('div');overlay.id='hyrule-article-loading-host11';
  overlay.className='hyrule-article-loading-host11';overlay.hidden=true;
  overlay.setAttribute('role','status');overlay.setAttribute('aria-live','polite');
  const box=doc.createElement('section');box.className='hyrule-article-loading-box11';overlay.append(box);
  const wheel=doc.createElement('div');wheel.className='hyrule-article-loading-wheel11';box.append(wheel);
  const label=doc.createElement('strong');box.append(label);
  const note=doc.createElement('small');note.textContent='Preparando la lectura';box.append(note);
  doc.body.append(overlay);
 }
 return overlay;
}
function setArticleLoading11(message,active,job){
 const overlay=outerLoading11();
 if(active){overlay.querySelector('strong').textContent=message||'Abriendo artículo…';overlay.dataset.job=String(job);overlay.hidden=false}
 else if(overlay.dataset.job===String(job))overlay.hidden=true;
}

const icons158={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 art:'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M17 8h.01',
 arrow:'M20 12H4m7-7-7 7 7 7', list:'M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2',
 sword:'M7 17 20 4l-1 6-9 9M5 14l6 6M3 21l5-5',
 map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
 gem:'M7 4h10l5 6-10 11L2 10zM2 10h20M8 10l4 11 4-11-4-6z',
 shield:'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3zM12 7v9M8 11h8',
 person:'M4 21v-2a8 7 0 0 1 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 leaf:'M3 21 16 8M6 18C-2 7 13 5 21 3c-1 13-4 18-15 15Z',
 paw:'M9 12q3-4 6 0l3 5q1 5-6 3-7 2-6-3z M3 8v2m5-6v2m8-2v2m5 2v2',
 shrine:'M2 9l10-6 10 6H2zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 more:'M6 9l6 6 6-6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 filter:'M3 6h18M6 12h12m-9 6h6'
};
function symbol158(type){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.classList.add('glyph158',type);
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',icons158[type]);svg.append(path);
 return svg;
}
function categoryIcon158(cat){
 const types=[[/Armas/,'sword'],[/Bestiario|Fauna/,'paw'],[/Flora|Gastro/,'leaf'],[/Personajes|Pueblos/,'person'],[/Lugares|Geograf/,'map'],[/Santuar/,'shrine'],[/Música/,'music'],[/Protección|Misiones/,'shield'],[/Objetos|Magia/,'gem']];
 return symbol158(types.find(([test])=>test.test(cat))?.[1]||'book');
}
function clean158(text){
 return String(text||'').replace(/\[\s*(?:\d+|name references? needed|citation needed)\s*\]/gi,'').replace(/\s+([,.'’!?:;)])/g,'$1').replace(/\(\s+/g,'(').replace(/\s+/g,' ').trim();
}
function summary158(text){
 const clean=clean158(text);
 if(/^(Editor warning|NewPP|Not to be confused|For terminology|This is a viable|This article|File:|Please see|Retrieved from|This page)/i.test(clean))return '';
 const sentences=clean.match(/^.{20,240}?[.!?](?=\s|$)/);
 return sentences?.[0] || (clean.length<180 && /[.!?]$/.test(clean)?clean:'');
}
let indexScroll158=0, indexTrigger158=null, watch158=null;
function tabs158(gallery){
 for(const [id,selected] of [['articlesTab',!gallery],['galleryTab',gallery]]){
  $(id).setAttribute('aria-selected',String(selected));$(id).classList.toggle('active',selected);
 }
}
function resetArticle158(){
 setArticleLoading11('',false,articleJob11);++articleJob11;watch158?.disconnect();
 document.body.classList.remove('article-open11');
 current=null;els.article.hidden=true;els.welcome.hidden=true;
 for(const url of articleObjectUrls)URL.revokeObjectURL(url);
 articleObjectUrls.clear();els.body.replaceChildren();
}
function stripSlug158(){
 const url=new URL(location.href);url.searchParams.delete('article');
 history.replaceState(null,'',url);
}
function restoreIndex158(){
 resetArticle158();showArticles();
 requestAnimationFrame(()=>{
  if(current)return;
  scrollTo({top:indexScroll158,behavior:'instant'});
  if(indexTrigger158?.isConnected)indexTrigger158.focus({preventScroll:true});
 });
}
window.backToWikiIndex158=()=>{
 if(!current)return false;
 if(history.state?.article158)history.back();
 else{stripSlug158();restoreIndex158()}
 return true;
};
if('scrollRestoration' in history)history.scrollRestoration='manual';
$('returnIndex158').onclick=window.backToWikiIndex158;
document.querySelector('.brand').addEventListener('click',e=>{if(current){e.preventDefault();window.backToWikiIndex158()}});
for(const [id,type] of [['articlesTab','book'],['galleryTab','art'],['returnIndex158','arrow'],['filters158','filter']])$(id).prepend(symbol158(type));
document.querySelector('.find158').prepend(symbol158('search'));
document.addEventListener('keydown',event=>{
 if(!current || !['Delete','Backspace'].includes(event.key)||event.defaultPrevented||event.repeat||event.altKey||event.metaKey||event.ctrlKey||event.target.closest('input,textarea,select,[contenteditable=true]')||document.querySelector('dialog[open]'))return;
 event.preventDefault();window.backToWikiIndex158();
});
function buildContents158(main){
 watch158?.disconnect();
 const headings=[...main.querySelectorAll('h2,h3,h4')].filter(h=>h.textContent.trim());
 let side=$('sections158');side.replaceChildren();side.hidden=!headings.length;
 document.body.classList.toggle('no-sections158',!headings.length);
 if(!headings.length)return;
 const menu=node('details',null,side,'article-toc11');
 menu.open=innerWidth>=700;
 const title=node('summary','En este artículo',menu);title.prepend(symbol158('list'));title.append(symbol158('more'));
 const list=node('ol',null,menu);
 const active=h=>{
  if(!h)return;
  side.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const entry=links.get(h);entry.setAttribute('aria-current','location');
  if(menu.open && innerWidth>=700){
   const r=entry.getBoundingClientRect(),bounds=list.getBoundingClientRect();
   if(r.top<bounds.top||r.bottom>bounds.bottom)list.scrollTop+=r.top-bounds.top-24;
  }
 };
 const links=new Map();
 for(const h of headings){
  const li=node('li',null,list);const link=node('a',h.textContent.trim(),li);
  link.href='#'+h.id;links.set(h,link);
  link.onclick=e=>{
   e.preventDefault();if(innerWidth<700)menu.open=false;active(h);
   h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
 }
 watch158=new IntersectionObserver(events=>{
  const first=events.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
  if(first)active(first.target);
 },{rootMargin:'-12% 0px -56% 0px'});
 headings.forEach(h=>watch158.observe(h));
}

function groupArticles(list){
 const map=new Map();
 for(const a of list){
  const c=String(a.category||'Enciclopedia');
  const b=String(a.branch||'General');
  if(!map.has(c))map.set(c,new Map());
  if(!map.get(c).has(b))map.get(c).set(b,[]);
  map.get(c).get(b).push(a);
 }
 return [...map.entries()].sort(([a],[b])=>a.localeCompare(b,'es'));
}

const countBranches=branches=>[...branches.values()].reduce((n,x)=>n+x.length,0);

function renderBranches(branches,parent,initial=20){
 const sorted=[...branches.entries()].sort(([a],[b])=>String(a).localeCompare(String(b),'es'));
 let branchCursor=0;
 const appendBranch=()=>{
  if(!parent.isConnected||branchCursor>=sorted.length)return;
  const [branch,arts]=sorted[branchCursor++];
  const box=node('section',null,parent,'catalog-branch wiki-reveal-pending11');
  requestAnimationFrame(()=>box.classList.add('wiki-reveal-visible11'));
  if(branch!=='General')node('h4',branch,box);
  const list=node('div',null,box,'catalog-links');
  let shown=0,drawing=false;
  const more=button('',()=>add(initial),box,'catalog-more');
  function add(n=initial){
   if(drawing)return;
   const end=Math.min(shown+n,arts.length);
   drawing=true;more.hidden=true;
   const chunk=()=>{
    if(!list.isConnected)return;
    const limit=Math.min(end,shown+5);
    for(;shown<limit;shown++){
     const a=arts[shown];
     const b=button((offlineSlugs.has(a.slug)?'✓ ':'')+a.title,()=>openArticle(a.slug),list,'catalog-link wiki-reveal-pending11');
     b.dataset.slug=a.slug;
     requestAnimationFrame(()=>{if(b.isConnected)b.classList.add('wiki-reveal-visible11')});
    }
    if(shown<end)requestAnimationFrame(chunk);
    else{
     drawing=false;more.hidden=shown>=arts.length;
     more.textContent='Mostrar '+Math.min(initial,arts.length-shown)+' más';
    }
   };
   requestAnimationFrame(chunk);
  }
  add(initial);
  if(branchCursor<sorted.length)requestAnimationFrame(appendBranch);
 };
 requestAnimationFrame(appendBranch);
}

function renderCatalog(){
 ++catalogBuild11;
 els.catalog.hidden=!!current||!els.gallery.hidden;
 els.catalog.replaceChildren();

 const head=node('div',null,els.catalog,'catalog-title');
 node('h3',els.search.value.trim()?'Resultados':'Índice de artículos',head);
 node('span',filtered.length+' artículos',head,'catalog-count');

 if(!filtered.length){
  node('p','No hay artículos para este filtro.',els.catalog,'empty');
  return;
 }

 if(els.search.value.trim()){
  const list=node('div',null,els.catalog,'search-results');
  let shown=0;
  const more=button('Mostrar más resultados',()=>draw(),els.catalog,'catalog-more');
  function draw(){
   const end=Math.min(shown+60,filtered.length);
   for(;shown<end;shown++){
    const a=filtered[shown];
    const card=button('',()=>openArticle(a.slug),list,'search-card');
    node('strong',(offlineSlugs.has(a.slug)?'✓ ':'')+a.title,card);
    card.dataset.slug=a.slug;card.prepend(categoryIcon158(a.category));
    node('small',[a.category,a.branch].filter(Boolean).join(' · '),card);
   }
   more.hidden=shown>=filtered.length;
  }
  draw();
  return;
 }

 const build=++catalogBuild11;
 staggerGroups11(groupArticles(filtered),els.catalog,([cat,branches])=>{
  const d=node('details',null,els.catalog,'catalog-group');
  const summary=node('summary',null,d);
  summary.append(categoryIcon158(cat));
  const label=node('span',cat,summary,'summary-label11');
  node('small',countBranches(branches).toLocaleString('es-CO')+' artículos',label);
  summary.append(symbol158('more'));
  const download160=iconButton('Descargar '+cat+' offline',e=>{e.stopPropagation();openDownloadDialog(allBranchArticles(branches),cat)},summary,'section-download11');
  if(allBranchArticles(branches).every(a=>offlineSlugs.has(a.slug)))downloadState160(download160,true,cat);
  const body=node('div',null,d,'catalog-group-body');
  const draw=()=>{if(body.dataset.ready)return;body.dataset.ready='1';renderBranches(branches,body,20)};
  d.addEventListener('toggle',()=>{if(d.open)draw()});
  return d;
 },()=>build===catalogBuild11);
}

els.search.addEventListener('input',applyFilter);els.category.addEventListener('change',applyFilter);els.game.addEventListener('change',applyFilter);els.offlineOnly.addEventListener('change',applyFilter);

function bridge(){try{return window.parent!==window?window.parent.HYRULE_WORD_LOOKUP11:null}catch{return null}}
function appendInteractiveText(parent,text,context){
 const value=clean158(text);
 const atlas=atlas160(),chunks=atlas.split(value);
 if(chunks.length>1||embedded && window.parent.World157 && bridge()?.open){
  chunks.forEach((chunk,i)=>{
   if(!chunk)return;
   if(i%2){
    const b=button(chunk,e=>{e.stopPropagation();atlas.open(chunk)},parent,'word11 mapWord160');
    b.title='Ir al mapa de '+chunk;
   }else if(embedded&&window.parent.World157&&bridge()?.open){
    for(const word of window.parent.World157.parts(chunk)){
     if(/^[A-Za-z]/.test(word)){
      const b=button(word,e=>{e.stopPropagation();bridge().open(word,context||value)},parent,'word11');
      b.title='Ver significado';
     }else if(word)parent.append(document.createTextNode(word));
    }
   }else parent.append(document.createTextNode(chunk));
  });
  return;
 }
 const re=/([A-Za-z]+(?:['’][A-Za-z]+)*)/g;let last=0,m,b=bridge();
 while((m=re.exec(value))){if(m.index>last)parent.append(document.createTextNode(value.slice(last,m.index)));const w=m[0];if(b?.open){const x=node('button',w,parent,'word11');x.type='button';x.onclick=e=>{e.stopPropagation();b.open(w,context||value)};x.title='Ver significado'}else parent.append(document.createTextNode(w));last=re.lastIndex}
 if(last<value.length)parent.append(document.createTextNode(value.slice(last)));
}
function renderTextBlock(tag,text,parent,context,cls,interactive=true){const n=node(tag,null,parent,cls);if(interactive)appendInteractiveText(n,text,context);else n.textContent=String(text??'');return n}

const articleObjectUrls=new Set();
const seenStandaloneMedia11=new Set();
function imageKey11(x){return String(x?.sha256||x?.source_url||x?.file_page||'').trim()}
function articleTableImage11(image,cell,kind='item'){
 if(!image)return;
 const img=node('img',null,cell,'article-cell-icon11 article-cell-icon-'+kind+'11');
 img.loading='lazy';img.decoding='async';img.alt=image.alt||'';
 resolveArticleImage(image).then(res=>{if(res)img.src=res.url;else img.remove()}).catch(()=>img.remove());
 img.onerror=()=>img.remove();
}
function imageLabel(img,meta){
 const alt=String(img?.alt||'').trim();
 if(alt && !/^icon$/i.test(alt))return alt;
 const raw=String(img?.file_page||img?.source_url||'').split('/').pop()||meta?.title||'Imagen';
 try{return decodeURIComponent(raw).replace(/^File:/i,'').replace(/\.(png|jpe?g|webp|gif|svg)$/i,'').replace(/_/g,' ').replace(/\+/g,' ')}catch{return raw}
}
async function resolveArticleImage(img){
 if(img?.sha256){
  try{
   const saved=await offline.get('assets',img.sha256).catch(()=>null);
   if(saved?.blob){const url=URL.createObjectURL(saved.blob);articleObjectUrls.add(url);return {url,local:true}}
   const [asset]=await api.assetsByHashes([img.sha256]);
   if(asset){
    const blob=await api.object(asset.object_path);
    const url=URL.createObjectURL(blob);articleObjectUrls.add(url);
    return {url,local:true};
   }
  }catch{}
 }
 const remote=safeUrl(img?.source_url);
 if(remote){
  const hit=await window.caches?.match(remote).catch(()=>null);
  if(hit){const url=URL.createObjectURL(await hit.blob());articleObjectUrls.add(url);return {url,local:true}}
  return {url:remote,local:false};
 }
 return null;
}
function openImageViewer(url,label){
 const dlg=node('dialog',null,document.body,'article-image-dialog11');
 const top=node('div',null,dlg,'article-image-dialog-head11');
 node('strong',label||'Imagen',top);
 const close=button('×',()=>dlg.close(),top,'g11-close');
 const big=node('img',null,dlg);big.src=url;big.alt=label||'Imagen';
 if(label)node('p',label,dlg,'article-image-caption11');
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});
 dlg.showModal();
}
function inlineFigureContainer(parent){
 const last=parent.lastElementChild;
 if(last?.classList?.contains('article-inline-gallery11'))return last;
 return node('div',null,parent,'article-inline-gallery11');
}
function renderInlineImages(images,parent,meta={},variant='figure'){
 const valid=(images||[]).filter(Boolean);
 if(!valid.length)return;
 const group=inlineFigureContainer(parent);
 for(const imageData of valid){
  const key=imageKey11(imageData);
  if(key&&seenStandaloneMedia11.has(key))continue;
  if(key)seenStandaloneMedia11.add(key);
  const card=node('figure',null,group,'article-inline-figure11 '+(variant==='table'?'table-image11':''));
  const media=node('button',null,card,'article-inline-image-btn11');media.type='button';
  const skeleton=node('span','',media,'article-image-skeleton11');
  const img=node('img',null,media);img.alt=imageLabel(imageData,meta);img.loading='lazy';
  const label=imageLabel(imageData,meta);
  if(label && !/^imagen$/i.test(label))node('figcaption',label,card);
  resolveArticleImage(imageData).then(res=>{
   if(!res){card.remove();return}
   img.src=res.url;media.onclick=()=>openImageViewer(res.url,label);
   img.onload=()=>{skeleton.remove();card.classList.add('loaded')};
   img.onerror=()=>{card.remove()};
  });
 }
}
function renderSequence(arr,parent,depth=0,context=''){
 let interactive=true;
 for(let i=0;i<arr.length;i++){
  const item=arr[i],next=arr[i+1];
  // MediaWiki exports both mobile (transposed) and desktop versions of some tables.
  // Render the wider table once, rather than duplicate the images and fields.
  if(item?.type==='table'&&next?.type==='table'&&
     Array.isArray(item.rows)&&Array.isArray(next.rows)&&
     (item.rows[0]?.length||0)<(next.rows[0]?.length||0)&&
     item.images?.length&&next.images?.length&&
     item.images.map(imageKey11).join('|')===next.images.map(imageKey11).join('|'))continue;
  const type=String(item?.type||item?.kind||item?.tag||'').toLowerCase();
  const text=textOf(item).trim();
  if(/heading|title|section/.test(type)&&/^References$/i.test(text))interactive=false;
  renderBlock(item,parent,depth+1,context,interactive);
 }
}
function isTechnicalWikiText(text=''){
 const t=String(text).replace(/\s+/g,' ').trim();
 if(!t)return false;
 return /^(NewPP limit report|Cached time:|Cache expiry:|Reduced expiry:|Complications:|CPU time usage:|Real time usage:|Preprocessor visited node count:|Revision size:|Post-expand include size:|Template argument size:|Highest expansion depth:|Expensive parser function count:|Unstrip recursion depth:|Unstrip post-expand size:|Lua time usage:|Lua memory usage:|Transclusion expansion time report)/i.test(t)
   || /Saved in parser cache with key/i.test(t)
   || /Transclusion expansion time report/i.test(t)
   || /Preprocessor visited node count/i.test(t);
}
function renderBlock(value,parent,depth=0,context='',interactive=true){
 if(value==null||depth>10)return;
 if(typeof value==='string'||typeof value==='number'){const t=String(value).trim();if(t)renderTextBlock('p',t,parent,context||t,undefined,interactive);return}
 if(Array.isArray(value)){renderSequence(value,parent,depth,context);return}
 if(typeof value!=='object')return;
 const type=String(value.type||value.kind||value.tag||'').toLowerCase(),text=textOf(value);
 if(type==='source')return;
 if(isTechnicalWikiText(text))return;
 if(/heading|title|section/.test(type)){const level=Math.min(4,Math.max(2,Number(value.level)||3));renderTextBlock('h'+level,text.replace(/\(s\)/g,'s'),parent,text,undefined,interactive);return}
 if(/quote/.test(type)){renderTextBlock('blockquote',text,parent,text,undefined,interactive);return}
 if(/code|pre/.test(type)){node('pre',text,parent);return}
 if(/list/.test(type)||Array.isArray(value.items)){const list=node(value.ordered?'ol':'ul',null,parent);for(const item of value.items||[]){const li=node('li',null,list);if(interactive)appendInteractiveText(li,textOf(item),textOf(item));else li.textContent=textOf(item)}return}
 if(/figure|image|gallery|media/.test(type)){renderInlineImages(value.images||[value],parent,{title:context},type);return}
 if(/table/.test(type)&&Array.isArray(value.rows)){
  const wrap=node('div',null,parent,'article-table-wrap11');
  if(value.caption)node('div',value.caption,wrap,'article-table-caption11');
  const table=node('table',null,wrap);
  const images=value.images||[],rows=value.rows;
  const header=(rows[0]||[]).map(textOf);
  const isInventory=header.length>=3 && /^item$/i.test(header[0]||'');
  const isRegionTable=images.some(im=>/United Kingdom|Japan|Republic|Canada|Latin America|Netherlands/i.test(im.alt||''))&&rows.slice(0,2).some(row=>row.some(cell=>/language/i.test(textOf(cell))));
  rows.forEach((row,rowIndex)=>{
   const tr=node('tr',null,table);
   (Array.isArray(row)?row:Object.values(row||{})).forEach((cell,colIndex)=>{
    const tag=cell?.header?'th':'td',td=node(tag,null,tr);
    if(cell?.rowspan)td.rowSpan=Number(cell.rowspan)||1;
    if(cell?.colspan)td.colSpan=Number(cell.colspan)||1;
    if(rowIndex>0&&isInventory&&colIndex===0){
      articleTableImage11(images[(rowIndex-1)*2],td);
    }
    if(rowIndex>0&&isInventory&&colIndex===1){
      articleTableImage11(images[(rowIndex-1)*2+1],td,'currency');
    }
    if(rowIndex>1&&isRegionTable&&colIndex===0){
      const text=String(textOf(cell)||'');
      images.filter(im=>im.alt&&text.includes(im.alt)).forEach(im=>articleTableImage11(im,td,'flag'));
    }
    if(interactive)appendInteractiveText(td,textOf(cell),textOf(cell));else td.append(document.createTextNode(textOf(cell)));
   });
  });
  return;
 }
 if(text&&['paragraph','text','description','note','infobox'].some(k=>type.includes(k))){renderTextBlock('p',text,parent,text,undefined,interactive);return}
 const children=value.children??value.blocks??value.sections;
 if(children){renderBlock(children,parent,depth+1,context,interactive);return}
 if(text){renderTextBlock('p',text,parent,text,undefined,interactive);return}
 for(const [k,v] of Object.entries(value)){if(['slug','source_url','license','content_hash','approved','body_path','body_sha256','license_evidence','license_links','history_links','original_file'].includes(k))continue;if(v&&typeof v==='object')renderBlock(v,parent,depth+1,context,interactive)}
}

function slugId11(text){return 'sec-'+String(text||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)}
function splitArticleContent11(content,title){
 const clean=(content||[]).filter(v=>!(v?.type==='source')&&!isTechnicalWikiText(textOf(v))&&!/^(?:Editor warning|For terminology in other regions|Not to be confused with ,)/i.test(textOf(v)));
 const titleIndex=clean.findIndex(v=>/heading|title|section/i.test(String(v?.type||''))&&textOf(v).trim().toLowerCase()===String(title||'').trim().toLowerCase());
 if(titleIndex<0)return {infobox:[],main:clean};
 const metaHead=/^(?:other appearance\(s\)|title\(s\)|main appearance\(s\)|appearance\(s\)|race|gender|era\(s\)|use\(s\)|type|location|owner|cost|price|stock|model|game|games|species|affiliation|occupation)$/i;
 const sectionHead=/^(biography|location and uses|trivia|nomenclature|gallery|see also|references|history|overview|description|gameplay|breath of the wild|tears of the kingdom|ocarina of time|major.?s mask|twilight princess|skyward sword|the adventure of link)$/i;
 let end=titleIndex+1,seenField=false,fieldOpen=false,seenValue=false;
 for(let i=titleIndex+1;i<clean.length;i++){
  const v=clean[i],type=String(v?.type||'').toLowerCase(),text=textOf(v).trim();
  if(/heading|title|section/.test(type)){
   if(sectionHead.test(text))break;
   if(metaHead.test(text)){seenField=true;fieldOpen=true;seenValue=false;end=i+1;continue}
   if(seenField)break;
   end=i+1;continue;
  }
  if(/figure|image|gallery|media/.test(type)){end=i+1;continue}
  if(/list/.test(type)){end=i+1;fieldOpen=false;seenValue=true;continue}
  if(type==='paragraph'||type==='text'||type==='description'||type==='note'||!type){
   if(!text){end=i+1;continue}
   if(!seenField){if(text.length>95)break;end=i+1;continue}
   if(fieldOpen&&!seenValue){end=i+1;seenValue=true;fieldOpen=false;continue}
   break;
  }
  end=i+1;
 }
 const infobox=clean.slice(titleIndex+1,end);
 // Short blocks before the infobox title are often disambiguation notes.
 const lead=clean.slice(0,titleIndex).filter(v=>v.type==='paragraph' && textOf(v).length>80 && summary158(textOf(v)));
 const main=[...lead,...clean.slice(end)].filter(v=>!/^\[\s*\d+\s*\]$/.test(textOf(v).trim()));
 return {infobox,main};
}
function assignHeadingIds11(parent){
 const seen=new Map();
 for(const h of parent.querySelectorAll('h2,h3,h4')){
  const base=slugId11(h.textContent)||'section',n=(seen.get(base)||0)+1;seen.set(base,n);h.id=n===1?base:base+'-'+n;
 }
}
function renderArticleData(data,meta){
 seenStandaloneMedia11.clear();
 els.body.replaceChildren();
 const content=Array.isArray(data?.content)?data.content:(data?.content?[data.content]:[]);
 if(content.length){
  const split=splitArticleContent11(content,data?.title||meta?.title||'');
  const botw=split.main.findIndex(b=>b.type==='heading' && textOf(b)==='Breath of the Wild');
  const isIntro=b=>b.type==='paragraph' && textOf(b).length>=60 && summary158(textOf(b)) && textOf(b).toLowerCase().includes(meta.title.toLowerCase());
  const excerpt=(botw>=0 && split.main.slice(botw+1,botw+6).find(isIntro))||split.main.find(isIntro);
  if(excerpt || els.summary.textContent){
   const summary=excerpt?summary158(textOf(excerpt)):els.summary.textContent;
   els.summary.replaceChildren();appendInteractiveText(els.summary,summary,summary);
  }
  const layout=node('div',null,els.body,'article-content-layout11');
  const main=node('div',null,layout,'article-main11');
  if(split.infobox.length){
   const aside=node('details',null,layout,'article-infobox11');
   aside.open=els.body.clientWidth>690;
   node('summary','Ficha de '+(meta?.title||data?.title||'Hyrule'),aside,'article-infobox-title11');
   renderBlock(split.infobox,aside,0,data?.title||meta?.title||'',true);
  }

  renderBlock(split.main,main,0,data?.title||meta?.title||'');
  assignHeadingIds11(main);
  buildContents158(main);
 }else{
  const fallback=data?.body??data?.sections??data?.paragraphs??data?.text;
  if(fallback)renderBlock(fallback,els.body,0,data?.title||'');
  else node('p','El artículo no contiene bloques de texto compatibles.',els.body)
 }
}
async function getArticle(meta){
 const local=await offline.read(meta.slug);if(local)return {data:local,offline:true};
 if(!navigator.onLine)throw Error('Este artículo no está descargado en este dispositivo.');
 return {data:await api.article(meta),offline:false};
}
async function showPortrait158(meta,job){
 const box=$('portrait158');box.hidden=true;box.replaceChildren();
 const ref=window.WIKI_ART158?.[meta.slug];
 if(!ref)return;
 try{
  const img=/^[a-f0-9]{64}$/.test(ref)?{sha256:ref}:{source_url:'https://cdn.wikimg.net/en/zeldawiki/images/'+ref};
  const result=await resolveArticleImage(img);
  if(!result || articleJob11!==job)return;
  const photo=new Image();photo.alt=meta.title;photo.src=result.url;
  await photo.decode();
  if(articleJob11!==job)return;
  box.append(photo);box.hidden=false;
  box.setAttribute('aria-label','Ampliar imagen de '+meta.title);
  box.onclick=()=>openImageViewer(result.url,meta.title);
 }catch{/* The article remains readable without a network image. */}
}
async function openArticle(slug,push=true){
 const meta=catalog.find(x=>x.slug===slug);if(!meta)return;
 if(!current){indexScroll158=scrollY;indexTrigger158=document.activeElement}
 const job=++articleJob11;
 const wasOpen=!!current;
 if(push){
  const u=new URL(location.href);u.searchParams.set('article',slug);
  if(wasOpen)history.replaceState(history.state,'',u);
  else history.pushState({article158:true},'',u);
 }
 watch158?.disconnect();$('sections158').hidden=true;
 document.body.classList.remove('no-sections158');
 scrollTo({top:0,behavior:'instant'});tabs158(false);
 setArticleLoading11('Abriendo '+meta.title+'…',true,job);
 for(const url of articleObjectUrls)URL.revokeObjectURL(url);articleObjectUrls.clear();
 current=meta;document.body.classList.add('article-open11');
 syncDownload160();
 document.getElementById('toMap160')?.remove();
 if(atlas160().find(meta.title).length){
  const map=button('⌖ Ir al mapa',()=>atlas160().open(meta.title),els.download.parentElement,'toMap160');
  map.id='toMap160';els.download.before(map);
 }
 if(embedded && window.frameElement?.getBoundingClientRect().top<65)
  window.frameElement.scrollIntoView({block:'start',behavior:'instant'});
 void showPortrait158(meta,job);
 els.welcome.hidden=true;els.catalog.hidden=true;els.gallery.hidden=true;els.article.hidden=false;
 $('articlesTab').classList.add('active');$('galleryTab').classList.remove('active');
 els.title.textContent=meta.title;els.summary.textContent=summary158(meta.summary);els.tags.replaceChildren();
 const games=meta.games||[];
 for(const x of [...new Set([meta.category,meta.branch,games.includes('Breath of the Wild')?'Breath of the Wild':games[0]].filter(Boolean))])node('span',x,els.tags,'tag');
 if(games.length>1){
  const rest=node('details',null,els.tags,'games158');
  node('summary','Otros juegos ('+(games.length-1)+')',rest);
  node('p',games.filter(g=>g!==(games.includes('Breath of the Wild')?'Breath of the Wild':games[0])).join(' · '),rest);
 }
 els.body.replaceChildren();els.status.textContent='Cargando artículo…';els.download.disabled=true;
 try{const out=await getArticle(meta);if(job!==articleJob11)return;renderArticleData(out.data,meta);els.status.textContent=out.offline?'Disponible offline':'Leído desde la nube · no requiere descarga';}
 catch(e){if(job!==articleJob11)return;els.status.textContent=e.message;node('p',e.message,els.body)}
 finally{setArticleLoading11('',false,job)}
 if(job!==articleJob11)return;
 syncDownload160();
 els.source.replaceChildren();node('strong','Fuente y licencia: ',els.source);const url=safeUrl(meta.source_url);if(url){const a=node('a',meta.source_url,els.source);a.href=url;a.target='_blank';a.rel='noopener noreferrer'}else els.source.append(meta.source_url||'Fuente no disponible');node('p',meta.license||'Licencia no indicada',els.source);
}
addEventListener('popstate',()=>{
 const slug=new URLSearchParams(location.search).get('article');
 if(slug)openArticle(slug,false);else restoreIndex158();
});

els.download.onclick=async()=>{
 if(!current||offlineSlugs.has(current.slug))return;const target=current;els.status.textContent='Guardando para uso offline…';els.download.disabled=true;
 try{await offline.persist();await offline.download({articles:[target],assets:[],fetchObject:(p,s)=>api.object(p,s)});offlineSlugs.add(target.slug);if(current===target)els.status.textContent='Guardado offline';renderStats();applyFilter()}
 catch(e){els.status.textContent='No se pudo guardar: '+e.message}finally{syncDownload160()}
};
els.remove.onclick=async()=>{if(!current)return;const target=current;await offline.remove('articles',target.slug);offlineSlugs.delete(target.slug);if(current===target)els.status.textContent='Copia offline eliminada';renderStats();applyFilter()};

els.bulk.onclick=()=>{if(!filtered.length)return;openDownloadDialog(filtered,'artículos visibles')};

els.pause.onclick=()=>bulkController?.abort();

$('storageBtn').onclick=async()=>{const est=await offline.estimate(),keys=await offline.keys('articles');els.storageInfo.replaceChildren();node('p',keys.length+' artículos descargados.',els.storageInfo);if(est.quota)node('p','Uso del navegador: '+((est.usage||0)/1024/1024).toFixed(1)+' MB de '+(est.quota/1024/1024).toFixed(0)+' MB.',els.storageInfo);els.dialog.showModal()};
$('clearOffline').onclick=async()=>{if(confirm('¿Eliminar todas las copias offline de la wiki?')){await offline.clear();offlineSlugs.clear();els.dialog.close();renderStats();applyFilter()}};
$('filters158').onclick=()=>{
 const expanded=document.body.classList.toggle('filters-open158');
 $('filters158').setAttribute('aria-expanded',String(expanded));
};
function showArticles(){
 els.gallery.hidden=true;
 els.article.hidden=!current;els.welcome.hidden=true;els.catalog.hidden=!!current;
 tabs158(false);
}
$('articlesTab').onclick=()=>{
 if(!window.backToWikiIndex158())showArticles();
};
$('galleryTab').onclick=async()=>{
 if(current)stripSlug158();
 resetArticle158();tabs158(true);
 document.body.classList.remove('article-open11');current=null;els.article.hidden=true;els.welcome.hidden=true;els.catalog.hidden=true;els.gallery.hidden=false;
 $('galleryTab').classList.add('active');$('articlesTab').classList.remove('active');
 if(!galleryHandle){
  els.gallery.replaceChildren();
  const loading=node('div',null,els.gallery,'wiki-section-loading11');
  loading.setAttribute('role','status');
  node('span',null,loading,'article-spinner11');
  node('strong','Preparando galería…',loading);
  try{
   const {mountGallery}=await import('/wiki-gallery11.mjs?v=1036.11');
   galleryHandle=mountGallery(els.gallery,{api,offline,openArticle:slug=>openArticle(slug),catalog});
  }catch(e){
   els.gallery.textContent='No se pudo iniciar la galería: '+e.message;
  }
 }else galleryHandle.refresh?.();
};

async function loadCatalog(force=false){
 els.bulkStatus.textContent='Cargando catálogo…';
 try{
  const requested=new URLSearchParams(location.search).get('article');
  // A direct study link can already have its article, even before the catalog is downloaded.
  let data=await offline.get('catalog','reader11');
  if(requested&&!force){
   const saved=await offline.get('articles',requested);
   if(saved?.meta?.title){
    catalog=data?.articles||[saved.meta];offlineSlugs.add(requested);
    if(!catalog.some(a=>a.slug===requested))catalog=[...catalog,saved.meta];
    await openArticle(requested,false);
    if(!data&&!navigator.onLine)data={articles:catalog,aliases:[]};
   }
  }
  if(!data||navigator.onLine){try{const [articles,aliasRows]=await Promise.all([api.catalog(),api.all('hyrule_wiki_aliases',{select:'alias,slug',order:'alias.asc'})]);data={articles,aliases:aliasRows};await offline.put('catalog','reader11',data)}catch(e){if(!data&&catalog.length)data={articles:catalog,aliases:[]};if(!data)throw e}}
  catalog=data.articles||[];aliases=new Map((data.aliases||[]).map(x=>[String(x.alias).toLowerCase(),x.slug]));offlineSlugs=new Set(await offline.keys('articles'));
  const previousGame=els.game.value,previousCat=els.category.value;
  fillSelect(els.category,catalog.map(x=>x.category),'Todas las categorías');fillSelect(els.game,catalog.flatMap(x=>x.games||[]),'Todos los juegos');
  if(force){els.game.value=previousGame;els.category.value=previousCat}
  else if([...els.game.options].some(o=>o.value==='Breath of the Wild'))els.game.value='Breath of the Wild';
  renderStats();applyFilter();
  if(embedded)window.parent.postMessage({type:'hyrule:wiki-ready',status:'ready'},location.origin);
  const slug=new URLSearchParams(location.search).get('article');
  if(slug && catalog.some(a=>a.slug===slug)){if(current?.slug!==slug)openArticle(slug,false)}
  else if(!galleryHandle||els.gallery.hidden)showArticles();
 }catch(e){els.bulkStatus.textContent='No se pudo cargar el catálogo: '+e.message;if(embedded)window.parent.postMessage({type:'hyrule:wiki-ready',status:'error'},location.origin)}
}

els.download.innerHTML=downIcon();els.download.title='Descargar este artículo';els.download.setAttribute('aria-label','Descargar este artículo');els.download.classList.add('article-download-icon11');
if('serviceWorker'in navigator)navigator.serviceWorker.register('/wiki/sw.js',{scope:'/wiki/'}).catch(()=>{});
loadCatalog();
