// Short, self-contained exercises. Answers are compared as text, never executed.
window.Academy159 = (() => {
  const paths = [
    {name:'Java', zone:'La forja de Kakariko', guide:'https://dev.java/learn/', lessons:[
      ['Rupias en la bolsa','Variables y operadores','int guarda números enteros. Al usar += sumas al valor actual y guardas el resultado en la misma variable.',
       'int rupees = 12;\nrupees += 8;\nSystem.out.println(rupees - 5);','¿Qué número imprime el mercader?', ['20','15','7','25'],1,'La bolsa guarda 20. La resta imprime 15 sin cambiar la bolsa.','wallet · bolsa'],
      ['La puerta del santuario','Condiciones','Un boolean solo puede ser true o false. Con && debes cumplir ambas condiciones. El operador >= incluye el límite.',
       'int hearts = 3;\nboolean key = true;\nif (hearts >= 3 && key) {\n    System.out.println("Open");\n} else {\n    System.out.println("Locked");\n}', '¿Qué mensaje aparece?', ['Locked','true','Open','3'],2,'Tres corazones bastan y la llave está disponible. Con dos corazones verías Locked.','locked · cerrado con llave'],
      ['La alforja','Listas','List.of crea una lista que no puedes modificar. get busca una posición empezando por cero. El primer objeto ocupa la posición 0.',
       'var items = java.util.List.of("Bow", "Shield", "Apple");\nSystem.out.println(items.get(___));','Escribe el índice del escudo.',null,'1','Bow ocupa el índice 0 y Shield el 1. El tamaño de esta lista es 3.','shield · escudo'],
      ['El carcaj','Bucles','El bucle for mejorado toma cada valor del arreglo una vez. Sigue el total después de cada vuelta.',
       'int[] bundles = {3, 5, 2};\nint arrows = 0;\nfor (int n : bundles) {\n    arrows += n;\n}\nSystem.out.println(arrows);','¿Cuántas flechas reuniste?', ['10','3','5','2'],0,'El contador pasa por 3, 8 y 10. El número de vueltas es 3.','bundle · manojo'],
      ['Fuente de las hadas','Métodos','Un método puede calcular un valor y devolverlo con return. Math.min elige el menor de dos números para evitar superar el límite.',
       'static int heal(int hearts, int potion) {\n    return Math.min(10, hearts + potion);\n}','¿Qué devuelve heal(8, 5)?', ['13','8','5','10'],3,'La suma da 13, pero el máximo de vida es 10. La llamada devuelve el menor de ambos.','heal · curar'],
      ['El puesto de Beedle','Registros','Un record agrupa valores y genera métodos de acceso con los nombres de sus componentes. Para leer price se usa price().',
       'record Item(String name, int price) {}\nvar bow = new Item("Bow", 40);\nSystem.out.println(bow.___());','Escribe solo el nombre del método que devuelve 40.',null,'price','bow.price() devuelve 40. bow.name() devuelve Bow. El registro será útil al enviar datos en la siguiente ruta.','price · precio']
    ]},
    {name:'Spring Boot',zone:'El laboratorio de Hatelia',guide:'https://spring.io/guides/gs/rest-service',lessons:[
      ['Activa el laboratorio','Arranque','Crea un proyecto Java con Spring Web en Spring Initializr. La anotación de la clase principal activa la configuración automática y la búsqueda de componentes en su paquete y subpaquetes.',
       '@___\npublic class HyruleApp {\n    public static void main(String[] args) {\n        SpringApplication.run(HyruleApp.class, args);\n    }\n}', '¿Qué anotación completa el arranque?', ['Entity','GetMapping','SpringBootApplication','Service'],2,'@SpringBootApplication reúne la configuración, la configuración automática y el escaneo de componentes.','startup · arranque'],
      ['Catálogo de arcos','Controladores REST','@RestController permite devolver datos en la respuesta. @GetMapping enlaza un método con una consulta HTTP. Con Spring Web y Jackson, un registro se puede enviar como JSON.',
       'record Item(String name, int price) {}\n@RestController\nclass Shop {\n    @GetMapping("/bow")\n    Item bow() { return new Item("Bow", 40); }\n}', '¿Qué petición consulta el arco?', ['GET /bow','POST /bow','GET /shop','PUT /bow'],0,'GET /bow devuelve un objeto con name y price. El nombre de la clase no añade una ruta.','request · petición'],
      ['Localiza un santuario','Variables de ruta','Las llaves reservan un segmento de la URL. El parámetro necesita una anotación que lea ese segmento. Para parámetros después de ? se usa @RequestParam.',
       '@GetMapping("/shrines/{id}")\nString shrine(@___("id") int id) {\n    return "Shrine " + id;\n}', 'Completa la anotación sin @ para que GET /shrines/7 devuelva Shrine 7.',null,'PathVariable','@PathVariable("id") toma el 7 de la ruta y Spring lo convierte a int.','path · ruta'],
      ['El precio de la poción','Inyección de dependencias','Una clase @Service contiene las reglas de negocio. Si el controlador tiene un solo constructor, Spring lo usa para entregarle el servicio registrado.',
       '@Service\nclass Prices {\n    int potion() { return 25; }\n}\n@RestController\nclass Market {\n    private final Prices prices;\n    Market(Prices prices) { this.prices = prices; }\n}', '¿Dónde recibe Market el servicio?', ['En potion()','En el constructor','En la URL','En el nombre del paquete'],1,'Spring crea Prices y lo pasa al constructor de Market. Así puedes probar Market con otra instancia de Prices.','dependency · dependencia'],
      ['Archivo de reliquias','Spring Data JPA','Con Spring Data JPA y una base configurada, un repositorio ofrece búsquedas por identificador. Aquí Relic es una entidad cuya clave @Id es de tipo Long.',
       'interface Archive extends JpaRepository<Relic, Long> {}\n\n// Dentro de un método del servicio\nOptional<Relic> relic = archive.___(7L);','Escribe el método que busca la reliquia por su identificador.',null,'findById','findById devuelve un Optional. Puede estar vacío si aún no se ha registrado la reliquia.','repository · repositorio'],
      ['La reliquia perdida','Respuestas y pruebas','ResponseEntity.of convierte un Optional presente en una respuesta 200 y uno vacío en 404. Prueba el controlador con MockMvc y un repositorio de prueba que devuelva Optional.empty().',
       '@GetMapping("/relics/{id}")\nResponseEntity<Relic> find(@PathVariable("id") Long id) {\n    return ResponseEntity.of(archive.findById(id));\n}\n\n// En la prueba\nmockMvc.perform(get("/relics/7"))\n       .andExpect(status().___());','Si la reliquia no existe, ¿qué comprobación debe pasar?', ['isOk','isCreated','isBadRequest','isNotFound'],3,'isNotFound() comprueba el 404. Prueba después con una reliquia existente e isOk() para cubrir el otro caso.','not found · no encontrado']
    ]}
  ];
  let section;
  for(const line of window.HyruleCourses163.split('\n')){
    if(line.startsWith('#')){
      const [name,zone,file,test,guide]=line.slice(1).split('|');
      section={name,zone,guide,file,test,lessons:[]};paths.push(section);continue;
    }
    if(!line.trim())continue;
    const [title,topic,intro,code,question,answers,why,term,task]=line.split('|');
    const list=answers.includes('∕')?answers.replaceAll(';','/'):answers;
    const options=list.includes('/')?list.split('/').map(x=>x.replaceAll('∕','/')):null;
    // Rotate the correct option through the four positions.
    const rotation=options?(section.lessons.length+paths.length)%options.length:0;
    if(options)options.push(...options.splice(0,rotation));
    const answer=options?options.indexOf(list.split('/')[0].replaceAll('∕','/')):answers;
    const lesson=[title,topic,intro,code.replace(' or ',' || ').replaceAll('~','\n'),question,options,answer,why,term];
    lesson.task=task;section.lessons.push(lesson);
  }
  // Append chapters so existing route and lesson keys are stable.
  const first=paths.length;
  for(const chapter of window.Campaign164||[]){
    paths.push({...chapter,lessons:chapter.lessons.map(m=>{
      const item=[m.title,m.topic,m.intro,m.code,m.question,null,m.answer,m.why,''];
      item.lab=m;
      return item;
    })});
  }
  const advanced=paths.length;
  for(const chapter of window.Expansion166||[]){
    paths.push({...chapter,lessons:chapter.lessons.map(m=>{
      const row=[m.title,m.code,m.intro,'',m.question,m.choices,m.answer,m.why,''];
      row.lab=m;
      return row;
    })});
  }
  let track=advanced>first?'market':'free';
  const stamp=n=>'M'+String(n).padStart(2,'0');
  const labKey=()=>scope()+':market164';
  const labDone=()=>{const data=load(labKey(),[]);return new Set(Array.isArray(data)?data:[])};
  function commission(parent,x,open=false){
    const box=el('details','',parent,'commission164');
    box.open=open;
    el('summary','◆ '+x.title,box);
    el('small','ENCARGO OPCIONAL DE BEEDLE',box);
    el('p',x.concept,box);
    el('p',x.challenge,box);
    el('strong','Cómo comprobarlo',box);
    el('p',x.result,box);
  }
  const aula=window.Aula49;
  const additions=new Map();
  for(const m of aula.byId.values()){
    if(m.route==null){
      if(!additions.has(m.capitulo)){
        additions.set(m.capitulo,paths.length);
        paths.push({name:m.capituloTitulo,zone:m.region,track:'extra',lessons:[]});
      }
      m.route=additions.get(m.capitulo);
      m.index=paths[m.route].lessons.length;
    }
    const chapter=paths[m.route],old=chapter.lessons[m.index];
    m.num=old?.lab?.num;
    const row=[m.titulo,m.tema,m.teoria,m.codigo||'',m.pregunta,m.opciones,m.respuesta,m.porque,old?.[8]||''];
    row.m=m;row.lab=old?.lab;
    chapter.lessons[m.index]=row;
  }
  function go(m){
    track=paths[m.route].track||(m.route<first?'free':'market');
    select(m.route,m.index);
  }
  function workbook(work,m,show){
    if(m){
      const related={J33:'R07',E22:'R04',J27:'D07',J29:'D10',J30:'D04',E07:'D07',E21:'D12',E28:'D01',E29:'D02'};
      const target=related[m.code];
      if(target&&paths.some(p=>p.track==='docker')){
        btn('Practicar con Docker · '+target+' →',()=>{
          const r=paths.findIndex(p=>p.track==='docker'&&p.lessons.some(l=>l.lab.code===target));
          track='docker';select(r,paths[r].lessons.findIndex(l=>l.lab.code===target));
        },work,'jump167');
      }
    }
    if(!show)return;
    const mark=btn('',()=>{
      if(scope()!==owner)return;
      const details=paths[active[0]].lessons[active[1]].m;
      const list=labDone(),saved=aula.read(details.id);
      const ok=m?list.has(m.num)||!!saved.completa:!!saved.completa;
      try{
        if(m){
          if(ok)list.delete(m.num);else list.add(m.num);
          localStorage.setItem(labKey(),JSON.stringify([...list]));window.AcademySync165?.record(m.num,!ok,true);
        }
        aula.save(details.id,{practica:true,completa:!ok,dominada:false});
        refresh();
      }catch{el('small','No se pudo guardar la práctica en este navegador.',work)}
    },work,'mark164');
    function refresh(){
      const details=paths[active[0]].lessons[active[1]].m;
      const ok=(m&&labDone().has(m.num))||!!aula.read(details.id).completa;
      work.closest('.academy159').querySelector('[data-state49]').textContent=aula.status(details);
      mark.setAttribute('aria-pressed',String(ok));
      mark.textContent=ok?'✓ Práctica realizada':'Marcar práctica realizada';
    }
    refresh();
  }
  let active=null, owner=null, correct=false, draft='', feedback='', failed=-1;
  const key=()=>scope()+':academy159';
  const done=()=>{const saved=load(key(),[]);return new Set(Array.isArray(saved)?saved:[])};
  function select(route,step){
    active=route===null?null:[route,step];owner=scope();correct=false;draft='';feedback='';failed=-1;
    renderView($('study'));
    document.querySelector('#study .academy159 h2')?.focus({preventScroll:true});
    $('study').scrollIntoView({block:'start'});
  }
  function back(){
    if(!active||owner!==scope())return false;
    select(null);return true;
  }
  function renderView(g){
    if(owner!==scope()){active=null;owner=scope();draft='';correct=false;feedback='';failed=-1}
    g.replaceChildren();
    const root=el('section','',g,'academy159'),saved=done();
    const title=(parent,text)=>{const h=el('h2',text,parent);h.tabIndex=-1};
    const top=el('div','',root,'forge159');
    if(!active){
      const guided=track==='market';
      const chapters=paths.map((path,r)=>[path,r]).filter(([path])=>path.track===track);
      const roadmap=paths.slice(first,advanced).flatMap((path,k)=>path.lessons.map((l,i)=>[first+k,i,l]));
      const pending=roadmap.filter(([r,i])=>!saved.has(r+'-'+i));
      const practiced=labDone();
      const next=pending[0]||roadmap.find(([, ,l])=>!practiced.has(l.lab.num))||roadmap[0];
      el('small','ACADEMIA DE HYRULE   /   PROGRAMACIÓN',top);
      if(track==='extra'){
        title(top,'Templos de práctica');
        el('p','Amplía el mercado con retos nuevos. Cada templo tiene su propio espacio de trabajo y casos de prueba.',top);
      }else if(chapters.length){
        title(top,track==='docker'?'La caravana de Hyrule':track==='spring'?'Java y Spring Boot':'Escalabilidad');
        el('p',track==='docker'?'Lleva una compra de Kakariko a Tarrey. Empieza con la caravana o continúa en R01 para construir la red de microservicios.':track==='spring'?'De la última unidad de un escudo a los flujos reactivos. Empieza con Java 21 y sigue los doce capítulos de Spring Boot en la feria de Hyrule.':'Diseña el mercado para varias aldeas. Experimenta con el tráfico, protege las reservas y diseña un sistema de avisos y chat.',top);
      }else{
      title(top,guided?'Mercado de Hyrule':'Práctica libre');
      el('p',guided?'Convierte el inventario de Kakariko en una tienda con Java, Spring Boot y Angular. Cada capítulo amplía el mismo proyecto. En siete encargos opcionales acompañas a Beedle desde la receta de su elixir hasta la cotización final.':'Repasa Java, objetos, SOLID, arquitectura y Spring Boot en las misiones de la academia.',top);
      }
      const tabs=el('div','',top,'tabs164');
      if(roadmap.length)for(const [label,on] of [['Campaña · '+roadmap.length,'market'],['Java y Spring Boot · 54','spring'],['Escalabilidad · 40','scale'],['Docker · 24','docker'],['Práctica libre · '+paths.slice(0,first).reduce((n,p)=>n+p.lessons.length,0),'free']]){
        const tab=btn(label,()=>{track=on;select(null)},tabs);
        tab.setAttribute('aria-pressed',String(on===track));
      }
      if(additions.size){
        const tab=btn('Templos · '+chaptersExtra(),()=>{track='extra';select(null)},tabs);
        tab.setAttribute('aria-pressed',String(track==='extra'));
      }
      function chaptersExtra(){return paths.filter(c=>c.track==='extra').reduce((n,c)=>n+c.lessons.length,0)}
      el('small',profile?'Tu avance se guarda en este dispositivo y se sincroniza con tu cuenta al tener conexión.':'Como invitado, tu avance se guarda en este navegador.',top);
      aula.browser(root,go);
      if(track==='extra'){
        aula.download(el('div','',root,'panel lab159'));
        const grid=el('div','',root,'lessons159 chapters164');
        for(const [chapter,r] of chapters){
          const card=el('section','',grid,'panel');
          el('small',chapter.zone,card);el('h3',chapter.name,card);
          chapter.lessons.forEach(({m},i)=>{
            const b=btn('',()=>select(r,i),card,'lesson159');
            el('strong',saved.has(r+'-'+i)?'✓':m.id,b);
            aula.badge(el('span',m.titulo,b),m);el('span','›',b);
          });
        }
        return;
      }
      if(chapters.length)return window.Feria166.index(root,chapters,saved,practiced,select,track);
      if(guided){
        const strip=el('section','',root,'panel strip164');
        el('small','TU VIAJE   /   '+(roadmap.length-pending.length)+' de '+roadmap.length+' respuestas correctas   ·   '+[...practiced].filter(n=>n<=42).length+([...practiced].filter(n=>n<=42).length===1?' práctica realizada':' prácticas realizadas'),strip);
        const bar=el('progress','',strip);
        bar.max=roadmap.length;bar.value=roadmap.length-pending.length;bar.ariaLabel='Respuestas correctas';
        const [route,index,item]=next;
        btn((pending.length?(pending.length===roadmap.length?'Empezar':'Continuar'):'Repasar')+' · '+stamp(item.lab.num)+'  '+item[0]+' →',()=>select(route,index),strip,'primary resume164');
      }
      const lab=el('div','',root,'panel lab159');
      aula.download(lab);
      const grid=el('div','',root,'lessons159'+(guided?' chapters164':''));
      const nextChapter=next?.[0];
      paths.forEach(({name,zone,lessons,guide,goal},r)=>{
        if(r>=advanced||(r>=first)!==guided)return;
        const card=el('section','',grid,'panel'), n=lessons.filter((_,i)=>saved.has(r+'-'+i)).length;
        el('small',guided?'CAPÍTULO '+(r-first+1)+'   /   '+zone:zone,card);
        el('h3',name+' · '+n+'/'+lessons.length,card);
        if(goal)el('p',goal,card);
        const bar=el('progress','',card);bar.max=lessons.length;bar.value=n;bar.ariaLabel=name;
        const next=lessons.findIndex((_,i)=>!saved.has(r+'-'+i));
        if(next<0)el('p','◆ Ruta completada · Elige una misión para repasar.',card);
        const group=guided?el('details','',card):card;
        if(guided){
          group.open=r===nextChapter;
          el('summary','Misiones · '+stamp(lessons[0].lab.num)+' – '+stamp(lessons.at(-1).lab.num),group);
        }
        lessons.forEach(([name,topic],i)=>{
          const b=btn('',()=>select(r,i),group,'lesson159'+(next===i?' next159':''));
          el('strong',saved.has(r+'-'+i)?'✓':String(lessons[i].lab?.num||i+1).padStart(2,'0'),b);
          const t=el('span',name,b);el('small',topic+(practiced.has(lessons[i].lab?.num)?' · ✓ Taller':''),t);aula.badge(t,lessons[i].m);el('span','›',b);
        });
        if(guided)commission(card,paths[r].extra);
        const ref=el('a','Lectura de apoyo · '+name+' ↗',card);ref.href=guide;ref.target='_blank';ref.rel='noopener';
      });
      if(!guided)root.append(lab);
      return;
    }
    const [r,i]=active, {name,zone,lessons}=paths[r];
    const [mission,topic,intro,code,question,choices,answer,why,term]=lessons[i];
    btn('← Misiones',back,top);
    el('small',name+'   /   '+zone+'   /   '+(i+1)+' de '+lessons.length,top);
    title(top,mission);
    const lab=lessons[i].lab,m=lessons[i].m;
    el('small',[m.id,m.dificultad,m.minutos&&m.minutos+' min',m.archivo].filter(Boolean).join('  ·  '),top);
    const localPanel=aula.lesson(root,m,go,lab);
    const panel=el('section','',root,'panel');
    if(lab?.choices&&['E03','E04','E05','E07','E24','J23','J50'].includes(lab.code))window.Feria166.simulation(panel,false);
    el('small','PREGUNTA DE LA ACADEMIA',panel);
    if(code)aula.block(panel,correct?code.replace('___',choices?choices[answer]:answer):code);
    el('h3',question,panel);
    const controls=el('div','',panel,'answers159');
    const message=el('p',feedback,panel);message.setAttribute('role','status');
    function check(value){
      if(correct||owner!==scope())return;
      if(value!==answer){
        failed=value;
        feedback=lab?.choices?'Revisa la explicación y prueba otra decisión.':choices?'Revisa el fragmento e intenta otra opción.':'Revisa las mayúsculas y los caracteres. Escribe solo la parte que falta.';
        if(lab&&!lab.choices)feedback+=' Pista · '+(answer.length===1?'Se necesita un solo carácter.':'Empieza por «'+answer[0]+'» y tiene '+answer.length+' caracteres.');
        message.textContent=feedback;
        if(choices)Array.from(controls.children).forEach((b,j)=>b.classList.toggle('miss159',j===failed));
        else controls.querySelector('input').focus();
        return;
      }
      aula.save(m.id,{teoria:true});correct=true;feedback='¡Correcto! '+why;
      const updated=done();updated.add(r+'-'+i);
      try{localStorage.setItem(key(),JSON.stringify([...updated]));window.AcademySync165?.record(r+'-'+i,true)}catch{feedback+=' Sin espacio para guardar el avance.'}
      renderView(g);
      const result=g.querySelector('.answers159 + [role=status]');
      result.tabIndex=-1;result.focus({preventScroll:true});result.scrollIntoView({block:'center'});
    }
    const work=localPanel(panel,correct,why,choices?choices[answer]:answer,()=>done().has(r+'-'+i));
    workbook(work,lab,correct||saved.has(r+'-'+i));
    if(correct){
      const last=i===lessons.length-1;

      const onward=lab&&last&&r+1<paths.length&&paths[r+1].track===paths[r].track;
      if(lab&&!lab.choices&&last)commission(panel,paths[r].extra,true);
      if(lab?.choices&&last)el('p',onward?'Siguiente capítulo · '+paths[r+1].name:'Fin del recorrido. En Misiones puedes revisar las prácticas pendientes.',panel);
      if(lab&&!lab.choices&&last)el('p',onward?'Siguiente parada · '+paths[r+1].zone+' — '+paths[r+1].goal:'Última entrega · Usa el cuaderno para probar tu tienda completa y revisa las prácticas que te falten.',panel);
      btn(onward?'Ir a '+paths[r+1].zone+' →':last?'Volver a las misiones':'Siguiente misión →',()=>onward?select(r+1,0):last?back():select(r,i+1),panel,'primary continue159');
    }else if(choices){
      choices.forEach((v,j)=>btn((j+1)+'   '+v,()=>check(j),controls,j===failed?'miss159':''));
      el('small','Elige una opción con 1–'+choices.length+' o pulsa su botón.',panel);
    }else{
      const input=el('input','',controls);
      input.ariaLabel=question;input.placeholder='Completa ___';input.spellcheck=false;input.autocapitalize='off';input.value=draft;
      input.oninput=()=>{draft=input.value};
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();check(input.value.trim())}};
      btn('Comprobar',()=>check(input.value.trim()),controls,'primary');
    }
    const nav=el('div','',panel,'row49');
    if(i>0)btn('← Anterior',()=>select(r,i-1),nav);
    btn('Índice de misiones',back,nav);
    if(!correct&&i+1<lessons.length)btn('Siguiente →',()=>select(r,i+1),nav);
    if(i===lessons.length-1){
      const end=el('details','',panel,'fold49');
      el('summary','Misión integradora y evaluación · '+name,end);
      if(m.integracion){
        el('h3','Integra el capítulo en el mercado',end);
        el('p',m.integracion,end);
        aula.block(end,'python3 taller.py integrar '+m.capitulo,'Copiar comando');
      }
      el('h3','Desafío final',end);
      el('p','Imagina una entrada distinta para '+m.id+'. Predice la salida y contrástala con la ejecución. Explica por qué es un caso que merece conservarse en pruebas/casos.json.',end);
      el('p','Resuelve cada pregunta sin abrir la solución. Después ejecuta las pruebas de todo el capítulo desde mercado-hyrule.',end);
      aula.block(end,'python3 taller.py verificar --capitulo '+m.capitulo,'Copiar comando');
      aula.block(end,'python3 taller.py evaluar --capitulo '+m.capitulo,'Copiar comando');
      lessons.forEach(({m},n)=>btn((saved.has(r+'-'+n)?'✓ ':'')+m.id+' · '+m.titulo,()=>go(m),end));
    }
  }
  document.addEventListener('keydown',e=>{
    if(!active||mode!=='code'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea,[contenteditable=true]')||!$('overlay').hidden||Array.from(document.querySelectorAll('dialog[open], [aria-modal=true]')).some(d=>d.getClientRects().length))return;
    const b=/^[1-4]$/.test(e.key)&&!document.querySelector('#study .answers159 input')?document.querySelectorAll('#study .answers159 button')[+e.key-1]:e.key==='Enter'&&correct&&!e.target.closest('button,summary,a')?document.querySelector('#study .continue159'):null;
    if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}
  },true);
  return {render:renderView,back};
})();
