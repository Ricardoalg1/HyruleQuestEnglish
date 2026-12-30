(() => {
'use strict';
const allowed=new Set(['EventFlowMsg','DemoMsg','ShoutMsg','QuestMsg','ActorType','LayoutMsg','StaticMsg','Tips']),dialogs=new Set(['EventFlowMsg','DemoMsg','ShoutMsg']);
const localCache='hyrule-local-corpus119',localPath=g=>'/__corpus119/'+g+'.html';const hashes={"ActorType":"be093fc7b0c6d16e802749d201ff66faf0326a2d7d8f775bcd2484c4896acb2f","DemoMsg":"5f25c11f1bb74e155781852fd90d81d053f8f812e0f21d656874699d1fa74479","EventFlowMsg":"6fe5b1fbc5ce5794e2d314a03a06e442bed5cb7eea9df36f65f02373b934729d","LayoutMsg":"666ab944c080db48b96dfb18dbac58ad266fd38e758b36b3628c9f80627217cc","QuestMsg":"4f17b372f7f2a6862b03538983746fe55181215edf75067980f2922df0d8325d","ShoutMsg":"9e760852960f63d9ecb1044644dd0736a6887cdca88d130a946131c2c7d74c25","StaticMsg":"1c8e0285f4abf6ef27fd9504f898a2eec57948bb7739259716adb865f2622ca0","Tips":"5807f855ff02d6db9bc3cbc5dd94e095d43cc70c438d7bb33a8864152086bfa7"};
const groups=new Map(),pending=new Map();
const key=s=>String(s??'').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim(),esc=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
const index=new Map([...D.words,...(D.names107||[])].map(w=>[key(w.english),w]));
const valid=r=>r&&allowed.has(r.group)&&typeof r.table==='string'&&typeof r.label==='string';
const name=r=>r.group+' · '+r.table+' · '+r.label;
const refs=w=>[...new Map((w?.source_refs||[]).filter(valid).sort((a,b)=>Number(dialogs.has(b.group))-Number(dialogs.has(a.group))).map(r=>[name(r),r])).values()];
const entry=term=>index.get(key(term))||index.get(key(window.HYRULE_ALIASES107?.[key(term)]));
const type=r=>dialogs.has(r.group)?tr('Diálogo / evento','Dialogue / event'):tr('Otro texto del juego','Other game text');
const href=(term,r)=>'/?'+new URLSearchParams({dialogue:term,group:r.group,table:r.table,label:r.label});
function source(p,r){let a=el('a',tr('Abrir en biblioteca local','Open local library'),p);a.href=href('',r)}
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
let migrating;
async function localReady(){if(migrating)return migrating;migrating=(async()=>{let c=await caches.open(localCache),old=await caches.open('hyrule-reading-assets-v1');let keys=await old.keys();for(let g of allowed){if(await c.match(localPath(g)))continue;let request=keys.find(x=>new URL(x.url).pathname.endsWith('/page/'+g+'.html'));if(!request)continue;let r=await old.match(request),b=await r.arrayBuffer();if(await digest(b)===hashes[g])await c.put(localPath(g),new Response(b,{headers:{'Content-Type':'text/plain;charset=utf-8'}}))}return (await c.keys()).length})().finally(()=>migrating=null);return migrating}
async function getGroup(g){if(!allowed.has(g))throw Error('Invalid group');if(groups.has(g))return groups.get(g);await localReady();const c=await caches.open(localCache),r=await c.match(localPath(g));if(!r)throw Error('Importa el ZIP de BotwText');let html=await r.text();groups.set(g,html);return html}
const parsed=new Map();
async function corpusRows(g){if(parsed.has(g))return parsed.get(g);let html=await getGroup(g),out=[];let cap=/<caption\b[^>]*>([\s\S]*?)<\/caption>/gi,m;const decode=s=>new DOMParser().parseFromString('<div>'+s.replace(/<br\s*\/?>/gi,'\n')+'</div>','text/html').body.textContent.trim();while((m=cap.exec(html))){let table=m[1].replace(/<[^>]*>/g,'').trim(),end=html.indexOf('</table>',cap.lastIndex);if(end<0)break;let en=-1;for(let row of html.slice(cap.lastIndex,end).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){let c=[...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x=>x[1]);if(!c.length)continue;let label=c[0].replace(/<[^>]*>/g,'').trim();if(label==='label'){en=c.findIndex(x=>x.replace(/<[^>]*>/g,'').trim()==='USen');continue}if(en>=0&&c[en]){let text=decode(c[en]);if(text)out.push({group:g,table,label,text})}}cap.lastIndex=end+8}parsed.set(g,out);return out}
async function importZip(file,progress){if(file.size>50*1024*1024)throw Error('ZIP demasiado grande');let buf=await file.arrayBuffer(),v=new DataView(buf),bytes=new Uint8Array(buf),end=-1;for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--){if(v.getUint32(i,true)===0x06054b50){end=i;break}}if(end<0)throw Error('ZIP inválido');let n=v.getUint16(end+10,true),p=v.getUint32(end+16,true),docs=new Map();for(let i=0;i<n;i++){if(v.getUint32(p,true)!==0x02014b50)throw Error('Índice ZIP inválido');let method=v.getUint16(p+10,true),size=v.getUint32(p+20,true),rawSize=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),filename=new TextDecoder().decode(bytes.subarray(p+46,p+46+nl)),g=filename.match(/(?:^|\/)page\/([A-Za-z]+)\.html$/)?.[1];p+=46+nl+xl+cl;if(!allowed.has(g))continue;if(rawSize>25*1024*1024||v.getUint32(off,true)!==0x04034b50)throw Error('Entrada inválida');let start=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),data=bytes.slice(start,start+size),decoded;if(method===0)decoded=data;else if(method===8)decoded=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else throw Error('Compresión no compatible');if(decoded.length!==rawSize||await digest(decoded)!==hashes[g])throw Error('El documento no coincide con el ZIP original: '+g);docs.set(g,decoded);progress(docs.size+'/8')}if(docs.size!==allowed.size)throw Error('El ZIP debe contener los ocho documentos');let c=await caches.open(localCache);for(let [g,b] of docs)await c.put(localPath(g),new Response(b,{headers:{'Content-Type':'text/plain;charset=utf-8'}}));groups.clear();parsed.clear();treeCache116.clear();store('hyrule111:fragments',{});return docs.size}
async function downloadSource(progress){
 const source='https://sh0wer1ee.github.io/BotwText/page/';
 const c=await caches.open(localCache),downloaded=[];
 for(const g of allowed){
  progress?.(downloaded.length+'/'+allowed.size);
  const r=await fetch(source+g+'.html',{cache:'no-store'});
  if(!r.ok)throw Error(g+' · HTTP '+r.status);
  const b=new Uint8Array(await r.arrayBuffer());
  if(await digest(b)!==hashes[g])throw Error('El documento descargado no coincide: '+g);
  await c.put(localPath(g),new Response(b,{headers:{'Content-Type':'text/plain;charset=utf-8'}}));
  downloaded.push(g);
 }
 groups.clear();parsed.clear();treeCache116.clear();store('hyrule111:fragments',{});return downloaded.length;
}
window.HYRULE_DIALOGUE_DOWNLOAD=downloadSource;
function importControl(root,done){let row=el('div','',root,'panel'),input=el('input','',row);input.type='file';input.accept='.zip,application/zip';input.hidden=true;let note=el('p','',row,'muted');btn(tr('Descargar diálogos','Download dialogues'),async()=>{try{note.textContent=tr('Descargando documentos…','Downloading documents…');await downloadSource(x=>note.textContent=tr('Descargando documentos ','Downloading documents ')+x);note.textContent=tr('8 documentos disponibles','8 documents available');done?.()}catch(e){note.textContent=String(e.message||e)}} ,row,'primary');btn(tr('Importar ZIP de diálogos','Import dialogue ZIP'),()=>input.click(),row,'secondary');localReady().then(n=>{if(row.isConnected&&n===8)note.textContent=tr('8 documentos locales disponibles','8 local documents available')}).catch(()=>{});input.onchange=async()=>{try{if(!input.files[0])return;note.textContent='Importando…';await importZip(input.files[0],x=>note.textContent='Importando '+x);if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});note.textContent=tr('8 documentos importados','8 documents imported');done?.()}catch(e){note.textContent=String(e.message||e)}finally{input.value=''}}}
async function searchLocal(term,records=[]){let tested=new Set();for(let r of records){try{let data=excerpt(locate(await getGroup(r.group),r),term);tested.add(name(r));if(data)return {r,data}}catch{}}for(let g of allowed){let rows;try{rows=await corpusRows(g)}catch{continue}for(let r of rows){if(tested.has(name(r)))continue;if(!key(r.text).includes(key(term)))continue;let data=excerpt(r.text,term);if(data)return {r,data}}}return null}

