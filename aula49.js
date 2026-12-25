// Academia 10.36.49. The browser displays code as text. All execution stays in the local workshop.
window.Aula49=(()=>{
  'use strict';
  const version='10.36.49';
  function fold(parent,label,open=false){
    const node=el('details','',parent,'fold49');
    el('summary',label,node);
    node.open=open;
    return node;
  }
  function block(parent,source,label='Copiar código'){
    const outer=el('div','',parent,'block49');
    const copy=btn(label,async()=>{
      try{await navigator.clipboard.writeText(source);copy.textContent='Copiado ✓'}
      catch{const range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);copy.textContent='Usa ⌘C o Ctrl+C'}
      setTimeout(()=>copy.textContent=label,2800);
    },outer);
    const pre=el('pre','',outer);
    let i=0;
    for(const m of source.matchAll(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@\w+|\b(?:static|public|private|class|extends|return|new|for|while|if|else|String|int|long|double|void|true|false|var|final|implements|record|interface|boolean|break|continue|const|let|function|SELECT|FROM|WHERE|GROUP BY|ORDER BY)\b)|(\b\d[\d_]*L?\b)/g)){
      pre.append(source.slice(i,m.index));
      el('span',m[0],pre,m[1]?'comment49':m[2]?'str49':m[3]?'keyword49':'num49');i=m.index+m[0].length;
    }
    pre.append(source.slice(i));
  }
  function carts(parent){
    const section=el('section','',parent,'sim49');
    el('h4','¿Qué pasa al llegar a cero?',section);
    el('p','Cada caja ocupa una vuelta del bucle. Sigue dos contadores. El stock suma unidades y el segundo cuenta las cajas que alcanzan la suma.',section);
    const label=el('label','Cajas separadas por espacios',section);
    const input=el('input','',label);
    input.value='2 0 3';input.maxLength=64;
    const controls=el('div','',section,'row49');
    let step=0;
    const prev=btn('← Anterior',()=>draw(step-1),controls);
    const next=btn('Avanzar →',()=>draw(step+1),controls);
    btn('Reiniciar',()=>draw(0),controls);
    const live=el('div','',section);live.setAttribute('aria-live','polite');
    function draw(index){
      live.replaceChildren();
      const a=input.value.trim().split(/\s+/);
      if(a.length>10||a.some(x=>!/^\d{1,5}$/.test(x))){
        prev.disabled=next.disabled=true;
        el('p','Usa entre 1 y 10 cantidades enteras de 0 a 99999.',live);return;
      }
      step=Math.max(0,Math.min(index,a.length));
      prev.disabled=!step;next.disabled=step===a.length;
      const row=el('div','',live,'row49');
      a.forEach((n,i)=>{const c=el('span',n,row,'crate49');if(i+1===step)c.setAttribute('aria-current','step')});
      el('small',step?'Vuelta '+step+' de '+a.length+' · caja = '+a[step-1]:'Al inicio, stock = 0',live);
      const grid=el('div','',live,'flow166');
      for(const action of ['Normal','continue','break']){
        const cell=el('div','',grid);
        let stock=0,passes=0,reason='Aún no llega ninguna caja.';
        for(const raw of a.slice(0,step)){
          const n=Number(raw);
          if(!n&&action==='break'){reason='Abandona el bucle. Las cajas siguientes quedan fuera.';break}
          if(!n&&action==='continue'){reason='Salta la suma y pasa a la próxima caja.';continue}
          reason=stock+' + '+n+' = '+(stock+n)+'. Procesa la caja.';stock+=n;passes++;
        }
        el('small',action,cell);el('strong',stock+' uds.',cell);
        el('small',passes+' procesadas',cell);el('small',reason,cell);
      }
    }
    input.oninput=()=>draw(0);draw(0);
  }
  const byId=new Map(window.Curso49.misiones.map(m=>[m.id,m]));
  const fields=['teoria','practica','fallo','superada','solucion','completa','dominada'];
  const read=id=>load(scope()+':aula49:'+id,{});
  function valid(id,x){
    return byId.has(id)&&x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>fields.includes(k)?typeof x[k]==='boolean':k==='fecha'&&Number.isSafeInteger(x.fecha)&&x.fecha>=0&&x.fecha<=Date.now()+86400000)&&fields.some(k=>k in x)&&!(x.fallo&&x.superada);
  }
  function save(id,patch,from='ui'){
    if(!byId.has(id))return false;
    const current=read(id), row={...current,...patch};
    if(from==='ui')row.fecha=Date.now();
    else{
      for(const k of ['teoria','practica','solucion'])if(current[k])row[k]=true;
      if((current.fecha||0)>(patch.fecha||0)){
        for(const k of ['fallo','superada','completa','dominada'])if(k in current)row[k]=current[k];
      }
      if(from==='file'){
        if(current.completa)row.completa=true;
        if(current.dominada)row.dominada=true;
      }
      if(patch.fallo&&row.fallo)row.superada=false;
      if(patch.superada&&row.superada)row.fallo=false;
      row.fecha=Math.max(current.fecha||0,patch.fecha||0);
    }
    if(JSON.stringify(current)===JSON.stringify(row))return true;
    if(!store(scope()+':aula49:'+id,row))return false;
    if(from!=='cloud'&&profile&&!applyingCloud104&&!localFile)queue('aula49|'+id,row);
    return true;
  }
  const statusOf=x=>x.fallo?'Pruebas fallidas':x.dominada&&x.completa?'Dominada':x.completa?'Completada':x.superada?'Pruebas superadas':x.practica?'En práctica':x.teoria?'Teoría estudiada':x.solucion?'Solución consultada':'Pendiente';
  function status(m){
    const x=read(m.id);
    if(!x.teoria&&load(scope()+':academy159',[])?.includes?.(m.route+'-'+m.index))x.teoria=true;
    if(m.num&&load(scope()+':market164',[])?.includes?.(m.num)&&x.teoria)x.completa=true;
    return statusOf(x)+(x.solucion&&statusOf(x)!=='Solución consultada'?' · Solución consultada':'');
  }
  function download(parent){
    parent.replaceChildren();
    const help=el('div','',parent);
    el('strong','Mercado de Hyrule · '+version,help);
    el('small','Descomprime el taller y abre mercado-hyrule en VS Code. En la terminal de esa carpeta ejecuta python3 taller.py diagnostico. Guarda cada nueva versión por separado para conservar tus cambios.',help);
    const a=el('a','Descargar taller ↓',parent);
    a.href='/mercado-hyrule-'+version+'.zip';a.download=a.href.split('/').pop();
  }
  let linked=null;
  async function importFile(file,user){
    if(file.size>524288)throw Error('Selecciona un progreso.json de hasta 512 KB.');
    let data;
    try{data=JSON.parse(await file.text())}catch{throw Error('Archivo ilegible. Elige el progreso.json del taller.')}
    if(data?.version!==version)throw Error('Versión incompatible. Usa el taller '+version+'.');
    const rec=data.misiones;
    if(!rec||typeof rec!=='object'||Array.isArray(rec)||!Object.entries(rec).every(([id,x])=>valid(id,x)))throw Error('Hay resultados o identificadores no válidos. No se importó el archivo.');
    if(scope()!==user)throw Error('El perfil cambió. Vuelve a seleccionar el archivo.');
    for(const [id,x] of Object.entries(rec))if(!save(id,x,'file'))throw Error('No hay espacio para guardar todo el progreso.');
    return Object.keys(rec).length;
  }
  function syncPanel(parent,refresh){
    const user=scope();
    if(linked?.user!==user)linked=null;
    const box=fold(parent,'Sincronizar con mi Mac · '+version);
    el('p','Después de verificar, elige progreso.json de mercado-hyrule. Se incorporan estados de tus misiones al perfil actual. Las respuestas y el código se quedan en tu equipo. Para trabajar sin conexión puedes importar el mismo archivo manualmente.',box);
    const row=el('div','',box,'row49'),input=el('input','',row);
    input.type='file';input.accept='.json,application/json';input.hidden=true;
    const note=el('p','',box);note.setAttribute('role','status');
    const report=async(file)=>{
      try{
        const n=await importFile(file,user);
        note.textContent=n+' misiones leídas · '+new Date().toLocaleTimeString();
        refresh();
      }catch(e){note.textContent=e.message}
    };
    input.onchange=()=>{const f=input.files[0];if(f)report(f);input.value=''};
    btn('Importar progreso.json',()=>input.click(),row);
    if(window.showOpenFilePicker){
      const link=btn(linked?'Desvincular archivo':'Vincular en esta pestaña',async()=>{
        if(linked){linked=null;link.textContent='Vincular en esta pestaña';note.textContent='Archivo desvinculado.';return}
        try{
          const [handle]=await window.showOpenFilePicker({types:[{description:'Progreso del taller',accept:{'application/json':['.json']}}]});
          const file=await handle.getFile();
          const n=await importFile(file,user);
          linked={user,handle,modified:file.lastModified};
          link.textContent='Desvincular archivo';note.textContent=n+' misiones leídas. Se actualizarán al volver a esta pestaña.';
          refresh();
        }catch(e){if(e.name!=='AbortError')note.textContent=e.message}
      },row);
      el('small','La vinculación solo permite leer el archivo mientras esta pestaña siga abierta. Al cambiar de perfil, vuelve a vincularlo.',box);
    }
    el('small','Para llevar el avance web a la terminal, exporta el archivo, guárdalo en mercado-hyrule y usa el siguiente comando.',box);
    block(box,'python3 taller.py importar progreso-web.json','Copiar comando');
    btn('Exportar progreso',()=>{
      if(scope()!==user)return;
      const misiones={};
      for(const m of byId.values()){
        const x=read(m.id);
        if(load(scope()+':academy159',[])?.includes?.(m.route+'-'+m.index))x.teoria=true;
        if(m.num&&load(scope()+':market164',[])?.includes?.(m.num))x.completa=true;
        if(valid(m.id,x))misiones[m.id]={fecha:Date.now(),...x};
      }
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify({version,misiones})],{type:'application/json'}));
      a.download='progreso-web.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    },row);
  }
  window.addEventListener('focus',async()=>{
    const item=linked;
    if(!item)return;
    if(scope()!==item.user){linked=null;return}
    try{
      const file=await item.handle.getFile();
      if(linked!==item||file.lastModified===item.modified)return;
      await importFile(file,item.user);item.modified=file.lastModified;
      document.querySelectorAll('[data-state49]').forEach(n=>n.textContent=status(byId.get(n.dataset.state49)));
    }catch(e){
      linked=null;
      const node=document.querySelector('.academy159');if(node)el('p','Vuelve a vincular progreso.json. '+e.message,node).setAttribute('role','alert');
    }
  });
  function badge(node,m){
    const n=el('small',status(m),node,'badge49');n.dataset.state49=m.id;return n;
  }
  function browser(root,go){
    const box=el('section','',root,'panel browser49');
    const label=el('label','Buscar en las '+byId.size+' misiones',box);
    const search=el('input','',label);search.type='search';search.placeholder='M03, bucles, Kafka, Kakariko…';
    const results=el('div','',box);results.setAttribute('aria-live','polite');
    const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    function filter(){
      results.replaceChildren();
      const q=norm(search.value.trim());
      if(!q)return;
      const found=[...byId.values()].filter(m=>norm([m.id,m.titulo,m.tema,m.teoria,m.capituloTitulo,m.region,m.objetivo].join(' ')).includes(q));
      el('small',found.length+' coincidencias',results);
      for(const m of found)btn(m.id+' · '+m.titulo+' · '+status(m),()=>go(m),results);
    }
    search.oninput=filter;
    syncPanel(box,()=>{filter();root.querySelectorAll('[data-state49]').forEach(n=>n.textContent=status(byId.get(n.dataset.state49)))});
  }
  function trace(parent,source,m,solution){
    const lines=source.split('\n').map((s,i)=>[s.trim(),i+1]).filter(([s])=>s&&!/^\}+$/.test(s));
    const [args,output]=m.pruebas[0];
    const notes=el('ol','',parent,'notes49');
    for(const [line,n] of lines){
      let note;
      if(!solution&&line.includes(' // '))note=line.slice(line.indexOf(' // ')+4);
      else if(line.startsWith('import '))note='Permite nombrar los tipos de '+line.slice(7).replace(/;$/,'')+' desde este archivo.';
      else if(line.includes('public class Main'))note='Agrupa el programa en la clase Main, que da nombre al archivo.';
      else if(line.includes('static void main('))note='La JVM comienza aquí. Recibe los argumentos como textos, en el orden que escribiste.';
      else if(line.includes('stock += caja'))note='Actualiza el acumulador con la cantidad que contiene la caja actual.';
      else if(line.includes('continue'))note='Omite las instrucciones restantes de esta vuelta cuando se cumple la condición.';
      else if(line.includes('for (')||line.includes('for('))note='Repite el bloque y avanza al siguiente elemento después de cada vuelta.';
      else if(line.includes('3_000_000_001L'))note='La L señala que el valor inicial de id ocupa 64 bits. Su valor es 3000000001.';
      else if(line.startsWith('record '))note='Define un objeto de datos con un método de lectura por cada componente.';
      else if(line.includes('System.out.println')||line.includes('console.log'))note='Evalúa la expresión y escribe el resultado en la consola.'+(solution?' Para '+(args.join(' ')||'la entrada vacía')+' esperamos «'+output+'».':'');
      else if(line.includes('parseInt(')||line.includes('parseLong('))note='Convierte texto decimal en un número para poder operar con él.';
      else if(line.startsWith('return '))note='Devuelve el valor de la expresión a quien llamó al método.';
      else if(line.includes(' = ')||line.includes('='))note='Evalúa la expresión y guarda el resultado en '+line.split('=')[0].trim().split(' ').pop()+'.';
      else note=m.explicacion;
      const li=el('li','',notes);el('strong','L'+n+' · ',li);li.append(note);
    }
  }
  function lesson(parent,m,go,lab){
    const user=scope();
    const section=el('section','',parent,'panel read49');
    const row=el('div','',section,'row49');
    const mark=badge(row,m);
    const refresh=()=>mark.textContent=status(m);
    const change=patch=>{if(user===scope()&&save(m.id,patch))refresh()};
    const modeBtn=btn('Modo de estudio',()=>{
      const on=document.body.classList.toggle('focus49');
      modeBtn.setAttribute('aria-pressed',String(on));
    },row);
    modeBtn.setAttribute('aria-pressed',String(document.body.classList.contains('focus49')));
    if(m.previo&&byId.has(m.previo))btn('← '+m.previo+' · '+byId.get(m.previo).titulo,()=>go(byId.get(m.previo)),row);
    el('h3','En esta misión',section);
    el('p',m.objetivo,section);
    const theory=fold(section,'Teoría · '+(m.tema===m.id?m.capituloTitulo:m.tema),true);
    el('p',m.teoria,theory);
    if(m.id==='M01')el('p','Java compila el archivo .java a instrucciones que ejecuta la máquina virtual (JVM). Antes de asignar un entero decimal, el compilador comprueba el tipo del número escrito. El mayor int es 2 147 483 647. El sufijo L permite escribir valores mayores como long. Úsalo para sellos grandes y reserva int para cantidades que siempre caben en su rango.',theory);
    if(m.id==='M03'){
      el('p','Un acumulador conserva el resultado parcial entre vueltas. Inícialo antes del bucle para evitar que vuelva a cero con cada caja. El for recorre los argumentos en orden. Con continue sigues con el siguiente argumento. Con break sales de todo el bucle. Elige break cuando encontrar algo termine la búsqueda y continue cuando aún pueda haber entradas útiles.',theory);
      carts(theory);
    }
    const study=btn('Ya estudié la teoría',()=>{change({teoria:true});study.setAttribute('aria-pressed','true');study.textContent='✓ Teoría estudiada'},theory);
    if(read(m.id).teoria){study.textContent='✓ Teoría estudiada';study.setAttribute('aria-pressed','true')}
    const example=fold(section,'Ejemplo guiado');
    if(m.id==='M03'){
      const demo='int valor = 0;\nfor (int rupias : new int[]{4, -1, 6}) {\n    if (rupias < 0) continue;\n    valor += rupias;\n}\nSystem.out.println(valor);';
      block(example,demo);el('p','L1 inicia la bolsa en 0. L2 toma primero 4. L3 solo salta cantidades negativas. L4 suma 4. Con −1 la bolsa se mantiene en 4. Con 6 pasa a 10. La llave cierra el recorrido y L6 imprime 10.',example);
    }else{
      const snippet=m.ejemplo.split('\n').map(l=>l.split(' // ')[0]).join('\n');
      block(example,snippet);
      trace(example,m.ejemplo,m,false);
    }
    return function labPanel(panel,correct,why,answer,checked){
      const box=el('section','',panel,'task163 work164 read49');
      el('small',m.id+'   /   TALLER LOCAL   ·   '+version,box);
      el('h3','Desafío · '+m.titulo,box);
      el('p',m.reto,box);
      if(m.maven)el('small','Requiere Java 21 y Maven. La primera descarga de bibliotecas necesita conexión.',box);
      if(m.archivo.endsWith('.ts'))el('small','Usa Node 22.22.3+, 24.15+ o 26. El comando diagnostico te mostrará la versión elegida.',box);
      const [args,expected]=m.pruebas[0];
      const text=a=>a.length?a.join(' '):'Sin argumentos';
      const steps=fold(box,'Archivo y comandos',true);
      el('strong','1. Abre mercado-hyrule en VS Code',steps);
      el('p','Desde la carpeta que contiene taller.py, pulsa ⌘P en Mac o Ctrl+P en Windows y pega esta ruta.',steps);
      block(steps,m.ruta,'Copiar ruta');
      el('strong','2. Completa el TODO y guarda el archivo',steps);
      block(steps,m.inicial);
      el('strong','3. Ejecuta en la terminal del taller',steps);
      block(steps,'python3 taller.py ejecutar '+m.id,'Copiar comando');
      el('p','Entrada · '+text(args)+'   →   Salida esperada · '+expected,steps);
      const sample=m.id==='M03'?['2','0','3']:m.pruebas.find(([a],i)=>i&&a.length)?.[0]||args;
      if(sample.length){
        el('p','Para probar tus propios datos, cambia los valores después de --. Conserva su orden.',steps);
        block(steps,'python3 taller.py ejecutar '+m.id+' -- '+sample.map(s=>/^[\w.\/-]+$/.test(s)?s:"'"+s.replaceAll("'","'\\''")+"'").join(' '),'Copiar ejemplo');
      }
      el('strong','4. Comprueba tu solución',steps);
      block(steps,'python3 taller.py verificar '+m.id,'Copiar comando');
      el('p','Comprueba los '+m.pruebas.length+' casos. Luego importa progreso.json o confirma la práctica al acertar la pregunta.',steps);
      const cases=fold(steps,'Entradas y resultados');
      for(const [a,out] of m.pruebas)el('pre',text(a)+'   →   '+out,cases);
      btn('Estoy practicando',()=>change({practica:true}),steps);
      syncPanel(steps,refresh);
      const h=fold(box,'Pistas progresivas');
      let k=0;const clues=el('ol','',h);
      const more=btn('Pista 1 · Concepto',()=>{el('li',m.pistas[k++],clues);if(k===m.pistas.length)more.remove();else more.textContent=k===1?'Pista 2 · Lógica':'Pista 3 · Estructura'},h);
      const solution=fold(box,'Ver solución completa');
      solution.ontoggle=()=>{if(solution.open)change({solucion:true})};
      el('strong','Respuesta · '+answer,solution);
      el('p',why,solution);block(solution,m.solucion);
      el('p',m.explicacion,solution);
      trace(solution,m.solucion,m,true);
      if(m.id==='M03')el('p','Tiempo O(n) y espacio auxiliar O(1). Un if que envuelva la suma también puede omitir cajas. Aquí practicamos continue. Sumar cero deja el stock igual, pero procesa una caja de más.',solution);
      if(m.ampliacion&&m.ampliacion!==m.reto){
        const plus=fold(box,'Ampliación en el mercado');
        if(/^[DR]/.test(m.id))el('p','Para esta ampliación abre proyecto-integrador en la terminal. Usa LEEME.md para configurar Docker antes de empezar.',plus);
        else el('p','Conecta esta práctica con la aplicación de referencia en proyecto-integrador. Si vas a modificarla, trabaja en una copia.',plus);
        el('p',m.ampliacion,plus);
      }
      const quiz=fold(box,'Comprueba lo aprendido');
      const [sampleArgs,result]=m.pruebas.at(-1);
      el('p','Sin ejecutar el programa, predice la salida exacta para esta entrada.',quiz);
      el('pre',text(sampleArgs),quiz);
      const input=el('input','',quiz);input.ariaLabel='Salida prevista';input.placeholder='Escribe el resultado';
      const msg=el('p','',quiz);msg.setAttribute('role','status');
      const verify=()=>{
        if(input.value.trim()!==String(result).trim()){msg.textContent='Repasa los pasos del ejemplo y vuelve a intentarlo.';return}
        const curr=read(m.id);
        if(curr.completa&&checked()&&!curr.fallo){change({dominada:true});msg.textContent='✓ Misión dominada.'}
        else msg.textContent='✓ Predicción correcta. Para dominarla, completa la pregunta y confirma el taller. Luego repite esta predicción.';
      };
      btn('Verificar predicción',verify,quiz);input.onkeydown=e=>{if(e.key==='Enter')verify()};
      if(correct)refresh();
      return box;
    }
  }
  return {byId,download,browser,lesson,save,read,valid,badge,status,block};
})();

