import { expect, it, vi } from "vitest";
import { responderChat } from "@/lib/chat-handler.server";
import { saludoCorto } from "@/lib/chat-types";

const peticion = (messages: unknown) =>
  new Request("http://x/api/chat", {
    method: "POST",
    body: JSON.stringify({ modelo: "anthropic/claude-haiku-5-5", messages }),
  });

it("el historial recortado empieza por un mensaje del cliente", async () => {
  const ejecutar = vi.fn(async () => {});
  const messages = Array.from({ length: 13 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `m${i}`,
  }));
  await responderChat(peticion(messages), ejecutar);
  const historial = (ejecutar.mock.calls[0] as unknown[])[1] as { role: string; content: string }[];
  expect(historial[0]).toEqual({ role: "user", content: "m4" });
  expect(historial.at(-1)?.content).toBe("m12");
});

it("reconoce saludos sin confundirlos con preguntas", () => {
  expect(saludoCorto("hola que tal")).toBe(true);
  expect(saludoCorto("¡Hola, buenos días!")).toBe(true);
  expect(saludoCorto("hola, cuánto cuesta la consulta")).toBe(false);
});
