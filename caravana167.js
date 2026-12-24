window.Expansion166.push(...[
 {
  "name": "1 · Microservicios con Compose",
  "zone": "El puesto de Kakariko",
  "guide": "https://docs.docker.com/compose/how-tos/startup-order/",
  "track": "docker",
  "lessons": [
   {
    "num": 137,
    "code": "D01",
    "title": "Seis piezas de la caravana",
    "intro": "El mercado sirve Angular y la API. Dos servicios Spring independientes calculan rutas y archivan recibos. Cada uno se conecta con su almacén por una red de Compose.",
    "question": "¿A qué dirección llegas desde el navegador del equipo?",
    "choices": [
     "La tienda local",
     "El puerto de MongoDB",
     "El puerto Bolt de Neo4j"
    ],
    "answer": 0,
    "why": "Compose publica el mercado en la interfaz local. La aplicación resuelve los demás servicios por sus nombres internos.",
    "task": "Descarga la caravana, abre LEEME.md y ejecuta iniciar.py. Comprueba los seis servicios con Docker Desktop. Entra en la tienda con la clave local de práctica."
   },
   {
    "num": 138,
    "code": "D02",
    "title": "Arranque y disponibilidad",
    "intro": "Una dependencia iniciada todavía puede estar preparando sus índices. El servicio de rutas solo pasa su prueba de salud cuando calcula un trayecto desde el grafo.",
    "question": "¿Qué espera el mercado antes de arrancar?",
    "choices": [
     "La primera venta del usuario",
     "La salud de sus dependencias",
     "Una pausa fija de dos segundos"
    ],
    "answer": 1,
    "why": "Las comprobaciones de salud validan la disponibilidad inicial. Después del arranque también se necesitan tiempos límite y recuperación.",
    "task": "Abre compose.yaml y localiza la comprobación de rutas. Examina los registros de arranque de rutas y mercado. Comprueba el trayecto a Tarrey desde la tienda."
   },
   {
    "num": 139,
    "code": "D03",
    "title": "Un pedido de prueba",
    "intro": "La contraseña de laboratorio permite obtener un pase temporal. Angular lo mantiene en memoria y lo envía a las rutas del catálogo. Los servicios internos reciben solo datos de la operación.",
    "question": "¿Dónde se descuenta el stock de la tienda?",
    "choices": [
     "En la transacción del mercado",
     "En el grafo al calcular la ruta",
     "En el navegador al pulsar"
    ],
    "answer": 0,
    "why": "El mercado conserva el inventario de la feria en H2 con un volumen local. El documento de MongoDB es una copia histórica.",
    "task": "Registra un elixir a 16 rupias con tres unidades y un ID libre. Compra una para Tarrey. Verifica que quedan dos y anota el identificador del pedido."
   }
  ]
 },
 {
  "name": "2 · Neo4j y caminos",
  "zone": "Mensajeros de Hatelia",
  "guide": "https://neo4j.com/docs/cypher-manual/current/patterns/shortest-paths/",
  "track": "docker",
  "lessons": [
   {
    "num": 140,
    "code": "D04",
    "title": "Paradas y relaciones",
    "intro": "En el grafo de práctica hay cinco paradas y caminos con coste uniforme. La consulta puede recorrer los caminos en ambos sentidos. Es una red inventada para el laboratorio.",
    "question": "¿Cuántas relaciones unen Kakariko y Tarrey pasando por Hatelia?",
    "choices": [
     "Tres",
     "Una",
     "Dos"
    ],
    "answer": 2,
    "why": "El recorrido tiene tres nodos y dos tramos. El controlador devuelve los nombres ordenados.",
    "task": "Ejecuta explorar.py mapa y localiza cada tramo. Consulta Tarrey y compara el resultado con la lista de paradas del navegador."
   },
   {
    "num": 141,
    "code": "D05",
    "title": "Un atajo de prueba",
    "intro": "La ruta se calcula con shortestPath. Un nuevo camino directo cambia el recorrido mínimo del grafo, aunque el mercado todavía podría recordar la ruta anterior.",
    "question": "¿Qué relación reduce el recorrido a un solo tramo?",
    "choices": [
     "Tarrey y Akkala",
     "Kakariko y Tarrey",
     "Hatelia y Tarrey"
    ],
    "answer": 1,
    "why": "La relación temporal lleva una marca para poder retirarla sin tocar las conexiones originales.",
    "task": "Ejecuta explorar.py atajo y después explorar.py invalidar. Consulta Tarrey. Deben aparecer solo el origen y el destino. Comprueba el mapa y conserva el atajo para la siguiente misión."
   },
   {
    "num": 142,
    "code": "D06",
    "title": "Restaurar el grafo",
    "intro": "MERGE busca un patrón antes de crearlo. La clave única del nombre evita duplicar las aldeas. Los cambios del grafo sobreviven a reinicios en su volumen.",
    "question": "¿Qué debe borrar la operación de restauración?",
    "choices": [
     "Todos los caminos de Tarrey",
     "La parada de Kakariko",
     "Solo el camino temporal marcado"
    ],
    "answer": 2,
    "why": "Al conservar los caminos originales reaparece el recorrido por Hatelia cuando se invalida la copia anterior.",
    "task": "Vuelve a ejecutar el atajo y comprueba que el mapa solo contiene uno. Ejecuta explorar.py restaurar y después explorar.py invalidar. Confirma que vuelves a pasar por Hatelia."
   }
  ]
 },
 {
  "name": "3 · Redis en funcionamiento",
  "zone": "El mapa de Beedle",
  "guide": "https://redis.io/docs/latest/commands/ttl/",
  "track": "docker",
  "lessons": [
   {
    "num": 143,
    "code": "D07",
    "title": "Primer acceso y acierto",
    "intro": "La aplicación busca una clave por destino. Cuando falta, pide la ruta a Neo4j y almacena su respuesta en Redis durante un minuto.",
    "question": "¿Qué origen debe indicar la segunda consulta inmediata?",
    "choices": [
     "H2",
     "Redis",
     "MongoDB"
    ],
    "answer": 1,
    "why": "Se reutilizan los nombres de las paradas previamente calculadas. La decisión de compra sigue consultando el inventario.",
    "task": "Ejecuta explorar.py invalidar. Consulta Tarrey dos veces. Anota el origen de la primera y la segunda respuesta y usa explorar.py cache para ver el valor guardado."
   },
   {
    "num": 144,
    "code": "D08",
    "title": "Tiempo de vida",
    "intro": "TTL devuelve la vida restante en segundos. La lectura de la ruta no renueva el plazo. Una clave ausente devuelve −2 y una clave sin vencimiento devuelve −1.",
    "question": "Pasado un minuto sin recargar la clave, ¿qué esperas al consultar su TTL?",
    "choices": [
     "−2",
     "60",
     "−1"
    ],
    "answer": 0,
    "why": "La clave desaparece y la próxima consulta tiene que reconstruirla desde el grafo.",
    "task": "Usa explorar.py cache, espera más de 60 segundos y repítelo. Consulta de nuevo en la tienda. Como ampliación, cambia la duración en Caravana.java y reconstruye el mercado."
   },
   {
    "num": 145,
    "code": "D09",
    "title": "La ruta desactualizada",
    "intro": "Un cambio en Neo4j no modifica de inmediato una respuesta ya guardada. Invalidar solo el destino afectado reduce la cantidad de lecturas que vuelven al origen.",
    "question": "¿Qué clave retiras para actualizar Tarrey?",
    "choices": [
     "El último recibo",
     "Todas las claves de Redis",
     "ruta:v1:Tarrey"
    ],
    "answer": 2,
    "why": "Una invalidación selectiva fuerza una lectura actualizada. Si la caché falla, el mercado intenta consultar el grafo directamente.",
    "task": "Con la caché recién llena crea el atajo. Compara antes y después de invalidar. Al terminar restaura el grafo y vuelve a invalidar. El verificador necesita el recorrido original."
   }
  ]
 },
 {
  "name": "4 · MongoDB y recuperación",
  "zone": "La caja de Tarrey",
  "guide": "https://www.mongodb.com/docs/manual/core/index-unique/",
  "track": "docker",
  "lessons": [
   {
    "num": 146,
    "code": "D10",
    "title": "Documento histórico",
    "intro": "Cada recibo contiene nombre, unidades, total y ruta tal como se confirmaron. El campo _id relaciona el documento con el identificador del pedido.",
    "question": "¿Qué importe debe conservar el recibo de dos elixires de 16 aunque el precio cambie a 20?",
    "choices": [
     "40 rupias",
     "32 rupias",
     "20 rupias"
    ],
    "answer": 1,
    "why": "La copia histórica utiliza el total de la transacción. Volver a calcular con la tarifa actual alteraría lo pagado.",
    "task": "Ejecuta verificar.py. La prueba registra dos unidades en una venta y cambia después el precio. Usa explorar.py ventas para localizar el comprobante de 32 rupias."
   },
   {
    "num": 147,
    "code": "D11",
    "title": "Agregaciones y reintentos",
    "intro": "La agrupación por destino suma documentos e importes. Si se pierde una respuesta, repetir la misma clave y contenido devuelve la venta anterior sin volver a descontar.",
    "question": "¿Qué debe ocurrir al repetir la misma clave con otra cantidad?",
    "choices": [
     "Nueva venta",
     "Conflicto 409",
     "Actualizar silenciosamente el recibo"
    ],
    "answer": 1,
    "why": "La clave identifica una sola intención. El índice único de MongoDB evita dos documentos del mismo pedido cuando se reentrega el mensaje.",
    "task": "Compara explorar.py ventas antes y después de comprar una unidad para Akkala. Debe crecer en uno su número de ventas. Revisa en verificar.py los casos de conflicto y de dos compradores del último frasco."
   },
   {
    "num": 148,
    "code": "D12",
    "title": "Entrega tras una caída",
    "intro": "El descuento y la entrega pendiente se escriben juntos en H2. El publicador intenta guardar el comprobante en MongoDB y lo marca como entregado tras la confirmación. La lectura puede devolver 202 mientras espera.",
    "question": "¿Qué evita perder la entrega cuando el servicio de recibos se detiene?",
    "choices": [
     "Un mensaje solo en memoria",
     "El tiempo de vida de Redis",
     "El registro pendiente en la misma transacción"
    ],
    "answer": 2,
    "why": "Esta bandeja de salida permite reintentar. La operación de destino es idempotente. La consistencia entre la venta y su copia es eventual.",
    "task": "En tu copia de práctica ejecuta verificar.py --fallos. Comprueba el pedido pendiente, el recibo al volver el servicio y la consulta directa sin Redis. Revisa que los seis contenedores vuelvan a estar disponibles."
   }
  ]
 }
]);