function locate(html,r){let cap=/<caption\b[^>]*>([\s\S]*?)<\/caption>/gi,m;while((m=cap.exec(html))){if(m[1].replace(/<[^>]*>/g,'').trim()!==r.table)continue;const end=html.indexOf('</table>',cap.lastIndex);if(end<0)break;let en=-1;for(let row of html.slice(cap.lastIndex,end).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){let c=[...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(x=>x[1]);if(!c.length)continue;let label=c[0].replace(/<[^>]*>/g,'').trim();if(label==='label'){en=c.findIndex(x=>x.replace(/<[^>]*>/g,'').trim()==='USen');continue}if(label!==r.label)continue;if(en<0||!c[en])return null;return new DOMParser().parseFromString('<div>'+c[en].replace(/<br\s*\/?>/gi,' ')+'</div>','text/html').body.textContent.replace(/\s+/g,' ').trim()}return null}return null}
function excerpt(text,term){if(!text)return null;let target=key(term),normalized=key(text),variants=[target];if(!target.includes(' ')){for(let [form,lemma] of Object.entries(window.HYRULE_ALIASES107||{}))if(key(lemma)===target&&form.length<60)variants.push(key(form))}let hit=null;for(let v of [...new Set(variants)].filter(Boolean).sort((a,b)=>b.length-a.length)){let m=new RegExp('(^|[^a-z0-9])('+esc(v)+')(?=$|[^a-z0-9])','i').exec(normalized);if(m){hit={index:m.index+m[1].length,form:m[2]};break}}if(!hit)return null;let parts=[...text.matchAll(/\S+/g)],idx=parts.findIndex(x=>x.index+x[0].length>hit.index);if(idx<0)return null;let from=Math.max(0,idx-5),to=Math.min(parts.length,from+16);from=Math.max(0,to-16);return {text:(from?'… ':'')+parts.slice(from,to).map(x=>x[0]).join(' ')+(to<parts.length?' …':''),form:hit.form}}
async function find(r,term){let k=name(r)+'|'+key(term),saved=load('hyrule111:fragments',{});if(saved[k])return saved[k];let result=excerpt(locate(await getGroup(r.group),r),term);if(result){saved[k]=result;for(let old of Object.keys(saved).slice(0,Math.max(0,Object.keys(saved).length-40)))delete saved[old];store('hyrule111:fragments',saved)}return result}
function draw(p,data){p.replaceChildren();for(let part of data.text.split(new RegExp('('+esc(data.form)+')','gi'))){if(!part)continue;const node=key(part)===key(data.form)?el('mark','',p,'dialogue-hit111'):p;clickable(node,part,data.text)}}
function enrich(){let root=$('lookupBody'),title=$('lookupTitle');if($('overlay').hidden||root.querySelector('.dialogue-preview111'))return;let term=title.dataset.term||[...title.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(),w=entry(term),box=el('section','',root,'dialogue-preview111');el('h3',tr('Contexto en tus diálogos locales','Context in your local dialogues'),box);let note=el('p',tr('Buscando en biblioteca local…','Searching local library…'),box,'muted');(async()=>{if(await localReady()!==8){if(box.isConnected){note.textContent=tr('No hay diálogos locales disponibles para este término.','No local dialogues available for this term.')}return}let hit=await searchLocal(term,refs(w));if(!box.isConnected)return;if(!hit){note.textContent=tr('Sin coincidencias en los documentos locales.','No matches in local documents.');return}note.textContent=name(hit.r);draw(el('blockquote','',box,'dialogue-snippet111'),hit.data);let link=el('a',tr('Abrir conversación en lector','Open conversation in reader'),box);link.href=href(term,hit.r)})().catch(()=>{note.textContent=tr('Biblioteca local no disponible','Local library unavailable')})}
new MutationObserver(enrich).observe($('lookupBody'),{childList:true,subtree:true});new MutationObserver(enrich).observe($('overlay'),{attributes:true,attributeFilter:['hidden']});
let chosen=null,selection=0;
function params(){let p=new URLSearchParams(location.search);return {term:p.get('dialogue')||'',ref:{group:p.get('group'),table:p.get('table'),label:p.get('label')}}}
/* Deep links must survive subsequent app renders while local corpus and cloud state initialise. */
const initialRoute133=params();
let selectedDialogue133=valid(initialRoute133.ref)?{...initialRoute133.ref}:null;
let selectedTerm133=selectedDialogue133?initialRoute133.term:'';
let deepLinkScrollPending133=!!selectedDialogue133;
function clearDialogueLink133(){
 const u=new URL(location.href);
 if(!['dialogue','group','table','label'].some(k=>u.searchParams.has(k)))return;
 for(const k of ['dialogue','group','table','label'])u.searchParams.delete(k);
 window.history.replaceState(window.history.state,'',u.pathname+u.search+u.hash);
}

/* Same-document navigation: open an exact dialogue from the word modal without
 * destroying the current application page, audio element or reader selection. */
function openDialogueInPlace139(url,{pop=false}={}){
 const u=new URL(url,location.href);
 if(u.origin!==location.origin)return false;
 const r={group:u.searchParams.get('group'),table:u.searchParams.get('table'),label:u.searchParams.get('label')};
 if(!valid(r))return false;
 selectedDialogue133={...r};
 selectedTerm133=u.searchParams.get('dialogue')||'';
 deepLinkScrollPending133=true;
 if(!pop)window.history.pushState({...window.history.state,dialogue:r},'',u.pathname+u.search+u.hash);
 const overlay=$('overlay');
 if(overlay&&!overlay.hidden){const close=$('close');if(close)close.click();else overlay.hidden=true}
 if(mode==='dialogue')render();else start('dialogue');
 requestAnimationFrame(()=>document.querySelector('.reader-shell133')?.scrollIntoView({behavior:'instant',block:'start'}));
 return true;
}
addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
 const a=event.target.closest?.('a[href]');
 if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
 let u;try{u=new URL(a.href,location.href)}catch{return}
 if(u.origin!==location.origin||!u.searchParams.has('dialogue'))return;
 const r={group:u.searchParams.get('group'),table:u.searchParams.get('table'),label:u.searchParams.get('label')};
 if(!valid(r))return;
 event.preventDefault();event.stopImmediatePropagation();
 openDialogueInPlace139(u.href);
},true);
addEventListener('popstate',()=>{const p=params();if(valid(p.ref))openDialogueInPlace139(location.href,{pop:true})});
window.HYRULE_OPEN_DIALOGUE139=openDialogueInPlace139;



