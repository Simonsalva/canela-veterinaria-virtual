import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Evento } from "./chat-types";
import { ejecutarChat } from "./canela.server";

// Cada paso es lo que "responde" OpenRouter en una vuelta: una lista de trozos o un error HTTP.
const pasos: (unknown[] | { status: number; cuerpo: string })[] = [];

function respuestaSSE(trozos: unknown[]) {
  const texto = trozos.map((t) => `data: ${JSON.stringify(t)}\n\n`).join("") + "data: [DONE]\n\n";
  return new Response(texto, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

const GEMINI = "google/gemini-3.8-flash";
const uso = { usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } };
const texto = (content: string) => ({ choices: [{ delta: { content } }] });
const llamada = (name: string, args: string) => ({
  choices: [
    { delta: { tool_calls: [{ index: 0, id: "c1", function: { name, arguments: args } }] } },
  ],
});

async function correr() {
  const eventos: Evento[] = [];
  await ejecutarChat(GEMINI, [{ role: "user", content: "hola" }], (e) => eventos.push(e));
  return eventos;
}

const textoFinal = (eventos: Evento[]) =>
  eventos.map((e) => (e.type === "text-delta" ? e.delta : "")).join("");

beforeEach(() => {
  pasos.length = 0;
  process.env["OPENROUTER_API_KEY"] = "clave-de-prueba";
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      const paso = pasos.shift() ?? [];
      if (Array.isArray(paso)) return respuestaSSE(paso);
      return new Response(paso.cuerpo, { status: paso.status });
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ejecutarChat", () => {
  it("separa con un salto el texto de un paso nuevo", async () => {
    pasos.push(
      [texto("Tu gata."), llamada("consultar_horarios", "{}"), uso],
      [texto("La esterilización"), texto(" cuesta $280.000."), uso],
    );
    const eventos = await correr();
    expect(textoFinal(eventos)).toBe("Tu gata.\n\nLa esterilización cuesta $280.000.");
  });

  it("no agrega separador si el primer paso no escribió texto", async () => {
    pasos.push(
      [llamada("consultar_horarios", "{}"), uso],
      [texto("Abrimos hasta la 1:00 p. m."), uso],
    );
    expect(textoFinal(await correr())).toBe("Abrimos hasta la 1:00 p. m.");
  });

  it("manda la petición a OpenRouter con la clave y el modelo", async () => {
    pasos.push([texto("Hola"), uso]);
    await correr();
    const [url, opciones] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect((opciones.headers as Record<string, string>)["Authorization"]).toBe(
      "Bearer clave-de-prueba",
    );
    expect(JSON.parse(opciones.body as string)).toMatchObject({ model: GEMINI, stream: true });
  });

  it("emite el código de estado del error y no filtra detalles internos", async () => {
    pasos.push({ status: 402, cuerpo: "detalle interno del proveedor" });
    const eventos = await correr();
    const error = eventos.find((e) => e.type === "error");
    expect(error).toMatchObject({ type: "error", status: 402 });
    expect(JSON.stringify(error)).not.toContain("proveedor");
    expect(console.error).toHaveBeenCalled();
  });

  it("usa 500 si falta la clave", async () => {
    delete process.env["OPENROUTER_API_KEY"];
    const eventos = await correr();
    expect(eventos.find((e) => e.type === "error")).toMatchObject({ status: 500 });
  });
});
