export const modelos = [
  { id: 'openai/gpt-6-luna', nombre: 'GPT-6 Luna', proveedor: 'OpenAI', precios: { entrada: 0.10, cache: 0.01, salida: 0.50 }, nota: 'Tarifa estándar del proveedor.' },
  { id: 'google/gemini-3.8-flash', nombre: 'Gemini 3.8 Flash', proveedor: 'Google', precios: { entrada: 0.75, cache: 0.075, salida: 3.75 }, nota: 'Desde el 1 de enero de 2027: entrada 1,50 · caché 0,15 · salida 7,50 USD / millón.' },
  { id: 'anthropic/claude-haiku-5-5', nombre: 'Claude Haiku 5.5', proveedor: 'Anthropic', precios: { entrada: 0.10, cache: 0.01, salida: 0.50 }, nota: 'Tarifa estándar del proveedor.' },
] as const;
export type ModeloId = typeof modelos[number]['id'];
export const modeloInicial: ModeloId = 'anthropic/claude-haiku-5-5';
export const esModelo = (id: unknown): id is ModeloId => modelos.some(m => m.id === id);
export const obtenerModelo = (id: ModeloId) => modelos.find(m => m.id === id)!;
export function tarifa(id: ModeloId, fecha = new Date()) { return id === 'google/gemini-3.8-flash' && fecha >= new Date('2027-01-01T00:00:00-05:00') ? { entrada: 1.50, cache: 0.15, salida: 7.50 } : obtenerModelo(id).precios; }
export interface Uso { entrada: number | null; cache: number | null; salida: number | null; total: number | null }
export function costo(id: ModeloId, uso: Uso, fecha = new Date()): number | null { if (uso.entrada === null || uso.salida === null || uso.cache === null) return null; const p = tarifa(id, fecha); return (Math.max(0, uso.entrada - uso.cache) * p.entrada + uso.cache * p.cache + uso.salida * p.salida) / 1e6; }
export const usd = (n: number | null) => n === null ? 'sin dato' : new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD', minimumFractionDigits: 5, maximumFractionDigits: 6 }).format(n);
export const cop = (n: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
export const numero = (n: number | null) => n === null ? 'sin dato' : new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(n);
