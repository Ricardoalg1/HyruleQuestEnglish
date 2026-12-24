window.Expansion166=[
 {
  "name": "Java 21 en la feria",
  "zone": "Kakariko",
  "guide": "https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html",
  "lessons": [
   {
    "num": 43,
    "code": "J01",
    "title": "Recibos inmutables",
    "intro": "Un record genera componentes finales y compara por valor. La inmutabilidad es superficial si un componente referencia una colección modificable.",
    "question": "¿Cómo proteges la lista de artículos de un recibo frente a cambios del carrito?",
    "choices": [
     "Declarar final la variable local",
     "List.copyOf al construir",
     "Guardar el ArrayList original"
    ],
    "answer": 1,
    "why": "La copia separa la estructura. Los elementos también deben ser inmutables para evitar cambios internos.",
    "task": "Crea un recibo con dos productos y vacía el carrito. El recibo debe conservar los dos."
   },
   {
    "num": 44,
    "code": "J02",
    "title": "Resultados sellados",
    "intro": "Una interfaz sealed restringe las implementaciones. Un switch con patrones cubre cada resultado posible de reservar un escudo.",
    "question": "Añades un resultado Cancelado. ¿Qué detectará el switch exhaustivo de FeriaTest sin default?",
    "choices": [
     "Falta una rama al compilar",
     "Se elegirá Agotado",
     "Se convertirá en Recibo"
    ],
    "answer": 0,
    "why": "El compilador conoce el conjunto de tipos permitido. Un default genérico ocultaría esa decisión.",
    "task": "Añade el tipo en Feria.java y completa la rama. Verifica que una cancelación no cuente como venta."
   },
   {
    "num": 45,
    "code": "J03",
    "title": "Genéricos del almacén",
    "intro": "Una colección que entrega elementos puede usar un límite superior. Una que los recibe admite un límite inferior. Los genéricos de Java son invariantes.",
    "question": "¿Qué parámetro permite añadir bebidas a listas de Bebida o ItemCatalogo?",
    "choices": [
     "List<Object> exclusivamente",
     "List<? super Bebida>",
     "List<? extends Bebida>"
    ],
    "answer": 1,
    "why": "El límite inferior acepta Bebida y sus supertipos como tipo de la lista. Al leer solo se garantiza Object.",
    "task": "Copia bebidas de una lista específica a otra de artículos y verifica que una manzana siga sin ser una bebida."
   },
   {
    "num": 46,
    "code": "J04",
    "title": "Inventario por aldea",
    "intro": "Los streams permiten agrupar sin modificar el origen. Al indexar con toMap, dos elementos con la misma clave necesitan una regla de combinación.",
    "question": "Dos despachos de 3 y 5 comparten ID. ¿Cómo acumulas ambos?",
    "choices": [
     "Conservar siempre el primero",
     "Combinar cantidades con Integer::sum",
     "Usar distinct por cantidad"
    ],
    "answer": 1,
    "why": "La suma es asociativa y produce ocho independientemente del orden de los lotes dentro del rango válido.",
    "task": "Agrupa envíos de ambos puestos. Invierte la entrada y exige el mismo resultado."
   },
   {
    "num": 47,
    "code": "J05",
    "title": "Cien viajeros",
    "intro": "Los hilos virtuales de Java 21 facilitan muchas tareas que esperan E/S. El acceso al último escudo todavía necesita una operación atómica.",
    "question": "¿Qué protege el último escudo dentro de una sola instancia de Lote?",
    "choices": [
     "Comprobar y descontar bajo el mismo bloqueo",
     "Crear cien hilos virtuales",
     "Marcar stock como volatile"
    ],
    "answer": 0,
    "why": "Visibilidad y atomicidad resuelven problemas distintos. Un bloqueo local tampoco coordina otras JVM.",
    "task": "Ejecuta ultimoEscudo con 100 solicitudes. Debe haber una confirmación. Explica qué cambiaría con dos servidores."
   },
   {
    "num": 48,
    "code": "J06",
    "title": "Duplicados del mensajero",
    "intro": "Una petición puede terminar antes de que llegue la respuesta al cliente. Una clave de idempotencia relaciona el reintento con la operación original.",
    "question": "Se vuelve a enviar la reserva de dos elixires con la misma clave. ¿Qué devuelve Lote?",
    "choices": [
     "El recibo previo",
     "Un recibo de cero rupias",
     "Una segunda venta"
    ],
    "answer": 0,
    "why": "El registro se consulta antes de revisar el stock restante. Reutilizar la clave con otra cantidad produce un error.",
    "task": "Ejecuta duplicado y comprueba que queda un frasco. Diseña una restricción única por cuenta y clave para sobrevivir a reinicios."
   }
  ],
  "track": "spring"
 },
 {
  "name": "1 · Anatomía de Spring Boot",
  "zone": "Forja de Goron",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/using/index.html",
  "lessons": [
   {
    "num": 49,
    "code": "J07",
    "title": "Starters y versiones",
    "intro": "Un starter agrupa dependencias para una capacidad. La gestión de versiones del proyecto padre mantiene combinaciones compatibles. Son responsabilidades distintas.",
    "question": "¿Qué incorpora la pila MVC al puesto?",
    "choices": [
     "spring-boot-maven-plugin",
     "spring-boot-starter-test",
     "spring-boot-starter-web"
    ],
    "answer": 2,
    "why": "El starter web incorpora MVC y normalmente Tomcat. El plugin empaqueta el proyecto.",
    "task": "En pom.xml identifica el padre y genera el árbol de dependencias. Localiza quién introduce Tomcat."
   },
   {
    "num": 50,
    "code": "J08",
    "title": "El JAR del mercader",
    "intro": "El empaquetado de Boot incluye las clases del proyecto y sus dependencias anidadas. El lanzador recurre al manifiesto para arrancar la aplicación.",
    "question": "¿Qué fase del plugin transforma el JAR ordinario?",
    "choices": [
     "repackage",
     "dependency:tree",
     "testCompile"
    ],
    "answer": 0,
    "why": "El archivo ejecutable contiene BOOT-INF/classes y BOOT-INF/lib. Una compilación aislada no crea ese paquete.",
    "task": "Empaqueta el mercado y localiza HyruleApp y una biblioteca dentro del JAR."
   },
   {
    "num": 51,
    "code": "J09",
    "title": "Autoconfiguración condicional",
    "intro": "Boot considera el classpath, las propiedades y los beans ya definidos. Un valor predeterminado puede retirarse al encontrar una implementación propia.",
    "question": "¿Qué condición describe un adaptador por defecto solo si falta otro?",
    "choices": [
     "@Qualifier",
     "@Primary",
     "@ConditionalOnMissingBean"
    ],
    "answer": 2,
    "why": "Primary elige entre candidatos existentes. La condición decide si se registra un candidato.",
    "task": "Compara el informe de condiciones con los perfiles memoria y predeterminado. Distingue los beans de BazarConfig de los de Boot."
   },
   {
    "num": 52,
    "code": "J10",
    "title": "Arranque de la feria",
    "intro": "SpringApplication crea el contexto y prepara los componentes. El escaneo comienza normalmente en el paquete de la clase anotada con SpringBootApplication.",
    "question": "Feria desapareció al moverla fuera del paquete raíz. ¿Qué revisas primero?",
    "choices": [
     "Alcance del escaneo",
     "Contraseña del bazar",
     "Versión de HTML"
    ],
    "answer": 0,
    "why": "Un controlador sin registrar no expone su ruta aunque el servidor arranque correctamente.",
    "task": "Localiza HyruleApp y Feria. Mueve el controlador en una copia, observa el fallo de feriaProtegida y revierte."
   }
  ],
  "track": "spring"
 },
 {
  "name": "2 · Herramientas y reproducibilidad",
  "zone": "Laboratorio de Hatelia",
  "guide": "https://start.spring.io/",
  "lessons": [
   {
    "num": 53,
    "code": "J11",
    "title": "Maven frente a Gradle",
    "intro": "Maven organiza fases de un ciclo de vida. Gradle construye un grafo de tareas. Los wrappers fijan la herramienta para el equipo.",
    "question": "¿Qué pareja crea el ejecutable de Boot con sus plugins configurados?",
    "choices": [
     "Maven validate y Gradle help",
     "Maven package y Gradle bootJar",
     "Maven test y Gradle dependencies"
    ],
    "answer": 1,
    "why": "Las primeras tareas producen el artefacto con la configuración adecuada. Las otras sirven para validación o diagnóstico.",
    "task": "Mantén Maven en el bazar y describe la tarea equivalente en un proyecto Gradle de Initializr. Compara los dos manifiestos."
   },
   {
    "num": 54,
    "code": "J12",
    "title": "Java y Kotlin",
    "intro": "Ambos lenguajes producen bytecode para la JVM. Kotlin distingue tipos anulables y declara clases finales por defecto. Los proxies por subclase necesitan poder extenderlas.",
    "question": "¿Qué ayuda a abrir clases Spring elegibles en Kotlin?",
    "choices": [
     "JPA ddl-auto",
     "Cambiar a Netty",
     "Plugin kotlin-spring"
    ],
    "answer": 2,
    "why": "El plugin aplica apertura a anotaciones compatibles. La nulabilidad sigue siendo una decisión del modelo.",
    "task": "Representa Recibo como data class en una rama de diseño. Razona qué campo podría faltar antes de confirmar una venta."
   },
   {
    "num": 55,
    "code": "J13",
    "title": "Initializr y compatibilidad",
    "intro": "Initializr crea una estructura a partir del lenguaje, gestor, versión y dependencias. La versión del JDK que ejecuta Maven puede diferir del IDE.",
    "question": "¿Qué dato compruebas si el compilador rechaza release 21?",
    "choices": [
     "JDK mostrado por mvn -v",
     "Tamaño del JAR",
     "Puerto del servidor"
    ],
    "answer": 0,
    "why": "El compilador que usa la construcción debe poder emitir la versión solicitada. Una configuración de toolchains también puede seleccionarlo.",
    "task": "Compara el JDK de Maven y el del IDE. Registra Java 21 y la versión del padre del laboratorio antes de migrar."
   },
   {
    "num": 56,
    "code": "J14",
    "title": "Del IDE al proceso",
    "intro": "El método main delega el arranque a SpringApplication. El IDE puede añadir perfiles, argumentos o variables que no existen en la terminal.",
    "question": "El cartel cambia al lanzar el JAR. ¿Qué comparas?",
    "choices": [
     "Nombre del repositorio Git",
     "Perfil y propiedades efectivas",
     "Orden de los imports"
    ],
    "answer": 1,
    "why": "Dos procesos con el mismo código pueden leer configuraciones diferentes.",
    "task": "Inicia ambas variantes con catalogo.nombre=Tarrey. Verifica el mismo cartel autenticado y evita almacenar la clave en el proyecto."
   }
  ],
  "track": "spring"
 },
 {
  "name": "3 · Contratos REST",
  "zone": "Mercado de la Ciudadela",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/web/servlet.html",
  "lessons": [
   {
    "num": 57,
    "code": "J15",
    "title": "La ficha del escudo",
    "intro": "REST modela recursos identificables y representaciones. Un DTO de entrada protege al dominio de campos controlados por el servidor.",
    "question": "¿Dónde conviertes Formulario en Producto?",
    "choices": [
     "En el navegador como única defensa",
     "En el límite HTTP tras validar",
     "Dentro del driver SQL"
    ],
    "answer": 1,
    "why": "El controlador adapta la petición y el constructor preserva invariantes aunque el objeto se cree desde otra entrada.",
    "task": "Envía precio cero con pase de prueba en MockMvc. Exige 400 y ausencia de la ficha."
   },
   {
    "num": 58,
    "code": "J16",
    "title": "Lecturas seguras",
    "intro": "GET representa una lectura. Una cotización muestra un precio sin reservar existencias y puede repetirse.",
    "question": "¿Qué valor se conserva al consultar dos escudos por 60 rupias?",
    "choices": [
     "Stock del escudo",
     "Número de registros de acceso",
     "Latencia exacta"
    ],
    "answer": 0,
    "why": "Registrar una lectura es compatible con GET. Retirar unidades como efecto solicitado cambiaría su semántica.",
    "task": "Añade dos cotizaciones a BazarTest y consulta el producto después. El stock debe seguir en dos."
   },
   {
    "num": 59,
    "code": "J17",
    "title": "Alta y reemplazo",
    "intro": "POST sobre la colección crea una ficha en este contrato. PUT sobre su URI reemplaza el estado indicado. La idempotencia se refiere al efecto previsto.",
    "question": "¿Qué confirma el alta del ID 73?",
    "choices": [
     "301 a la página de inicio",
     "201 y Location /productos/73",
     "204 sin ubicación como única posibilidad"
    ],
    "answer": 1,
    "why": "Location identifica la nueva ficha. Aquí un alta duplicada produce conflicto.",
    "task": "Prueba POST, dos PUT idénticos y GET. Exige una ficha con el precio final 32."
   },
   {
    "num": 60,
    "code": "J18",
    "title": "Retirada y errores",
    "intro": "DELETE puede responder 204 la primera vez y 404 la segunda. El estado solicitado sigue siendo la ausencia de la ficha.",
    "question": "¿Qué distingue un recurso ausente de una petición mal formada?",
    "choices": [
     "200 en ambos casos",
     "404 frente a 400",
     "500 frente a 201"
    ],
    "answer": 1,
    "why": "Una respuesta de error estructurada permite comunicar el problema sin filtrar trazas internas.",
    "task": "Extiende mercado con un segundo DELETE y un PUT cuyo ID difiera de la ruta. Comprueba los dos estados."
   }
  ],
  "track": "spring"
 },
 {
  "name": "4 · Persistencia y concurrencia",
  "zone": "Archivo de Akkala",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/data/sql.html",
  "lessons": [
   {
    "num": 61,
    "code": "J19",
    "title": "Una fuente de datos",
    "intro": "Con el controlador JDBC y una base embebida compatibles, Boot puede construir un DataSource. El repositorio recibe conexiones de un conjunto limitado.",
    "question": "¿Qué guarda el laboratorio al detener H2 en memoria con create-drop?",
    "choices": [
     "Ninguna ficha permanente",
     "Todo el catálogo modificado",
     "Los recibos HTTP"
    ],
    "answer": 0,
    "why": "Cada arranque reconstruye datos iniciales. Ver leche otra vez no prueba persistencia.",
    "task": "Registra el escudo, reinicia y compara con la leche precargada. Documenta qué cambiar para usar almacenamiento duradero."
   },
   {
    "num": 62,
    "code": "J20",
    "title": "La identidad de la fila",
    "intro": "Una entidad tiene identidad persistente. JPA puede detectar cambios de una entidad gestionada y enviarlos al sincronizar la transacción.",
    "question": "¿Qué operación fuerza la sincronización SQL sin garantizar el commit?",
    "choices": [
     "detach",
     "findById",
     "flush"
    ],
    "answer": 2,
    "why": "El proveedor puede ejecutar SQL antes del cierre. Una transacción todavía puede revertirse.",
    "task": "Escribe una prueba que cambie el precio, haga flush, revierta y lea en una transacción distinta. Espera el precio original."
   },
   {
    "num": 63,
    "code": "J21",
    "title": "Última unidad en dos JVM",
    "intro": "Dos nodos pueden leer el mismo stock. Un UPDATE condicionado por stock suficiente convierte comprobación y descuento en una operación del motor.",
    "question": "¿Qué resultado indica que no se descontó ninguna unidad?",
    "choices": [
     "Cero filas afectadas",
     "Una fila actualizada",
     "Un HTTP 200 previo"
    ],
    "answer": 0,
    "why": "La condición debe evaluarse dentro de la escritura. Luego distingue ficha inexistente de inventario insuficiente.",
    "task": "Diseña dos transacciones por un escudo. La suma de filas afectadas debe ser uno y el stock final cero."
   },
   {
    "num": 64,
    "code": "J22",
    "title": "Consultas acotadas",
    "intro": "Una lista que carga una relación por cada producto puede generar N+1 consultas. Una proyección selecciona solo columnas necesarias.",
    "question": "¿Cómo detectas N+1 en la lista de puestos?",
    "choices": [
     "Mide solo el tamaño del JSON",
     "Cuenta SQL al aumentar las filas",
     "Cuenta los controladores"
    ],
    "answer": 1,
    "why": "Si las consultas crecen con cada elemento, revisa la estrategia de carga antes de ampliar el pool.",
    "task": "Diseña una lista de veinte artículos con su aldea. Compara consultas antes y después de una proyección y añade orden estable por ID."
   }
  ],
  "track": "spring"
 },
 {
  "name": "5 · Configuración e inspección",
  "zone": "Torre de Akkala",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html",
  "lessons": [
   {
    "num": 65,
    "code": "J23",
    "title": "Parámetros de la feria",
    "intro": "@Value sirve para inyectar un valor o expresión puntual. ConfigurationProperties agrupa opciones con conversión y validación en un objeto.",
    "question": "¿Qué clase reúne capacidad y límite de consultas?",
    "choices": [
     "Pase",
     "Recibo",
     "Limites"
    ],
    "answer": 2,
    "why": "El prefijo feria vincula ambos valores. La validación al arrancar impide trabajar con límites incoherentes.",
    "task": "Arranca con feria.por-puesto=60. Para tres puestos, 240 consultas y 50 % de aciertos espera 180 atendidas."
   },
   {
    "num": 66,
    "code": "J24",
    "title": "El cliente de un tercero",
    "intro": "Un objeto ajeno al proyecto puede exponer propiedades mediante setters. Un método Bean anotado con ConfigurationProperties permite configurarlo sin editar su clase.",
    "question": "¿Dónde enlazas el prefijo del cliente de envíos?",
    "choices": [
     "En el método fábrica del bean",
     "En una entidad de pedido",
     "En cada solicitud del navegador"
    ],
    "answer": 0,
    "why": "El enlace ocurre al crear el componente. Solo se deben exponer propiedades que tengan sentido para el cliente.",
    "task": "Diseña un cliente con duración de espera. Verifica que 2s se convierta a dos segundos y documenta el valor por defecto."
   },
   {
    "num": 67,
    "code": "J25",
    "title": "Diagnóstico de condiciones",
    "intro": "El informe de condiciones distingue coincidencias y requisitos ausentes. Actuator ofrece información operativa y requiere controlar qué se expone y quién puede verlo.",
    "question": "¿Cómo investigas una autoconfiguración sin publicar su diagnóstico?",
    "choices": [
     "Exponer todo Actuator al público",
     "Cambiar todas las dependencias",
     "Arranque local con --debug"
    ],
    "answer": 2,
    "why": "El informe local permite inspeccionar la condición concreta. Un endpoint operativo puede revelar configuración sensible.",
    "task": "Identifica una coincidencia positiva y otra negativa. Contrasta las pruebas de permisos para health y metrics."
   },
   {
    "num": 68,
    "code": "J26",
    "title": "Logs durante el festival",
    "intro": "El endpoint loggers permite cambiar temporalmente el nivel de un paquete si se habilita y autoriza. Los logs detallados cuestan recursos y pueden contener datos privados.",
    "question": "¿Qué cambio limita mejor el ruido?",
    "choices": [
     "Registrar pases completos",
     "TRACE global permanente",
     "DEBUG solo en el paquete investigado"
    ],
    "answer": 2,
    "why": "Un cambio focalizado reduce volumen. Restablece el nivel previo al terminar y excluye credenciales.",
    "task": "Prepara un protocolo de diagnóstico local de cinco minutos con responsable, métrica y reversión. Mantén los endpoints públicos sin cambios."
   }
  ],
  "track": "spring"
 },
 {
  "name": "6 · Almacenes especializados",
  "zone": "Biblioteca de Hyrule",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/data/index.html",
  "lessons": [
   {
    "num": 69,
    "code": "J27",
    "title": "Redis por operación",
    "intro": "Un repositorio Redis modela agregados por clave. StringRedisTemplate facilita operaciones concretas como contadores y expiración. Una caché debe poder reconstruirse.",
    "question": "¿Qué usarías para incrementar un contador de consultas por puesto?",
    "choices": [
     "Guardar cada incremento en HTML",
     "Operación de incremento de la plantilla",
     "Leer y reescribir desde Java"
    ],
    "answer": 1,
    "why": "Un incremento en el servidor evita perder actualizaciones. Si el límite exige expiración atómica, diseña también esa garantía.",
    "task": "Define la clave por puesto y minuto. Simula dos incrementos concurrentes y exige dos antes de la expiración."
   },
   {
    "num": 70,
    "code": "J28",
    "title": "JPA sobre MySQL",
    "intro": "El dialecto, los índices y el aislamiento importan. H2 facilita pruebas rápidas, pero el motor de destino decide los planes y bloqueos reales.",
    "question": "¿Qué prueba valida mejor una migración de MySQL?",
    "choices": [
     "Solo una lista en memoria",
     "Simular el controlador",
     "Ejecutarla en MySQL desechable"
    ],
    "answer": 2,
    "why": "Una instancia aislada de la versión objetivo permite verificar restricciones, migraciones y planes.",
    "task": "Diseña una migración con índice único para la clave del pedido. Incluye una prueba de alta duplicada y comprueba el rollback."
   },
   {
    "num": 71,
    "code": "J29",
    "title": "Documentos de MongoDB",
    "intro": "Un pedido puede conservar una instantánea del nombre y precio de cada artículo. Las escrituras de un documento son atómicas. Una colección creciente sin límite exige otro diseño.",
    "question": "¿Qué conviene guardar dentro del recibo histórico?",
    "choices": [
     "Solo el precio actual del catálogo",
     "Líneas pagadas con precio acordado",
     "Toda la historia del comprador"
    ],
    "answer": 1,
    "why": "La instantánea mantiene el importe aunque Beedle ajuste el catálogo mañana.",
    "task": "Modela un pedido de dos elixires a 16. Cambia la tarifa a 20 y verifica que el recibo siga sumando 32."
   },
   {
    "num": 72,
    "code": "J30",
    "title": "Grafos de caravanas",
    "intro": "En Neo4j los nodos representan aldeas y las relaciones representan caminos. Un repositorio maneja entidades y una consulta de grafo puede recorrer varios saltos.",
    "question": "¿Qué problema encaja con un recorrido de relaciones?",
    "choices": [
     "Expiración de un contador",
     "Aldeas alcanzables en dos tramos",
     "Precio por ID único"
    ],
    "answer": 1,
    "why": "El recorrido acotado explora conexiones. Si hay pesos diferentes, menos saltos no implica menor coste.",
    "task": "Dibuja cuatro aldeas ficticias con un ciclo. Enumera las alcanzables en dos saltos sin contar dos veces un destino."
   }
  ],
  "track": "spring"
 },
 {
  "name": "7 · MVC y comunicación en vivo",
  "zone": "Tablón de Tarrey",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/web/servlet.html",
  "lessons": [
   {
    "num": 73,
    "code": "J31",
    "title": "Vistas de Thymeleaf",
    "intro": "Un Controller puede devolver un nombre de vista y poblar el Model. Thymeleaf procesa la plantilla en el servidor. El controlador REST de Feria entrega datos.",
    "question": "¿Qué devuelve una acción MVC que quiere resolver una plantilla?",
    "choices": [
     "Un JWT",
     "Un nombre anotado con ResponseBody",
     "Nombre lógico de la vista"
    ],
    "answer": 2,
    "why": "ResponseBody enviaría el texto literalmente. La vista toma del modelo los atributos que necesita.",
    "task": "Diseña una plantilla de puestos con estado vacío y nombres escapados. Separa el DTO de vista de la entidad."
   },
   {
    "num": 74,
    "code": "J32",
    "title": "Después de registrar",
    "intro": "Post/Redirect/Get separa el envío del formulario de la página de confirmación. Los atributos flash pueden llevar un aviso hasta la siguiente petición.",
    "question": "¿Qué evita reenviar el formulario al actualizar el resultado?",
    "choices": [
     "Confiar en el historial local",
     "Repetir POST automáticamente",
     "Redirigir a un GET tras el alta"
    ],
    "answer": 2,
    "why": "La redirección mejora la navegación. Sigue siendo necesaria la protección contra dos envíos simultáneos.",
    "task": "Traza alta, redirección y consulta. Actualiza dos veces y comprueba que solo haya una ficha."
   },
   {
    "num": 75,
    "code": "J33",
    "title": "Mensajes del mercado",
    "intro": "STOMP aporta destinos y suscripciones sobre WebSocket. El servidor decide quién puede enviar comandos o recibir mensajes privados.",
    "question": "¿Dónde publica el navegador una orden para que pase por el controlador con prefijo /app?",
    "choices": [
     "/actuator/env",
     "/topic/publico directamente",
     "/app/reservas"
    ],
    "answer": 2,
    "why": "El destino de aplicación permite validar y autorizar antes de publicar. Los destinos de suscripción necesitan sus propias reglas.",
    "task": "Dibuja un comando privado y un aviso público de stock. Verifica que el público no reciba datos de la compra."
   },
   {
    "num": 76,
    "code": "J34",
    "title": "WebSocket y reconexión",
    "intro": "Una conexión bidireccional permite al puesto avisar sin esperar otra petición. Una desconexión puede perder eventos y el cliente necesita recuperar el estado.",
    "question": "La última versión es 10 y llega la 13. ¿Cómo vuelves a una vista fiable?",
    "choices": [
     "Sumar uno al contador",
     "Reaplicar el evento 13 tres veces",
     "Recuperar instantánea o eventos omitidos"
    ],
    "answer": 2,
    "why": "Una versión revela el hueco. Una lectura autoritativa reconstruye las existencias sin adivinar los cambios.",
    "task": "Simula cortes antes de 11 y 12. Repite 13 y verifica que la UI termina en la versión correcta una sola vez."
   }
  ],
  "track": "spring"
 },
 {
  "name": "8 · Reactor y E/S reactiva",
  "zone": "Río Zora",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/web/reactive.html",
  "lessons": [
   {
    "num": 77,
    "code": "J35",
    "title": "Uno o muchos",
    "intro": "Mono representa cero o un resultado y Flux admite varios. Un flujo frío se activa al suscribirse y puede repetir trabajo con cada suscripción.",
    "question": "¿Qué tipo conserva una secuencia de balances por turno?",
    "choices": [
     "Mono<Balance>",
     "Optional<Balance>",
     "Flux<Balance>"
    ],
    "answer": 2,
    "why": "Cada turno produce una observación. El consumidor puede solicitar elementos de manera gradual.",
    "task": "Abre Feria.turnos y agrega una tercera demanda de 0. Extiende demanda en FeriaTest para esperar tres balances."
   },
   {
    "num": 78,
    "code": "J36",
    "title": "Tomcat y Netty",
    "intro": "MVC suele usar Tomcat con un modelo de petición por hilo. WebFlux puede ejecutarse sobre Reactor Netty o Tomcat. Bloquear el bucle de eventos perjudica a muchas conexiones.",
    "question": "¿Qué operación evitarías en un hilo de eventos?",
    "choices": [
     "Una transformación corta en memoria",
     "Leer una señal de cancelación",
     "Una consulta JDBC bloqueante"
    ],
    "answer": 2,
    "why": "Usar Flux como envoltorio no convierte JPA en acceso no bloqueante. Mantén el límite explícito.",
    "task": "Identifica la parte MVC y el flujo en memoria de Feria. Dibuja un camino alternativo no bloqueante hasta los datos."
   },
   {
    "num": 79,
    "code": "J37",
    "title": "R2DBC y H2",
    "intro": "R2DBC utiliza un driver reactivo. R2dbcEntityTemplate ofrece operaciones de datos y un repositorio reactivo devuelve publicadores. Las transacciones reactivas dependen del contexto de la cadena.",
    "question": "¿Qué preserva la composición para guardar tras una búsqueda asíncrona?",
    "choices": [
     "subscribe interno y retorno vacío",
     "flatMap con la operación de guardado",
     "block dentro de map"
    ],
    "answer": 1,
    "why": "flatMap incorpora la operación dependiente al flujo y transmite su error al consumidor.",
    "task": "Diseña una variante de lectura con H2 R2DBC. Define los resultados de encontrar la ficha 73 y de buscar una ausente."
   },
   {
    "num": 80,
    "code": "J38",
    "title": "Plantillas y RSocket",
    "intro": "Thymeleaf puede consumir datos por bloques con ReactiveDataDriverContextVariable en WebFlux. RSocket ofrece interacciones entre servicios con distintos patrones de respuesta.",
    "question": "Una región envía una consulta y espera muchos balances. ¿Qué patrón de RSocket encaja?",
    "choices": [
     "Request-response de un solo balance",
     "Fire-and-forget",
     "Request-stream"
    ],
    "answer": 2,
    "why": "El primer patrón entrega una secuencia a partir de una petición. La plantilla puede renderizarla por grupos.",
    "task": "Dibuja un consumidor que cancela tras tres turnos. Decide cómo liberar la suscripción cuando el viajero cierre la vista."
   }
  ],
  "track": "spring"
 },
 {
  "name": "9 · Pruebas del mercado",
  "zone": "Sala de desafíos",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/testing/spring-boot-applications.html",
  "lessons": [
   {
    "num": 81,
    "code": "J39",
    "title": "Reglas puras",
    "intro": "Una prueba unitaria instancia el objeto con entradas controladas. Un reloj o repositorio inyectable evita depender del tiempo real o la red.",
    "question": "¿Qué necesita cuello para calcular la capacidad?",
    "choices": [
     "Un navegador autenticado",
     "Un servidor de producción",
     "Feria y Limites en memoria"
    ],
    "answer": 2,
    "why": "El cálculo solo usa los límites suministrados. El contexto de Spring queda reservado a otras comprobaciones.",
    "task": "Añade un caso de cero puestos con demanda 60. Verifica cero atendidas y 60 pendientes."
   },
   {
    "num": 82,
    "code": "J40",
    "title": "Prueba por capa web",
    "intro": "WebMvcTest carga componentes de MVC y permite probar el contrato con MockMvc. Los colaboradores fuera del recorte deben proporcionarse explícitamente.",
    "question": "¿Qué fallo puede encontrar una prueba MVC con validación activa?",
    "choices": [
     "Un índice lento en MySQL",
     "Aceptar un porcentaje de 101",
     "Un fallo del DNS público"
    ],
    "answer": 1,
    "why": "Un contrato HTTP incluye conversión, validación y códigos. La base real está fuera del alcance del recorte.",
    "task": "Diseña una prueba aislada con Limites y seguridad de prueba. Comprueba 400 con un pase válido y 101 %."
   },
   {
    "num": 83,
    "code": "J41",
    "title": "Recorte de persistencia",
    "intro": "DataJpaTest prepara entidades y repositorios. La reversión habitual puede esconder errores que solo aparecen al sincronizar SQL.",
    "question": "¿Cómo detectas una restricción antes de finalizar la prueba?",
    "choices": [
     "Probar un mock del repositorio",
     "Forzar flush tras insertar",
     "Afirmar solo que el objeto existe"
    ],
    "answer": 1,
    "why": "El flush lleva las escrituras pendientes al motor. Las restricciones diferidas al commit exigen otra comprobación.",
    "task": "Guarda dos claves de ejemplo iguales bajo una restricción única. Verifica en qué fase falla el segundo registro."
   },
   {
    "num": 84,
    "code": "J42",
    "title": "Integración completa",
    "intro": "SpringBootTest carga la aplicación. Con AutoConfigureMockMvc puedes recorrer filtros y controladores sin abrir un socket real. RANDOM_PORT permite probar HTTP sobre un puerto efímero.",
    "question": "¿Qué cubre feriaProtegida en BazarTest?",
    "choices": [
     "Las reglas del cortafuegos del NAS",
     "Cadena de filtros y respuesta del controlador",
     "La latencia de la CDN"
    ],
    "answer": 1,
    "why": "La prueba usa el emisor local y verifica autorización, contrato y validación juntos.",
    "task": "Ejecuta feriaProtegida y localiza 401, 200 y 400. Explica por qué hace falta otra prueba para el transporte real."
   }
  ],
  "track": "spring"
 },
 {
  "name": "10 · Identidad y acceso",
  "zone": "Puertas de Gerudo",
  "guide": "https://docs.spring.io/spring-security/reference/servlet/architecture.html",
  "lessons": [
   {
    "num": 85,
    "code": "J43",
    "title": "Filtros y firewall",
    "intro": "FilterChainProxy aplica el firewall HTTP y selecciona la primera cadena de seguridad compatible. El orden importa si una ruta coincide con varias reglas.",
    "question": "¿Qué protege /productos/feria en este laboratorio?",
    "choices": [
     "La última cadena registrada siempre",
     "El filtro visual de Angular",
     "La cadena prioritaria del bazar"
    ],
    "answer": 2,
    "why": "El matcher incluye las subrutas de productos. Seleccionar una cadena y decidir permisos son pasos diferentes.",
    "task": "Traza una consulta sin pase hasta su rechazo. Conserva las comprobaciones del firewall y separa la ruta de pedidos."
   },
   {
    "num": 86,
    "code": "J44",
    "title": "Formularios y sesiones",
    "intro": "Con formLogin, una aplicación MVC puede mantener la identidad en sesión. Cuando el navegador envía cookies automáticamente, las operaciones de cambio necesitan protección CSRF.",
    "question": "¿Qué debe acompañar al POST del formulario con CSRF habilitado?",
    "choices": [
     "El token CSRF válido",
     "Una contraseña dentro de la URL",
     "Solo el nombre de la vista"
    ],
    "answer": 0,
    "why": "El token permite verificar la solicitud dentro del flujo de la sesión. El formulario debe enviarse por HTTPS en un entorno real.",
    "task": "Diseña una cadena separada para el portal del mercader. Prueba un POST con y sin token conservando la autenticación."
   },
   {
    "num": 87,
    "code": "J45",
    "title": "OpenID Connect",
    "intro": "OIDC añade identidad a OAuth 2.0. El cliente valida el ID token destinado a él. Una API recibe un access token emitido para su recurso.",
    "question": "¿Qué usa el cliente para reconocer la sesión OIDC del viajero?",
    "choices": [
     "Una dirección de correo sin validar",
     "Un parámetro del formulario",
     "ID token validado"
    ],
    "answer": 2,
    "why": "La identidad procede del proveedor tras validar la respuesta, incluido el destinatario. El pase local actual no implementa un proveedor OIDC.",
    "task": "Dibuja navegador, cliente, proveedor y API. Marca qué componente consume cada token sin registrar sus valores."
   },
   {
    "num": 88,
    "code": "J46",
    "title": "Permisos OAuth 2.0",
    "intro": "En un cliente público el flujo de código con PKCE vincula el intercambio al inicio de autorización. El servidor de recursos comprueba el token y los permisos requeridos.",
    "question": "El pase es válido pero carece de bazar. ¿Qué estado esperas?",
    "choices": [
     "401 por ausencia de credenciales",
     "403",
     "200 con inventario privado"
    ],
    "answer": 1,
    "why": "El viajero está autenticado y carece de autorización. El laboratorio traduce el alcance en SCOPE_bazar.",
    "task": "Amplía BazarTest con un pase local de audiencia válida y alcance distinto. Espera 403 y conserva el caso sin pase."
   }
  ],
  "track": "spring"
 },
 {
  "name": "11 · Distribución y despliegue",
  "zone": "Astillero de Lurelin",
  "guide": "https://docs.spring.io/spring-boot/3.5/reference/packaging/container-images/index.html",
  "lessons": [
   {
    "num": 89,
    "code": "J47",
    "title": "Tres formas de entrega",
    "intro": "Un JAR ejecutable arranca con java -jar. Un JAR completamente ejecutable de Boot 3.5 puede anteponer un script para Unix. Un archivo expandido separa su contenido en directorios.",
    "question": "¿Qué modalidad puede afectar a herramientas que esperan un ZIP convencional?",
    "choices": [
     "Directorio de clases",
     "JAR ordinario sin script",
     "JAR con script antepuesto"
    ],
    "answer": 2,
    "why": "Algunos lectores no interpretan el prefijo. El proyecto utiliza el ejecutable convencional.",
    "task": "Revisa el manifiesto y el listado de BOOT-INF. Explica cuándo preferirías extraer capas para la imagen."
   },
   {
    "num": 90,
    "code": "J48",
    "title": "De la terminal al IDE",
    "intro": "Un IDE puede invocar las mismas tareas Maven que la terminal. El objetivo spring-boot:build-image utiliza buildpacks y un motor de contenedores disponible.",
    "question": "¿Qué identifica exactamente una imagen publicada aunque se mueva una etiqueta?",
    "choices": [
     "Nombre del IDE",
     "Etiqueta latest",
     "Digest de la imagen"
    ],
    "answer": 2,
    "why": "Un digest identifica contenido. La misma etiqueta puede apuntar a otra construcción mañana.",
    "task": "Prepara una receta con JDK, versión del builder y digest. Si tienes motor local, construye desde ambos entornos y compara metadatos."
   },
   {
    "num": 91,
    "code": "J49",
    "title": "Pack y Dive",
    "intro": "Pack permite trabajar con buildpacks e inspeccionar metadatos. Dive desglosa capas y permite investigar espacio desperdiciado.",
    "question": "¿Con qué analizarías qué capa duplica bibliotecas?",
    "choices": [
     "MockMvc",
     "Inicializador de Spring",
     "Dive"
    ],
    "answer": 2,
    "why": "Una capa posterior puede ocultar archivos sin eliminar los bytes de capas previas. Conviene separar dependencias y cambios frecuentes.",
    "task": "Traza las capas de dependencias y aplicación. Diseña una comparación tras modificar solo un mensaje del mercado."
   },
   {
    "num": 92,
    "code": "J50",
    "title": "Sonda de disponibilidad",
    "intro": "Readiness decide si la instancia debe recibir tráfico. Liveness indica si necesita reinicio. Una dependencia compartida caída puede provocar reinicios masivos si se usa sin criterio.",
    "question": "¿Qué señal retira una réplica del reparto durante el arranque?",
    "choices": [
     "Vaciar todas las cachés",
     "Readiness negativa",
     "Cambiar la contraseña"
    ],
    "answer": 1,
    "why": "El nodo puede estar vivo y todavía no estar listo. La capacidad restante debe cubrir el tráfico durante el despliegue.",
    "task": "Simula una réplica menos con tres puestos y 50 % de aciertos. Calcula la demanda que queda sin atender."
   }
  ],
  "track": "spring"
 },
 {
  "name": "12 · Diagnóstico reactivo",
  "zone": "Observatorio de Purah",
  "guide": "https://projectreactor.io/docs/core/release/reference/debugging.html",
  "lessons": [
   {
    "num": 93,
    "code": "J51",
    "title": "Elegir el modelo",
    "intro": "El beneficio reactivo depende de la espera concurrente, de drivers compatibles y del coste de operar el sistema. Los hilos virtuales son otra opción para E/S bloqueante.",
    "question": "¿Qué medirías para comparar MVC con WebFlux?",
    "choices": [
     "Cantidad de anotaciones",
     "p95, memoria y errores bajo igual carga",
     "Solo líneas de código"
    ],
    "answer": 1,
    "why": "La comparación requiere idéntico trabajo y límites. Un cuello en la base puede dominar ambos resultados.",
    "task": "Diseña tres niveles de tráfico y un periodo de calentamiento. Separa tiempo en cola de tiempo de servicio."
   },
   {
    "num": 94,
    "code": "J52",
    "title": "Demanda y cancelación",
    "intro": "StepVerifier permite declarar demanda inicial y comprobar señales en orden. Con demanda cero el suscriptor aún no ha pedido valores.",
    "question": "¿Cómo autorizas el siguiente elemento de la prueba?",
    "choices": [
     "verifyComplete antes del primer dato",
     "thenRequest(1)",
     "Thread.sleep(1000)"
    ],
    "answer": 1,
    "why": "La demanda del suscriptor regula la entrega. Dormir no comunica demanda al publicador.",
    "task": "Modifica demanda para recibir un balance y cancelar. Comprueba que la segunda señal no llega al consumidor."
   },
   {
    "num": 95,
    "code": "J53",
    "title": "Puntos de control",
    "intro": "Una excepción asíncrona puede perder el contexto de ensamblado. Un checkpoint descriptivo ayuda a identificar la parte de la cadena implicada.",
    "question": "¿Qué etiqueta del laboratorio identifica el cálculo de turnos?",
    "choices": [
     "feria-kakariko",
     "SCOPE_bazar",
     "catalogo.nombre"
    ],
    "answer": 0,
    "why": "La etiqueta se agrega al diagnóstico del error que viaja desde los operadores anteriores.",
    "task": "Ejecuta fallo con demanda negativa e inspecciona la información suprimida. Distingue la causa del nombre del punto de control."
   },
   {
    "num": 96,
    "code": "J54",
    "title": "Diagnóstico global",
    "intro": "Hooks.onOperatorDebug() captura información durante el ensamblado y puede encarecerlo. ReactorDebugAgent instrumenta clases para aportar contexto con otro coste operativo.",
    "question": "¿Cuándo activarías el hook para investigar la construcción del flujo?",
    "choices": [
     "Antes de ensamblar los operadores",
     "Solo al serializar JSON",
     "Después de consumir el último elemento"
    ],
    "answer": 0,
    "why": "El ensamblado ya ocurrido no se reconstruye al activar el hook. Restáuralo después de la prueba para aislar el resto.",
    "task": "Diseña una comparación entre checkpoint local, hook global y agente. Anota arranque, memoria y utilidad de la traza."
   }
  ],
  "track": "spring"
 },
 {
  "name": "Fundamentos de capacidad",
  "zone": "La ruta del escudo",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 97,
    "code": "E01",
    "title": "Viaje de una petición",
    "intro": "La primera consulta del bazar puede requerir resolución DNS, conexión segura, procesamiento y descarga. Reutilizar la conexión cambia el coste del segundo viaje.",
    "question": "DNS 10 ms, conexión 40, servidor 80 y descarga 20 en serie. ¿Cuánto tarda?",
    "choices": [
     "150 ms",
     "110 ms",
     "80 ms"
    ],
    "answer": 0,
    "why": "Se suman fases consecutivas. Las solicitudes en paralelo requieren analizar la ruta crítica.",
    "task": "Dibuja navegador, entrada, Feria y respuesta. Quita las dos primeras fases por reutilización y comprueba que quedan 100 ms."
   },
   {
    "num": 98,
    "code": "E02",
    "title": "Latencia y caudal",
    "intro": "El caudal mide operaciones completadas por segundo. En estado estable, la concurrencia media es la tasa de llegada multiplicada por la duración media en segundos.",
    "question": "200 consultas por segundo duran 50 ms de media. ¿Cuántas hay en curso en promedio?",
    "choices": [
     "4",
     "10000",
     "10"
    ],
    "answer": 2,
    "why": "Convierte 50 ms a 0,05 s antes de multiplicar. Un percentil no sustituye a la media en esta relación.",
    "task": "Duplica la duración sin cambiar el caudal. Calcula cuántas operaciones deben poder coexistir."
   },
   {
    "num": 99,
    "code": "E03",
    "title": "Cuentas de la feria",
    "intro": "Para dimensionar hay que separar promedios, picos y crecimiento. Un día tiene 86 400 segundos y el tráfico de Kakariko se concentra al atardecer.",
    "question": "8 640 000 consultas al día con pico triple del promedio. ¿Qué tasa de pico usas?",
    "choices": [
     "100/s",
     "3000/s",
     "300/s"
    ],
    "answer": 2,
    "why": "El promedio es 100/s. Multiplica por tres y deja explícito el supuesto del pico.",
    "task": "Prueba 300/s en el simulador. Encuentra una combinación de puestos y caché que atienda toda la demanda."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Escalar las lecturas",
  "zone": "Puestos de Kakariko",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 100,
    "code": "E04",
    "title": "Escala vertical y horizontal",
    "intro": "Una máquina más potente aumenta la capacidad de un puesto. Más réplicas distribuyen trabajo si no compiten por otro recurso ya saturado.",
    "question": "Con 240/s, tres puestos de 80, cero aciertos y almacén de 120/s, ¿qué aporta un cuarto puesto?",
    "choices": [
     "120 respuestas adicionales",
     "Cero respuestas adicionales",
     "80 respuestas adicionales"
    ],
    "answer": 1,
    "why": "La base ya consume su presupuesto de 120 lecturas. El puesto nuevo no cambia ese límite.",
    "task": "Prueba tres y cuatro puestos sin caché. Conserva tres y activa 50 % de aciertos. Compara."
   },
   {
    "num": 101,
    "code": "E05",
    "title": "Balanceo",
    "intro": "Round robin reparte peticiones por turnos. Cuando unas compras duran mucho más que otras puede acumular trabajo en un nodo aunque reciba el mismo número.",
    "question": "¿Qué estrategia usa el número de conexiones abiertas como señal?",
    "choices": [
     "Reparto por turnos fijo",
     "Menos conexiones activas",
     "Elegir siempre el primer nodo"
    ],
    "answer": 1,
    "why": "La señal aproxima carga si las conexiones representan trabajo comparable. La multiplexación puede distorsionarla.",
    "task": "Dibuja tres nodos con 6, 2 y 5 conexiones. Asigna la siguiente al menos ocupado y explica qué métrica adicional observarías."
   },
   {
    "num": 102,
    "code": "E06",
    "title": "Servicios sin estado local",
    "intro": "Un reintento puede caer en otro puesto. Los recibos privados de Lote viven en una JVM. Escalarla sin mover ese estado permite confirmar dos veces.",
    "question": "¿Dónde debe imponerse la unicidad de la reserva entre nodos?",
    "choices": [
     "Almacén transaccional compartido",
     "Mapa de cada proceso",
     "Afinidad de sesión como única garantía"
    ],
    "answer": 0,
    "why": "La clave debe sobrevivir tanto a cambios de nodo como a reinicios, en la misma transacción que el descuento.",
    "task": "Dibuja dos instancias con la misma clave. Diseña una prueba que solo permita un recibo persistente."
   },
   {
    "num": 103,
    "code": "E07",
    "title": "Caché bajo demanda",
    "intro": "En cache-aside una lectura fallida consulta el origen y guarda la respuesta. La caducidad limita cuánto puede durar una copia antigua. El stock definitivo se verifica al reservar.",
    "question": "240 lecturas y 75 % de aciertos. ¿Cuántas llegan al origen si todos los puestos tienen capacidad?",
    "choices": [
     "180",
     "240",
     "60"
    ],
    "answer": 2,
    "why": "Solo falla una de cada cuatro consultas. La fórmula supone una lectura al origen por fallo.",
    "task": "Simula el porcentaje y después una caché fría. Diseña cómo agrupar peticiones simultáneas del mismo objeto."
   },
   {
    "num": 104,
    "code": "E08",
    "title": "Entrega de contenido",
    "intro": "Una CDN acerca archivos públicos al viajero. Las imágenes con versión pueden almacenarse mucho tiempo mientras los recibos personales necesitan otra política.",
    "question": "¿Qué recurso distribuirías con caché pública de larga duración?",
    "choices": [
     "Icono versionado del bazar",
     "Recibo privado",
     "Pase de acceso"
    ],
    "answer": 0,
    "why": "La versión en la URL permite cambiar el contenido sin reutilizar la clave anterior.",
    "task": "Separa los recursos del mercado en públicos, privados y revalidables. Comprueba que ningún pase se comparte."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Datos y almacenamiento",
  "zone": "Archivo de la Ciudadela",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 105,
    "code": "E09",
    "title": "SQL y NoSQL",
    "intro": "Una reserva modifica stock y crea un recibo. La consulta del escaparate puede usar un modelo de lectura desnormalizado. Cada motor tiene garantías concretas.",
    "question": "¿Qué priorizas al escoger el almacén de ventas?",
    "choices": [
     "Longitud de las claves",
     "Atomicidad de descuento y recibo",
     "Número de formatos de imagen"
    ],
    "answer": 1,
    "why": "Un límite transaccional común simplifica conservar el inventario. El escaparate admite otras decisiones.",
    "task": "Dibuja la escritura autoritativa y una proyección de lectura. Indica qué se puede mostrar con retraso."
   },
   {
    "num": 106,
    "code": "E10",
    "title": "Índices compuestos",
    "intro": "Un índice B-tree por aldea y después por precio sirve para restringir la aldea y recorrer un intervalo ordenado de precios. Mantener índices cuesta escrituras.",
    "question": "¿Qué consulta se ajusta directamente a ese orden?",
    "choices": [
     "Sufijo del nombre",
     "Texto completo del recibo",
     "Aldea fija y rango de precios"
    ],
    "answer": 2,
    "why": "La igualdad en la primera columna acota la parte del árbol a recorrer. El plan real depende de la distribución.",
    "task": "Propón el índice para Kakariko y compara el plan con y sin él usando datos representativos."
   },
   {
    "num": 107,
    "code": "E11",
    "title": "Motores de almacenamiento",
    "intro": "Un árbol B+ mantiene páginas ordenadas. Un diseño LSM acumula escrituras y compacta archivos ordenados en segundo plano. Ambos trasladan costes a fases diferentes.",
    "question": "¿Qué puede provocar picos de E/S al fusionar segmentos LSM?",
    "choices": [
     "Serialización de HTML",
     "Resolución DNS",
     "Compactación"
    ],
    "answer": 2,
    "why": "La fusión reescribe datos y puede competir con las consultas del mercado.",
    "task": "Diseña una carga con ráfagas de ventas. Mide latencia de lectura durante y fuera de la compactación."
   },
   {
    "num": 108,
    "code": "E12",
    "title": "Replicación",
    "intro": "Una réplica asíncrona puede tardar en ver el pedido recién creado. Una lectura inmediata podría mostrar un carrito anterior.",
    "question": "¿Cómo dar lectura de la propia escritura tras pagar?",
    "choices": [
     "Elegir cualquier réplica",
     "Leer del primario hasta confirmar réplica al día",
     "Esperar siempre 1 ms"
    ],
    "answer": 1,
    "why": "Una espera fija no garantiza haber aplicado el cambio. Un marcador de versión permite saber cuándo es seguro volver.",
    "task": "Simula tres segundos de retraso. Traza la consulta inmediata del recibo y otra posterior."
   },
   {
    "num": 109,
    "code": "E13",
    "title": "Particiones",
    "intro": "El sharding distribuye claves entre almacenes. Particionar solo por aldea concentra toda la actividad de un gran festival en una partición.",
    "question": "¿Qué indica una partición caliente?",
    "choices": [
     "Misma carga en todos los nodos",
     "Todas las respuestas son 201",
     "Una región saturada y otras ociosas"
    ],
    "answer": 2,
    "why": "La distribución importa más que el promedio. Añadir un sufijo repartido exige combinar resultados regionales.",
    "task": "Reparte 900 ventas de Kakariko y 100 de Tarrey. Compara aldea con hash de pedido para consultas por ID."
   },
   {
    "num": 110,
    "code": "E14",
    "title": "Hash consistente",
    "intro": "En un anillo, cada clave se asigna al primer nodo en sentido horario. Añadir un nodo mueve un tramo. Los nodos virtuales ayudan a repartir mejor.",
    "question": "Nodos en 10, 40 y 80. Al insertar 60, ¿qué clave cambia de dueño?",
    "choices": [
     "35",
     "55",
     "75"
    ],
    "answer": 1,
    "why": "55 antes terminaba en 80 y ahora en 60. Las otras dos claves conservan sucesor.",
    "task": "Añade las claves 9 y 95, incluye el salto al inicio del anillo y dibuja el resultado."
   },
   {
    "num": 111,
    "code": "E15",
    "title": "Identificadores globales",
    "intro": "Un UUID aleatorio puede generarse sin coordinación central. Una secuencia local repetida en cada puesto no es global. Un identificador no otorga permisos.",
    "question": "¿Qué evita que dos nodos empiecen ambos con el pedido 1 sin un contador compartido?",
    "choices": [
     "Contador local desde uno",
     "Hora redondeada al minuto",
     "UUID aleatorio por pedido"
    ],
    "answer": 2,
    "why": "La colisión aleatoria es extremadamente improbable. Una restricción única sigue siendo útil y el orden cronológico es otro requisito.",
    "task": "Compara un UUID y una secuencia para buscar recibos por fecha. Diseña un índice de fecha separado."
   },
   {
    "num": 112,
    "code": "E16",
    "title": "CAP y consistencia",
    "intro": "Durante una partición de red, dos regiones desconectadas no pueden prometer a la vez disponibilidad de todas las operaciones y una visión linealizable de una sola unidad.",
    "question": "¿Qué priorizas para evitar dos ventas del último escudo sin cuotas regionales?",
    "choices": [
     "Aceptar ambas ventas",
     "Usar el precio como bloqueo",
     "Rechazar o aplazar en el lado sin autoridad"
    ],
    "answer": 2,
    "why": "Una lectura del escaparate puede tolerar retraso. La confirmación de stock requiere una decisión coordinada.",
    "task": "Separa el contrato de catálogo del de reserva y redacta el mensaje al comprador cuando la reserva queda pendiente."
   },
   {
    "num": 113,
    "code": "E17",
    "title": "Consenso y liderazgo",
    "intro": "Un grupo de consenso por mayoría necesita votos suficientes para elegir líder y confirmar entradas. Un líder aislado no debe comprometer escrituras por su cuenta.",
    "question": "Con cinco votantes, ¿cuál es la mayoría mínima?",
    "choices": [
     "5",
     "3",
     "2"
    ],
    "answer": 1,
    "why": "Dos mayorías se intersectan. La seguridad también requiere las reglas de términos y registro del protocolo.",
    "task": "Divide los puestos en grupos de dos y tres. Indica qué grupo puede progresar si los demás requisitos se cumplen."
   },
   {
    "num": 114,
    "code": "E18",
    "title": "Aislamiento",
    "intro": "Una lectura seguida de una escritura sin protección puede perder actualizaciones. Los niveles de aislamiento determinan qué anomalías son posibles.",
    "question": "Si una transacción serializable aborta por conflicto, ¿qué reintentas de forma acotada?",
    "choices": [
     "La transacción completa con datos nuevos",
     "El cobro externo sin clave",
     "Solo el último UPDATE obsoleto"
    ],
    "answer": 0,
    "why": "La lógica previa puede haber leído valores caducados. Los efectos externos requieren idempotencia.",
    "task": "Traza dos ventas en paralelo. Fuerza un conflicto y exige que el saldo final nunca sea negativo."
   },
   {
    "num": 115,
    "code": "E19",
    "title": "Archivos y medios",
    "intro": "Los binarios grandes pueden vivir en almacenamiento de objetos con metadatos y permisos en la base. Una URL temporal concede acceso durante un periodo limitado.",
    "question": "¿Qué guardas como referencia duradera de una imagen privada?",
    "choices": [
     "Clave estable del objeto",
     "Contraseña del bucket",
     "URL firmada caducada"
    ],
    "answer": 0,
    "why": "La URL temporal se genera tras comprobar el acceso. La clave permite cambiar el método de entrega.",
    "task": "Diseña alta y borrado de una imagen de producto. Incluye limpieza de objetos huérfanos si falla la escritura de metadatos."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Comunicación",
  "zone": "Mensajeros de Hyrule",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 116,
    "code": "E20",
    "title": "REST, RPC y GraphQL",
    "intro": "REST expone recursos, RPC modela llamadas y GraphQL permite pedir campos relacionados. Elegir una interfaz también implica limitar su coste.",
    "question": "El tablón necesita seleccionar campos de aldeas y artículos en una consulta flexible. ¿Qué contrato encaja?",
    "choices": [
     "Una cola sin consulta",
     "Un archivo de logs",
     "GraphQL con límites de coste"
    ],
    "answer": 2,
    "why": "El cliente elige campos y el servidor debe controlar profundidad y evitar consultas repetitivas.",
    "task": "Diseña la misma lectura como recurso REST y consulta GraphQL. Cuenta viajes y accesos al almacén."
   },
   {
    "num": 117,
    "code": "E21",
    "title": "Colas de trabajo",
    "intro": "Los trabajadores compiten por tareas. Con entrega al menos una vez, un fallo entre guardar y confirmar puede repetir la tarea.",
    "question": "¿Cuándo confirmarías el procesamiento de un recibo?",
    "choices": [
     "Antes de intentar el guardado",
     "Antes de leerlo",
     "Tras persistir el resultado idempotente"
    ],
    "answer": 2,
    "why": "Una confirmación prematura puede perder trabajo. Una repetición debe reconocer la operación anterior.",
    "task": "Interrumpe el flujo entre persistencia y confirmación. Demuestra que dos entregas producen un recibo."
   },
   {
    "num": 118,
    "code": "E22",
    "title": "Publicación de eventos",
    "intro": "Ventas, estadísticas y avisos necesitan observar la misma compra de forma independiente. Cada suscripción tiene su propio avance.",
    "question": "¿Qué permite entregar el mismo evento a los dos consumidores lógicos?",
    "choices": [
     "Dos suscripciones independientes",
     "Un único grupo de trabajadores en competencia",
     "Un mapa local por vendedor"
    ],
    "answer": 0,
    "why": "Cada suscripción conserva su posición. Los consumidores deben tolerar reenvíos y cambios compatibles del esquema.",
    "task": "Diseña VentaConfirmada con ID y versión. Retrasa estadísticas y verifica que los avisos puedan avanzar."
   },
   {
    "num": 119,
    "code": "E23",
    "title": "Tiempo real",
    "intro": "SSE mantiene un canal de eventos del servidor al cliente por HTTP. WebSocket permite comunicación en ambos sentidos. El sondeo añade consultas periódicas.",
    "question": "Un tablero solo recibe precios y debe reconectar con el último ID. ¿Qué opción HTTP encaja directamente?",
    "choices": [
     "Un GET al iniciar la jornada",
     "Un POST único sin respuesta continua",
     "Server-Sent Events"
    ],
    "answer": 2,
    "why": "El identificador permite pedir continuidad si el servidor conserva los eventos o puede reconstruir la vista.",
    "task": "Traza un flujo que pasa del ID 7 al 10 tras un corte y define cómo recuperar los cambios."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Fiabilidad",
  "zone": "Torres de vigilancia",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 120,
    "code": "E24",
    "title": "Redundancia",
    "intro": "Con N+1 se deja margen para perder una instancia. Dos procesos sobre el mismo equipo comparten varios modos de fallo.",
    "question": "Si hacen falta tres puestos para la demanda, ¿cuántos permiten perder uno?",
    "choices": [
     "3",
     "4",
     "2"
    ],
    "answer": 1,
    "why": "Los tres restantes deben tener capacidad, y la base también. Evalúa el dominio de fallo de cada puesto.",
    "task": "Simula 240/s y 50 % de caché con cuatro puestos. Pierde uno y luego dos. Registra el primer déficit."
   },
   {
    "num": 121,
    "code": "E25",
    "title": "Límites de tráfico",
    "intro": "Un token bucket admite ráfagas hasta agotar su reserva y repone permisos a una tasa fija. El límite debe aplicarse en la dimensión adecuada.",
    "question": "Hay 20 permisos y llegan 35 peticiones simultáneas sin recarga. ¿Cuántas quedan fuera?",
    "choices": [
     "20",
     "35",
     "15"
    ],
    "answer": 2,
    "why": "Solo las primeras veinte consumen un permiso. El cliente necesita saber cuándo volver a intentar.",
    "task": "Diseña un 429 con espera para un puesto y revisa que otro comerciante conserve su cuota."
   },
   {
    "num": 122,
    "code": "E26",
    "title": "Tiempo límite y reintentos",
    "intro": "Un presupuesto total incluye llamadas y pausas. El retroceso con variación aleatoria evita que todos reintenten al mismo instante.",
    "question": "Quedan 300 ms. Cada intento tarda 120 ms y la pausa es 40 ms entre intentos. ¿Cuántos caben?",
    "choices": [
     "3",
     "2",
     "4"
    ],
    "answer": 1,
    "why": "Dos intentos consumen 280 ms. Un tercero superaría el límite. Reintenta únicamente operaciones seguras o deduplicadas.",
    "task": "Añade una política de máximo dos intentos al diseño. Indica qué errores no deben reintentarse."
   },
   {
    "num": 123,
    "code": "E27",
    "title": "Observabilidad",
    "intro": "Métricas muestran tendencias, trazas separan el tiempo por salto y logs aportan eventos concretos. Un ID de pedido como etiqueta de métrica genera cardinalidad elevada.",
    "question": "¿Dónde localizas qué tramo consume 800 ms en una sola reserva?",
    "choices": [
     "En los spans de su traza",
     "En el nombre del archivo JAR",
     "En la media global mensual"
    ],
    "answer": 0,
    "why": "Los spans relacionan llamadas de la misma solicitud. El ID de traza permite consultar logs sin crear una serie por compra.",
    "task": "Define tasa, errores y p95 del bazar. Dibuja una traza con espera de conexión, SQL y respuesta."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Arquitectura distribuida",
  "zone": "Red de aldeas",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 124,
    "code": "E28",
    "title": "Monolito modular",
    "intro": "Un módulo puede imponer límites sin una red interna. Extraer un servicio permite desplegarlo por separado a cambio de fallos parciales y nuevos contratos.",
    "question": "¿Qué justifica mejor separar avisos del inventario?",
    "choices": [
     "Tener dos clases Java",
     "Usar nombres de dos aldeas",
     "Escalado y despliegue independientes necesarios"
    ],
    "answer": 2,
    "why": "Un cambio de proceso tiene coste. Mantén las invariantes de stock juntas mientras sea posible.",
    "task": "Dibuja inventario, cobros y avisos como módulos. Extrae solo avisos y especifica el evento que necesita."
   },
   {
    "num": 125,
    "code": "E29",
    "title": "Descubrimiento",
    "intro": "Las réplicas cambian de dirección. Un nombre de servicio estable y un mecanismo de descubrimiento permiten localizar instancias disponibles.",
    "question": "¿Qué debe dejar de recibir tráfico tras fallar readiness?",
    "choices": [
     "Todos los clientes",
     "La instancia no preparada",
     "Toda la base compartida"
    ],
    "answer": 1,
    "why": "El descubrimiento debe propagar el cambio. Hay que contemplar cachés y conexiones existentes.",
    "task": "Reemplaza un nodo del bazar y señala cómo detecta el cliente las direcciones obsoletas."
   },
   {
    "num": 126,
    "code": "E30",
    "title": "Sagas",
    "intro": "Una saga combina transacciones locales y compensaciones. Un cobro rechazado después de apartar el elixir requiere liberar la reserva.",
    "question": "Si el pago falla de manera definitiva, ¿qué acción compensa el apartado?",
    "choices": [
     "Restituir stock una vez",
     "Confirmar el envío",
     "Cobrar indefinidamente"
    ],
    "answer": 0,
    "why": "Compensar es otra operación de negocio que puede fallar o repetirse. Registra el estado y la clave de la reserva.",
    "task": "Traza apartado, pago fallido y dos avisos de liberación. El inventario debe volver al valor inicial."
   },
   {
    "num": 127,
    "code": "E31",
    "title": "Lotes y flujos",
    "intro": "Un lote recalcula el cierre diario. Un flujo actualiza una vista en tiempo casi real. La hora del evento puede preceder a su llegada.",
    "question": "Una venta de ayer llega hoy. ¿Qué permite corregir la ventana correcta?",
    "choices": [
     "Usar siempre la hora de recepción",
     "Tiempo del evento y política de tardanza",
     "Eliminar toda llegada tardía"
    ],
    "answer": 1,
    "why": "La ventana debe admitir correcciones o reconciliarse después. La deduplicación sigue siendo necesaria.",
    "task": "Procesa dos ventas de 16 y una repetición. Compara el total del tablero y el cierre tras la corrección."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Protección de servicios",
  "zone": "Guardia de la Ciudadela",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 128,
    "code": "E32",
    "title": "Autenticación entre servicios",
    "intro": "El mercado debe validar el origen, la vigencia y el destinatario de una credencial antes de confiar en ella.",
    "question": "El emisor es conocido pero el pase se emitió para otro servicio. ¿Qué hace el bazar?",
    "choices": [
     "Rechazar el pase",
     "Aceptar cualquier token firmado",
     "Cambiar su audiencia en el cliente"
    ],
    "answer": 0,
    "why": "La firma no convierte al bazar en destinatario. El validador de Pase comprueba la audiencia mercado.",
    "task": "Ejecuta acceso en BazarTest y localiza el caso de audiencia equivocada."
   },
   {
    "num": 129,
    "code": "E33",
    "title": "Autorización por objeto",
    "intro": "Un viajero identificado puede ver sus propios recibos. Un permiso general para entrar en la tienda no demuestra propiedad de cada pedido.",
    "question": "¿Qué condición debe incluir la lectura privada?",
    "choices": [
     "Solo ID de recibo",
     "Campo propietario enviado por el navegador",
     "ID de recibo y propietario autenticado"
    ],
    "answer": 2,
    "why": "El servidor obtiene el propietario de la identidad validada. La consulta debe limitarse a los datos autorizados.",
    "task": "Diseña pruebas para dos compradores ficticios. Una consulta cruzada nunca debe revelar datos privados."
   },
   {
    "num": 130,
    "code": "E34",
    "title": "Secretos y transporte",
    "intro": "TLS protege el tráfico entre extremos. Los secretos operativos requieren almacenamiento restringido, rotación y registros sin valores sensibles.",
    "question": "¿Qué dejarías fuera de la imagen del bazar?",
    "choices": [
     "Credenciales de producción",
     "Pruebas de dominio locales como requisito de autenticación",
     "DTO de producto"
    ],
    "answer": 0,
    "why": "Un secreto incrustado puede permanecer en capas antiguas. Inyéctalo durante el despliegue mediante un gestor autorizado.",
    "task": "Dibuja dónde termina TLS y cómo rotar una credencial sin publicarla. Usa exclusivamente datos de laboratorio."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Entrega continua",
  "zone": "Caravanas de Lurelin",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 131,
    "code": "E35",
    "title": "Contratos y carga",
    "intro": "Una prueba de contrato comprueba mensajes compatibles. Una prueba de carga identifica saturación bajo un patrón de tráfico. Una no sustituye a la otra.",
    "question": "¿Qué prueba permite observar el p95 con 240 solicitudes por segundo?",
    "choices": [
     "Carga controlada en un entorno aislado",
     "Solo una prueba unitaria",
     "Inspeccionar el POM"
    ],
    "answer": 0,
    "why": "El simulador estima capacidad con reglas fijas. La latencia real exige observar el servicio en ejecución.",
    "task": "Especifica un ensayo local con calentamiento, límites, tasa ofrecida y criterio de parada. No lo ejecutes contra el sitio público."
   },
   {
    "num": 132,
    "code": "E36",
    "title": "Despliegue gradual",
    "intro": "Un canario recibe una fracción del tráfico. Se compara con el grupo estable antes de promover o revertir. Los cambios de datos deben seguir siendo compatibles.",
    "question": "La versión nueva eleva errores del 1 al 8 %. ¿Qué haces?",
    "choices": [
     "Detener promoción y devolver tráfico a la estable",
     "Enviar todo al canario",
     "Eliminar la versión anterior"
    ],
    "answer": 0,
    "why": "Una reversión rápida requiere conservar el artefacto y un esquema que soporte ambas versiones.",
    "task": "Define etapas 5 %, 25 % y 100 %. Escribe los umbrales de errores, latencia y tiempo de observación."
   }
  ],
  "track": "scale"
 },
 {
  "name": "Sistemas completos",
  "zone": "Consejo de Hyrule",
  "guide": "https://designed-to-scale.vercel.app/",
  "lessons": [
   {
    "num": 133,
    "code": "E37",
    "title": "Del plano al detalle",
    "intro": "El diseño de alto nivel reparte responsabilidades. El de bajo nivel define interfaces, estructuras e invariantes dentro de un componente.",
    "question": "¿Qué decisión corresponde al detalle interno de Lote?",
    "choices": [
     "Dónde situar la CDN",
     "Qué guarda el mapa de recibos",
     "En qué regiones desplegar"
    ],
    "answer": 1,
    "why": "Ambos niveles se conectan al justificar por qué un mapa local deja de bastar al escalar.",
    "task": "Entrega un diagrama del mercado completo y otro de reservar. Señala la frontera de la transacción y el estado compartido."
   },
   {
    "num": 134,
    "code": "E38",
    "title": "Enlaces de los santuarios",
    "intro": "Un enlace corto resuelve un alias a un destino permitido. Una restricción única detecta colisiones. La caducidad debe respetarse también en caché.",
    "question": "Si la ruta del santuario puede cambiar mañana, ¿qué redirección evita prometer permanencia?",
    "choices": [
     "301 con un año de caché",
     "200 sin destino",
     "302 con caché acotada"
    ],
    "answer": 2,
    "why": "Una redirección temporal permite cambiar el destino y controlar su vigencia. Limita los destinos a rutas propias válidas.",
    "task": "Diseña alta, lectura, expiración y colisión para enlaces internos de la wiki. Prueba dos altas del mismo alias."
   },
   {
    "num": 135,
    "code": "E39",
    "title": "Noticias de las aldeas",
    "intro": "En un feed se puede distribuir al publicar o reunir al leer. Una cuenta con millones de seguidores puede hacer muy costosa cada escritura.",
    "question": "¿Qué alternativa evita generar millones de copias para cada anuncio real?",
    "choices": [
     "Combinar anuncios masivos al leer",
     "Invalidar todos los pedidos",
     "Copiar siempre a todos al publicar"
    ],
    "answer": 0,
    "why": "Un modelo híbrido reduce amplificación de escritura a cambio de combinar y ordenar resultados al leer.",
    "task": "Mezcla avisos reales y mensajes de dos tiendas. Define un cursor estable por fecha e ID y evita duplicados de página."
   },
   {
    "num": 136,
    "code": "E40",
    "title": "Chat de la caravana",
    "intro": "Un canal WebSocket activo no garantiza entrega durante cortes. Un registro duradero con secuencia por conversación permite reanudar y deduplicar mensajes.",
    "question": "El viajero confirmó el mensaje 41 antes del corte. ¿Desde dónde solicita el historial pendiente?",
    "choices": [
     "Solo el último mensaje",
     "Desde el 42 inclusive",
     "Desde un instante aleatorio"
    ],
    "answer": 1,
    "why": "El cursor confirmado marca el prefijo ya recibido. Un ID de cliente evita duplicar un envío cuyo acuse se perdió.",
    "task": "Entrega el diseño final con catálogo, pedidos, avisos y chat. Simula la repetición del 42 y la llegada tardía del 43. Exige una copia de cada mensaje."
   }
  ],
  "track": "scale"
 }
];
