import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, BadgeCheck, HeartHandshake } from "lucide-react";
import { useApp } from "@/components/canela/app-context";
import { Marca } from "@/components/canela/brand";
import { Contacto } from "@/components/canela/contacto";
import { obtenerModelo } from "@/lib/modelos";
import { servicios, horarios, politicas, contacto } from "@/lib/datos-clinica";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead(
      "Sobre Canela",
      "Qué sabe Canela, sus límites y cuándo necesitas hablar con una persona.",
    ),
  component: Sobre,
});
function Sobre() {
  const { modelo } = useApp();
  return (
    <main className="content-page">
      <div className="about-brand">
        <div className="canela-avatar">
          <Marca />
        </div>
        <div>
          <span className="eyebrow">Un asistente con límites claros</span>
          <h1>Conoce a Canela.</h1>
        </div>
      </div>
      <p className="page-intro">
        Una IA al servicio del cuidado, no un reemplazo de nuestro equipo veterinario. Clínica
        Veterinaria Patitas es una clínica ficticia en Envigado, Colombia, creada para un trabajo
        académico.
      </p>
      <section className="panel">
        <h2>Tu modelo actual</h2>
        <p>
          {obtenerModelo(modelo).nombre} · {obtenerModelo(modelo).proveedor}
        </p>
        <p className="small-muted">
          Cámbialo desde el botón IA del encabezado. Las respuestas anteriores conservan su modelo y
          consumo originales.
        </p>
      </section>
      <div className="about-grid mt-6">
        <section className="panel">
          <h2>
            <BadgeCheck size={19} className="inline mr-2" />
            Lo que sí sé
          </h2>
          <ul>
            <li>
              Servicios y precios del catálogo:{" "}
              {Array.from(new Set(servicios.map((s) => s.categoria)))
                .join(", ")
                .toLowerCase()}
              .
            </li>
            <li>Paquete completo por categoría con 10 % de descuento, una sola vez.</li>
            <li>
              {horarios.semana} {horarios.sabado} {horarios.cerrado}
            </li>
            <li>{politicas.atencion}</li>
            <li>{politicas.agenda}</li>
            <li>{politicas.preparacion}</li>
            <li>{politicas.mascotas}</li>
          </ul>
        </section>
        <section className="panel">
          <h2>
            <ShieldCheck size={19} className="inline mr-2" />
            Lo que no puedo hacer
          </h2>
          <ul>
            <li>Diagnosticar, interpretar síntomas ni recomendar medicamentos o dosis.</li>
            <li>Dar instrucciones de ayuno o tratamientos de urgencia.</li>
            <li>Agendar, cancelar, recibir pagos o consultar historias clínicas.</li>
            <li>Inventar servicios, descuentos, condiciones o precios.</li>
            <li>Avisar al equipo por ti o prometer que una gestión ya se hizo.</li>
          </ul>
        </section>
      </div>
      <section className="referral-card">
        <h2>
          <HeartHandshake size={19} className="inline mr-2" />
          Cuando hace falta una persona
        </h2>
        <p>
          Si no tengo información, tu pregunta es clínica, necesitas una gestión o simplemente
          prefieres hablar con alguien, te muestro cómo contactar al equipo. Ante dificultad para
          respirar, intoxicación, convulsiones, sangrado o atropello, llama ya o lleva a tu mascota
          a una clínica de urgencias.
        </p>
        <Contacto />
        <p className="small-muted">{contacto.nota}</p>
      </section>
      <section className="panel">
        <h2>Privacidad y responsabilidad</h2>
        <p className="small-muted">
          No necesitas cuenta. El historial, el modelo y el consumo se guardan solo en este
          navegador; borrar los datos del navegador los elimina. Las últimas 10 intervenciones se
          envían a OpenRouter para responder, y antes de enviarlas Canela oculta correos, celulares,
          documentos y tarjetas. Evita compartir datos personales o historias clínicas. Canela es
          una IA y puede equivocarse: revisa las fuentes y consulta a un profesional.
        </p>
      </section>
    </main>
  );
}
