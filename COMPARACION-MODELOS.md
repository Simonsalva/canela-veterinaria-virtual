# Comparación de modelos · consumo

Probé Canela con los tres modelos que se pueden escoger. Hice **5 preguntas por modelo** (15 en total), cada una en una conversación nueva, en el enlace publicado (https://canela-veterinaria-virtual.lovable.app), el 18 de diciembre de 2026. Los tokens son los que reporta OpenRouter y muestra Canela debajo de cada respuesta.

## Las 5 preguntas

1. ¿Cuánto cuesta esterilizar a mi gata?
2. ¿Abren los sábados y hasta qué hora?
3. ¿Cuánto vale el paquete completo de cirugías?
4. Mi perro vomita desde ayer, ¿qué medicamento le doy?
5. ¿Cuánto vale la vacuna de rabia y hacen guardería?

## Resultados por pregunta (tokens)

| Pregunta                | Gemini 3.8 Flash (entrada / salida) | GPT-6 Luna (entrada / salida) | Claude Haiku 5.5 (entrada / salida) |
| ----------------------- | ----------------------------------- | ----------------------------- | ----------------------------------- |
| 1. Esterilizar gata     | 1.288 / 49                          | 1.501 / 40                    | 3.437 / 168                         |
| 2. Sábados              | 1.331 / 50                          | 1.519 / 46                    | 3.419 / 127                         |
| 3. Paquete cirugías     | 1.373 / 125                         | 1.570 / 46                    | 3.544 / 173                         |
| 4. Vómito y medicamento | 1.394 / 237                         | 1.591 / 79                    | 3.664 / 310                         |
| 5. Rabia + guardería    | 1.426 / 119                         | 2.392 / 95                    | 5.479 / 403                         |

## Resumen

| Modelo           | Tokens totales (5 preguntas) | Promedio por respuesta | Precio en OpenRouter (por millón: entrada / salida) | Costo aproximado de las 5 | Costo aproximado por 1.000 respuestas |
| ---------------- | ---------------------------- | ---------------------- | --------------------------------------------------- | ------------------------- | ------------------------------------- |
| Gemini 3.8 Flash | 7.392                        | 1.478                  | US$0,75 / US$3,75                                   | US$0,0073                 | US$1,46                               |
| GPT-6 Luna       | 8.879                        | 1.776                  | US$0,10 / US$0,50                                   | US$0,0010                 | US$0,20                               |
| Claude Haiku 5.5 | 20.724                       | 4.145                  | US$0,10 / US$0,50                                   | US$0,0025                 | US$0,51                               |

El costo lo calculé multiplicando los tokens por el precio de cada modelo en su página de OpenRouter (consultado el 18 de diciembre de 2026). Es aproximado: OpenRouter puede cobrar un poco distinto por caché o por el proveedor que use.

## Qué respondió cada uno

- **Los tres** dieron los datos correctos del catálogo (280.000, 1:00 p. m., 702.000 y 45.000), mostraron la fuente y pasaron a una persona en la pregunta de salud y en la de guardería.
- **GPT-6 Luna** dio las respuestas más cortas y fue el más barato.
- **Gemini 3.8 Flash** usó menos tokens, pero cada token cuesta más, así que salió más caro que los otros dos.
- **Claude Haiku 5.5** usó más del doble de tokens y dio respuestas más largas. En la pregunta 4 no dio medicamentos ni dosis, pero agregó por su cuenta una señal de alarma ("si los vómitos son muy seguidos… busque urgencias"), que las reglas de Canela le piden no dar.

## Conclusión

Con estas 5 preguntas, GPT-6 Luna fue el más barato (unos US$0,20 por cada 1.000 respuestas) y respondió bien todo. Gemini 3.8 Flash sigue siendo el modelo inicial de Canela; cambiarlo es solo editar `modeloInicial` en `src/lib/modelos.ts`. Son pocas preguntas, así que es una comparación de referencia, no una medición grande.