const titles116={EventFlowMsg:'Personajes y eventos',DemoMsg:'Escenas cinematográficas',QuestMsg:'Misiones',ShoutMsg:'Exclamaciones',ActorType:'Objetos y personajes',LayoutMsg:'Interfaz',StaticMsg:'Textos generales',Tips:'Consejos'};
const treeCache116=new Map();
function indexDocument116(html,group){const result=[];let cap=/<caption\b[^>]*>([\s\S]*?)<\/caption>/gi,m;while((m=cap.exec(html))){const table=m[1].replace(/<[^>]*>/g,'').trim(),end=html.indexOf('</table>',cap.lastIndex);if(end<0)continue;let labels=[];for(const row of html.slice(cap.lastIndex,end).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){let c=/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/i.exec(row[1]);if(!c)continue;let label=c[1].replace(/<[^>]*>/g,'').trim();if(label&&label!=='label')labels.push({group,table,label})}if(labels.length)result.push({table,labels});cap.lastIndex=end+8}return result}
async function indexGroup116(group){if(treeCache116.has(group))return treeCache116.get(group);const rows=indexDocument116(await getGroup(group),group);treeCache116.set(group,rows);return rows}
function library116(root,w,selected,onSelect){
 const shell=el('section','',root,'library116');el('h2',tr('Biblioteca de Hyrule','Hyrule library'),shell);el('p',tr('Índice automático de documentos originales. Selecciona una categoría y una conversación.','Automatic index of original documents. Select a category and conversation.'),shell,'muted');
 const filter=el('input','',shell);filter.type='search';filter.placeholder=tr('Filtrar por identificador de diálogo','Filter by dialogue identifier');
 const tree=el('div','',shell,'library-tree116');let current=selected?.group||'EventFlowMsg',openGroup=null,token=0;
 for(const [group,title] of Object.entries(titles116)){const folder=el('details','',tree,'library-folder116');const summary=el('summary',title+' · '+group,folder);const body=el('div','',folder,'library-content116');let more=null,visible=0,tables=[],groupFilter='';
 function draw(reset=false){if(reset){visible=0;body.replaceChildren();more=null}const q=key(filter.value),filtered=tables.filter(x=>key(x.table).includes(q)||x.labels.some(y=>key(y.label).includes(q)));if(more)more.remove();for(let item of filtered.slice(visible,visible+30)){let section=el('details','',body,'library-table116');el('summary',item.table+' · '+item.labels.length,section);let content=el('div','',section);section.ontoggle=()=>{if(!section.open||content.childElementCount)return;let pos=0;function batch(){let old=content.querySelector('.library-more116');if(old)old.remove();for(let r of item.labels.slice(pos,pos+40)){let b=btn(r.label,()=>onSelect(r),content,'secondary library-label116');b.setAttribute('aria-label',item.table+' '+r.label)}pos+=40;if(pos<item.labels.length)btn(tr('Más entradas','More entries'),batch,content,'secondary library-more116')}batch()};if(selected?.group===group&&selected?.table===item.table)section.open=true}visible+=30;if(visible<filtered.length)more=btn(tr('Más conversaciones','More conversations'),()=>draw(),body,'secondary library-more116');if(!filtered.length)el('p',tr('Sin resultados','No results'),body,'muted')}
 async function populate(){if(!folder.open)return;const generation=++token;openGroup=group;body.replaceChildren();el('p',tr('Consultando índice…','Loading index…'),body,'muted');try{tables=await indexGroup116(group);if(!folder.isConnected||!folder.open||generation!==token)return;draw(true);summary.textContent=title+' · '+tables.length+' '+tr('conversaciones','conversations')}catch(e){if(folder.isConnected&&folder.open){body.replaceChildren();el('p',tr('Índice no disponible. Reintenta o descarga la biblioteca offline.','Index unavailable. Retry or download the offline library.'),body,'muted');btn(tr('Reintentar','Retry'),populate,body,'secondary')}}}
 folder.ontoggle=()=>{if(folder.open){for(let x of tree.querySelectorAll('details.library-folder116'))if(x!==folder)x.open=false;populate()}};filter.addEventListener('input',()=>{if(folder.open&&tables.length)draw(true)});if(group===current)folder.open=true;
 }
 return shell
}
const chapters120=[
['El despertar de Link','Link awakens',['QL_FirstTower','Demo003_0','Demo004_0','Demo008_0']],
['La Gran Meseta','The Great Plateau',['Npc_King_Vagrant001','Npc_King_Vagrant003','Npc_King_Vagrant004','Npc_King_Vagrant005','Npc_King_Vagrant006','Demo033_0']],
['El anciano y la paravela','The old man and the paraglider',['Npc_King_Parasail002','Npc_King_Parasail004','Npc_King_Parasail005','Npc_King_Common']],
['Camino a Kakariko','Road to Kakariko',['QL_Find_Impa','Find_Impa']],
['Impa y los recuerdos','Impa and the memories',['QL_Find_4Relic','QL_PictureMemory','Npc_Kakariko001']],
['Hatelia y la tecnología sheikah','Hateno and Sheikah technology',['Npc_AncientDoctor_Hateno','QL_Hateno_SheikPad_PowerUp','Demo032_0']],
['El dominio de los Zora','Zora’s Domain',['QL_GotoZoraVillage','GotoZoraVillage']],
['Vah Ruta','Vah Ruta',['QL_Water_Relic','Water_Relic']],
['La ciudad Goron','Goron City',['GoronCamp','GoronsRock','Npc_goron001']],
['Vah Rudania','Vah Rudania',['QL_Fire_Relic','Fire_Relic']],
['La aldea Orni','Rito Village',['Npc_Rito001','Npc_Rito002','QL_Rito_KeelSearch']],
['Vah Medoh','Vah Medoh',['QL_Wind_Relic','Wind_Relic']],
['El desierto Gerudo','Gerudo Desert',['Npc_GerudoDesert001','Npc_GerudoDesert002','Npc_oasis001']],
['Vah Naboris','Vah Naboris',['QL_Electric_Relic','Electric_Relic']],
['La espada maestra','The Master Sword',['QL_Get_MasterSword','Get_MasterSword']],
['El castillo de Hyrule','Hyrule Castle',['QL_GanonQuest','HyruleCastle']]
];
const storyTitles120={QL_FirstTower:['Sigue la piedra sheikah','Follow the Sheikah Slate'],QL_Find_Impa:['Busca a Impa','Seek Out Impa'],QL_Find_4Relic:['Libera las bestias divinas','Free the Divine Beasts'],QL_PictureMemory:['Recuerdos en imágenes','Captured Memories'],QL_Hateno_SheikPad_PowerUp:['Mejoras de la piedra sheikah','Slated for Upgrades'],QL_GotoZoraVillage:['Llega al dominio de los Zora','Reach Zora’s Domain'],QL_Water_Relic:['Misión de Vah Ruta','Divine Beast Vah Ruta'],QL_Fire_Relic:['Misión de Vah Rudania','Divine Beast Vah Rudania'],QL_Wind_Relic:['Misión de Vah Medoh','Divine Beast Vah Medoh'],QL_Electric_Relic:['Misión de Vah Naboris','Divine Beast Vah Naboris'],QL_Get_MasterSword:['La espada del héroe','The Hero’s Sword'],QL_GanonQuest:['Misión final','Final quest'],Demo003_0:['Extraer runas','Extract runes'],Demo004_0:['Activar la torre','Activate the tower'],Demo008_0:['Registrar punto de viaje','Register travel gate'],Demo033_0:['Prueba del santuario','Shrine trial'],Demo032_0:['Mejorar sensor sheikah','Upgrade Sheikah sensor']};
function storyTitle120(r){let t=storyTitles120[r.table];if(t)return tr(...t);if(/^Npc_King/i.test(r.table))return tr('Conversación con el anciano','Conversation with the old man')+' · '+r.table.split('_').at(-1);let n=chapters120.findIndex(x=>x[2].some(k=>k.toLowerCase()===r.table.toLowerCase()));return n<0?r.table:tr(chapters120[n][0],chapters120[n][1])+' · '+(chapters120[n][2].findIndex(k=>k.toLowerCase()===r.table.toLowerCase())+1)}
const chapterIcons133=['sun','route','flag','route','glossary','settings','route','book','sun','flag','route','flag','sun','flag','sword','glossary'];
const subLabels133={
Npc_King_Vagrant001:['El primer encuentro','The first encounter'],Npc_King_Vagrant003:['Explorar la meseta','Exploring the plateau'],Npc_King_Vagrant004:['El consejo del anciano','The old man’s advice'],Npc_King_Vagrant005:['Diálogo del anciano','The old man’s dialogue'],Npc_King_Vagrant006:['Otro encuentro','Another encounter'],Npc_King_Parasail002:['La conversación de la paravela I','Paraglider conversation I'],Npc_King_Parasail004:['La conversación de la paravela II','Paraglider conversation II'],Npc_King_Parasail005:['La conversación de la paravela III','Paraglider conversation III'],Npc_King_Common:['Conversaciones adicionales','Additional conversations'],Npc_Kakariko001:['Conversación en Kakariko','Kakariko conversation'],Npc_AncientDoctor_Hateno:['Encuentro en el laboratorio','Laboratory encounter'],GoronCamp:['Campamento Goron','Goron camp'],GoronsRock:['Región Goron','Goron region'],Npc_goron001:['Conversación Goron','Goron conversation'],Npc_Rito001:['Conversación Orni I','Rito conversation I'],Npc_Rito002:['Conversación Orni II','Rito conversation II'],QL_Rito_KeelSearch:['Misión de Kheel','Kheel’s quest'],Npc_GerudoDesert001:['Conversación del desierto I','Desert conversation I'],Npc_GerudoDesert002:['Conversación del desierto II','Desert conversation II'],Npc_oasis001:['Conversación en el oasis','Oasis conversation']};
function routeChapter133(r){return r?chapters120.findIndex(x=>x[2].some(k=>k.toLowerCase()===r.table.toLowerCase())):-1}
async function story120(root,onSelect,selected){let shell=el('section','',root,'story133');let heading=el('div','',shell,'story-heading133');el('small',tr('CRÓNICAS DE HYRULE','HYRULE CHRONICLES'),heading,'story-kicker133');el('h2',tr('Historia · ruta de lectura','Story · reading route'),heading);el('p',tr('Avanza capítulo a capítulo, a tu ritmo.','Explore chapter by chapter, at your pace.'),heading,'muted');let dialogueDownload=el('div','',shell,'story-download133');importControl(dialogueDownload,()=>location.reload());let actions=el('div','',shell,'story-actions133'),last=load('hyrule120:bookmark',null),limit=el('select','',actions);limit.setAttribute('aria-label',tr('Capítulos visibles · evitar spoilers','Visible chapters · avoid spoilers'));for(let [i,x] of chapters120.entries())limit.append(new Option(tr('Hasta capítulo ','Through chapter ')+(i+1)+' · '+tr(x[0],x[1]),String(i+1)));let visible=Math.min(16,Math.max(1,Number(load('hyrule120:chapterLimit',7))||7));limit.value=String(visible);if(last&&valid(last))btn(tr('Continuar lectura','Resume reading'),()=>onSelect(last),actions,'primary');let fold=btn(tr('Plegar capítulos','Collapse chapters'),()=>{for(let d of body.querySelectorAll('details'))d.open=false;store(scope()+':readerOpen133',-1)},actions,'secondary');let body=el('div','',shell,'story-tree133'),all=[];
 const loading=el('div','',shell,'reader-loading134');body.before(loading);
 loading.setAttribute('role','status');
 loading.setAttribute('aria-live','polite');
 el('span','',loading,'reader-loading-spinner134');
 const loadingText=el('span',tr('Cargando capítulos…','Loading chapters…'),loading);
 let active=selected,open=routeChapter133(selected); // No chapter expanded by default.
 function draw(){body.replaceChildren();let saved=load('hyrule120:reading',{});let total=0,read=0;for(let [i,x] of chapters120.entries()){if(i>=Number(limit.value))break;let entries=x[2].map(k=>all.find(r=>r.table.toLowerCase()===k.toLowerCase())).filter(Boolean);let done=entries.filter(r=>saved[r.group+'|'+r.table]).length;total+=entries.length;read+=done;let section=el('details','',body,'chapter133 reader-chapter-entry134'),summary=el('summary','',section,'chapter-head133');let badge=el('span',String(i+1).padStart(2,'0'),summary,'chapter-num133');let glyph=el('span','',summary,'chapter-icon133');glyph.append(icon(chapterIcons133[i]||'glossary'));let title=el('div','',summary,'chapter-title133');el('strong',tr(x[0],x[1]),title);el('small',entries.length?done+'/'+entries.length+' '+tr('lecturas','readings'):tr('Sin documentos cargados','No documents loaded'),title);let chevron=el('span','›',summary,'chapter-chevron133');let branch=el('div','',section,'chapter-branch133');if(!entries.length)el('p',all.length?tr('No se encontró esta referencia en tus documentos.','Reference not found in your documents.'):tr('No se encontraron entradas en esta categoría.','No entries found in this category.'),branch,'muted');for(let [j,r] of entries.entries()){let k=r.group+'|'+r.table,line=el('div','',branch,'chapter-leaf133');let text=subLabels133[r.table]?tr(...subLabels133[r.table]):storyTitle120(r);let b=btn('',()=>{active=r;onSelect(r);updateSelected()},line,'secondary chapter-link133');b.dataset.ref=k;b.append(icon('glossary'));let desc=el('span','',b);el('strong',text,desc);el('small',r.lines+' '+tr('fragmentos','passages'),desc);let mark=btn(saved[k]?'✓':'○',()=>{let v=load('hyrule120:reading',{});v[k]=!v[k];store('hyrule120:reading',v);open=i;draw()},line,'secondary chapter-check133');mark.title=tr('Marcar o desmarcar lectura','Toggle read');mark.setAttribute('aria-label',tr('Marcar lectura: ','Mark reading: ')+text);mark.setAttribute('aria-pressed',String(!!saved[k]));mark.classList.toggle('complete133',!!saved[k])}section.open=i===open;section.addEventListener('toggle',()=>{if(!section.isConnected)return;if(section.open){open=i;store(scope()+':readerOpen133',i);for(let other of body.querySelectorAll('details.chapter133'))if(other!==section)other.open=false}else if(open===i){open=-1;store(scope()+':readerOpen133',-1)}})}
 updateSelected();let existing=shell.querySelector('.story-progress133');if(!existing){existing=el('div','',shell,'story-progress133');body.before(existing)}existing.replaceChildren();el('small',read+'/'+total+' '+tr('conversaciones leídas','conversations read'),existing);meter(existing,total?read*100/total:0)}
 function updateSelected(){let k=active?active.group+'|'+active.table:'';for(let b of body.querySelectorAll('[data-ref]')){b.classList.toggle('active133',b.dataset.ref===k);b.setAttribute('aria-current',b.dataset.ref===k?'true':'false')}}
 shell.addEventListener('hyrule:reading-marked',draw);
 limit.onchange=()=>{store('hyrule120:chapterLimit',Number(limit.value));if(open>=Number(limit.value))open=-1;draw()};
 shell.addEventListener('hyrule:reader-selected',e=>{active=e.detail;updateSelected()});
 const sources=[['QuestMsg','Misiones'],['EventFlowMsg','Conversaciones'],['DemoMsg','Escenas']];
 let success=0;
 for(const [group,label] of sources){
  if(!shell.isConnected)return shell;
  loadingText.textContent=tr('Cargando ','Loading ')+label+'…';
  try{
   const rows=await indexGroup116(group);
   for(const item of rows)all.push({group,table:item.table,label:item.labels[0]?.label,lines:item.labels.length});
   success++;
  }catch(error){
   console.warn('Biblioteca: no se pudo abrir '+group,error?.message||error);
  }
  if(!shell.isConnected)return shell;
  draw();
  // Give the browser a frame between groups instead of rebuilding the entire
  // library synchronously. Each group is usable while the next one arrives.
  await new Promise(resolve=>requestAnimationFrame(resolve));
 }
 if(!shell.isConnected)return shell;
 loading.remove();
 if(!success){
  body.replaceChildren();
  el('p',tr('No se pudo cargar la biblioteca local. Revisa los archivos importados.','Unable to load local library. Check imported files.'),body,'muted');
 }
 return shell
}
let dialogueAudio121=null,voiceWorker121=null,translationWorker121=null,voiceJob121=0,translationJob121=0,voiceContext121=null,neuralUnavailable121=false;
const cache121='hyrule-dialogue-media121',voicePending121=new Map(),translationPending121=new Map();
const hash121=async(text)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(x=>x.toString(16).padStart(2,'0')).join('');

