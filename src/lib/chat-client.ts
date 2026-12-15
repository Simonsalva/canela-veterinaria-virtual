import type { Evento, Mensaje, Metadata } from "./chat-types";
import type { ModeloId } from "./modelos";

export class ChatError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function llamarChat(
  messages: Mensaje[],
  modelo: ModeloId,
  onEvent: (event: Evento) => void = () => {},
  signal?: AbortSignal,
) {
  const cuerpo = {
    messages: messages
      .filter((m) => !m.error)
      .map((m) => ({ role: m.role, content: m.parts.map((p) => p.text).join("") }))
      .filter((m) => m.content.trim() !== "")
      .slice(-10),
    modelo,
  };
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok) {
    throw new ChatError(
      res.status === 429
        ? "Demasiadas solicitudes. Intenta más tarde."
        : "No se pudo conectar con Canela.",
      res.status,
    );
  }
  if (!res.body) throw new ChatError("No llegó la respuesta.", 500);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let metadata: Metadata | undefined;

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event: Evento = JSON.parse(line);
      onEvent(event);
      if (event.type === "text-delta") text += event.delta;
      if (event.type === "messageMetadata") metadata = event.messageMetadata;
      if (event.type === "error") throw new ChatError(event.message, event.status);
    }
    if (done) break;
  }
  if (!metadata) throw new ChatError("La respuesta terminó sin datos de verificación.", 500);
  return { text, metadata };
}
