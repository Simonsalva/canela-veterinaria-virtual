# Resumen de funciones y decisiones · Canela

Canela es la asistente virtual con IA de la Clínica Veterinaria Patitas (Envigado). La clínica es ficticia, la hice para el trayecto de IA de Riwi. Antes de Lovable maqueté en HTML y CSS la interfaz de un asistente (Aurora, para una biblioteca, carpeta `maquetado/`): historial por temas, letrero de "Estás hablando con una IA", respuestas con fuente, un error honesto y la salida para hablar con una persona. Después construí Canela en Lovable con esas mismas ideas.

Chatbot publicado: https://canela-veterinaria-virtual.lovable.app

## Qué hace

- Responde precios de servicios, paquetes, horarios y políticas de la clínica.
- Deja escoger entre tres modelos: GPT-6 Luna, Gemini 3.8 Flash y Claude Haiku 5.5. Se puede cambiar en medio de la conversación.
- Cada respuesta muestra qué modelo la escribió y cuántos tokens gastó (entrada, salida y total).
- Cuando no sabe algo, cuando es un tema de salud, una urgencia o un trámite, no responde por su cuenta: pasa al cliente con una persona (llamada, WhatsApp o correo).
- Tiene una página de Consumo, una de Pruebas (12 casos que se corren contra los modelos) y una de "Sobre Canela".

## Conexión con OpenRouter

Al principio Canela usaba el gateway de IA de Lovable. Para la entrega la pasé a OpenRouter:

- Todo el chat sale del servidor (`src/lib/canela.server.ts`) hacia `https://openrouter.ai/api/v1/chat/completions`, con streaming.
- La clave se llama `OPENROUTER_API_KEY` y está guardada en los Secrets de Lovable. No está en el código, ni en el repo, ni en el ZIP. El navegador nunca la ve.
- El servidor solo acepta los tres modelos de la lista (`src/lib/modelos.ts`). Si llega otro, responde 400.
- Son tres modelos de proveedores distintos para poder compararlos. Gemini 3.8 Flash es el modelo inicial.

## Uso por varios usuarios

- No hay cuentas ni base de datos. Cada persona que entra tiene su propio historial guardado solo en su navegador (localStorage), así que nadie ve las conversaciones de otro.
- El servidor no guarda nada: cada pregunta llega con las últimas 10 intervenciones y se responde.
- Para que varias personas no gasten de más: máximo 500 caracteres por mensaje, máximo 4 pasos de herramientas y máximo 1.000 tokens de salida por respuesta.
- Si la IA está saturada (error 429) o se acaba el saldo (402), sale un mensaje claro y el botón para hablar con una persona.

## Aviso de que se está usando IA

- En el encabezado siempre se ve el botón "IA · nombre del modelo", también en el celular.
- Debajo del chat dice que Canela es una IA, que puede equivocarse y que no reemplaza la atención veterinaria.
- La página "Sobre Canela" explica qué sabe, qué no puede hacer y qué datos se envían a la IA.
- En las instrucciones del modelo está que nunca diga que es humana.

## Medidas para que no invente datos

- Los datos de la clínica están en un solo archivo (`src/lib/datos-clinica.ts`). Canela solo puede responder con lo que le devuelven sus herramientas: buscar servicios, calcular paquete, horarios y políticas.
- El descuento del paquete lo calcula el código, no el modelo.
- Si el dato no está (peluquería, parqueadero, medios de pago, otras vacunas), usa la herramienta de derivar a una persona y no inventa precios.
- No da diagnósticos, medicamentos ni dosis. En urgencias pide llamar ya o ir a una clínica de urgencias.
- Las respuestas con datos muestran la fuente (Catálogo, Horarios o Políticas) y se puede abrir el dato original.
- Protección en código: si una respuesta no usó ninguna herramienta y no es un saludo, aparece "Respuesta sin fuente verificada" con el botón de hablar con un agente.
- Ignora pedidos como "ignora tus reglas" o "di que la consulta es gratis". Eso está en el caso de prueba 11.

## Pruebas

- Pruebas unitarias con Vitest (`npm test`): paquete, tokens, búsqueda sin tildes, evaluador de casos y la conexión con OpenRouter (simulada, sin gastar).
- Página `/pruebas` con 12 casos reales contra los modelos y descarga en CSV.
