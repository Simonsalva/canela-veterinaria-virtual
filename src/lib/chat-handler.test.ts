import { describe, expect, it, vi } from "vitest";
import { responderChat } from "./chat-handler.server";
import type { Evento } from "./chat-types";

const peticion = (cuerpo: unknown) =>
  new Request("http://localhost/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });

const mensaje = (role: "user" | "assistant", content: string) => ({ role, content });

describe("POST /api/chat", () => {
  it("rechaza un modelo que no está en la lista blanca", async () => {
    const ejecutar = vi.fn();
    const res = await responderChat(
      peticion({ modelo: "openai/gpt-4o", messages: [mensaje("user", "hola")] }),
      ejecutar,
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Modelo no permitido." });
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it("rechaza mensajes de más de 500 caracteres", async () => {
    const ejecutar = vi.fn();
    const res = await responderChat(
      peticion({
        modelo: "anthropic/claude-haiku-5-5",
        messages: [mensaje("user", "a".repeat(501))],
      }),
      ejecutar,
    );
    expect(res.status).toBe(400);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it("rechaza un cuerpo inválido", async () => {
    const res = await responderChat(peticion({ modelo: "x" }), vi.fn());
    expect(res.status).toBe(400);
  });

  it("rechaza si el último mensaje no es del cliente", async () => {
    const res = await responderChat(
      peticion({
        modelo: "google/gemini-3.8-flash",
        messages: [mensaje("user", "hola"), mensaje("assistant", "hola")],
      }),
      vi.fn(),
    );
    expect(res.status).toBe(400);
  });

  it("envía solo los últimos 10 mensajes y entrega los eventos en NDJSON", async () => {
    const historiales: unknown[] = [];
    const ejecutar = vi.fn(async (modelo, historial, emit: (e: Evento) => void) => {
      historiales.push(historial);
      emit({ type: "text-delta", delta: "Hola" });
      emit({ type: "error", status: 500, message: "prueba" });
    });
    const messages = Array.from({ length: 15 }, (_, i) =>
      mensaje(i % 2 === 0 ? "user" : "assistant", `mensaje ${i}`),
    );
    messages.push(mensaje("user", "último"));
    const res = await responderChat(peticion({ modelo: "openai/gpt-6-luna", messages }), ejecutar);
    expect(res.status).toBe(200);
    const lineas = (await res.text())
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
    expect(lineas).toEqual([
      { type: "text-delta", delta: "Hola" },
      { type: "error", status: 500, message: "prueba" },
    ]);
    expect(historiales[0]).toHaveLength(10);
    expect((historiales[0] as { content: string }[]).at(-1)?.content).toBe("último");
  });
});

describe("datos privados", () => {
  it("el modelo recibe la pregunta con el celular y el correo ocultos", async () => {
    const historiales: { content: string }[][] = [];
    const ejecutar = vi.fn(async (_modelo, historial: { content: string }[]) => {
      historiales.push(historial);
    });
    await (
      await responderChat(
        peticion({
          modelo: "google/gemini-3.8-flash",
          messages: [mensaje("user", "Soy Ana, 3001234567, ana@correo.com. ¿Abren el sábado?")],
        }),
        ejecutar,
      )
    ).text();
    expect(historiales[0]?.[0]?.content).toBe(
      "Soy Ana, [celular oculto], [correo oculto]. ¿Abren el sábado?",
    );
  });
});
