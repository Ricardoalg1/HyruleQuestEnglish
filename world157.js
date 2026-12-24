// The index stores reader slug, Spanish variants, study hint, source title,
// lookup mode, optional source thumbnail and related-article flag.
(() => {
  'use strict';
  const key = s => String(s || '').normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
  const entries = new Map(), aliases = new Map(), names = new Map();
  for (const [english,[slug,la,eu,hint,title,kind,thumbnail,related]] of Object.entries(window.HYRULE_LORE157)) {
    const name = la || eu || english;
    const quantity = english.match(/ x(\d+)$/)?.[1];
    const spanish = !la && !eu && hint && !hint.startsWith('del pueblo') ? hint[0].toUpperCase()+hint.slice(1) : name + (quantity && name !== english ? ' ×'+quantity : '') + (hint ? ' · '+hint : '');
    const row = {english,slug,la,eu,hint,title:title||english,kind,thumbnail,related,spanish};
    entries.set(key(english),row);
    for (const k of [la,eu].filter(Boolean).map(key)) {
      if (/ x\d*$/.test(english)) continue;
      if (!aliases.has(k)) aliases.set(k,row);
      else if (aliases.get(k)?.slug !== slug) aliases.set(k,null);
    }
  }
  for (const [alias,base] of Object.entries({'Kakariko':'Kakariko Village','Hateno':'Hateno Village','Prince Sidon':'Sidon','Castillo de Hyrule':'Hyrule Castle','Máscara de Majora':"Majora's Mask",'Bosque Kolog':'Korok Forest'}))
    aliases.set(key(alias),entries.get(key(base)));
  // Avoid treating English words in prose as Spanish aliases.
  const dictionary = new Set(window.HYRULE.words.map(w=>key(w.english)));
  function find(term) {
    const k=key(term);
    return entries.get(k) || (!dictionary.has(k) && aliases.get(k)) || null;
  }
  function match(term,entry) {
    const row=find(term);
    if (!row || entry?.dictionaryOnly157) return null;
    return row.kind===1 || row.english==='Link' && String(term).trim()!=='link' ||
      entry?.wiki157 || key(row.english)!==key(term) ? row : null;
  }
  function source(row) {
    return 'https://zeldawiki.wiki/wiki/'+row.title.split('#').map(t=>encodeURIComponent(t.replaceAll(' ','_'))).join('#');
  }
  for (const w of window.HYRULE.names107) {
    const row=entries.get(key(w.english));
    if (!row) continue;
    row.category=w.category;
    Object.assign(w,{spanish:row.spanish,definition_es:row.spanish,source_url:source(row)});
    names.set(key(w.english),row);
  }
  const oldLabels=new Set([...names.values()].map(r=>r.category.replace(/^Nombres · /,'')));
  function upgrade(w) {
    const row=names.get(key(w.english));
    if (!row || w.spanish && !oldLabels.has(w.spanish) && w.spanish!==row.spanish) return w;
    return {...w,kind:'nombre',category:row.category,spanish:row.spanish,definition_es:row.spanish,definition:'',ipa:'',source_url:source(row)};
  }
  function choices(w) {
    const pool=Array.from(names.values()).filter(r=>r.english!==w.english);
    const same=pool.filter(r=>r.category===w.category);
    const similar=same.filter(r=>Boolean(r.hint)===w.spanish.includes(' · '));
    const values=new Map([[key(w.spanish),w.spanish]]);
    for (const r of [...shuffle(similar),...shuffle(same),...shuffle(pool)]) {
      if (!values.has(key(r.spanish))) values.set(key(r.spanish),r.spanish);
      if (values.size===4) break;
    }
    return shuffle([...values.values()]);
  }
  function articleButton(parent,w) {
    const row=find(w.english);
    if (!row) return;
    const b=btn('Zelda Wiki',e=>{
      e.stopPropagation();
      lookup(row.english,w.example,{...w,wiki157:true});
    },parent,'world-link157');
    b.prepend(icon('wiki'));
    b.setAttribute('aria-label',tr('Leer sobre ','Read about ')+row.english+' · Zelda Wiki');
    return b;
  }
  // Keep proper names intact when tokenizing an English sentence.
  const phrases = new Map();
  for (const row of entries.values()) {
    if (row.kind!==1 || !row.english.includes(' ') || / x\d*$/.test(row.english)) continue;
    const k=key(row.english.split(' ')[0]);
    if (!phrases.has(k)) phrases.set(k,[]);
    phrases.get(k).push(row.english);
  }
  for (const rows of phrases.values()) rows.sort((a,b)=>b.length-a.length);
  function parts(text) {
    const out=[];
    for (const part of String(text??'').split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/g)) out.push(part);
    for(let i=1;i<out.length;i+=2){
      const candidates=phrases.get(key(out[i]));
      if(!candidates) continue;
      const chunk=out.slice(i,i+23).join('');
      const phrase=candidates.find(s=>key(chunk.slice(0,s.length))===key(s) && !/[a-z0-9]/i.test(chunk[s.length]||''));
      if(!phrase) continue;
      let n=1,len=out[i].length;
      while(len<phrase.length && i+n<out.length) len+=out[i+n++].length;
      if(len===phrase.length && n%2) out.splice(i,n,chunk.slice(0,len));
    }
    return out;
  }

  let services,active;
  function cancel(){active?.abort();active=null}
  function reader(){
    if(!services) services=Promise.all([import('/wiki-api11.mjs'),import('/wiki-offline11.mjs')])
      .then(([a,b])=>({api:new a.WikiAPI({url:D.url,publishableKey:D.key}),offline:new b.WikiOffline()}))
      .catch(e=>{services=null;throw e});
    return services;
  }
  async function cached(url,signal){
    const cache=await window.caches?.open('hyrule-wiki-previews157').catch(()=>null);
    const hit=await cache?.match(url);
    if(hit)return hit;
    const response=await fetch(url,{signal,referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('Wiki '+response.status);
    if(cache)await cache.put(url,response.clone()).catch(()=>{});
    return response;
  }
  async function readArticle(row,signal){
    if(row.slug){
      const {api,offline}=await reader();
      const saved=await offline.read(row.slug).catch(()=>null);
      if(saved)return saved.content;
      const [meta]=await api.page('hyrule_wiki_articles',{select:'slug,title,summary,category,branch,games,source_url,license,body_path,body_sha256,body_bytes',slug:'eq.'+row.slug,approved:'eq.true'},signal);
      if(!meta)throw Error('Missing article');
      try{
        await offline.download({articles:[meta],assets:[],fetchObject:(p,s)=>api.object(p,s),signal});
        return (await offline.read(row.slug)).content;
      }catch(err){
        if(signal.aborted || /Integrity/.test(err.message))throw err;
        return (await api.article(meta,signal)).content;
      }
    }
    const url='https://zeldawiki.wiki/w/api.php?'+new URLSearchParams({action:'query',titles:row.title,format:'json',prop:'extracts',explaintext:1,origin:'*'});
    const data=await (await cached(url,signal)).json();
    const raw=Object.values(data.query.pages)[0].extract;
    return raw.split(/\n+/).map(text=>({type:/^==/.test(text)?'heading':'paragraph',text:text.replace(/^=+\s*|\s*=+$/g,'')}));
  }
  function excerpts(content){
    const sections=[],intro=[];
    let botw=false,memories=false;
    for(const item of content){
      const text=(item.text||'').trim();
      if(item.type==='heading'){memories=false;botw=/^(?:The Legend of Zelda: )?Breath of the Wild$/i.test(text);continue}
      if(text==='Voice Memories')memories=true;
      if(memories && /Breath of the Wild/.test(text))memories=false;
      if(memories || item.type!=='paragraph'||text.length<50||/^(?:NewPP|Editor warning|For |Not to be|This article|See also|Main article|Retrieved from|↑|\[|This page|This section)/i.test(text))continue;
      const clean=text.replace(/\[\s*(?:name references?\s*)?\d+\s*\]/gi,'').replace(/\s+([,.'’!?:;)])/g,'$1').replace(/\(\s+/g,'(').replace(/\s+/g,' ').trim();
      (botw?sections:intro).push(clean);
    }
    return sections.length?sections:intro.slice(0,2);
  }
  function artFor(row,content){
    const targets=[row.title,row.english].map(t=>key(t.replace(/ \(.*\)$/,'')).replace(/[^a-z0-9]/g,''));
    const scored=[];
    for(const block of content)for(const img of block.images||[]){
      const file=img.file_page?.split('File:').pop()||img.source_url?.split('/').pop().replace(/^\d+px-/,'')||'';
      if(!file.startsWith('BotW_'))continue;
      const stem=key(decodeURIComponent(file).replace(/^BotW_/,'').replace(/\.\w+$/,'').replace(/_(Artwork|Model|Icon|Screenshot)(_[0-9]+)?$/,'')).replace(/[^a-z0-9]/g,'');
      const exact=targets.includes(stem);
      const close=targets.some(t=>t.length>=4 && stem.includes(t) || t.endsWith(stem) && stem.length>=4);
      if(!close && !key(img.alt).includes(key(row.title)))continue;
      scored.push({img,score:(exact?100:0)+(/Model|Artwork/.test(file)?10:0)-stem.length});
    }
    return scored.sort((a,b)=>b.score-a.score).map(x=>x.img);
  }
  // Share the article's image store with practice and glossary. Browsing a
  // list never downloads whole articles or marks them as saved.
  const pendingArt=new Map();
  async function getArt(img,signal){
    const hash=img.sha256;
    if(hash){
      const {api,offline}=await reader();
      const saved=await offline.get('assets',hash).catch(()=>null);
      if(saved?.blob)return saved.blob;
      if(img.status==='ready' && navigator.onLine){
        try{
          const assets=await api.assetsByHashes([hash],signal);
          if(assets.length){
            await offline.download({articles:[],assets,fetchObject:(p,s)=>api.object(p,s),signal});
            return (await offline.get('assets',hash))?.blob;
          }
        }catch(e){if(signal?.aborted)throw e}
      }
    }
    if(/^https:\/\/cdn\.wikimg\.net\/en\/zeldawiki\//.test(img.source_url))
      return (await cached(img.source_url,signal)).blob();
  }
  function imageRef(row){
    if(!row || row.related)return;
    if(row.thumbnail)return {source_url:row.thumbnail};
    const ref=window.WIKI_ART158?.[row.slug];
    if(!ref)return;
    return /^[a-f0-9]{64}$/.test(ref)?{sha256:ref,status:'ready'}:
      {source_url:'https://cdn.wikimg.net/en/zeldawiki/images/'+ref};
  }
  function sharedArt(ref){
    const id=ref.sha256||ref.source_url;
    if(!pendingArt.has(id))pendingArt.set(id,getArt(ref).finally(()=>pendingArt.delete(id)));
    return pendingArt.get(id);
  }
  async function paint(targets,row,ref,small){
    if(!targets.some(n=>n.isConnected))return;
    try{
      const blob=await sharedArt(ref);
      if(!blob||!targets.some(n=>n.isConnected))return;
      const url=URL.createObjectURL(blob);
      try{
        await Promise.allSettled(targets.map(async host=>{
          const art=new Image();
          art.alt='';art.draggable=false;art.className='subject158';art.src=url;
          await art.decode();
          if(!host.isConnected)return;
          const layer=document.createElement('span');
          layer.className='scene158';layer.setAttribute('aria-hidden','true');
          layer.dataset.subject=row.english;
          if(!small && art.naturalWidth/art.naturalHeight<1.24){
            const wash=new Image();wash.src=url;wash.alt='';wash.className='wash158';
            await wash.decode();
            layer.append(wash);layer.classList.add('portrait158');
          }
          layer.append(art);
          host.prepend(layer);
          host.classList.add('illustrated158');
        }));
      }finally{URL.revokeObjectURL(url)}
    }catch{/* Leave the neutral theme intact when an asset is unavailable. */}
    finally{
      for(const host of targets)if(!host.classList.contains('illustrated158'))host.classList.remove('has-thumb158');
    }
  }
  const thumbs=new WeakMap(), queue=[];
  let busy=0;
  function pump(){
    while(busy<4 && queue.length){
      const host=queue.shift(),job=thumbs.get(host);
      if(!host.isConnected||!job)continue;
      busy++;
      paint([host],job.row,job.ref,true).finally(()=>{busy--;pump()});
    }
  }
  const observer=new IntersectionObserver(items=>{
    for(const item of items)if(item.isIntersecting){
      observer.unobserve(item.target);queue.push(item.target);
    }
    pump();
  },{rootMargin:'120px'});
  function illustration(w,targets,small=false){
    const row=find(w.english),ref=imageRef(row);
    if(!ref || (w.english==='link'&&!w.wiki157))return;
    if(small){
      const card=targets[0];card.classList.add('has-thumb158');
      thumbs.set(card,{row,ref});observer.observe(card);
    }else void paint(targets,row,ref,false);
  }
  function clearThumbs(){observer.disconnect();queue.length=0}
  async function picture(fig,row,content,signal){
    const fallback=row.thumbnail?[{source_url:row.thumbnail}]:[];
    for(const img of [...artFor(row,content),...fallback].slice(0,3)){
      if(signal.aborted)return;
      try{
        const blob=await getArt(img,signal);
        if(!blob || signal.aborted)continue;
        const url=URL.createObjectURL(blob),image=new Image();
        image.alt=img.alt||row.title;image.src=url;
        try{await image.decode()}finally{URL.revokeObjectURL(url)}
        if(signal.aborted)return;
        fig.append(image);
        link(fig,img.file_page||source(row),tr('Imagen · Zelda Wiki ↗','Image · Zelda Wiki ↗'));
        fig.hidden=false;
        return;
      }catch{}
    }
  }
  async function fill(row,fig,body,signal){
    body.textContent=tr('Abriendo el artículo…','Opening article…');
    if(row.thumbnail && fig.hidden)void picture(fig,row,[],signal);
    try{
      const content=await readArticle(row,signal);
      if(signal.aborted)return;
      if(!row.thumbnail && fig.hidden)void picture(fig,row,content,signal);
      const paragraphs=excerpts(content);
      if(!paragraphs.length)throw Error('Empty');
      body.replaceChildren();
      function show(text){
        const p=el('p','',body,'lookuptext91');
        clickable(p,text,text);
        soundIcon9(p,'document',tr('Escuchar frase','Listen to sentence'),()=>speak(text));
      }
      paragraphs.slice(0,2).forEach(show);
      if(paragraphs.length>2){
        const more=btn(tr('Seguir leyendo','Read more'),()=>{
          more.remove();paragraphs.slice(2).forEach(show);body.append(credit);
        },body,'secondary');
      }
      const credit=el('small','Zelda Wiki · ',body,'world-credit157');
      link(credit,content[0].history_links?.[0]||source(row)+'?action=history',tr('Autores e historial','Authors and history'));
      credit.append(' · ');link(credit,'https://www.gnu.org/licenses/fdl-1.3.html','GFDL 1.3');
    }catch{
      if(signal.aborted)return;
      body.textContent=navigator.onLine?tr('No se pudo cargar el texto. ','Could not load the text. '):tr('Este artículo aún no se ha guardado en este dispositivo. ','This article is not saved on this device yet. ');
      btn(tr('Reintentar','Retry'),()=>fill(row,fig,body,signal),body,'secondary');
    }
  }
  function record(row){
    return {english:row.english,spanish:row.spanish,definition_es:row.spanish,definition:'',example:'',ipa:'',audio:'',examples:[],synonyms:[],wiki157:true,kind:'nombre',category:row.category||'Nombres · Zelda Wiki',source_url:source(row)};
  }
  function renderArticle(parent,row,result){
    active=new AbortController();
    const root=el('article','',parent,'world157');
    const header=el('div','',root,'world-head157');
    const fig=el('figure','',header);fig.hidden=true;
    const info=el('div','',header);
    el('small','ZELDA WIKI · BREATH OF THE WILD',info,'world-label157');
    el('h3',row.la||row.eu||row.english,info);
    if(row.la&&row.eu)el('div',tr('Latinoamérica','Latin America')+' · '+row.la+'   /   '+tr('España','Spain')+' · '+row.eu,info,'world-regions157');
    if(row.hint)el('p',row.hint[0].toUpperCase()+row.hint.slice(1)+'.',info);
    const actions=el('div','',info,'row world-actions157');
    soundIcon9(actions,'volume',tr('Escuchar nombre','Hear name'),()=>speak(row.english));
    soundIcon9(actions,'turtle',tr('Pronunciación lenta','Slow pronunciation'),()=>speak(row.english,.74));
    const n=norm(row.english);
    const save=chest(actions,()=>{
      const prev=bank[n],spanish=prev?.spanish&&!oldLabels.has(prev.spanish)?prev.spanish:result.spanish;
      bank[n]={...prev,...result,spanish,addedAt:prev?.addedAt||Date.now(),correct:prev?.correct||0,wrong:prev?.wrong||0,due:prev?.due||0};
      persistBank();sfx('save');save.classList.add('saved');toast(tr('Añadida a Word Bank','Added to Word Bank'));
      if(mode==='bank')render();
    },!!bank[n]);
    const nav=el('div','',root,'world-nav157');
    if(Atlas160.find(row.english).length)btn(tr('⌖ Ir al mapa','⌖ View on map'),()=>Atlas160.open(row.english),nav,'secondary');
    if(row.slug){const full=el('a',
      row.related?tr('Artículo relacionado','Related article')+' · '+row.title+' ↗':tr('Leer artículo completo ↗','Read full article ↗'),nav);full.href='/wiki/?article='+encodeURIComponent(row.slug);full.target='_blank';full.rel='noopener noreferrer';}
    link(nav,source(row),row.slug?'Zelda Wiki ↗':tr('Artículo completo en Zelda Wiki ↗','Full article on Zelda Wiki ↗'));
    if(row.kind===2)btn(tr('Consultar como palabra en inglés','Look up English word'),()=>lookup(row.english.toLowerCase(),'',{dictionaryOnly157:true}),nav,'secondary');
    el('small',tr('En inglés · toca una palabra para consultarla','English · tap a word to look it up'),root);
    const body=el('section','',root,'world-copy157');body.setAttribute('aria-live','polite');
    parent.scrollTop=0;parent.parentElement.scrollTop=0;
    void fill(row,fig,body,active.signal);
  }
  window.World157={illustration,clearThumbs,match,find,record,upgrade,choices,articleButton,parts,cancel,renderArticle,oldLabels};
})();
