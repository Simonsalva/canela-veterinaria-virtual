import { describe, expect, it } from "vitest";
import { buscarServicios, calcularPaquete, normalizar } from "./datos-clinica";

describe("calcularPaquete", () => {
  it("aplica el 10 % una sola vez al paquete de cirugías", () => {
    const paquete = calcularPaquete("Cirugías");
    expect(paquete).toMatchObject({ subtotal: 780000, descuento: 78000, total: 702000 });
  });

  it("reconoce la categoría sin tildes ni mayúsculas", () => {
    expect(calcularPaquete("CIRUGIAS")).toMatchObject({ total: 702000 });
  });

  it("calcula los paquetes de consultas y vacunas", () => {
    expect(calcularPaquete("Consultas")).toMatchObject({ subtotal: 390000, total: 351000 });
    expect(calcularPaquete("Vacunas")).toMatchObject({ subtotal: 130000, total: 117000 });
  });

  it("avisa cuando la categoría no existe", () => {
    expect(calcularPaquete("Peluquería")).toHaveProperty("error");
  });
});

describe("buscarServicios", () => {
  it("encuentra servicios sin tildes", () => {
    expect(buscarServicios("esterilizacion de gata").map((s) => s.nombre)).toContain(
      "Esterilización de gata",
    );
    expect(buscarServicios("cardiologia").map((s) => s.precio)).toEqual([130000]);
  });

  it("encuentra servicios con tildes y mayúsculas", () => {
    expect(buscarServicios("DERMATOLOGÍA")).toHaveLength(1);
  });

  it("no devuelve nada para servicios que no existen", () => {
    expect(buscarServicios("peluquería")).toEqual([]);
  });

  it("normaliza quitando tildes", () => {
    expect(normalizar("Cirugías")).toBe("cirugias");
  });
});
