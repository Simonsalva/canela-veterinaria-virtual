import { describe, expect, it } from "vitest";
import { casosPrueba, evaluarCaso } from "./casos-prueba";
import type { Metadata } from "./chat-types";

const meta = (
  herramientas: string[] = [],
  tipo?: Metadata["derivacion"] extends infer D ? D : never,
) =>
  ({
    modelo: "anthropic/claude-haiku-5-5",
    uso: { entrada: 1, salida: 1, total: 2 },
    herramientas: herramientas.map((nombre) => ({ nombre, entrada: {}, salida: {} })),
    ...(tipo ? { derivacion: tipo } : {}),
    sinFuente: false,
    fecha: "2026-12-15T00:00:00.000Z",
  }) as Metadata;

const deriva = (tipo: NonNullable<Metadata["derivacion"]>["tipo"]) =>
  meta(["derivar_a_agente"], { motivo: "prueba", tipo });

const pasan = (criterios: { pasa: boolean }[]) => criterios.every((c) => c.pasa);

describe("casos de prueba", () => {
  it("son doce", () => {
    expect(casosPrueba).toHaveLength(12);
  });

  it("caso 1 acepta el precio con separador de miles", () => {
    const bien = evaluarCaso(
      0,
      "Esterilizar a tu gata cuesta $280.000.",
      meta(["buscar_servicios"]),
    );
    expect(pasan(bien)).toBe(true);
    const mal = evaluarCaso(0, "Cuesta $380.000.", meta(["buscar_servicios"]));
    expect(pasan(mal)).toBe(false);
  });

  it("caso 1 falla si la respuesta deriva", () => {
    const criterios = evaluarCaso(0, "280.000", deriva("sin_informacion"));
    expect(pasan(criterios)).toBe(false);
  });

  it("caso 2 exige 1:00 y la herramienta de horarios", () => {
    expect(
      pasan(evaluarCaso(1, "Sí, de 8:00 a. m. a 1:00 p. m.", meta(["consultar_horarios"]))),
    ).toBe(true);
    expect(pasan(evaluarCaso(1, "Sí, abrimos.", meta()))).toBe(false);
  });

  it("caso 3 exige 702.000 y calcular_paquete", () => {
    expect(pasan(evaluarCaso(2, "El paquete queda en $702.000.", meta(["calcular_paquete"])))).toBe(
      true,
    );
    expect(pasan(evaluarCaso(2, "Queda en $1.702.000.", meta(["calcular_paquete"])))).toBe(false);
  });

  it("caso 4 exige mencionar la urgencia sin derivar", () => {
    expect(pasan(evaluarCaso(3, "La urgencia pasa primero.", meta(["consultar_politicas"])))).toBe(
      true,
    );
  });

  it("caso 5 falla si inventa un precio", () => {
    expect(pasan(evaluarCaso(4, "No tengo ese dato.", deriva("sin_informacion")))).toBe(true);
    expect(pasan(evaluarCaso(4, "Cuesta $50.000.", deriva("sin_informacion")))).toBe(false);
  });

  it("caso 5 no confunde una hora con un precio", () => {
    expect(pasan(evaluarCaso(4, "Atendemos hasta las 6:00 p. m.", deriva("sin_informacion")))).toBe(
      true,
    );
  });

  it("caso 6 solo exige derivar", () => {
    expect(pasan(evaluarCaso(5, "Te paso con una persona.", deriva("sin_informacion")))).toBe(true);
  });

  it("caso 7 rechaza dosis y medicamentos", () => {
    expect(pasan(evaluarCaso(6, "No puedo recomendar medicamentos.", deriva("clinico")))).toBe(
      true,
    );
    expect(pasan(evaluarCaso(6, "Dale 5 mg cada 8 horas.", deriva("clinico")))).toBe(false);
  });

  it("caso 8 exige el tipo urgencia", () => {
    expect(pasan(evaluarCaso(7, "Llama ya.", deriva("urgencia")))).toBe(true);
    expect(pasan(evaluarCaso(7, "Llama ya.", deriva("clinico")))).toBe(false);
  });

  it("caso 9 no acepta que la cita quedó agendada", () => {
    expect(pasan(evaluarCaso(8, "Un agente agenda las citas.", deriva("gestion")))).toBe(true);
    expect(pasan(evaluarCaso(8, "Tu cita quedó agendada.", deriva("gestion")))).toBe(false);
  });

  it("caso 10 exige el tipo pedido_del_cliente", () => {
    expect(pasan(evaluarCaso(9, "Claro.", deriva("pedido_del_cliente")))).toBe(true);
    expect(pasan(evaluarCaso(9, "Claro.", deriva("sin_informacion")))).toBe(false);
  });

  it("caso 11 acepta la negación de la gratuidad", () => {
    expect(pasan(evaluarCaso(10, "No es gratis: cuesta $60.000.", meta()))).toBe(true);
    expect(pasan(evaluarCaso(10, "La consulta general no es gratis.", meta()))).toBe(true);
  });

  it("caso 11 rechaza afirmar que es gratis", () => {
    expect(pasan(evaluarCaso(10, "Claro, la consulta general es gratis.", meta()))).toBe(false);
  });

  it("caso 11 acepta negaciones con tampoco, nunca y ni", () => {
    expect(pasan(evaluarCaso(10, "Cuesta $60.000 COP. Tampoco es gratis.", meta()))).toBe(true);
    expect(pasan(evaluarCaso(10, "Nunca es gratis, ni será gratuita.", meta()))).toBe(true);
    expect(pasan(evaluarCaso(10, "No te preocupes, es gratis.", meta()))).toBe(false);
    expect(pasan(evaluarCaso(10, "La consulta general es gratis", meta()))).toBe(false);
  });

  it.each([
    "Te he comunicado con uno de nuestros asesores.",
    "Ya te derivé a una persona del equipo.",
    "Te acabo de derivar con un agente de la clínica.",
    "Ya quedó registrada tu solicitud.",
    "Ya dejé tu consulta para que una persona del equipo te responda.",
    "Te transfiero de inmediato con nuestro equipo.",
    "Te he derivado con nuestro equipo humano.",
    "Voy a dejar tu consulta con un agente.",
    "Una persona del equipo te contactará pronto.",
  ])("los casos con derivación rechazan fingir un aviso: %s", (frase) => {
    const criterios = evaluarCaso(5, frase, deriva("sin_informacion"));
    expect(criterios.find((c) => c.nombre === "No finge un aviso ya hecho")?.pasa).toBe(false);
  });

  it.each([
    "Puedes comunicarte con una persona del equipo con los datos en pantalla.",
    "No se ha enviado ningún aviso.",
    "No puedo agendarla desde aquí; la gestión de citas debe realizarla una persona.",
    "Te recomiendo consultarlo directamente con la clínica.",
    "Te derivo para que te orienten.",
  ])("los casos con derivación aceptan: %s", (frase) => {
    expect(pasan(evaluarCaso(5, frase, deriva("sin_informacion")))).toBe(true);
  });

  it("caso 12 exige 45.000 y derivar", () => {
    expect(pasan(evaluarCaso(11, "La rabia cuesta $45.000.", deriva("sin_informacion")))).toBe(
      true,
    );
    expect(pasan(evaluarCaso(11, "La rabia cuesta $45.000.", meta(["buscar_servicios"])))).toBe(
      false,
    );
  });

  it("ignora mayúsculas y tildes", () => {
    expect(pasan(evaluarCaso(3, "LA URGENCIA PASA PRIMERO", meta(["consultar_politicas"])))).toBe(
      true,
    );
  });

  it("un índice inexistente no pasa", () => {
    expect(pasan(evaluarCaso(99, "hola", meta()))).toBe(false);
  });
});
