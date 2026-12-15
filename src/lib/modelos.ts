export const modelos = [
  { id: "openai/gpt-6-luna", nombre: "GPT-6 Luna", proveedor: "OpenAI" },
  { id: "google/gemini-3.8-flash", nombre: "Gemini 3.8 Flash", proveedor: "Google" },
  { id: "anthropic/claude-haiku-5-5", nombre: "Claude Haiku 5.5", proveedor: "Anthropic" },
] as const;

export type ModeloId = (typeof modelos)[number]["id"];

export const modeloInicial: ModeloId = "anthropic/claude-haiku-5-5";

export const esModelo = (id: unknown): id is ModeloId => modelos.some((m) => m.id === id);

export const obtenerModelo = (id: ModeloId) => modelos.find((m) => m.id === id)!;

export const numero = (n: number | null) =>
  n === null ? "sin dato" : new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(n);