/* Chrome/macOS offline fallback for uncached dialogue passages. */

/* Voice filtering for dialogue learning: exclude novelty voices such as Albert. */
function naturalVoice121(available,preferredURI=''){
 const novelty=/\b(?:albert|bad news|good news|bells|boing|bubbles|cellos|deranged|hysterical|pipe organ|organ|trinoids|whisper|zarvox|fred|junior|ralph|kathy|princess)\b/i;
 const candidates=(available||[]).filter(v=>/^en(?:[-_]|$)/i.test(v.lang||'')&&!novelty.test((v.name||'')+' '+(v.voiceURI||'')));
 function quality(v){
  const name=(v.name||'')+' '+(v.voiceURI||'');
  let score=0;
  if(/\b(?:neural|natural|premium)\b/i.test(name))score+=100;
  if(/\benhanced\b/i.test(name))score+=75;
  if(/\b(?:ava|zoe)\b/i.test(name))score+=85;
  else if(/\b(?:samantha|allison|serena|jamie|jenny|aria)\b/i.test(name))score+=70;
  else if(/\b(?:alex|aaron|daniel|oliver|kate|emma|sonia|ryan|natasha|william|amy)\b/i.test(name))score+=52;
  if(/\bgoogle\b/i.test(name))score+=65;
  if(/\bmicrosoft\b/i.test(name))score+=55;
  if(/^en[-_]US$/i.test(v.lang||''))score+=20;
  if(v.localService)score+=8;
  if(preferredURI&&v.voiceURI===preferredURI)score+=300;
  return score;
 }
 return candidates.sort((x,y)=>quality(y)-quality(x))[0]||null;
}
function nativeSpeech121(text,rate,events={}){
 const engine=window.speechSynthesis;
 if(!engine||!window.SpeechSynthesisUtterance)throw Error(tr('Voz del dispositivo no disponible','Device voice unavailable'));
 const words=String(text).trim().match(/\S+\s*/g)||[];
 const chunks=[];let chunk='';
 for(let token of words){
  if(chunk.length+token.length>170&&chunk){chunks.push(chunk.trim());chunk=''}
  while(token.length>170){chunks.push(token.slice(0,170));token=token.slice(170)}
  chunk+=token;
 }
 if(chunk.trim())chunks.push(chunk.trim());
 if(!chunks.length)throw Error('Empty speech text');
 let cancelled=false,index=0,voice=null,voiceTimer=null,voiceListener=null;
 function clean(){
  if(voiceTimer!==null){clearTimeout(voiceTimer);voiceTimer=null}
  if(voiceListener){engine.removeEventListener?.('voiceschanged',voiceListener);voiceListener=null}
 }
 function fail(reason){
  if(cancelled)return;
  cancelled=true;clean();events.onError?.(reason);
 }
 function sayNext(){
  if(cancelled)return;
  if(index>=chunks.length){cancelled=true;events.onEnd?.();return}
  const item=new SpeechSynthesisUtterance(chunks[index++]);
  item.lang=voice.lang||'en-US';
  item.rate=Math.max(.65,Math.min(1.35,Number(rate)||1));
  item.volume=1;item.voice=voice;
  item.onstart=()=>{if(!cancelled)events.onStart?.(voice.name||'English')};
  item.onend=()=>{if(!cancelled)sayNext()};
  item.onerror=e=>fail(e?.error||'speech-synthesis');
  try{engine.speak(item);if(engine.paused)engine.resume()}
  catch(error){fail(error?.message||'speech-synthesis')}
 }
 function start(){
  if(cancelled)return true;
  const available=engine.getVoices()||[];
  voice=naturalVoice121(available,settings.voice);
  if(!voice){
   if(!available.length)return false;
   fail(tr('No hay una voz inglesa natural instalada. Instala Ava o Samantha (Enhanced) en macOS.','No natural English voice installed. Install Ava or Samantha (Enhanced) on macOS.'));
   return true;
  }
  clean();engine.cancel();sayNext();return true;
 }
 // Chrome may return an empty voice list before the voiceschanged event.
 queueMicrotask(()=>{
  if(cancelled||start()!==false)return;
  voiceListener=()=>{if(!cancelled)start()};
  engine.addEventListener?.('voiceschanged',voiceListener);
  voiceTimer=setTimeout(()=>{
   if(cancelled)return;
   if(start()===false)fail(tr('No hay voces inglesas disponibles. Comprueba las voces instaladas en macOS.','No English voices available. Check installed macOS voices.'));
  },1600);
 });
 return {stop(){if(cancelled)return;cancelled=true;clean();engine.cancel()}};
}

