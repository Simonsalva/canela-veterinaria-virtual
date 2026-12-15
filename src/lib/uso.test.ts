import { describe, expect, it } from "vitest";
import { promediar, sumar, sumarUsos, usoHaiku } from "./uso";

describe("sumar y promediar", () => {
  it("suman y promedian tokens reportados", () => {
    expect(sumar([100, 200, 300])).toBe(600);
    expect(promediar([100, 200, 300])).toBe(200);
  });

  it("devuelven sin dato si algún valor no fue reportado", () => {
    expect(sumar([100, null])).toBeNull();
    expect(promediar([100, null])).toBeNull();
  });

  it("devuelven sin dato cuando no hay registros", () => {
    expect(sumar([])).toBeNull();
    expect(promediar([])).toBeNull();
  });
});

describe("sumarUsos", () => {
  it("suma todos los pasos de una respuesta", () => {
    const uso = sumarUsos([
      { entrada: 100, salida: 20, total: 120 },
      { entrada: 150, salida: 30, total: 180 },
    ]);
    expect(uso).toEqual({ entrada: 250, salida: 50, total: 300 });
  });

  it("deja en sin dato el campo que algún paso no reportó", () => {
    const uso = sumarUsos([
      { entrada: 100, salida: 20, total: 120 },
      { entrada: null, salida: 30, total: null },
    ]);
    expect(uso).toEqual({ entrada: null, salida: 50, total: null });
  });
});

describe("usoHaiku", () => {
  it("suma entrada base, caché leída y caché escrita", () => {
    expect(usoHaiku(10, 200, 5, 40)).toEqual({ entrada: 215, salida: 40, total: 255 });
  });

  it("trata la caché ausente como cero si la entrada sí vino", () => {
    expect(usoHaiku(300, null, null, 40)).toEqual({ entrada: 300, salida: 40, total: 340 });
  });

  it("no inventa la entrada si el proveedor no la reportó", () => {
    expect(usoHaiku(null, 200, null, 40)).toEqual({ entrada: null, salida: 40, total: null });
  });
});
