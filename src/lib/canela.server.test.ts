import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Evento } from "./chat-types";

const pasos: unknown[][] = [];

vi.mock("@lovable.dev/ai-gateway", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@lovable.dev/ai-gateway")>()),
  streamChatCompletion: vi.fn(async () => {
    const eventos = pasos.shift() ?? [];
    if (eventos[0] instanceof Error) throw eventos[0];
    return (async function* () {
      yield* eventos;
    })();
  }),
}));

const { ejecutarChat } = await import("./canela.server");
const { PaymentRequiredError } = await import("@lovable.dev/ai-gateway");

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
  vi.spyOn(console, "error").mockImplementation(() => {});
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

  it("emite el código de estado del error y no filtra detalles internos", async () => {
    pasos.push([
      new PaymentRequiredError("detalle interno del proveedor", { httpStatus: 402 } as never),
    ]);
    const eventos = await correr();
    const error = eventos.find((e) => e.type === "error");
    expect(error).toMatchObject({ type: "error", status: 402 });
    expect(JSON.stringify(error)).not.toContain("proveedor");
    expect(console.error).toHaveBeenCalled();
  });

  it("usa 500 si el error no es del gateway", async () => {
    pasos.push([new Error("falló")]);
    const eventos = await correr();
    expect(eventos.find((e) => e.type === "error")).toMatchObject({ status: 500 });
  });
});
