// Oculta datos privados antes de mandar la pregunta al modelo.
// En pantalla el cliente sigue viendo lo que escribió; a OpenRouter solo llega la versión oculta.

const reglas: { patron: RegExp; reemplazo: string }[] = [
  // Correos
  { patron: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g, reemplazo: "[correo oculto]" },
  // Tarjetas: 13 a 19 dígitos, con o sin espacios o guiones
  { patron: /\b(?:\d[ -]?){12,18}\d\b/g, reemplazo: "[tarjeta oculta]" },
  // Celulares de Colombia: 3xx xxx xxxx, con o sin +57
  { patron: /(?:\+?57[ -]?)?\b3\d{2}[ -]?\d{3}[ -]?\d{4}\b/g, reemplazo: "[celular oculto]" },
  // Documentos: número después de cédula, CC, TI, NIT, pasaporte o documento
  {
    patron:
      /\b(c[ée]dula|cc|c\.c\.|ti|t\.i\.|nit|pasaporte|documento)(?![a-záéíóúñ])([^\d\n]{0,20})\d[\d.\- ]{4,14}\d/gi,
    reemplazo: "$1$2[documento oculto]",
  },
];

export function ocultarDatosPrivados(texto: string): string {
  return reglas.reduce((t, r) => t.replace(r.patron, r.reemplazo), texto);
}
