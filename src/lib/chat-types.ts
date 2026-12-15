import type { ModeloId } from "./modelos";
import type { Uso } from "./uso";
export type Fuente = "Catálogo" | "Horarios" | "Políticas";
export type TipoDerivacion =
  "sin_informacion" | "clinico" | "urgencia" | "gestion" | "pedido_del_cliente";
export interface Herramienta {
  nombre: string;
  entrada: Record<string, unknown>;
  salida: unknown;
  fuente?: Fuente;
}
export interface Metadata {
  modelo: ModeloId;
  uso: Uso;
  herramientas: Herramienta[];
  derivacion?: { motivo: string; tipo: TipoDerivacion };
  sinFuente: boolean;
  fecha: string;
}
export interface Mensaje {
  id: string;
  role: "user" | "assistant";
  parts: { type: "text"; text: string }[];
  metadata?: Metadata;
  error?: string;
}
export interface Conversacion {
  id: string;
  titulo: string;
  mensajes: Mensaje[];
  fecha: string;
}
export type Evento =
  | { type: "text-delta"; delta: string }
  | { type: "tool"; herramienta: Herramienta }
  | { type: "messageMetadata"; messageMetadata: Metadata }
  | { type: "error"; message: string; status: number };
export const saludoCorto = (texto: string) =>
  /^[¡¿\s]*(?:(?:hola|buen dia|buenos dias|buenas tardes|buenas noches|buenas|que tal|como estas|gracias|muchas gracias|ok|listo|chao|adios|canela)[!.,\s¿?¡]*)+$/i.test(
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim(),
  );