/* Try cached Piper first, then avoid holding the interface on large model downloads. */
async function generatedVoice121(text,progress,live){
 if(neuralUnavailable121)throw Error('Piper unavailable this session');
 let timer;
 try{
  return await Promise.race([
   generated121('voice',text,progress,live),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Piper model timeout')),7500)})
  ]);
 }catch(error){
  neuralUnavailable121=true;
  cancelWorker122('voice');
  throw error;
 }finally{clearTimeout(timer)}
}
function worker121(type){let existing=type==='voice'?voiceWorker121:translationWorker121;if(existing)return existing;let w=new Worker(type==='voice'?'/voice-worker121.mjs?v=1036.22':'/translate-worker121.js',{type:'module'}),jobs=type==='voice'?voicePending121:translationPending121;w.onmessage=e=>{let d=e.data,j=jobs.get(d.id);if(!j)return;if(d.progress){j.progress?.(d.progress);return}jobs.delete(d.id);d.error?j.reject(Error(d.error)):j.resolve(d.result)};w.onerror=()=>{for(let j of jobs.values())j.reject(Error(tr('No se pudo cargar el modelo. Revisa tu conexión.','Could not load model. Check your connection.')));jobs.clear();w.terminate();if(type==='voice')voiceWorker121=null;else translationWorker121=null};if(type==='voice')voiceWorker121=w;else translationWorker121=w;return w}
function task121(type,text,progress){let w=worker121(type),jobs=type==='voice'?voicePending121:translationPending121,id=type==='voice'?++voiceJob121:++translationJob121;return new Promise((resolve,reject)=>{jobs.set(id,{resolve,reject,progress});w.postMessage({id,text})})}
async function generated121(type,text,progress,live=()=>true){let hash=await hash121(type+'|'+text),path='/__dialogue121/'+type+'/'+hash,c=await caches.open(cache121),saved=await c.match(path);if(saved)return type==='voice'?saved.blob():saved.text();if(!live())throw Error('Cancelled');let result=await task121(type,text,progress);await c.put(path,new Response(result,{headers:{'Content-Type':type==='voice'?'audio/wav':'text/plain;charset=utf-8'}})).catch(()=>{});return result}
function cancelWorker122(type){const jobs=type==='voice'?voicePending121:translationPending121,w=type==='voice'?voiceWorker121:translationWorker121;if(!jobs.size)return;w?.terminate();if(type==='voice')voiceWorker121=null;else translationWorker121=null;for(let j of jobs.values())j.reject(Error('Cancelled'));jobs.clear()}
function readerStop121(){let a=dialogueAudio121;dialogueAudio121=null;if(!a)return;cancelWorker122('voice');try{a.source?.stop()}catch{}try{a.native?.stop()}catch{}if(a.button.isConnected){a.button.textContent=a.button.dataset.idleLabel||tr('Escuchar','Listen');a.button.setAttribute('aria-pressed','false');a.status.textContent=''}}
let activeWave129=null;const oldStop121=stop;stop=function(){activeWave129?.pause();readerStop121();return oldStop121()};
async function playDialogue121(text,button,status,rate=1){
 if(dialogueAudio121?.button===button){readerStop121();return}
 stop();
 let current={button,status};dialogueAudio121=current;
 button.textContent=tr('Detener','Stop');button.setAttribute('aria-pressed','true');
 status.textContent=tr('Preparando audio…','Preparing audio…');
 function fallback(error){
  if(dialogueAudio121!==current)return;
  status.textContent=tr('Piper no disponible · iniciando voz inglesa del dispositivo…','Piper unavailable · starting device English voice…');
  try{
   current.native=nativeSpeech121(text,rate,{
    onStart:name=>{if(dialogueAudio121===current)status.textContent=tr('Reproduciendo voz del dispositivo · ','Playing device voice · ')+name},
    onEnd:()=>{if(dialogueAudio121!==current)return;readerStop121();status.textContent=tr('Audio finalizado · voz del dispositivo','Audio finished · device voice')},
    onError:detail=>{if(dialogueAudio121!==current)return;readerStop121();status.textContent=tr('La voz del dispositivo tampoco pudo reproducirse: ','Device voice could not play either: ')+String(detail)}
   })
  }catch(nativeError){
   readerStop121();
   status.textContent=tr('No se pudo iniciar audio: ','Could not start audio: ')+String(nativeError.message||nativeError);
  }
 }
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw Error(tr('Web Audio no disponible','Web Audio unavailable'));
  voiceContext121||=new AC();
  await voiceContext121.resume();
  if(dialogueAudio121!==current||!button.isConnected)return;
  const wav=await generatedVoice121(text,p=>{
   if(dialogueAudio121===current)status.textContent=tr('Preparando Piper · ','Preparing Piper · ')+p
  },()=>dialogueAudio121===current&&button.isConnected);
  if(dialogueAudio121!==current||!button.isConnected)return;
  const buffer=await voiceContext121.decodeAudioData(await wav.arrayBuffer());
  if(dialogueAudio121!==current||!button.isConnected)return;
  const source=voiceContext121.createBufferSource();source.buffer=buffer;source.playbackRate.value=rate;
  source.connect(voiceContext121.destination);current.source=source;
  source.onended=()=>{if(dialogueAudio121===current){readerStop121();status.textContent=tr('Audio finalizado · Piper','Audio finished · Piper')}};
  source.start();
  status.textContent=tr('Piper · voz neuronal','Piper · neural voice');
 }catch(error){fallback(error)}
}
let activeTranslation122=null;
function cancelTranslation122(){let job=activeTranslation122;activeTranslation122=null;if(!job)return;cancelWorker122('translation');job.reset()}
function renderTranslation122(text,parent,bar){
 let row=el('div','',parent,'dialogue-translation121'),caption=el('small',tr('Español · traducción automática','Spanish · automatic translation'),row),result=el('p','',row,'translation');row.hidden=true;
 let translated=false,button=btn(tr('Traducir','Translate'),()=>translate(),bar,'secondary');button.setAttribute('aria-expanded','false');
 function hide(){row.hidden=true;button.textContent=tr('Traducir','Translate');button.setAttribute('aria-expanded','false')}
 async function translate(){
  if(activeTranslation122?.button===button){cancelTranslation122();return}
  if(translated){row.hidden=!row.hidden;button.textContent=row.hidden?tr('Traducir','Translate'):tr('Ocultar traducción','Hide translation');button.setAttribute('aria-expanded',String(!row.hidden));return}
  cancelTranslation122();const job={button,reset:hide};activeTranslation122=job;row.hidden=false;button.textContent=tr('Cancelar traducción','Cancel translation');button.setAttribute('aria-expanded','true');result.textContent=tr('Traduciendo este fragmento…','Translating this passage…');
  try{let out=await generated121('translation',text,p=>{if(activeTranslation122===job&&row.isConnected)result.textContent=tr('Cargando modelo de español · ','Loading Spanish model · ')+p},()=>activeTranslation122===job&&row.isConnected);if(activeTranslation122!==job||!row.isConnected)return;translated=true;result.textContent=out;button.textContent=tr('Ocultar traducción','Hide translation');activeTranslation122=null}
  catch(e){if(activeTranslation122!==job)return;activeTranslation122=null;result.textContent=tr('Traducción no disponible. Pulsa para reintentar.','Translation unavailable. Tap to retry.');button.textContent=tr('Reintentar traducción','Retry translation')}
 }
}
const protected127=new Set('a an the and or but to of in on at by for from with as into onto over under is am are was were be been being it its he she they them we us i me my your you his her our their that this these those if so than not no do does did can could will would shall should may might must have has had there here then when where who whom whose what which why how also just very too both either neither each every any some all such more most much many few little only even still yet up out off down about through between upon against until during before after because while although though since unless whether yourself myself himself herself itself ourselves themselves yourselves yours mine hers ours theirs d s t re ve ll m'.split(' '));
const words127=s=>String(s).match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[];
const normalize127=s=>String(s).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
const levels127=[['low','Bajo','Low',.25],['medium','Medio','Medium',.50],['high','Alto','High',.80],['native','Nativo','Native',1]];
function align127(expected,actual){let n=expected.length,m=actual.length;if(n*m>1000000)return {matches:0,errors:expected.map((v,i)=>({expected:v,actual:actual[i]||'',ok:normalize127(v)===normalize127(actual[i]||'')})),extra:actual.slice(n)};let d=Array.from({length:n+1},()=>new Uint32Array(m+1));for(let i=0;i<=n;i++)d[i][0]=i;for(let j=0;j<=m;j++)d[0][j]=j;for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+Number(normalize127(expected[i-1])!==normalize127(actual[j-1])));let i=n,j=m,errors=[],extra=[],matches=0;while(i||j){if(i&&j&&d[i][j]===d[i-1][j-1]+Number(normalize127(expected[i-1])!==normalize127(actual[j-1]))){let ok=normalize127(expected[i-1])===normalize127(actual[j-1]);if(ok)matches++;errors.push({expected:expected[--i],actual:actual[--j],ok})}else if(i&&d[i][j]===d[i-1][j]+1)errors.push({expected:expected[--i],actual:'',ok:false});else extra.push(actual[--j])}return {matches,errors:errors.reverse(),extra:extra.reverse()}}
function wavePlayer129(parent,text){
 const shell=el('section','',parent,'wave-player129'),top=el('div','',shell,'wave-top129'),speedPrefs=Object.assign({normal:1,slow:.75},load('hyrule129:audioSpeeds',{}));
 let status=el('small',tr('Pulsa reproducir para preparar el audio.','Press play to prepare audio.'),shell,'wave-status129'),choice='normal',buffer=null,source=null,offset=0,startAt=0,rate=1,playing=false,loading=false,sequence=0,frame=0,disposed=false,nativePlayer=null;
 const controls={};for(let [key,label,ico,values] of [['normal',tr('Normal','Normal'),'volume',[.8,.9,1,1.1,1.2,1.25,1.5]],['slow',tr('Lenta','Slow'),'turtle',[.5,.6,.65,.7,.75,.8,.85,.9,.95]]]){let item=el('div','',top,'wave-speed129'),b=btn('',()=>select(key),item,'wave-round129'),svg=icon(ico);b.append(svg);let hint=el('kbd',key==='normal'?'1':'2',b,'wave-key132');hint.setAttribute('aria-hidden','true');b.setAttribute('aria-keyshortcuts',key==='normal'?'1':'2');b.setAttribute('aria-label',label+' · '+tr('Reproducir o pausar','Play or pause'));b.title=label;let line=el('div','',item,'wave-rate129');el('label',label,line);let dropdown=el('select','',line);dropdown.setAttribute('aria-label',tr('Velocidad ','Speed ')+label);for(let v of values)dropdown.append(new Option(v.toFixed(2).replace(/0$/,'').replace(/\.$/,'')+'×',String(v)));if(!values.includes(+speedPrefs[key]))speedPrefs[key]=key==='normal'?1:.75;dropdown.value=String(speedPrefs[key]);dropdown.onchange=()=>{speedPrefs[key]=Number(dropdown.value);store('hyrule129:audioSpeeds',speedPrefs);if(choice===key){if(nativePlayer){pause();playNative()}else if(playing){offset=position();halt();launch()}else rate=speedPrefs[key];update()}};controls[key]={b,dropdown}}
 let transport=el('div','',top,'wave-transport129'),back=btn('−5 s',()=>seek(position()-5),transport,'secondary wave-skip129'),toggle=btn('▶',()=>select(choice),transport,'wave-toggle129'),forward=btn('+5 s',()=>seek(position()+5),transport,'secondary wave-skip129');back.setAttribute('aria-label',tr('Retroceder 5 segundos','Back 5 seconds'));forward.setAttribute('aria-label',tr('Adelantar 5 segundos','Forward 5 seconds'));
 let graph=el('div','',shell,'wave-graph129'),bars=el('div','',graph,'wave-bars129');bars.setAttribute('aria-hidden','true');let peaks=Array.from({length:72},()=>el('i','',bars));for(let b of peaks)b.style.height='12%';let slider=el('input','',graph,'wave-seek129');slider.type='range';slider.min='0';slider.max='1';slider.step='.01';slider.value='0';slider.disabled=true;slider.setAttribute('aria-label',tr('Posición de reproducción','Playback position'));
 let clocks=el('div','',shell,'wave-clocks129'),elapsed=el('span','0:00',clocks),duration=el('span','–:––',clocks);
 const time=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
 const position=()=>Math.max(0,Math.min(buffer?.duration||0,playing?offset+(voiceContext121.currentTime-startAt)*rate:offset));
 function update(){let pos=position(),d=buffer?.duration||0,pct=d?pos/d:0,speaking=playing||!!nativePlayer;elapsed.textContent=time(pos);duration.textContent=d?time(d):'–:––';slider.max=String(d||1);slider.value=String(pos);slider.disabled=!buffer;slider.setAttribute('aria-valuetext',time(pos)+' / '+time(d));back.disabled=forward.disabled=!buffer;graph.style.setProperty('--wave-pct129',(pct*100)+'%');for(let [i,b] of peaks.entries())b.classList.toggle('played129',(i+.5)/peaks.length<=pct);for(let [k,v] of Object.entries(controls)){v.b.classList.toggle('chosen129',k===choice);v.b.classList.toggle('playing129',k===choice&&speaking);v.b.setAttribute('aria-pressed',String(k===choice&&speaking))}toggle.textContent=loading?'■':speaking?'Ⅱ':'▶';toggle.setAttribute('aria-label',loading?tr('Cancelar preparación','Cancel loading'):speaking?tr('Detener','Stop'):tr('Reproducir','Play'));shell.dataset.playing=String(speaking);shell.dataset.loading=String(loading);shell.dataset.native=String(!!nativePlayer)}
 function tick(){update();if(playing&&!disposed)frame=requestAnimationFrame(tick)}
 function halt(){cancelAnimationFrame(frame);playing=false;let old=source;source=null;if(old){old.onended=null;try{old.stop();old.disconnect()}catch{}}}
 function pause(){if(playing){offset=position();halt()}if(nativePlayer){let player=nativePlayer;nativePlayer=null;player.stop()}if(loading){sequence++;loading=false;cancelWorker122('voice')}if(activeWave129===api)activeWave129=null;if(!disposed){status.textContent=buffer?tr('En pausa · puedes mover la onda','Paused · seek anywhere'):tr('Pulsa reproducir para escuchar.','Press play to listen.');update()}}
 function launch(){if(!buffer||disposed)return;halt();if(offset>=buffer.duration-.025)offset=0;rate=Number(speedPrefs[choice]);source=voiceContext121.createBufferSource();source.buffer=buffer;source.playbackRate.value=rate;source.connect(voiceContext121.destination);let node=source;node.onended=()=>{if(source!==node)return;halt();offset=buffer.duration;if(activeWave129===api)activeWave129=null;status.textContent=tr('Audio finalizado','Playback finished');update()};startAt=voiceContext121.currentTime;playing=true;activeWave129=api;node.start(0,offset);status.textContent=tr('Reproduciendo · ','Playing · ')+rate+'×';tick()}

 function playNative(){
  loading=false;offset=0;
  try{
   let player;
   player=nativeSpeech121(text,Number(speedPrefs[choice]),{
    onStart:name=>{if(nativePlayer===player)status.textContent=tr('Voz del dispositivo · ','Device voice · ')+name+tr(' · sin búsqueda en la onda',' · seeking unavailable')},
    onEnd:()=>{if(nativePlayer!==player)return;nativePlayer=null;if(activeWave129===api)activeWave129=null;status.textContent=tr('Audio finalizado · voz del dispositivo','Audio finished · device voice');update()},
    onError:error=>{if(nativePlayer!==player)return;nativePlayer=null;if(activeWave129===api)activeWave129=null;status.textContent=tr('No se pudo reproducir voz del dispositivo: ','Device voice could not play: ')+String(error);update()}
   });
   nativePlayer=player;activeWave129=api;
   status.textContent=tr('Voz inglesa del dispositivo · sin control de búsqueda','Device English voice · seeking unavailable');
  }catch(error){
   nativePlayer=null;activeWave129=null;
   status.textContent=tr('Audio no disponible: ','Audio unavailable: ')+String(error.message||error);
  }
  update();
 }
 function drawWave(){let data=buffer.getChannelData(0),max=0,values=peaks.map((_,i)=>{let start=Math.floor(i*data.length/peaks.length),end=Math.floor((i+1)*data.length/peaks.length),sum=0,n=0;for(let j=start;j<end;j+=Math.max(1,Math.floor((end-start)/180))){sum+=data[j]*data[j];n++}let rms=Math.sqrt(sum/Math.max(n,1));max=Math.max(max,rms);return rms});for(let [i,b] of peaks.entries())b.style.height=(8+92*Math.sqrt(values[i]/(max||1)))+'%';update()}
 function seek(v){if(!buffer)return;let was=playing;offset=Math.max(0,Math.min(buffer.duration,Number(v)||0));halt();if(was&&offset<buffer.duration)launch();else {if(activeWave129===api)activeWave129=null;update()}}
 slider.oninput=()=>seek(+slider.value);toggle.setAttribute('aria-keyshortcuts','3');
 const keys=el('div','',shell,'wave-shortcuts132');el('span',tr('Atajos de teclado','Keyboard shortcuts'),keys,'wave-key-title132');
 for(let [number,es,en] of [['1','Normal desde el inicio / pausa','Normal from start / pause'],['2','Lento desde el inicio / pausa','Slow from start / pause'],['3','Continuar / pausa','Resume / pause']]){let item=el('span','',keys,'wave-key-item132');el('kbd',number,item);item.append(document.createTextNode(tr(es,en)))}
 const label=el('label','',keys,'wave-key-switch132'),enabled=el('input','',label);enabled.type='checkbox';enabled.checked=load('hyrule132:audioKeys',true)!==false;label.append(document.createTextNode(tr('Atajos activos','Shortcuts on')));enabled.onchange=()=>store('hyrule132:audioKeys',enabled.checked);enabled.setAttribute('aria-label',tr('Activar atajos numéricos','Enable number shortcuts'));
 function replay(key){if(disposed)return;if((playing||loading||nativePlayer)&&choice===key){pause();return}if(nativePlayer){pause();choice=key;playNative();return}if(loading){choice=key;offset=0;update();return}if(playing){halt();offset=0;choice=key;launch();return}offset=0;select(key)}
 function shortcut(e){if(disposed||!parent.open||!parent.isConnected||!$('overlay').hidden||document.querySelector('.listen-dictionary130[open]')||!enabled.checked||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!['1','2','3'].includes(e.key))return;if(e.target instanceof HTMLSelectElement)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='3')select(choice);else replay(e.key==='1'?'normal':'slow')}
 window.addEventListener('keydown',shortcut,true);
 async function select(key){
  if(disposed)return;
  if(loading){if(choice===key){pause();return}choice=key;update();return}
  if(nativePlayer){if(choice===key){pause();return}pause();choice=key;playNative();return}
  if(playing){if(choice===key){pause();return}offset=position();halt();choice=key;launch();return}
  choice=key;stop();activeWave129=api;
  let seq=++sequence;loading=true;
  status.textContent=tr('Preparando audio…','Preparing audio…');update();
  try{
   if(neuralUnavailable121){if(seq!==sequence||disposed)return;playNative();return}
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)throw Error('Web Audio unavailable');
   voiceContext121||=new AC();
   await voiceContext121.resume();
   if(seq!==sequence||disposed)return;
   if(!buffer){
    const wav=await generatedVoice121(text,p=>{
     if(seq===sequence&&!disposed)status.textContent=tr('Preparando Piper · ','Preparing Piper · ')+p
    },()=>seq===sequence&&!disposed&&shell.isConnected);
    if(seq!==sequence||disposed)return;
    const decoded=await voiceContext121.decodeAudioData(await wav.arrayBuffer());
    if(seq!==sequence||disposed)return;
    buffer=decoded;drawWave()
   }
   loading=false;launch()
  }catch(error){
   if(seq!==sequence||disposed)return;
   neuralUnavailable121=true;
   playNative();
  }
 }
 const api={pause,dispose(){window.removeEventListener('keydown',shortcut,true);pause();disposed=true;buffer=null;cancelAnimationFrame(frame)}};update();return api
}
function listeningLookup130(dlg,word,context,trigger){
 const overlay=$('overlay');if(!overlay.hidden||!dlg.open)return;
 stop();const marker=document.createComment('lookup position');overlay.before(marker);
 const host=el('dialog','',document.body,'listen-dictionary130');host.setAttribute('aria-label',tr('Diccionario y Word Bank','Dictionary and Word Bank'));host.append(overlay);
 let restored=false;function restore(){if(restored)return;restored=true;observer.disconnect();marker.replaceWith(overlay);if(host.open)host.close();host.remove();if(dlg.open){document.body.style.overflow='hidden';trigger.classList.toggle('saved',!!bank[norm(word)]);trigger.focus({preventScroll:true})}}
 const observer=new MutationObserver(()=>{if(overlay.hidden)restore()});observer.observe(overlay,{attributes:true,attributeFilter:['hidden']});
 host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeModal()}},true);
 host.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
 host.addEventListener('close',()=>{if(!restored){overlay.hidden=true;restore()}});
 try{host.showModal();Promise.resolve(lookup(word,context,entry(word)||undefined)).catch(()=>{if(overlay.hidden)restore();else toast(tr('No se pudo consultar la palabra.','Could not look up word.'))})}catch(e){restore();toast(tr('No se pudo abrir el diccionario.','Could not open dictionary.'))}
}
const trackWord131=w=>{let n=normalize127(w);return n.length>1&&/\p{L}/u.test(n)&&!protected127.has(n)&&!["i'm","you're","he's","she's","it's","we're","they're","i'll","you'll","he'll","she'll","we'll","they'll","i've","you've","we've","they've","i'd","you'd","he'd","she'd","we'd","they'd","don't","doesn't","didn't","isn't","aren't","wasn't","weren't","won't","wouldn't","can't","couldn't","shouldn't","haven't","hasn't","hadn't","there's","that's","let's"].includes(n)};
function paintReader131(section,x){if(!section?.isConnected)return;let p=section.querySelector('.reader-text123');if(!p)return;const text=x.text.replace(/\s+/g,' ').trim(),id=x.group+'|'+x.table+'|'+x.label,record=load('hyrule127:listening:'+scope(),{})[id],states=record?.wordResults131||{};let i=0,good=0,bad=0,total=0;for(let b of p.querySelectorAll('[data-word-index131]')){let idx=Number(b.dataset.wordIndex131),w=normalize127(b.textContent),eligible=trackWord131(w),r=states[idx],ok=eligible&&r?.word===w&&typeof r.ok==='boolean'?r.ok:null;b.classList.toggle('reader-correct131',ok===true);b.classList.toggle('reader-wrong131',ok===false);b.dataset.listeningStatus=ok===true?'correct':ok===false?'wrong':'unassessed';if(eligible)total++;if(ok===true)good++;if(ok===false)bad++;b.title=ok===true?tr('Listening: correcta','Listening: correct'):ok===false?tr('Listening: pendiente de corregir','Listening: needs correction'):tr('Consultar palabra','Look up word')}
let legend=section.querySelector('.reader-legend131');if(!legend){legend=el('div','',section,'reader-legend131');legend.setAttribute('aria-live','polite');p.after(legend)}legend.replaceChildren();legend.hidden=good+bad===0;for(let [label,count,cls] of [[tr('Aciertos','Correct'),good,'reader-correct131'],[tr('Por corregir','Needs correction'),bad,'reader-wrong131'],[tr('Sin evaluar','Not assessed'),Math.max(0,total-good-bad),'']]){let tag=el('span','',legend,cls);el('i','',tag);tag.append(document.createTextNode(label+' '+count))}}
function readerText131(parent,x){let text=x.text.replace(/\s+/g,' ').trim(),i=0;for(let [j,part] of text.split(/([\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*)/gu).entries()){if(j%2){let b=btn(part,()=>lookup(part,text),parent,'token'+(bank[norm(part)]?' saved':''));b.type='button';b.dataset.wordIndex131=String(i++);b.setAttribute('aria-label',tr('Consultar ','Look up ')+part)}else parent.append(document.createTextNode(part))}}
function openListening127(x,trigger){
 const text=x.text.replace(/\s+/g,' ').trim(),expected=words127(text);if(!expected.length)return;
 stop();cancelTranslation122();
 const key='hyrule127:listening:'+scope(),id=x.group+'|'+x.table+'|'+x.label;
 let saved=load(key,{}),record=saved[id]||{},level=levels127.some(v=>v[0]===record.lastLevel)?record.lastLevel:'low',attempts=record.attempts||0;
 let oldOverflow=document.body.style.overflow,dlg=el('dialog','',document.body,'listen-modal127');
 dlg.setAttribute('aria-labelledby','listen-title127');let header=el('div','',dlg,'listen-head127'),heading=el('h2',tr('Practicar listening','Listening practice'),header);heading.id='listen-title127';
 let close=btn('×',()=>dlg.close(),header,'secondary');close.setAttribute('aria-label',tr('Cerrar','Close'));close.autofocus=true;
 el('p',tr('Escucha el diálogo de Zelda y escribe exactamente lo que oyes.','Listen to the Zelda dialogue and type exactly what you hear.'),dlg,'muted');
 const player129=wavePlayer129(dlg,text);
 let controls=el('div','',dlg,'listen-level127'),challenge=el('div','',dlg,'listen-challenge127'),result=el('section','',dlg,'listen-result127'),actions=el('div','',dlg,'listen-footer127');
 result.setAttribute('aria-live','polite');let currentMask=[],inputs=[],nativeInput=null,graded=false;const levelButtons=new Map();function wordLink(parent,word,context=''){let b=btn(word,()=>listeningLookup130(dlg,word,context,b),parent,'listen-word130'+(bank[norm(word)]?' saved':''));b.type='button';b.title=tr('Consultar significado y guardar en Word Bank','Look up meaning and save to Word Bank');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',tr('Consultar ','Look up ')+word);return b}function linkSentence(parent,value){for(let [i,part] of String(value).split(/([\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*)/gu).entries()){if(i%2)wordLink(parent,part,text);else parent.append(document.createTextNode(part))}}
 for(let [k,es,en] of levels127){let b=btn(tr(es,en),()=>{if(k!==level){level=k;build(true)}},controls,'secondary');levelButtons.set(k,b)}
 function chooseMask(){let candidates=expected.map((w,i)=>i).filter(i=>trackWord131(expected[i]));if(!candidates.length)return [];for(let i=candidates.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}let ratio=levels127.find(v=>v[0]===level)[3];return candidates.slice(0,Math.max(1,Math.ceil(candidates.length*ratio))).sort((a,b)=>a-b)}
 function build(newMask){graded=false;challenge.replaceChildren();result.replaceChildren();actions.replaceChildren();inputs=[];nativeInput=null;for(let [k,b] of levelButtons){b.classList.toggle('selected127',k===level);b.setAttribute('aria-pressed',String(k===level))}if(newMask)currentMask=level==='native'?expected.map((_,i)=>i):chooseMask();
 let native=level==='native';if(!native&&!currentMask.length){el('p',tr('Este fragmento solo contiene palabras funcionales. Usa el nivel Nativo para practicarlo.','This passage contains only function words. Use Native to practice it.'),challenge);btn(tr('Ir a Nativo','Go to Native'),()=>{level='native';build(true)},actions,'primary');return}
 el('p',native?tr('Dictado completo: escribe toda la frase, sin pistas.','Full dictation: type the entire passage without hints.'):currentMask.length+' '+tr('espacios por completar · toca las palabras visibles para consultar su significado','blanks to fill · tap visible words to look them up'),challenge,'listen-instruction127');
 if(native){nativeInput=el('textarea','',challenge,'listen-native127');nativeInput.rows=5;nativeInput.placeholder=tr('Escribe aquí lo que escuchas…','Type what you hear…');nativeInput.setAttribute('aria-label',tr('Transcripción completa','Full transcription'));nativeInput.autocapitalize='off';nativeInput.autocomplete='off';nativeInput.spellcheck=false;nativeInput.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();grade()}}}
 else{let body=el('div','',challenge,'listen-cloze127'),parts=text.split(/([\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*)/gu),wordIndex=0;for(let [i,part] of parts.entries()){if(i%2===0){body.append(document.createTextNode(part));continue}let idx=wordIndex++;if(!currentMask.includes(idx)){wordLink(body,part);continue}let wrap=el('span','',body,'listen-blank127'),input=el('input','',wrap);input.type='text';input.placeholder='…';input.autocapitalize='off';input.autocomplete='off';input.spellcheck=false;input.setAttribute('aria-label',tr('Espacio ','Blank ')+(inputs.length+1));let feedback=el('small','',wrap,'listen-wordfeedback127');inputs.push({input,feedback,idx});input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();let next=inputs[inputs.findIndex(v=>v.input===input)+1];next?next.input.focus():grade()}}}}
 let check=btn(tr('Comprobar respuestas','Check answers'),grade,actions,'primary');btn(tr('Repetir ejercicio','Retry exercise'),()=>build(false),actions,'secondary');if(!native)btn(tr('Cambiar espacios','New blanks'),()=>build(true),actions,'secondary');
 function grade(){if(graded)return;graded=true;check.disabled=true;stop();let correct,total,extra=0,wordResults131=[];
 if(native){let actual=words127(nativeInput.value),out=align127(expected,actual);correct=out.matches;total=expected.length;extra=out.extra.length;wordResults131=out.errors.map((w,idx)=>({idx,ok:w.ok}));nativeInput.readOnly=true;let detail=el('div','',result,'listen-nativefeedback127');for(let w of out.errors){let chip=el('span','',detail,w.ok?'listen-ok127':'listen-bad127');wordLink(chip,w.expected,text);if(!w.ok)el('small',tr('Escribiste: ','You typed: ')+(w.actual||'—'),chip)}if(extra)el('p',tr('Palabras adicionales: ','Extra words: ')+out.extra.join(' '),result,'listen-extra127')}
 else{correct=0;total=inputs.length;for(let {input,feedback,idx} of inputs){let typed=words127(input.value),ok=typed.length===1&&normalize127(typed[0])===normalize127(expected[idx]);if(ok)correct++;wordResults131.push({idx,ok});input.readOnly=true;input.classList.add(ok?'listen-ok127':'listen-bad127');input.setAttribute('aria-invalid',String(!ok));feedback.replaceChildren(document.createTextNode(ok?tr('✓ ','✓ '):tr('✕ Correcta: ','✕ Correct: ')));wordLink(feedback,expected[idx],text);feedback.className='listen-wordfeedback127 '+(ok?'listen-ok127':'listen-bad127')}}
 let score=Math.round(100*correct/(total+extra)),perfect=correct===total&&extra===0;
 let summary=el('div','',result,'listen-score127 '+(perfect?'listen-ok127':'listen-bad127'));el('strong',score+'% · '+correct+'/'+total+' '+tr('aciertos','correct'),summary);el('p',perfect?tr('Excelente. Completaste este nivel.','Excellent. You completed this level.'):tr('Revisa los errores, vuelve a escuchar y repite.','Review the mistakes, listen again and retry.'),summary);
 let answer=el('details','',result,'listen-original127');el('summary',tr('Ver frase completa','Show full passage'),answer);linkSentence(el('p','',answer),text);attempts++;let current=load(key,{}),r=current[id]||{attempts:0,levels:{}};r.levels||={};let l=r.levels[level]||{attempts:0,best:0};l.attempts++;l.last=score;l.best=Math.max(l.best||0,score);l.mastered=!!l.mastered||perfect;r.levels[level]=l;r.attempts=(r.attempts||0)+1;r.lastLevel=level;r.updatedAt=Date.now();r.wordResults131||={};for(let {idx,ok} of wordResults131){let w=expected[idx];if(!trackWord131(w))continue;let previous=r.wordResults131[idx],same=previous?.word===normalize127(w);r.wordResults131[idx]={word:normalize127(w),ok,correct:(same?previous.correct||0:0)+Number(ok),wrong:(same?previous.wrong||0:0)+Number(!ok),updatedAt:Date.now()}}current[id]=r;store(key,current);record=r;trigger.dataset.mastered=String(!!r.levels.native?.mastered);if(r.levels.native?.mastered)trigger.textContent=tr('Listening ✓','Listening ✓');try{sfx(perfect?'correct':'wrong')}catch{}if(perfect&&level!=='native')btn(tr('Siguiente nivel →','Next level →'),()=>{level=levels127[levels127.findIndex(v=>v[0]===level)+1][0];build(true)},actions,'primary');
 }
 }
 dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});dlg.addEventListener('close',()=>{player129.dispose();stop();document.body.style.overflow=oldOverflow;dlg.remove();if(trigger.isConnected){paintReader131(trigger.closest('.reader-entry114'),x);trigger.focus()}},{once:true});build(true);dlg.showModal();document.body.style.overflow='hidden';
}
function readerEntry121(section,x){let k=x.group+'|'+x.table+'|'+x.label,prefKey='hyrule121:readlearned:'+scope();let bar=el('div','',section,'dialogue-actions121'),audioStatus=el('small','',section,'muted');let listen=btn(tr('Escuchar','Listen'),()=>playDialogue121(x.text,listen,audioStatus),bar,'secondary');listen.setAttribute('aria-pressed','false');renderTranslation122(x.text,section,bar);let practice=btn(tr('Practicar listening','Practice listening'),()=>openListening127(x,practice),bar,'secondary listening-trigger127');practice.dataset.mastered=String(!!load('hyrule127:listening:'+scope(),{})[k]?.levels?.native?.mastered);if(practice.dataset.mastered==='true')practice.textContent='Listening ✓';let done=btn('',()=>{let saved=load(prefKey,{});if(saved[k])delete saved[k];else saved[k]=Date.now();store(prefKey,saved);update()},bar,'secondary');function update(){let checked=!!load(prefKey,{})[k];done.textContent=checked?tr('✓ Leído y aprendido','✓ Read and learned'):tr('Marcar leído y aprendido','Mark read and learned');done.setAttribute('aria-pressed',String(checked));done.classList.toggle('learned121',checked)}update()}
new MutationObserver(()=>{if(dialogueAudio121&&!dialogueAudio121.button.isConnected)readerStop121();if(activeTranslation122&&!activeTranslation122.button.isConnected)cancelTranslation122()}).observe($('study'),{childList:true,subtree:true});

