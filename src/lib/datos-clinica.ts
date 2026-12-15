export const normalizar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const servicios = [
  { nombre: "Consulta general", categoria: "Consultas", precio: 60000 },
  { nombre: "Consulta a domicilio", categoria: "Consultas", precio: 90000 },
  { nombre: "Dermatología", categoria: "Consultas", precio: 110000 },
  { nombre: "Cardiología", categoria: "Consultas", precio: 130000 },
  { nombre: "Esterilización de gata", categoria: "Cirugías", precio: 280000 },
  { nombre: "Esterilización de perra", categoria: "Cirugías", precio: 350000 },
  { nombre: "Limpieza dental con anestesia", categoria: "Cirugías", precio: 150000 },
  { nombre: "Rabia", categoria: "Vacunas", precio: 45000 },
  { nombre: "Triple felina", categoria: "Vacunas", precio: 85000 },
];
export const horarios = {
  semana: "Lunes a viernes: 8:00 a. m. a 6:00 p. m.",
  sabado: "Sábados: 8:00 a. m. a 1:00 p. m.",
  cerrado: "Domingos y festivos: cerrado.",
};
export const politicas = {
  atencion:
    "Las urgencias se atienden antes que las consultas generales. Dentro de cada grupo se respeta el orden de llegada. Cada atención dura unos 20 minutos.",
  agenda:
    "No se necesita cita para consulta general. Cirugías y consultas especializadas se agendan con un agente.",
  preparacion:
    "Para cirugías con anestesia el equipo da las indicaciones de ayuno al agendar. Canela no indica horas de ayuno. Traer el carné de vacunas a la primera visita.",
  mascotas: "Solo se atienden perros y gatos.",
};
export const contacto = {
  telefono: "+57 300 000 0000",
  tel: "+573000000000",
  whatsapp: "573000000000",
  correo: "agente@patitas.example",
  nota: "Datos de contacto de ejemplo · Clínica ficticia para un trabajo académico.",
};
export function buscarServicios(consulta: string) {
  const q = normalizar(consulta);
  const palabras = q.split(/\W+/).filter((w) => w.length > 3);
  return servicios.filter(
    (s) =>
      normalizar(s.nombre).includes(q) ||
      q.includes(normalizar(s.nombre)) ||
      palabras.some((w) => normalizar(s.nombre).includes(w)),
  );
}
export function calcularPaquete(categoria: string) {
  const items = servicios.filter((s) => normalizar(s.categoria) === normalizar(categoria));
  if (!items.length) return { error: "Categoría no disponible. Derivar a un agente." };
  const subtotal = items.reduce((n, s) => n + s.precio, 0);
  return {
    categoria: items[0]!.categoria,
    servicios: items,
    subtotal,
    descuento: subtotal * 0.1,
    total: subtotal * 0.9,
    regla: "Todos los servicios de la categoría; 10 % aplicado una sola vez.",
  };
}
export const fuentes = {
  Catálogo: {
    servicios,
    paquetes: "Todos los servicios de una categoría: 10 % de descuento aplicado una sola vez.",
  },
  Horarios: horarios,
  Políticas: politicas,
};
