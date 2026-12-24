window.Atlas160=(()=>{
'use strict';
const groups={
 shrine:['Santuarios','#34ccff','△'],dlc:['Santuarios DLC','#a29bfe','△'],seed:['Semillas kolog','#b8e566','♧'],ruins:['Ruinas','#ffc87c','▥'],tower:['Torres','#80f3ee','↑'],town:['Poblados','#ffbc75','⌂'],stable:['Postas','#ffce77','♞'],region:['Regiones','#ffe9ab','◇'],place:['Lugares','#ffc783','◆'],fairy:['Grandes hadas','#ffb5ed','✦'],lab:['Laboratorios','#76eee2','⚗'],statue:['Estatuas','#fff4cf','♙'],memory:['Recuerdos','#b9acf8','✦'],quest:['Misiones','#fee379','!'],shop:['Comercios','#ffcd7e','$'],boss:['Minijefes','#ff927c','☠'],lynel:['Centaleones','#ff9772','♞'],guardian:['Guardianes','#ffacba','◎'],chest:['Cofres','#ffcb64','▣'],pot:['Cacerolas','#ffb9a2','♨'],raft:['Balsas','#6fdfef','≈']
};
const tidy=s=>String(s||'').replaceAll('_',' ').normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").trim().toLowerCase().replace(/\s+/g,' ');
const names=new Map(), byGroup=new Map(), records=[];
const node=(p,t,s,c)=>{const a=document.createElement(t);if(c)a.className=c;if(s!=null)a.textContent=s;p.append(a);return a};
function button(p,label,action,c){const b=node(p,'button',label,c);b.type='button';b.onclick=action;return b}
function link(parent,title,url){const a=node(parent,'a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
let geoText;
function index(){
 if(records.length)return;
 const lore=window.HYRULE_LORE157||{};
 for(const [id,g,name,x,z,note,alias] of window.points160){
  const data=lore[name]||lore[alias]||[], [slug,la,es]=data;
  const labels=[name,alias,la,es].filter(Boolean);
  const point={id,g,name,x,z,note,slug:data[7]?null:slug,es:la||es,search:tidy([...labels,id,note,groups[g][0],g==='seed'?'korok seed semillas kolog':''].join(' '))};
  records.push(point);
  if(!byGroup.has(g))byGroup.set(g,[]);
  byGroup.get(g).push(point);
  for(const k of new Set(labels.map(tidy))){if(!names.has(k))names.set(k,[]);names.get(k).push(point)}
 }
 for(const [short,long] of [['Kakariko','Kakariko Village'],['Hateno','Hateno Village']])if(names.has(tidy(long)))names.set(tidy(short),names.get(tidy(long)));
 const places=records.filter(p=>['shrine','dlc','place','tower','town','ruins','stable','region','lab'].includes(p.g));
 const titles=[...new Set(places.map(p=>p.name))].sort((a,b)=>b.length-a.length);
 geoText=new RegExp('\\b('+titles.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','g');
 for(const name of ['Korok','Kolog','Semilla kolog','Semillas kolog','Korok Seeds'])names.set(tidy(name),byGroup.get('seed'));
 for(const name of ['Ancient Shrine','Shrine','Santuario'])names.set(tidy(name),byGroup.get('shrine').concat(byGroup.get('dlc')));
 for(const name of ['Ruins','Ruinas'])names.set(tidy(name),byGroup.get('ruins'));
}
function find(term){index();return names.get(tidy(term))||[]}
let leaflet,embeddedMap;
function library(){
 if(window.L)return Promise.resolve(window.L);
 if(!leaflet)leaflet=new Promise((res,rej)=>{
  const css=node(document.head,'link');css.rel='stylesheet';css.href='/atlas160/leaflet.css';
  const js=node(document.head,'script');js.src='/atlas160/leaflet.js';js.onload=()=>res(window.L);js.onerror=()=>{leaflet=null;rej()};
 });
 return leaflet;
}
function open(term){
 const candidates=find(term);if(!candidates.length)return;
 const dlg=node(document.body,'dialog',null,'geoDialog160');dlg.ariaLabel='Mapa de Hyrule';
 dlg.showModal();const destroy=mount(dlg,candidates,term);
 dlg.addEventListener('close',()=>{destroy();dlg.remove()},{once:true});
 dlg.onkeydown=e=>{if(['Backspace','Delete','Enter','Escape'].includes(e.key))e.stopPropagation()};
}
function mount(parent,initial,term){
 index();
 const key=(typeof scope==='function'?scope():'hyrule6:guest')+':atlas160';
 let saved=new Set();
 try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 let group=initial?'match':'main',current=null,map,layer,selected,disposed=false,visible=[],shown=0;
 const root=node(parent,'section',null,'atlas160');
 const bar=node(root,'div',null,'geoTop160');
 node(bar,'h2','Mapa de Hyrule');
 if(initial)button(bar,'Cerrar ×',()=>parent.close(),'geoClose160');
 const tools=node(root,'div',null,'geoTools160');
 const search=node(tools,'input');search.type='search';search.placeholder='Busca un santuario, lugar o código kolog';search.ariaLabel='Buscar en el mapa';
 const picker=node(tools,'select');picker.ariaLabel='Capas del mapa';
 function option(key,label){const opt=node(picker,'option',label);opt.value=key;return opt}
 if(initial)option('match','Coincidencias · '+term);
 option('main','Destacados');option('all','Todos · '+records.length);
 const fav=option('saved','Mis marcas');
 for(const [g,[label]]of Object.entries(groups))option(g,label+' · '+byGroup.get(g).length);
 picker.value=group;
 const quick=node(root,'div',null,'geoQuick160');
 const chips=['shrine','dlc','seed','ruins','saved'].map(g=>button(quick,g==='saved'?'★ Mis marcas':groups[g][2]+' '+groups[g][0],()=>setGroup(g)));
 const layout=node(root,'div',null,'geoGrid160');
 const view=node(layout,'div',null,'geoView160');
 view.ariaLabel='Mapa interactivo de Breath of the Wild';
 const aside=node(layout,'div',null,'geoSide160');
 const detail=node(aside,'div',null,'geoInfo160');
 const status=node(aside,'div',null,'geoCount160');status.setAttribute('role','status');
 const list=node(aside,'div',null,'geoList160');
 const more=button(aside,'Mostrar más',()=>append());
 const note=node(root,'small','Arrastra para explorar y usa + o − para acercarte. El norte está arriba. Las marcas se guardan en este dispositivo.','geoNote160');
 const sources=node(root,'details');node(sources,'summary','Fuentes, coordenadas y cobertura');
 node(sources,'p','Coordenadas del juego en el plano X/Z. Las semillas, las torres y los santuarios proceden de Celer. Los demás puntos son referencias aproximadas de Zelda Dungeon. Los cofres indican dónde encontrar objetos. Una misión puede señalar su inicio o un objetivo. El mapa no representa todas las apariciones posibles.');
 link(sources,'Celer','https://github.com/Pistonight/celer/tree/596f0d4caa8e4418094d945f25a3ac8008843d70/packages/celer-code-generator/src');
 link(sources,'Zelda Dungeon','https://github.com/zeldadungeon/maps/tree/21d209f2fbe044846fa7c46dfba0972a609d05c7/public/botw/markers');
 link(sources,'Cartografía de Pistonight','https://github.com/Pistonight/botw-map-tiles');
 link(sources,'Licencia de datos','/atlas160/celer-license.txt');link(sources,'Licencia del mapa','/atlas160/tiles-license.txt');link(sources,'Leaflet','/atlas160/leaflet-license.txt');
 const loc=p=>[-p.z/128,p.x/128],position=p=>'X '+p.x+' · Z '+p.z;
 const home=()=>map.fitBounds([[4000/128,-5000/128],[-4000/128,5000/128]],{animate:false,padding:[10,10]});
 function setGroup(g){group=g;picker.value=g;search.value='';refresh();if(map)home()}
 function inspect(p,focus=true){
  selected=p;detail.replaceChildren();
  const label=node(detail,'small',groups[p.g][0]);label.style.color=groups[p.g][1];
  node(detail,'strong',p.name);
  if(p.es&&p.g!=='seed'&&p.es!==p.name)node(detail,'div',p.es);
  if(p.note)node(detail,'div',p.note);
  node(detail,'small',position(p));
  const actions=node(detail,'div',null,'geoActions160');
  button(actions,saved.has(p.id)?'★ Quitar marca':'☆ Marcar',()=>{
   const next=new Set(saved);next.has(p.id)?next.delete(p.id):next.add(p.id);
   try{localStorage.setItem(key,JSON.stringify([...next]));saved=next}catch{node(detail,'p','No se pudo guardar. Revisa el espacio disponible.');return}
   if(group==='saved'&&!saved.has(p.id))refresh();else{inspect(p,false);results()}
  });
  if(p.slug)link(actions,'Wiki ↗','/wiki/?article='+encodeURIComponent(p.slug));
  if(map&&focus)map.setView(loc(p),Math.max(map.getZoom(),6),{animate:false});
  draw();
 }
 function draw(){
  if(!map||disposed)return;
  layer.clearLayers();
  const bounds=map.getBounds().pad(.07), buckets=new Map(),zoom=map.getZoom();
  for(const p of visible){
   if(!bounds.contains(loc(p)))continue;
   const pt=map.latLngToLayerPoint(loc(p)),cell=zoom<5?31:zoom<7?24:14;
   const key=p===selected?'selected':Math.floor(pt.x/cell)+':'+Math.floor(pt.y/cell);
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(p);
  }
  for(const items of buckets.values()){
   const p=items[0],multi=items.length>1,[cat,color,glyph]=groups[p.g];
   const mark=document.createElement('span');mark.textContent=multi?items.length:saved.has(p.id)?'★':glyph;
   mark.style.setProperty('--tone',multi?'#fff2bd':color);
   const cls='geoPin160'+(p===selected?' geoCurrent160':'')+(multi?' geoCluster160':'')+(items.some(i=>saved.has(i.id))?' geoStar160':'');
   const marker=L.marker(loc(p),{title:multi?items.length+' puntos':p.name+' · '+cat,icon:L.divIcon({className:cls,html:mark,iconSize:[26,26]}),zIndexOffset:p===selected?2000:0});
   marker.on('click',()=>{
    if(!multi)return inspect(p,false);
    if(zoom<9)return map.setView(loc(p),zoom+1,{animate:false});
    detail.replaceChildren();node(detail,'small','Elige un punto cercano');
    for(const x of items)button(detail,x.name+' · '+position(x),()=>inspect(x));
   }).addTo(layer);
  }
 }
 function append(){
  const end=Math.min(shown+30,visible.length);
  for(;shown<end;shown++){
   const p=visible[shown];
   const b=button(list,(saved.has(p.id)?'★ ':'')+p.name,()=>inspect(p));
   node(b,'small',[p.g==='seed'?p.note:p.es,groups[p.g][0],position(p)].filter(Boolean).join(' · '));
  }
  more.hidden=shown>=visible.length;
 }
 function results(){
  fav.textContent='★ Mis marcas · '+saved.size;
  status.textContent=visible.length.toLocaleString('es-CO')+(visible.length===1?' resultado · ':' resultados · ')+visible.filter(p=>saved.has(p.id)).length+' marcados';
  list.replaceChildren();list.scrollTop=0;shown=0;append();
 }
 function refresh(){
  const q=tidy(search.value);
  const base=group==='match'?initial:group==='all'?records:group==='saved'?records.filter(p=>saved.has(p.id)):group==='main'?records.filter(p=>['town','shrine','tower','ruins','stable'].includes(p.g)):byGroup.get(group);
  const exact=q&&group==='all'?find(q):[];
  visible=exact.length?exact:q?base.filter(p=>p.search.includes(q)):base;
  selected=null;detail.replaceChildren();results();
  chips.forEach((b,j)=>b.setAttribute('aria-pressed',String(['shrine','dlc','seed','ruins','saved'][j]===group)));
  if(visible.length===1)inspect(visible[0]);
  else{
   node(detail,'strong',!visible.length?'Sin coincidencias':group==='match'?term:'Explora Hyrule');
   node(detail,'div',!visible.length?'Cambia de capa o busca otro nombre.':'Elige un punto de la lista o acerca un grupo numerado.');
   draw();
  }
 }
 search.oninput=()=>{if(group==='main'||group==='match'){group='all';picker.value=group}refresh()};
 search.onkeydown=e=>{if(e.key==='Enter'&&visible.length===1){e.preventDefault();inspect(visible[0])}};
 picker.onchange=()=>setGroup(picker.value);
 refresh();
 let observer;
 library().then(L=>{
  if(disposed||!root.isConnected)return;
  map=L.map(view,{crs:L.CRS.Simple,minZoom:1,maxZoom:9,zoomSnap:.25,zoomDelta:1,attributionControl:false,zoomAnimation:false,markerZoomAnimation:false,maxBounds:[[-45,-58],[45,58]]});
  home();
  const tiles=L.tileLayer('https://raw.githubusercontent.com/Pistonight/botw-map-tiles/aa00d87a2e77555296e82492c0c5c7e17b6d0d3e/tiles/{z}/{x}_{y}.png',{minNativeZoom:3,maxNativeZoom:7,maxZoom:9,noWrap:true,bounds:[[-32,-64],[32,64]],keepBuffer:1});
  tiles.on('tileerror',()=>{note.textContent='Falta parte del relieve. Las coordenadas y las marcas siguen disponibles. Las imágenes del terreno requieren conexión.'});
  tiles.addTo(map);
  const north=L.control({position:'topright'});
  north.onAdd=()=>{const el=document.createElement('button');el.textContent='↑ N · Vista general';el.type='button';el.className='geoHome160';el.onclick=home;L.DomEvent.disableClickPropagation(el);return el};north.addTo(map);
  layer=L.layerGroup().addTo(map);map.on('moveend',draw);observer=new ResizeObserver(()=>map.invalidateSize({animate:false}));observer.observe(view);
  if(selected)inspect(selected);else draw();
 }).catch(()=>node(view,'p','No se pudo cargar el mapa. Puedes consultar las coordenadas en la lista.'));
 return ()=>{disposed=true;observer?.disconnect();map?.remove()};
}
return {find,open,split:text=>{index();return text.split(geoText)},render:g=>{embeddedMap=mount(g)},clear:()=>{embeddedMap?.();embeddedMap=null}};
})();