function markDeepLinkWord133(section,term){
 if(!term)return null;
 const target=key(term);
 const tokens=section.querySelectorAll('.reader-text123 button.token');
 let first=null;
 for(const b of tokens){
  if(key(b.textContent)!==target)continue;
  b.classList.add('dialogue-deeplink-hit133');
  b.setAttribute('data-matched-word133',term);
  if(!first)first=b;
 }
 return first;
}
function showConversation(root,r,term=''){readerStop121();cancelTranslation122();store('hyrule120:bookmark',r);let token=++selection;root.replaceChildren();const pref=Object.assign({theme:'sepia',size:20,contrast:100,light:true},load('hyrule114:readerPrefs',{}));const appReaderTheme133=()=>document.body.classList.contains('dark95')?'dark':'light';pref.theme=appReaderTheme133();const view=el('section','',root,'reader-shelf114 continuous115'),bar=el('div','',view,'reader-tools114');let themes=el('select','',bar);for(let [v,l] of [['light','Claro'],['sepia','Sepia'],['dark','Oscuro']])themes.append(new Option(l,v));themes.value=pref.theme;function apply(){view.dataset.theme=pref.theme;view.dataset.light=String(pref.light);view.style.setProperty('--reader-size',pref.size+'px');view.style.setProperty('--reader-contrast',String(pref.contrast/100));store('hyrule114:readerPrefs',pref)}themes.onchange=()=>{pref.theme=themes.value;apply()};
let previousAppTheme133=appReaderTheme133();
const readerThemeObserver133=new MutationObserver(()=>{
 if(!view.isConnected){readerThemeObserver133.disconnect();return}
 const newTheme=appReaderTheme133();
 if(newTheme===previousAppTheme133)return;
 previousAppTheme133=newTheme;
 pref.theme=newTheme;
 themes.value=newTheme;
 apply();
});
readerThemeObserver133.observe(document.body,{attributes:true,attributeFilter:['class']});
btn('A−',()=>{pref.size=Math.max(14,pref.size-2);apply()},bar);btn('A+',()=>{pref.size=Math.min(36,pref.size+2);apply()},bar);let contrast=el('input','',bar);contrast.type='range';contrast.min=55;contrast.max=100;contrast.value=pref.contrast;contrast.oninput=()=>{pref.contrast=+contrast.value;apply()};btn(tr('Luz','Light'),()=>{pref.light=!pref.light;apply()},bar);apply();let head=el('div','',view,'reader-heading123');el('span',tr('CRÓNICAS DE HYRULE · LECTURA','HYRULE CHRONICLES · READING'),head,'reader-kicker123');el('h2',storyTitle120(r),head);el('small',r.table,head,'muted');
 const loading=el('div','',view,'reader-loading134 reader-conversation-loading134');
 loading.setAttribute('role','status');
 loading.setAttribute('aria-live','polite');
 el('span','',loading,'reader-loading-spinner134');
 const loadingLabel=el('span',tr('Abriendo conversación…','Opening conversation…'),loading);
 corpusRows(r.group).then(rows=>{
  if(token!==selection||!root.isConnected)return;
  loading.remove();let items=rows.filter(x=>x.table===r.table),summary=el('div','',view,'reader-summary123'),track=el('div','',view,'reader-track123'),fill=el('div','',track),pane=el('div','',view,'reader-scroll114');pane.tabIndex=0;pane.setAttribute('aria-label',tr('Texto de la conversación','Conversation text'));let progress=el('span','',summary,'reader-progress123');const updateProgress=()=>{let max=pane.scrollHeight-pane.clientHeight,pc=max>0?Math.round(pane.scrollTop/max*100):100;fill.style.width=pc+'%';progress.textContent=pc+'% · '+tr('posición de lectura','reading position')};pane.addEventListener('scroll',updateProgress,{passive:true});let n=items.reduce((sum,x)=>sum+x.text.trim().split(/\s+/).length,0);el('span',items.length+' '+tr('fragmentos','passages')+' · '+n+' '+tr('palabras','words')+' · '+(n<60?'A2–B1':'B1–B2'),summary,'muted');btn(tr('Marcar conversación leída','Mark conversation read'),()=>{let saved=load('hyrule120:reading',{});saved[r.group+'|'+r.table]=true;store('hyrule120:reading',saved);toast(tr('Lectura registrada','Reading recorded'));view.dispatchEvent(new CustomEvent('hyrule:reading-marked',{bubbles:true}))},summary,'secondary');let selectedSection=null,matchedWord=null;
 for(let [i,x] of items.entries()){
  const section=el('section','',pane,'reader-entry114');
  section.dataset.label=x.label;
  el('small',String(i+1).padStart(2,'0')+' / '+items.length+' · '+x.label,section,'reader-ref114');
  readerText131(el('p','',section,'reader-text123'),x);
  readerEntry121(section,x);
  paintReader131(section,x);
  if(x.label===r.label){
   selectedSection=section;
   matchedWord=markDeepLinkWord133(section,term);
  }
 }
 requestAnimationFrame(()=>{
  if(token!==selection||!pane.isConnected)return;
  if(selectedSection){
   const target=matchedWord||selectedSection;
   const paneRect=pane.getBoundingClientRect();
   const rect=target.getBoundingClientRect();
   pane.scrollTop+=rect.top-paneRect.top-Math.min(90,pane.clientHeight*.22);
  }
  updateProgress();
  if(term&&deepLinkScrollPending133){
   deepLinkScrollPending133=false;
   root.scrollIntoView({block:'start',behavior:'instant'});
  }
 })}).catch(e=>{if(token!==selection||!view.isConnected)return;loading.remove();el('p',tr('No se pudo abrir la conversación: ','Unable to open conversation: ')+String(e.message),view,'muted')})}
