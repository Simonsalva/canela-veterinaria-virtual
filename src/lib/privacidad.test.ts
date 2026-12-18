import { describe, expect, it } from "vitest";
import { ocultarDatosPrivados } from "./privacidad";

describe("ocultarDatosPrivados", () => {
  it("oculta correos", () => {
    expect(ocultarDatosPrivados("mi correo es ana.perez@gmail.com")).toBe(
      "mi correo es [correo oculto]",
    );
  });

  it("oculta celulares con y sin +57", () => {
    expect(ocultarDatosPrivados("llámame al 300 123 4567")).toBe("llámame al [celular oculto]");
    expect(ocultarDatosPrivados("o al +57 3101234567")).toBe("o al [celular oculto]");
  });

  it("oculta el número de la cédula", () => {
    expect(ocultarDatosPrivados("mi cédula es 1.036.123.456")).toBe(
      "mi cédula es [documento oculto]",
    );
    expect(ocultarDatosPrivados("CC 43123456")).toBe("CC [documento oculto]");
  });

  it("oculta tarjetas", () => {
    expect(ocultarDatosPrivados("pago con 4111 1111 1111 1111")).toBe("pago con [tarjeta oculta]");
  });

  it("no toca precios, horas ni preguntas normales", () => {
    const normal = "¿Cuesta 280.000 o 280000? ¿Abren a las 8:00 el sábado?";
    expect(ocultarDatosPrivados(normal)).toBe(normal);
    const otra = "¿Tienen algo por 280000 para mi gata?";
    expect(ocultarDatosPrivados(otra)).toBe(otra);
  });
});
