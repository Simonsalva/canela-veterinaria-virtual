import { z } from "zod";
import { ejecutarChat } from "./canela.server";
import type { Evento } from "./chat-types";
import { esModelo, type ModeloId } from "./modelos";
import { ocultarDatosPrivados } from "./privacidad";

export const MAX_CARACTERES = 500;
export const MAX_MENSAJES = 10;

const cuerpoSchema = z.object({
  modelo: z.string(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(100),
});

type Ejecutar = (
  modelo: ModeloId,
  historial: { role: "user" | "assistant"; content: string }[],
  emit: (evento: Evento) => void,
) => Promise<void>;

const rechazo = (error: string) => Response.json({ error }, { status: 400 });

export async function responderChat(
  request: Request,
  ejecutar: Ejecutar = ejecutarChat,
): Promise<Response> {
  let cuerpo;
  try {
    cuerpo = cuerpoSchema.parse(await request.json());
  } catch {
    return rechazo("Solicitud inválida.");
  }
  const modelo = cuerpo.modelo;
  if (!esModelo(modelo)) return rechazo("Modelo no permitido.");

  const recientes = cuerpo.messages.slice(-MAX_MENSAJES);
  const historial = recientes.slice(recientes.findIndex((m) => m.role === "user"));
  if (historial.at(-1)?.role !== "user") {
    return rechazo("El último mensaje debe ser del cliente.");
  }
  if (historial.some((m) => m.role === "user" && m.content.length > MAX_CARACTERES)) {
    return rechazo(`Cada consulta admite máximo ${MAX_CARACTERES} caracteres.`);
  }

  // Lo que el cliente escribe pasa por el filtro de datos privados antes de ir al modelo.
  const historialSeguro = historial.map((m) =>
    m.role === "user" ? { ...m, content: ocultarDatosPrivados(m.content) } : m,
  );

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const emitir = (evento: Evento) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(evento)}\n`));
        } catch {
          // El cliente cerró la conexión; la generación sigue hasta terminar.
        }
      };
      void ejecutar(modelo, historialSeguro, emitir).finally(() => {
        try {
          controller.close();
        } catch {
          // El flujo ya estaba cerrado.
        }
      });
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