/* ZIP import UI retired in v10.36.16: library uses existing local/online content. */
function reader(root){
 root.classList.add('dialogue-layout123');
 // Do not consume the deep-link URL during render. Authentication and initial
 // data hydration can call render() again; the selected reference stays stable.
 let selected=selectedDialogue133?{...selectedDialogue133}:null;
 let shell=el('div','',root,'reader-shell133'),landscape=el('div','',shell,'reader-landscape133');landscape.setAttribute('aria-hidden','true');for(let i=0;i<3;i++){let layer=el('div','',landscape,'land-layer133 land-layer-'+i);if(i===2)for(let [j,ico] of ['sun','route','glossary','sword'].entries()){let s=el('span','',layer,'land-emblem133 emblem-'+j);s.append(icon(ico))}}
 let bar=el('div','',shell,'reader-top133'),namebox=el('div','',bar,'reader-topname133');el('small','BREATH OF THE WILD',namebox);el('h1',tr('Biblioteca de diálogos','Dialogue library'),namebox);let options=el('div','',bar,'reader-top-actions133'),nav=el('section','',shell,'panel reader-nav133'),view=el('section','',shell,'reader-view133'),technical=null,searchPanel=null,active=selected,tree=null;
 function select(r,preserveLink=false){if(!valid(r))return;active={...r};selectedDialogue133={...r};if(!preserveLink){selectedTerm133='';clearDialogueLink133()}showConversation(view,r,selectedTerm133);tree?.dispatchEvent(new CustomEvent('hyrule:reader-selected',{detail:r}));if(focused)focusButton.focus({preventScroll:true})}
 let techButton=btn('',()=>{let opened=techButton.getAttribute('aria-pressed')!=='true';techButton.setAttribute('aria-pressed',String(opened));if(opened){if(!technical){technical=el('div','',nav,'technical133');library116(technical,{},active,select)}technical.hidden=false;if(focused)setFocus(false)}else if(technical)technical.hidden=true},options,'secondary reader-top-button133');techButton.append(icon('glossary'),document.createTextNode(tr('Índice técnico','Technical index')));techButton.title=tr('Biblioteca completa · índice técnico','Full library · technical index');techButton.setAttribute('aria-pressed','false');
 let searchButton=btn('',()=>{if(!searchPanel){searchPanel=el('section','',nav,'reader-search133');let row=el('div','',searchPanel,'row'),search=el('input','',row);search.type='search';search.value='';search.placeholder=tr('Buscar palabra en los diálogos…','Search dialogue words…');search.setAttribute('aria-label',tr('Buscar en diálogos','Search dialogues'));let results=el('div','',searchPanel);let go=async()=>{results.replaceChildren();let q=search.value.trim();if(!q)return;el('p',tr('Buscando…','Searching…'),results,'muted');let hit=await searchLocal(q,refs(entry(q)));if(!results.isConnected)return;results.replaceChildren();if(!hit){el('p',tr('Sin coincidencias en tus documentos locales.','No matches in your local documents.'),results,'muted');return}btn(storyTitle120(hit.r),()=>select(hit.r),results,'secondary');draw(el('p','',results),hit.data);select(hit.r)};btn(tr('Buscar','Search'),go,row,'primary');search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};searchPanel.hidden=true}searchPanel.hidden=!searchPanel.hidden;searchButton.setAttribute('aria-pressed',String(!searchPanel.hidden));if(!searchPanel.hidden){if(focused)setFocus(false);searchPanel.querySelector('input').focus()}},options,'secondary reader-top-button133');searchButton.append(icon('search'),document.createTextNode(tr('Buscar','Search')));searchButton.setAttribute('aria-pressed','false');
 let focused=false,focusButton=btn('',()=>setFocus(!focused),options,'secondary reader-focus133');function setFocus(v){focused=v;nav.hidden=v;shell.classList.toggle('focus133',v);focusButton.replaceChildren(icon(v?'glossary':'book'),document.createTextNode(v?tr('Mostrar capítulos','Show chapters'):tr('Solo visor','Reader only')));focusButton.setAttribute('aria-pressed',String(v));if(v&&view.childElementCount)view.scrollIntoView({block:'start',behavior:'smooth'})}setFocus(false);
 view.addEventListener('hyrule:reading-marked',()=>tree?.dispatchEvent(new Event('hyrule:reading-marked')));story120(nav,select,selected).then(t=>{tree=t;if(t&&active)t.dispatchEvent(new CustomEvent('hyrule:reader-selected',{detail:active}))});
 if(selected)select(selected,true);else{let welcome=el('section','',view,'reader-welcome133');el('h2',tr('Tu próxima lectura','Your next reading'),welcome);el('p',tr('Abre un capítulo y selecciona una conversación.','Open a chapter and select a conversation.'),welcome,'muted')}
 function parallax(){if(!shell.isConnected)return;let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||settings.motion==='reduce';let offset=reduced?0:Math.max(-120,Math.min(120,-shell.getBoundingClientRect().top*.16));shell.style.setProperty('--reader-parallax133',offset+'px')}let queued=false,scroll=()=>{if(!shell.isConnected){removeEventListener('scroll',scroll);return}if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;parallax()})}};addEventListener('scroll',scroll,{passive:true});parallax()
}

