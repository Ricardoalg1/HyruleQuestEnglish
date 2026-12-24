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
    const options=answers.includes('/')?answers.split('/').map(x=>x.replaceAll('∕','/')):null;
    // Rotate the correct option through the four positions.
    const rotation=options?(section.lessons.length+paths.length)%options.length:0;
    if(options)options.push(...options.splice(0,rotation));
    const answer=options?options.indexOf(answers.split('/')[0].replaceAll('∕','/')):answers;
    const lesson=[title,topic,intro,code.replaceAll('~','\n'),question,options,answer,why,term];
    lesson.task=task;section.lessons.push(lesson);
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
      el('small','PROGRAMACIÓN / JAVA / SOLID / SPRING BOOT / ARQUITECTURA',top);
      title(top,'Academia de Hyrule');
      el('p','Aprende Java con el inventario de un viajero y crea una API para los santuarios con Spring Boot. Elige una misión o retoma la primera pendiente.',top);
      el('small','Las misiones se guardan en este navegador para tu perfil. El progreso de inglés se mantiene separado.',top);
      const lab=el('div','',root,'panel lab159');
      const copy=el('div','',lab);
      el('strong','Laboratorio para tu equipo',copy);
      el('small','Practica las dos rutas con Java 21 y Maven. Necesitas conexión para instalar las dependencias de Spring Boot.',copy);
      const link=el('a','Descargar proyecto ↓',lab);
      link.href='/laboratorio163.zip';link.download='laboratorio-hyrule.zip';
      const grid=el('div','',root,'lessons159');
      paths.forEach(({name,zone,lessons,guide},r)=>{
        const card=el('section','',grid,'panel'), n=lessons.filter((_,i)=>saved.has(r+'-'+i)).length;
        el('small',zone,card);el('h3',name+' · '+n+'/'+lessons.length,card);
        const bar=el('progress','',card);bar.max=lessons.length;bar.value=n;bar.ariaLabel=name;
        const next=lessons.findIndex((_,i)=>!saved.has(r+'-'+i));
        if(next<0)el('p','◆ Ruta completada · Elige una misión para repasar.',card);
        lessons.forEach(([name,topic],i)=>{
          const b=btn('',()=>select(r,i),card,'lesson159'+(next===i?' next159':''));
          el('strong',saved.has(r+'-'+i)?'✓':String(i+1).padStart(2,'0'),b);
          const t=el('span',name,b);el('small',topic,t);el('span','›',b);
        });
        const ref=el('a','Guía oficial de '+name+' ↗',card);ref.href=guide;ref.target='_blank';ref.rel='noopener';
      });
      root.append(lab);
      return;
    }
    const [r,i]=active, {name,zone,lessons}=paths[r];
    const [mission,topic,intro,code,question,choices,answer,why,term]=lessons[i];
    btn('← Misiones',back,top);
    el('small',name+'   /   '+zone+'   /   '+(i+1)+' de '+lessons.length,top);
    title(top,mission);
    el('p',topic+' · '+intro,top);
    el('small',term,top);
    const panel=el('section','',root,'panel');
    el('pre',correct?code.replace('___',choices?choices[answer]:answer):code,panel);
    el('h3',question,panel);
    if(lessons[i].task){
      const work=el('section','',panel,'task163');
      el('strong','Trabajo en el proyecto',work);
      el('p',lessons[i].task,work);
      el('small',paths[r].file+' · Pruebas: '+paths[r].test,work);
    }
    const controls=el('div','',panel,'answers159');
    const message=el('p',feedback,panel);message.setAttribute('role','status');
    function check(value){
      if(correct||owner!==scope())return;
      if(value!==answer){
        failed=value;
        feedback=choices?'Revisa el fragmento e intenta otra opción.':'Revisa las mayúsculas y los caracteres. Escribe solo la parte que falta.';
        message.textContent=feedback;
        if(choices)Array.from(controls.children).forEach((b,j)=>b.classList.toggle('miss159',j===failed));
        else controls.querySelector('input').focus();
        return;
      }
      correct=true;feedback='¡Correcto! '+why;
      const updated=done();updated.add(r+'-'+i);
      try{localStorage.setItem(key(),JSON.stringify([...updated]))}catch{feedback+=' Sin espacio para guardar el avance.'}
      renderView(g);g.querySelector('.continue159').focus();
    }
    if(correct){
      const last=i===lessons.length-1;
      btn(last?'Volver a las misiones':'Siguiente misión →',()=>last?back():select(r,i+1),panel,'primary continue159');
    }else if(choices){
      choices.forEach((v,j)=>btn((j+1)+'   '+v,()=>check(j),controls,j===failed?'miss159':''));
      el('small','Elige una opción con 1–4 o pulsa su botón.',panel);
    }else{
      const input=el('input','',controls);
      input.ariaLabel=question;input.placeholder='Completa ___';input.spellcheck=false;input.autocapitalize='off';input.value=draft;
      input.oninput=()=>{draft=input.value};
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();check(input.value.trim())}};
      btn('Comprobar',()=>check(input.value.trim()),controls,'primary');
    }
    if(!correct){const hint=el('details','',panel);el('summary','Ver solución explicada',hint);el('p',(choices?choices[answer]:answer)+' · '+why,hint)}
  }
  document.addEventListener('keydown',e=>{
    if(!active||mode!=='code'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea,[contenteditable=true]')||!$('overlay').hidden||Array.from(document.querySelectorAll('dialog[open], [aria-modal=true]')).some(d=>d.getClientRects().length))return;
    const b=/^[1-4]$/.test(e.key)&&!document.querySelector('#study .answers159 input')?document.querySelectorAll('#study .answers159 button')[+e.key-1]:e.key==='Enter'&&correct&&!e.target.closest('button')?document.querySelector('#study .continue159'):null;
    if(b){e.preventDefault();e.stopImmediatePropagation();b.click()}
  },true);
  return {render:renderView,back};
})();
