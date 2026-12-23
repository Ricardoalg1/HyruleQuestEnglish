(() => {
  'use strict';
  renderBank=function(g){
    const entries=Object.entries(bank).map(([id,w])=>[id,World157.upgrade(w)]),due=entries.filter(([,word])=>!word.due||word.due<=Date.now());
    const head=el('header','',g,'bank-hero106');el('small',tr('COLECCIÓN DEL VIAJERO','TRAVELER COLLECTION'),head,'tag');el('h2','My Word Bank',head);el('p',entries.length+' '+tr('piezas en tu colección · ','pieces in your collection · ')+due.length+' '+tr('por repasar','due for review'),head,'muted');
    const quill=el('span','',head,'bank-quill106');quill.setAttribute('aria-hidden','true');quill.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 27 23 6M8 23c-3-8 2-17 18-20 3 11-2 20-13 21M12 19l-1-7M16 14h8M18 10l-1-4M9 27h15M7 29h19"/><path d="m26 12 3-1M27 18l2 1"/></svg>';
    const practice=el('div','',g,'row bank-practice106');for(const [m,label] of [['flash','Flashcards'],['quiz',tr('Aventura','Adventure')],['writing',tr('Escritura','Writing')],['listening',tr('Escucha','Listening')]])btn(label,()=>start(m,true,null,true),practice,'secondary').disabled=!entries.length;
    btn(tr('Repasar pendientes','Review due'),()=>start('flash',true,due.map(([key])=>key),true),practice,'primary').disabled=!due.length;
    const search=el('input','',g,'search bank-search106');search.placeholder=tr('Buscar una pieza de tu colección…','Search your collection…');search.setAttribute('aria-label',tr('Buscar palabra','Search word'));search.value=bankSearch;
    const collection=el('div','',g,'bank-collection106');
    function draw(){collection.replaceChildren();const list=entries.filter(([,word])=>norm(word.english+' '+word.spanish).includes(norm(search.value)));if(!list.length){const empty=el('div','',collection,'bank-empty106');el('h3',tr('Tu próxima palabra te espera','Your next word awaits'),empty);el('p',entries.length?tr('Prueba otra búsqueda.','Try another search.'):tr('Añade palabras desde el diccionario, la Wiki o tus ejercicios.','Add words from the dictionary, Wiki or your exercises.'),empty);return}
      for(const [index,[key,word]] of list.entries()){
        const card=el('article','',collection,'bank-piece106');const crown=el('div','',card,'bank-crown106');el('small',String(index+1).padStart(3,'0'),crown,'bank-number106');el('small',learned(word)?tr('✦ Aprendida','✦ Learned'):tr('◇ En tu colección','◇ In your collection'),crown,'tag');
        el('h3',word.english,card);if(word.ipa||ipaFor9(word.english))el('p',word.ipa||ipaFor9(word.english),card,'ipa9');el('p',word.spanish||word.definition||tr('Abre la ficha para añadir una traducción.','Open the card to add a translation.'),card,'bank-meaning106');if(word.category)el('small',cat(word.category),card,'tag bank-category106');
        el('p',(word.correct||0)+' '+tr('aciertos','correct')+' · '+(word.wrong||0)+' '+tr('por practicar','to practice'),card,'muted bank-metrics106');
        const actions=el('div','',card,'bank-actions106');soundIcon9(actions,'volume',tr('Pronunciación de la palabra','Word pronunciation'),()=>speak(word.english));soundIcon9(actions,'turtle',tr('Pronunciación lenta','Slow pronunciation'),()=>speak(word.english,.74));btn(tr('Ver ficha','View card'),()=>lookup(word.english,word.example,word),actions,'secondary');const remove=btn(tr('Quitar','Remove'),()=>{delete bank[key];persistBank();render()},actions,'bank-remove106');remove.setAttribute('aria-label',tr('Quitar ','Remove ')+word.english);
      }
    }
    search.oninput=()=>{bankSearch=search.value;draw()};draw();
    const add=el('section','',g,'panel bank-add106');el('h3',tr('Añadir una nueva pieza','Add a new piece'),add);const row=el('div','',add,'row'),input=el('input','',row);input.placeholder=tr('Palabra o expresión','Word or phrase');chest(row,()=>{if(input.value.trim())lookup(input.value.trim())});btn(tr('Descargar colección CSV','Download collection CSV'),()=>{const quote=value=>'"'+String(value??'').replace(/"/g,'""')+'"';download('hyrule-word-bank.csv','text/csv;charset=utf-8','English,Spanish,IPA,Example\n'+entries.map(([,word])=>[word.english,word.spanish,word.ipa,word.example].map(quote).join(',')).join('\n'))},row).disabled=!entries.length;
  };
})();
