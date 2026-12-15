export interface Uso {
  entrada: number | null;
  salida: number | null;
  total: number | null;
}

export type CampoUso = keyof Uso;

export const usoVacio = (): Uso => ({ entrada: null, salida: null, total: null });

export function sumar(valores: (number | null)[]): number | null {
  return valores.length > 0 && valores.every((v) => v !== null)
    ? valores.reduce<number>((n, v) => n + (v ?? 0), 0)
    : null;
}

export function promediar(valores: (number | null)[]): number | null {
  const suma = sumar(valores);
  return suma === null ? null : suma / valores.length;
}

export function sumarUsos(usos: Uso[]): Uso {
  return {
    entrada: sumar(usos.map((u) => u.entrada)),
    salida: sumar(usos.map((u) => u.salida)),
    total: sumar(usos.map((u) => u.total)),
  };
}

export function usoHaiku(
  entradaBase: number | null,
  cacheLeida: number | null,
  cacheEscrita: number | null,
  salida: number | null,
): Uso {
  if (entradaBase === null) return { entrada: null, salida, total: null };
  const entrada = entradaBase + (cacheLeida ?? 0) + (cacheEscrita ?? 0);
  return { entrada, salida, total: salida === null ? null : entrada + salida };
}
