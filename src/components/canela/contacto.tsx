import { useState } from "react";
import { Phone, MessageCircle, Mail, ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { contacto, horarios } from "@/lib/datos-clinica";
export function Contacto({
  resumen = "",
  urgente = false,
  label = "Hablar con un agente",
}: {
  resumen?: string;
  urgente?: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [texto, setTexto] = useState(resumen);
  return (
    <>
      <button
        className={urgente ? "human-button urgent-button" : "human-button"}
        onClick={() => {
          setTexto(
            resumen || "Hola, quisiera hablar con una persona de la Clínica Veterinaria Patitas.",
          );
          setOpen(true);
        }}
      >
        <Phone size={16} />
        {label}
        <ArrowUpRight size={15} />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="contact-dialog">
          <DialogTitle>Hablemos con una persona</DialogTitle>
          <DialogDescription>
            Revisa y edita tu consulta antes de abrir WhatsApp o tu correo. Canela no ha enviado
            ningún aviso.
          </DialogDescription>
          {urgente && (
            <p className="urgent-card">
              Llama ya o lleva a tu mascota a una clínica de urgencias. No esperes una respuesta por
              chat.
            </p>
          )}
          <label className="field-label" htmlFor="resumen-contacto">
            Resumen de tu consulta
          </label>
          <textarea
            id="resumen-contacto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={4}
          />
          <a className="human-button" href={`tel:${contacto.tel}`}>
            <Phone size={18} />
            {urgente ? "Llamar ahora" : "Llamar"} · {contacto.telefono}
          </a>
          <a
            className="outline-button"
            href={`https://wa.me/${contacto.whatsapp}?text=${encodeURIComponent(texto)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={18} />
            Abrir WhatsApp
            <ArrowUpRight size={16} />
          </a>
          <a
            className="outline-button"
            href={`mailto:${contacto.correo}?subject=${encodeURIComponent("Consulta a Patitas")}&body=${encodeURIComponent(texto)}`}
          >
            <Mail size={18} />
            Enviar correo
          </a>
          <p className="small-muted">
            Atención humana en horario de la clínica.
            <br />
            {horarios.semana}
            <br />
            {horarios.sabado}
          </p>
          <p className="small-muted">{contacto.nota}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
