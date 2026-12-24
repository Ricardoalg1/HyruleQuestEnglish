// Same one-second capacity model as Balance.calcular in the downloadable project.
window.Feria166=(()=>{
  function simulation(parent,open){
    const box=el('details','',parent,'panel sim166');
    box.open=open;
    el('summary','Simulador · Un segundo en la feria',box);
    el('p','Cada puesto admite 80 consultas por segundo. La caché responde parte de ellas y el almacén admite otras 120. Prueba qué ocurre al perder un puesto.',box);
    const sliders=el('div','',box,'sliders166');
    const control=(label,min,max,step,value,suffix='')=>{
      const line=el('label','',sliders),caption=el('span',label,line),out=el('output','',caption);
      const input=el('input','',line);
      Object.assign(input,{type:'range',min,max,step,value});
      input.setAttribute('aria-label',label);
      input.oninput=update;
      return {input,read(){out.textContent=input.value+suffix;return Number(input.value)}};
    };
    const load=control('Consultas',0,600,10,240,'/s'),stands=control('Puestos',0,8,1,3),hit=control('Aciertos',0,100,5,50,'%');
    const flow=el('div','',box,'flow166');
    const metrics=['En puestos','En caché','En almacén','Atendidas','Pendientes'].map(label=>{
      const cell=el('div','',flow);
      el('small',label,cell);
      const count=el('strong','',cell),meter=el('div','',cell,'meter166');
      return (n,total)=>{count.textContent=n;meter.style.width=(100*n/(total||1))+'%'};
    });
    const verdict=el('p','',box,'verdict166');verdict.setAttribute('role','status');
    function update(){
      const n=load.read(),capacity=stands.read()*80,cache=hit.read(),accepted=Math.min(n,capacity);
      const cached=Math.floor(accepted*cache/100),reads=Math.min(120,accepted-cached),served=cached+reads;
      [accepted,cached,reads,served,n-served].forEach((v,i)=>metrics[i](v,n));
      const blocked=n-accepted,db=accepted-served;
      verdict.textContent=n===0?'Sin tráfico en este segundo.':served===n?'Toda la demanda atendida. '+cached+' consultas se resolvieron sin leer el almacén.':blocked+' sin puesto disponible y '+db+' en espera del almacén. '+(db?'Prueba con más aciertos de caché.':'Aumenta los puestos disponibles.');
    }
    const row=el('div','',box,'presets166');
    for(const [name,p,c] of [['Caché fría',3,0],['Perder un puesto',2,50],['Restablecer',3,50]]){
      btn(name,()=>{load.input.value=240;stands.input.value=p;hit.input.value=c;update()},row);
    }
    el('small','Modelo didáctico sin arrastre de cola. Los tres escenarios parten de 240 consultas por segundo. Compara con FeriaTest.cuello.',box);
    update();
  }
  function index(root,items,saved,practiced,select,track){
    const all=items.flatMap(([path,r])=>path.lessons.map((l,i)=>({m:l.lab,i,r,done:saved.has(r+'-'+i)})));
    const count=all.filter(x=>x.done).length, next=all.find(x=>!x.done)||all.find(x=>!practiced.has(x.m.num))||all[0];
    const strip=el('section','',root,'panel strip164');
    const stats=el('small',count+' de '+all.length+' respuestas correctas · '+all.filter(x=>practiced.has(x.m.num)).length+' prácticas realizadas',strip);
    stats.className='counts166';
    const bar=el('progress','',strip);bar.max=all.length;bar.value=count;bar.ariaLabel='Avance de la ruta';
    btn((count===0?'Empezar':count===all.length?'Repasar':'Continuar')+' · '+next.m.code+'  '+next.m.title+' →',()=>select(next.r,next.i),strip,'primary resume164');
    const lab=el('div','',root,'panel lab159');
    const text=el('div','',lab);
    if(track==='docker'){
      el('strong','Taller local · Diez contenedores',text);
      el('small','Abre LEEME.md en el ZIP. Puedes usar la solución completa o crear una copia para programar cuatro integraciones en Java. Necesitas Docker Compose, Python 3 y conexión para la primera instalación. La tienda y sus datos se ejecutan en tu equipo.',text);
      const link=el('a','Descargar proyecto ↓',lab);
      link.href='/relevo168.zip';link.download='mercado-hyrule.zip';
      const map=el('section','',root,'panel circuit167');
      el('small','RECORRIDO DE UNA COMPRA',map);
      el('h3','Del pedido a la preparación',map);
      const row=el('div','',map,'steps167');
      const detail=el('p','',map);detail.setAttribute('aria-live','polite');
      const steps=[
        ['API Gateway','El navegador entra por el único puerto local. La puerta conserva el host y reenvía las rutas permitidas al mercado.'],
        ['Mercado','Elige una mercancía y un destino en Angular. Spring Boot comprueba el pase del viajero.'],
        ['Redis','El mercado busca la ruta por destino. Si hay una copia vigente, puede ir directamente a confirmar la venta.'],
        ['Circuit Breaker','Tres fallos del servicio de rutas abren el circuito. Tras diez segundos, una consulta de prueba puede cerrarlo.'],
        ['Rutas y Neo4j','Si falta la ruta, el microservicio consulta el grafo. El mercado guarda el resultado en Redis durante 60 segundos.'],
        ['Inventario','El mercado descuenta las unidades y registra la entrega pendiente en la misma transacción de H2.'],
        ['Recibos y MongoDB','Un proceso envía el recibo al servicio de documentos. Si no responde, reintenta con el mismo identificador.'],
        ['Kafka','En paralelo al recibo, el mercado publica el evento en ventas.v1. Si Kafka falla, la fila pendiente sigue en H2.'],
        ['Despacho','El grupo despachos-v1 consume la venta y espera que RabbitMQ confirme la tarea antes de avanzar.'],
        ['RabbitMQ','El consumidor de caravana.preparar registra una preparación por pedido. Pulsa Seguir pedido en el bazar para ver las repeticiones.']
      ];
      const buttons=steps.map(([name,explanation],i)=>btn((i+1)+' · '+name,()=>{
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));detail.textContent=explanation;
      },row));
      buttons[0].click();
      const start=all.find(x=>x.m.code==='R01');
      if(start)btn('R01 · Construir la red de microservicios →',()=>select(start.r,start.i),map,'jump167');
    }else{
    el('strong','Taller · La feria de Hyrule',text);
    el('small','Continúa el Mercado con seis ejercicios de código en Java 21, pruebas Maven y un cuaderno de 94 misiones. Empieza por LEEME.md.',text);
    const link=el('a','Descargar taller ↓',lab);link.href='/laboratorio166.zip';link.download='feria-hyrule.zip';
    }
    if(track==='scale')simulation(root,true);
    const filters=el('section','',root,'panel filters166');
    const search=el('input','',filters);
    search.type='search';search.placeholder=track==='docker'?'Buscar en Docker · Kafka, RabbitMQ, R01…':track==='spring'?'Buscar tema o misión · JPA, Reactor, OAuth…':'Buscar tema o misión · caché, colas, E03…';
    search.ariaLabel='Buscar en esta ruta';
    const note=el('small','',filters);note.setAttribute('aria-live','polite');
    const grid=el('div','',root,'lessons159 chapters164');
    const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const cards=[];
    function filter(){
      const term=normalize(search.value.trim());
      let count=0;
      for(const {card,entries,group,current} of cards){
        let visible=0;
        for(const {button,index} of entries){
          button.hidden=!index.includes(term);
          if(!button.hidden)visible++;
        }
        count+=visible;
        card.hidden=!visible;
        group.open=term?!!visible:current;
      }
      note.textContent=count===0?'No hay coincidencias en esta ruta.':count+' de '+all.length+' misiones';
    }
    search.oninput=filter;
    for(const [path,r] of items){
      const card=el('section','',grid,'panel'),lessons=all.filter(x=>x.r===r);
      el('small',path.zone+'  ·  '+lessons.filter(x=>x.done).length+'/'+lessons.length,card);
      el('h3',path.name,card);
      const group=el('details','',card);group.open=r===next.r;
      el('summary',lessons[0].m.title+'  →  '+lessons.at(-1).m.title,group);
      const entries=[];
      cards.push({card,entries,group,current:group.open});
      for(const {m,i,done} of lessons){
        const b=btn('',()=>select(r,i),group,'lesson159'+(m===next.m?' next159':''));
        entries.push({button:b,index:normalize([path.name,path.zone,m.code,m.title,m.intro,m.question,m.why,m.task].join(' '))});
        el('strong',done?'✓':m.code,b);
        const t=el('span',m.title,b);
        if(practiced.has(m.num))el('small','✓ Práctica realizada',t);
        el('span','›',b);
      }
      const ref=el('a',track==='scale'?'Designed to Scale ↗':'Lectura de apoyo ↗',card);
      ref.href=path.guide;ref.target='_blank';ref.rel='noopener';
    }
    filter();
  }
  return {simulation,index};
})();
