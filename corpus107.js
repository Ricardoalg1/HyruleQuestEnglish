(() => {
 'use strict';
 const norm107=value=>String(value||'').toLowerCase().replace(/\s+/g,' ').trim();
 const entries=[...D.words,...(D.names107||[])];
 const byTerm=new Map(entries.map(w=>[norm107(w.english),w]));
 const kinds={'palabra':'Palabra','expresión':'Expresión','phrasal-verb':'Phrasal verb','nombre':'Nombre de BOTW'};
 const sourceName=ref=>ref.group==='ExplorersGuide'?'Guía de exploración · página PDF '+ref.label:ref.group+' / '+ref.table+' · '+ref.label;
 const sourceURL=ref=>ref.group==='ExplorersGuide'?D.report107.guide_url+'#page='+ref.label:D.report107.source_repository+'/blob/'+D.report107.sources_commit+'/page/'+ref.group+'.html';
 const oldLookup=lookup;let surface=null;
 lookup=function(term,context='',entry=null,back=false){const original=String(term||''),alias=window.HYRULE_ALIASES107?.[norm107(term)],known=byTerm.get(norm107(term))||(!entry&&!bank[norm(term)]&&byTerm.get(norm107(alias)));surface=alias&&known?{original,canonical:known.english}:null;if(known){term=known.english;entry={...known,...entry};entry.definition=entry.definition||(entry.definitions_en||[]).join('; ')||(entry.kind==='nombre'?'English name used in Breath of the Wild.':'English lexical entry attested in the referenced text.');entry.source_url=entry.source_url||(entry.source_refs?.[0]&&sourceURL(entry.source_refs[0]));}return oldLookup(term,context,entry,back)};
 function sourceDetails(){const root=$('lookupBody'),term=$('lookupTitle').dataset.term||[...$('lookupTitle').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''),word=byTerm.get(norm107(term));if(!word||root.querySelector('.corpus-source107'))return;
  const box=el('section','',root,'corpus-source107');el('small',kinds[word.kind]||'Vocabulario',box,'tag');
  if(surface&&surface.canonical===word.english)el('p','Forma del texto: '+surface.original+' · ficha y pronunciación del lema: '+word.english,box,'muted');
  if(word.example_type==='original'&&word.example)el('p',tr('Ejemplo didáctico original · no es una cita del juego.','Original learning example · not a quotation from the game.'),box,'muted');
  if(word.source_refs?.length){el('strong',tr('Dónde aparece el término','Where the term appears'),box);for(const ref of word.source_refs)link(box,sourceURL(ref),sourceName(ref)+' ↗');}
  if(word.dictionary107)el('small','WikDict / Wiktionary / DBnary · CC BY-SA 4.0; selección y agrupación modificadas.',box,'muted');
 }
 new MutationObserver(sourceDetails).observe($('lookupBody'),{childList:true,subtree:true});
 const oldWiki=renderWiki;
 renderWiki=function(root){oldWiki(root);const section=el('details','',root,'panel corpus-library107');el('summary','Glosario de diálogos y enciclopedia · '+entries.length.toLocaleString('es-CO')+' entradas',section);
  el('p','Busca vocabulario y nombres del corpus BOTW 1.6.0 y de la guía de exploración. Las fichas se consultan y se añaden al Word Bank sin conexión. Las fuentes externas requieren conexión.',section,'muted');
  const search=el('input','',section,'search');search.type='search';search.placeholder='Buscar palabra, expresión, personaje, arma o lugar…';search.setAttribute('aria-label',search.placeholder);
  const select=el('select','',section,'search');for(const [value,label] of [['','Todos los tipos'],...Object.entries(kinds)])select.append(new Option(label,value));
  const status=el('small','',section,'muted'),list=el('div','',section,'corpus-results107');let timer;
  const draw=()=>{const query=norm107(search.value);const results=entries.filter(w=>(!select.value||w.kind===select.value)&&(!query||norm107(w.english+' '+w.spanish).includes(query)));status.textContent=results.length.toLocaleString('es-CO')+' resultados · se muestran hasta 40';list.replaceChildren();for(const w of results.slice(0,40)){const card=el('button','',list,'corpus-entry107');el('strong',w.english,card);el('small',kinds[w.kind]||'Vocabulario',card,'tag');el('span',w.spanish,card);card.onclick=()=>lookup(w.english,w.example,w)}};
  search.oninput=()=>{clearTimeout(timer);timer=setTimeout(draw,130)};select.onchange=draw;section.addEventListener('toggle',()=>{if(section.open&&!list.childNodes.length)draw()});
  const report=el('details','',root,'panel corpus-report107');el('summary','Catálogo, cifras y fuentes verificables',report);const r=D.report107;el('p',r.practice_total.toLocaleString('es-CO')+' entradas de práctica + '+r.names.toLocaleString('es-CO')+' fichas de nombres = '+r.lexical_total.toLocaleString('es-CO')+' entradas únicas.',report);el('p',r.counts.palabra+' palabras · '+r.counts['phrasal-verb']+' phrasal verbs · '+r.counts.expresión+' expresiones.',report);el('p',r.method,report,'muted');
  link(report,r.source_repository,'Corpus BOTW 1.6.0 · versión analizada ↗');link(report,r.guide_url,'Nintendo · Explorer’s Guide ↗');link(report,'https://www.wikdict.com/page/about','WikDict / Wiktionary / DBnary ↗');link(report,r.license,'Datos léxicos derivados · CC BY-SA 4.0 ↗');link(report,'/catalog107.csv','Descargar catálogo para una hoja de cálculo');link(report,'/lexicon107.json','Descargar fichas y atribución');link(report,'/sources107.json','Índice de archivos, personajes y escenas analizados');
  link(report,'https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/high/MODEL_CARD','Voz Piper · LJ Speech, datos de dominio público ↗');
  const table=el('table','',el('div','',report,'tablewrap'));for(const [group,count] of Object.entries(r.groups)){const row=el('tr','',table);el('th',group,row);el('td',count.toLocaleString('es-CO')+' entradas de texto analizadas',row)}
  el('small','Las cifras cuentan fichas únicas, no todas las formas flexionadas. Los nombres se conservan en inglés; no son localizaciones oficiales. Las equivalencias del diccionario incluyen varios sentidos. No se certifica cobertura CEFR A1–C1 ni comprensión total de cada diálogo.',report,'muted');
 };
 window.HYRULE_CORPUS107={entries,byTerm};
})();
