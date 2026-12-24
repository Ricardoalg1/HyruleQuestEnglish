window.Expansion166.push(...[
 {
  "name": "5 · API Gateway",
  "zone": "La puerta de Kakariko",
  "guide": "https://docs.spring.io/spring-cloud-gateway/reference/spring-cloud-gateway-server-webflux.html",
  "track": "docker",
  "lessons": [
   {
    "num": 149,
    "code": "R01",
    "title": "Una puerta para el bazar",
    "intro": "En la caravana hay diez servicios. Spring Cloud Gateway recibe las solicitudes del navegador y elige una ruta según la dirección y el método. El nombre mercado solo tiene sentido dentro de Docker.",
    "question": "¿Qué servicio recibe primero la petición de la tienda?",
    "choices": [
     "despacho",
     "gateway",
     "mercado"
    ],
    "answer": 1,
    "why": "El único puerto publicado en el equipo pertenece al gateway. Este reenvía la solicitud a mercado por la red puerta.",
    "task": "Para construir desde cero estas cuatro mejoras, lee LEEME.md y crea una sola copia con python3 forja.py. En aprendiz-hyrule completa TODO R01 en Puerta.java con la cabecera X-Hyrule-Gateway de valor tienda. Arranca con python3 iniciar.py. Ejecuta python3 observar.py puerta y docker compose ps. Dibuja el camino desde /tienda/index.html hasta Angular e identifica el único puerto vinculado a 127.0.0.1."
   },
   {
    "num": 150,
    "code": "R02",
    "title": "El pase del viajero",
    "intro": "El filtro de ruta añade X-Hyrule-Gateway a la respuesta. Una petición puede alcanzar el catálogo y carecer del pase que exige Spring Security. Un camino interno sin ruta en el gateway termina antes.",
    "question": "¿Qué diferencia hay entre /productos sin pase y /listo?",
    "choices": [
     "Ambos caminos dan acceso",
     "El catálogo responde 404 y la dirección interna 401",
     "El catálogo responde 401 y la dirección interna 404"
    ],
    "answer": 2,
    "why": "La primera respuesta procede del control de acceso. La segunda indica que el gateway carece de esa ruta.",
    "task": "En observar.py puerta compara los cuatro estados y sus cabeceras. Entra en el bazar y confirma que puedes listar el inventario. Conserva únicamente los estados en tu cuaderno."
   },
   {
    "num": 151,
    "code": "R03",
    "title": "El sello de la caravana",
    "intro": "Al reenviar una petición, cambiar el host puede hacer que el servidor interprete una compra desde su propia tienda como una solicitud de otro origen. La puerta conserva el host local y añade un sello a cada respuesta.",
    "question": "¿Qué filtro conserva la dirección del navegador al reenviar?",
    "choices": [
     "setResponseHeader",
     "preserveHostHeader",
     "Un cambio del tiempo de espera"
    ],
    "answer": 1,
    "why": "El host original y el puerto permiten reconocer la misma procedencia. El sello solo explica qué ruta respondió.",
    "task": "En Puerta.java añade al filtro de tienda una segunda cabecera X-Puesto con valor Kakariko. Reconstruye con python3 iniciar.py. Comprueba el sello en Red del navegador y compra una manzana. Conserva el ID para la siguiente misión."
   }
  ]
 },
 {
  "name": "6 · Kafka",
  "zone": "El registro de ventas de Hatelia",
  "guide": "https://docs.spring.io/spring-kafka/reference/kafka/receiving-messages/message-listener-container.html",
  "track": "docker",
  "lessons": [
   {
    "num": 152,
    "code": "R04",
    "title": "La venta pendiente",
    "intro": "La caja guarda la venta y una fila Salida dentro de la misma transacción que descuenta el producto. Un publicador lee las filas pendientes y espera la confirmación de Kafka. Así una interrupción entre el descuento y el envío deja trabajo recuperable.",
    "question": "Si Kafka está detenido al confirmar la compra, ¿dónde queda la tarea?",
    "choices": [
     "En el navegador",
     "En la tabla Salida de H2",
     "En la caché de rutas"
    ],
    "answer": 1,
    "why": "Este patrón se llama outbox transaccional. El proceso vuelve a buscar filas pendientes al recuperar la conexión.",
    "task": "En Caravana.java localiza las dos escrituras de la caja. Completa TODO R04 en Relevo.java. Envía a ventas.v1 con s.id y el JSON de venta. Espera hasta ocho segundos antes de confirmar y reconstruye. En Relevo.java sigue publicarVentas hasta confirmar. Pulsa Seguir pedido y relaciona el indicador Kafka con el campo publicada."
   },
   {
    "num": 153,
    "code": "R05",
    "title": "Dos caminos para ventas.v1",
    "intro": "Kafka divide el tema ventas.v1 en dos particiones. La clave del mensaje es el ID del pedido. Una posición u offset identifica un registro dentro de su partición. El grupo de despacho consume cada partición en orden.",
    "question": "¿Qué identifica una posición inequívoca dentro del tema?",
    "choices": [
     "Partición y offset",
     "Nombre del producto",
     "Solo el offset"
    ],
    "answer": 0,
    "why": "Dos particiones pueden tener el mismo offset. Una clave repetida puede producir otro registro en la misma partición.",
    "task": "Ejecuta python3 observar.py tema. Haz dos compras, pulsa Seguir pedido y anota sus IDs. En la copia guiada la posición aparecerá al completar R07. Al comparar las posiciones, ambos pedidos pueden haber caído en la misma partición. Compara réplicas y particiones."
   },
   {
    "num": 154,
    "code": "R06",
    "title": "La espera del despacho",
    "intro": "El grupo despachos-v1 recuerda la siguiente posición que debe procesar. LAG mide la distancia entre esa posición confirmada y el final del registro. Si despacho se detiene, el mercado aún puede publicar.",
    "question": "¿Qué debería ocurrir con el retraso al volver despacho y procesar las ventas?",
    "choices": [
     "Crecer sin nuevas ventas",
     "Borrar las particiones",
     "Volver a cero al ponerse al día"
    ],
    "answer": 2,
    "why": "El grupo avanza tras obtener la confirmación de RabbitMQ. La venta queda en Kafka durante su periodo de retención.",
    "task": "Si usas la copia sin completar R07, mide solo el retraso y repite esta misión al terminar R07. Ejecuta python3 observar.py grupo. Detén solo despacho con docker compose stop despacho. Compra una unidad, confirma Kafka publicado y vuelve a medir. Ejecuta docker compose start despacho y repite hasta ver LAG cero. Comprueba una preparación."
   }
  ]
 },
 {
  "name": "7 · RabbitMQ",
  "zone": "Paquetes para Tarrey",
  "guide": "https://www.rabbitmq.com/docs/confirms",
  "track": "docker",
  "lessons": [
   {
    "num": 155,
    "code": "R07",
    "title": "Una tarea por paquete",
    "intro": "Kafka conserva el hecho de que hubo una venta. Despacho crea una orden de preparación en RabbitMQ con el ID, la partición y el offset. Un consumidor del mercado registra la preparación en H2.",
    "question": "¿Qué mide messages_unacknowledged?",
    "choices": [
     "Toda la historia de la cola",
     "Ventas todavía sin publicar en Kafka",
     "Entregas pendientes de confirmación del consumidor"
    ],
    "answer": 2,
    "why": "Una entrega en curso ya salió de la lista de disponibles. Al confirmarse se retira de la cola.",
    "task": "En Despacho.java completa TODO R07. Concatena la clave, la partición y el offset con dos puntos. Retira el bloqueo de práctica y reconstruye. Ejecuta python3 observar.py cola. Localiza caravana.preparar y confirma que es durable. Compra un elixir y compara Seguir pedido con la cola en reposo. Explica por qué puede haber una preparación y cero mensajes disponibles."
   },
   {
    "num": 156,
    "code": "R08",
    "title": "Entrega con confirmación",
    "intro": "Despacho publica una tarea persistente. Espera la confirmación del broker y comprueba que el mensaje no haya sido devuelto por falta de ruta. Solo entonces puede avanzar el consumidor de Kafka. El acuse del consumidor de RabbitMQ es otro paso.",
    "question": "Si RabbitMQ falla antes de confirmar, ¿qué debe hacer despacho?",
    "choices": [
     "Reintentar el registro sin avanzar su posición",
     "Repetir el descuento",
     "Dar el paquete por preparado"
    ],
    "answer": 0,
    "why": "El consumidor de Kafka vuelve a entregar el registro. La caja ya confirmó su parte y el recibo puede llegar por otro camino.",
    "task": "Detén rabbit con docker compose stop rabbit. Compra una unidad y revisa Seguir pedido. Espera el recibo y observa cero preparaciones. Ejecuta docker compose start rabbit y actualiza el seguimiento hasta ver una. Localiza getReturned en Despacho.java."
   },
   {
    "num": 157,
    "code": "R09",
    "title": "Un pedido, un paquete",
    "intro": "Una interrupción después de entregar una tarea y antes de confirmar su posición puede provocar otra entrega. La caja bloquea la fila del pedido y comprueba si ya se preparó. Los mensajes repetidos aumentan un contador.",
    "question": "¿Qué dato evita preparar dos veces el mismo pedido incluso con otro offset?",
    "choices": [
     "El ID original del pedido",
     "El precio unitario",
     "Un offset siempre distinto"
    ],
    "answer": 0,
    "why": "La deduplicación protege el efecto de negocio. La red puede transportar varios mensajes para el mismo pedido.",
    "task": "Ejecuta python3 verificar.py --red. Si aún falta R10, la última comprobación del circuito debe fallar. Busca Evento repetido. Compara posición, repeticiones y preparaciones antes y después. Revisa el bloqueo en Salidas.tomar."
   }
  ]
 },
 {
  "name": "8 · Circuit Breaker",
  "zone": "El puente de Akkala",
  "guide": "https://resilience4j.readme.io/docs/circuitbreaker",
  "track": "docker",
  "lessons": [
   {
    "num": 158,
    "code": "R10",
    "title": "Tres fallos consecutivos",
    "intro": "El mercado busca primero en Redis. Si falta la ruta, Resilience4j protege la consulta al servicio rutas. Con tres fallos de infraestructura en una ventana de tres llamadas, el circuito se abre. Un destino desconocido devuelve 404 y no cuenta como caída.",
    "question": "¿Por qué invalidar la ruta antes de probar la caída?",
    "choices": [
     "El circuito guarda pedidos en Redis",
     "El grafo se borra al leer la caché",
     "Un acierto en Redis evita consultar rutas"
    ],
    "answer": 2,
    "why": "La ventana solo observa llamadas que pasan por el circuito. Un dato en caché puede ocultar la caída.",
    "task": "Completa TODO R10 en Caravana.java envolviendo la consulta con circuito.executeSupplier. Reconstruye y ejecuta python3 verificar.py --red. Busca Circuito abierto. Comprueba tres fallos y una petición bloqueada. Abre Caravana.java y localiza la lectura de Redis, executeSupplier y las excepciones excluidas."
   },
   {
    "num": 159,
    "code": "R11",
    "title": "El guardia del puente",
    "intro": "En estado OPEN una llamada que necesita el grafo falla de inmediato. Pasados diez segundos, la siguiente solicitud puede sondear el camino en HALF_OPEN. Si funciona, el circuito vuelve a CLOSED.",
    "question": "¿Qué permite volver a CLOSED en este taller?",
    "choices": [
     "La llegada de un recibo",
     "Una consulta de prueba exitosa",
     "El mero paso de diez segundos"
    ],
    "answer": 1,
    "why": "La espera permite probar de nuevo. Solo la respuesta de rutas confirma que se puede reanudar el tráfico.",
    "task": "Detén rutas. Ejecuta python3 explorar.py invalidar y consulta Tarrey cuatro veces. Pulsa Ver circuito. Inicia rutas, espera al menos once segundos y vuelve a consultar Tarrey. Comprueba CLOSED y explica por qué quizá nunca veas HALF_OPEN en pantalla."
   },
   {
    "num": 160,
    "code": "R12",
    "title": "La feria vuelve a abrir",
    "intro": "Cada protección cubre un fallo distinto. El circuito limita las llamadas al grafo, la salida pendiente conserva el trabajo y el identificador protege los efectos de una entrega repetida. El recibo y la preparación avanzan de forma independiente.",
    "question": "¿Qué evidencia demuestra que la misma venta se recuperó correctamente?",
    "choices": [
     "Una respuesta de la tienda sin consultar el pedido",
     "Diez contenedores arrancados",
     "Un descuento, un recibo con el mismo ID y una preparación"
    ],
    "answer": 2,
    "why": "La disponibilidad de los procesos es solo el inicio de la prueba. Hay que comprobar los efectos de la operación.",
    "task": "Ejecuta python3 verificar.py --fallos --red. Anota qué siguió disponible en cada pausa. Compara las recuperaciones de Kafka y RabbitMQ. Termina con docker compose ps y comprueba en el bazar una compra para Akkala, su recibo y su preparación."
   }
  ]
 }
]);
