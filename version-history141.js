/* Independent version-history window — Hyrule 10.36.39 */
(() => {
 'use strict';
 const trigger=document.getElementById('versionTrigger141');
 if(!trigger)return;
 let overlay=null,previousFocus=null;
 const recent=[
  ['v10.36.49 · El taller de las aldeas','Cada misión tiene un archivo independiente con pruebas, pistas y solución. Descarga el mercado, verifica tus ejercicios y vincula el progreso de tu equipo desde Programación.'],
  ['v10.36.48 · La red del Mercado de Hyrule',
   'Doce misiones nuevas con API Gateway, Kafka, RabbitMQ y Circuit Breaker. Construye cuatro partes del proyecto en Java y observa la preparación de cada pedido. El taller incluye pruebas de caída, recuperación y entrega repetida.'],
  ['v10.36.47 · La caravana de Hyrule',
   'Doce prácticas con Docker Compose. Compra en el bazar, explora el grafo de Neo4j, mide la caché de Redis y recupera recibos en MongoDB después de una interrupción. Incluye una guía y pruebas locales.'],
  ['v10.36.46 · La feria de Hyrule',
   '54 misiones de Java y Spring Boot y 40 de escalabilidad. Simula el tráfico del mercado y continúa el proyecto con pruebas de concurrencia, seguridad y Reactor. Se incluyen un cuaderno y una copia resuelta del taller.'],
  ['v10.36.45 · Sincronización de programación',
   'Las respuestas de la academia y las prácticas marcadas se guardan en Supabase para cuentas conectadas. Los cambios sin conexión se envían al recuperar la conexión. El avance local existente se incorpora al sincronizar.'],
  ['v10.36.44 · Mercado de Hyrule',
   '42 misiones en siete capítulos y siete encargos opcionales de Beedle. Construye el inventario en Java, separa las reglas del mercado, conecta la API de Spring Boot a JPA y abre una tienda con Angular. Descarga la copia de práctica, el cuaderno, el verificador y la referencia. Tu avance en el taller y las respuestas se registran por separado. Las 60 misiones anteriores siguen en Práctica libre.'],
  ['v10.36.43 · Academia de backend',
   'Nuevas rutas de objetos, SOLID, arquitectura, Spring Boot, seguridad, persistencia, fiabilidad y pruebas. Laboratorio progresivo con Java 21.'],
  ['v10.36.42 · Mapa de Hyrule',
   'Explora 3.705 puntos de Breath of the Wild con búsqueda, capas, zoom y marcas personales. La wiki señala las descargas con un chulo. El glosario permite marcar una palabra como leída o aprendida y consultar su ubicación cuando hay coincidencias.'],
  ['v10.36.41 · Academia de Hyrule',
   'Programación incluye seis misiones de Java y seis de Spring Boot con vocabulario en inglés, pistas y soluciones explicadas. Tu avance se guarda por perfil en este navegador.'],
  ['v10.36.40 · Hyrule en imágenes',
   'Aventura, las dos caras de las tarjetas y el glosario utilizan ilustraciones de sus artículos. La wiki reúne el índice en una sola vista, con navegación lateral por secciones y regreso a los resultados.'],
  ['v10.36.39 · El mundo de Hyrule',
   'Los nombres de la aventura abren fichas de Zelda Wiki con imágenes disponibles, variantes en español y lectura interactiva en inglés. Las preguntas usan nombres y pistas específicas. Las fichas consultadas se pueden volver a leer sin conexión.'],
  ['v10.36.38 · Fondo sin franjas de cine',
   'Detección de franjas negras incorporadas al video y recorte automático para llenar la ventana. El encuadre se adapta al cambiar el tamaño de pantalla; se conservan la velocidad y los videos de la biblioteca.'],
  ['v10.36.37 · Videos como fondo y biblioteca',
   'Fondo de video ajustado a toda la ventana en móvil y escritorio, sin bordes; selector de videos de Mi biblioteca en Ajustes y botón Usar de fondo en cada video. Copia local de los videos elegidos para reproducirlos sin conexión y sincronización privada por cuenta.'],
  ['v10.36.17 · Detalles del encabezado',
   'Identificador de versión pequeño y transparente; botón del menú lateral oculto cuando la navegación ya está visible.'],
  ['v10.36.16 · Navegación y notificaciones',
   'Barra de acciones reorganizada, acceso al historial desde la versión, ajustes con cuenta primero, notificaciones de prueba y control de volumen desplegable.'],
  ['v10.36.15 · Temas y música compartida',
   'Paletas de Bosque, Sheikah, Zora, Gerudo, Hylia y Crepúsculo; créditos legibles; música MP3 compartida y hada con recorridos variables.'],
  ['v10.36.14 · Reproductor flotante',
   'Reproductor movible, controles de reproducción continua y opciones de visibilidad, volumen y orden de pistas.'],
  ['v10.36.13 · Biblioteca personal',
   'Reproductor persistente conectado a la biblioteca de archivos y compatible con navegación interna.']
 ];
 function close(){
  if(!overlay)return;
  const node=overlay;overlay=null;node.remove();
  document.removeEventListener('keydown',onKey);
  document.body.style.overflow=node.dataset.previousOverflow||'';
  trigger.setAttribute('aria-expanded','false');
  previousFocus?.focus?.({preventScroll:true});
 }
 function onKey(e){
  if(e.key==='Escape'){e.preventDefault();close()}
  if(e.key==='Tab'&&overlay){
   const buttons=[...overlay.querySelectorAll('button,a[href]')].filter(x=>!x.disabled);
   if(!buttons.length)return;
   const a=buttons[0],b=buttons[buttons.length-1];
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}
   else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
  }
 }
 function show(){
  if(overlay){close();return}
  previousFocus=document.activeElement;
  overlay=document.createElement('div');
  overlay.className='hyrule-versions-overlay141';
  overlay.dataset.previousOverflow=document.body.style.overflow;
  overlay.setAttribute('role','presentation');
  const dialog=document.createElement('section');
  dialog.className='hyrule-versions-dialog141';
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('aria-modal','true');
  dialog.setAttribute('aria-labelledby','versions-title141');
  overlay.append(dialog);
  const head=document.createElement('header');
  head.className='hyrule-versions-head141';
  const title=document.createElement('strong');title.id='versions-title141';title.textContent='Historial de versiones';
  head.append(title);
  const closeButton=document.createElement('button');closeButton.type='button';closeButton.title='Cerrar historial';closeButton.setAttribute('aria-label','Cerrar historial');closeButton.textContent='×';closeButton.onclick=close;
  head.append(closeButton);dialog.append(head);
  const body=document.createElement('div');body.className='hyrule-versions-body141';dialog.append(body);
  const current=document.createElement('p');current.className='muted';current.textContent='Hyrule English Quest · registro de cambios de la aplicación';body.append(current);
  for(const [name,description] of recent){
   const entry=document.createElement('article');entry.className='hyrule-version-new141';
   const heading=document.createElement('b');heading.textContent=name;entry.append(heading);
   const p=document.createElement('p');p.textContent=description;entry.append(p);body.append(entry);
  }
  if(typeof window.HYRULE_BUILD_VERSION_HISTORY141==='function'){
   window.HYRULE_BUILD_VERSION_HISTORY141(body);
  }
  overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)close()});
  document.body.append(overlay);
  document.body.style.overflow='hidden';
  trigger.setAttribute('aria-expanded','true');
  document.addEventListener('keydown',onKey);
  closeButton.focus({preventScroll:true});
 }
 trigger.setAttribute('aria-expanded','false');
 trigger.addEventListener('click',show);
 window.HYRULE_VERSION_HISTORY141={show,close,isOpen:()=>!!overlay};
})();