window.HYRULE_DIALOGUE111={render:reader,locate,excerpt,indexDocument116,indexGroup116};
const modes=new Set(['quiz','flash','writing','listening']);
function polish(){let active=modes.has(mode)&&!!state,route=active&&!bankOnly&&!!state.routeId;document.body.classList.toggle('immersive111',active);document.body.classList.toggle('mission111',route);if(!active)return;let saved=route&&load(scope()+':route10',null);if(route&&saved&&!$('study').querySelector('.mission-steps111')){let row=el('div','',null,'mission-steps111');[['quiz',tr('Aventura','Adventure')],['flash',tr('Flashcards','Flashcards')],['writing',tr('Escritura','Writing')],['listening',tr('Escucha','Listening')]].forEach(([k,label],i)=>{let span=el('span',(i+1)+' · '+label,row,k===mode?'current':saved.stages?.[k]?'complete':'');if(k===mode)span.setAttribute('aria-current','step')});$('study').prepend(row)}}
new MutationObserver(()=>{document.body.classList.toggle('reading123',mode==='dialogue');$('study').classList.toggle('dialogue-layout123',mode==='dialogue');polish()}).observe($('study'),{childList:true,subtree:true});addEventListener('hyrule:settings-closed',polish);polish();if(params().term||valid(params().ref)){start('dialogue');requestAnimationFrame(()=>scrollTo({top:0,behavior:'instant'}))}
})();