import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  Heart,
  Layers,
  ShieldCheck,
  ChevronRight,
  Copy,
  Check,
} from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolHeader, ToolContent } from "@/components/ai-elements/tool";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { llamarChat } from "@/lib/chat-client";
import { fuentes } from "@/lib/datos-clinica";
import { obtenerModelo, numero } from "@/lib/modelos";
import type { Conversacion, Mensaje, Fuente } from "@/lib/chat-types";
import { useApp } from "./app-context";
import { Marca } from "./brand";
import { Contacto } from "./contacto";
const sugerencias = [
  { texto: "¿Cuánto cuesta esterilizar a mi gata?", icon: Heart },
  { texto: "¿Abren los sábados?", icon: Clock3 },
  { texto: "Paquete de cirugías", icon: Layers },
  { texto: "Hablar con una persona", icon: MessagePerson },
];
function MessagePerson(props: { size?: number }) {
  return (
    <svg
      width={props.size || 20}
      height={props.size || 20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M21 11a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 1 1 18-4Z" />
      <path d="M7 10h10M7 14h6" />
    </svg>
  );
}
const textoDe = (m: Mensaje) => m.parts.map((p) => p.text).join("");

function consultaPrevia(lista: Mensaje[], posicion: number) {
  const usuario = lista
    .slice(0, posicion)
    .reverse()
    .find((x) => x.role === "user");
  return usuario ? textoDe(usuario).slice(-1500) : "";
}

export function Chat({ threadId }: { threadId?: string }) {
  const app = useApp();
  const navigate = useNavigate();
  const stored = app.conversaciones.find((c) => c.id === threadId);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Mensaje | null>(null);
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<Fuente | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState("");
  const lock = useRef(false);
  useEffect(() => {
    input.current?.focus();
  }, [threadId, app.listo]);
  const send = async (value: string) => {
    const text = value.trim();
    if (!text || text.length > 500 || lock.current || !app.listo) return;
    lock.current = true;
    setBusy(true);
    setDraft("");
    const id = threadId || crypto.randomUUID();
    const model = app.modelo;
    const user: Mensaje = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    const base: Conversacion = stored || {
      id,
      titulo: text.slice(0, 42),
      mensajes: [],
      fecha: new Date().toISOString(),
    };
    const messages = [...base.mensajes, user];
    const convo = {
      ...base,
      titulo: base.mensajes.length ? base.titulo : text.slice(0, 42),
      mensajes: messages,
      fecha: new Date().toISOString(),
    };
    app.actualizar(convo);
    if (!threadId) await navigate({ to: "/chat/$id", params: { id } });
    let response: Mensaje = {
      id: crypto.randomUUID(),
      role: "assistant",
      parts: [{ type: "text", text: "" }],
    };
    setPending(response);
    try {
      const result = await llamarChat(messages, model, (event) => {
        if (event.type === "text-delta") {
          response = {
            ...response,
            parts: [
              { type: "text", text: response.parts.map((p) => p.text).join("") + event.delta },
            ],
          };
          setPending(response);
        }
      });
      response = {
        ...response,
        parts: [{ type: "text", text: result.text }],
        metadata: result.metadata,
      };
      app.registrar(result.metadata);
    } catch (e) {
      response = {
        ...response,
        error: e instanceof Error ? e.message : "No pudimos conectar con Canela.",
      };
    } finally {
      app.actualizar({ ...convo, mensajes: [...messages, response] });
      setPending(null);
      setBusy(false);
      lock.current = false;
      input.current?.focus();
    }
  };
  const messages = stored?.mensajes ?? [];
  return (
    <main className={`chat-page ${messages.length ? "with-messages" : ""}`}>
      <div className="chat-scroll-area">
        {messages.length === 0 && !pending ? (
          <section className="welcome">
            <div className="canela-avatar">
              <Marca />
              <span className="avatar-status" />
            </div>
            <h1>
              Hola, soy <span>Canela.</span>
            </h1>
            <p className="welcome-description">
              Soy la asistente virtual de Clínica Veterinaria Patitas. Te ayudo con servicios,
              precios y horarios, y cuando hace falta te paso con una persona.
            </p>
            <div className="suggestion-grid">
              {sugerencias.map((s, i) => (
                <button
                  key={s.texto}
                  className={`suggestion ${i === 3 ? "person-suggestion" : ""}`}
                  onClick={() => void send(s.texto)}
                  disabled={busy || !app.listo}
                >
                  <div className="suggestion-top">
                    <span className="suggestion-icon">
                      <s.icon size={20} />
                    </span>
                    <ArrowUpRight size={17} />
                  </div>
                  <strong>{s.texto}</strong>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <Conversation className="transcript">
            <ConversationContent>
              {[...messages, ...(pending ? [pending] : [])].map((m, posicion, lista) => {
                const consulta = consultaPrevia(lista, posicion);
                return (
                  <div key={m.id} className={`message-row ${m.role}`}>
                    <Message from={m.role}>
                      {m.role === "assistant" && (
                        <div className="message-identity">
                          <Marca />
                          Canela
                        </div>
                      )}
                      <MessageContent>
                        {m.parts.map((part, i) => (
                          <MessageResponse key={i}>{part.text}</MessageResponse>
                        ))}
                        {m.role === "assistant" && busy && m === pending && !m.parts[0]?.text && (
                          <Shimmer>Canela está consultando…</Shimmer>
                        )}
                      </MessageContent>
                      {m.metadata && (
                        <>
                          <div className="sources">
                            {Array.from(
                              new Set(
                                m.metadata.herramientas.flatMap((h) =>
                                  h.fuente ? [h.fuente] : [],
                                ),
                              ),
                            ).map((f) => (
                              <button key={f} onClick={() => setSource(f)}>
                                <BadgeCheck size={14} />
                                Fuente: {f}
                                <ChevronRight size={12} />
                              </button>
                            ))}
                          </div>
                          {m.metadata.derivacion && (
                            <div
                              className={
                                m.metadata.derivacion.tipo === "urgencia"
                                  ? "urgent-card"
                                  : "referral-card"
                              }
                            >
                              <strong>
                                {m.metadata.derivacion.tipo === "urgencia"
                                  ? "Tu mascota necesita atención urgente"
                                  : "Esto lo resuelve mejor una persona"}
                              </strong>
                              <p>{m.metadata.derivacion.motivo}</p>
                              {m.metadata.derivacion.tipo === "urgencia" && (
                                <p>
                                  Llama ya o lleva a tu mascota a una clínica de urgencias. No
                                  esperes por este chat.
                                </p>
                              )}
                              <Contacto
                                resumen={consulta}
                                urgente={m.metadata.derivacion.tipo === "urgencia"}
                                label={
                                  m.metadata.derivacion.tipo === "urgencia"
                                    ? "Llamar ahora"
                                    : "Hablar con un agente"
                                }
                              />
                            </div>
                          )}
                          {m.metadata.sinFuente && (
                            <div className="referral-card">
                              <strong>Respuesta sin fuente verificada</strong>
                              <Contacto resumen={consulta} />
                            </div>
                          )}
                          <div className="message-meta">
                            {obtenerModelo(m.metadata.modelo).nombre}
                            <span>·</span>Entrada {numero(m.metadata.uso.entrada)}
                            <span>·</span>Salida {numero(m.metadata.uso.salida)}
                            <span>·</span>Total {numero(m.metadata.uso.total)}
                          </div>
                          <div className="message-tools">
                            {m.metadata.herramientas.map((h, i) => (
                              <Tool key={i} defaultOpen={false}>
                                <ToolHeader
                                  type="dynamic-tool"
                                  toolName={h.nombre}
                                  title={h.nombre.replaceAll("_", " ")}
                                  state="output-available"
                                />
                                <ToolContent>
                                  <p className="small-muted">
                                    Herramienta verificada · Resultado original
                                  </p>
                                  <pre>
                                    {JSON.stringify(
                                      { entrada: h.entrada, salida: h.salida },
                                      null,
                                      2,
                                    )}
                                  </pre>
                                </ToolContent>
                              </Tool>
                            ))}
                          </div>
                          <button
                            className="copy-button"
                            aria-label="Copiar respuesta"
                            onClick={() => {
                              void navigator.clipboard
                                .writeText(m.parts.map((p) => p.text).join(""))
                                .then(() => setCopied(m.id));
                            }}
                          >
                            {copied === m.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </>
                      )}
                      {m.error && (
                        <div className="referral-card" role="alert">
                          <strong>Respuesta sin fuente verificada</strong>
                          <p>{m.error}</p>
                          <Contacto resumen={consulta} />
                        </div>
                      )}
                    </Message>
                  </div>
                );
              })}
            </ConversationContent>
            <ConversationScrollButton aria-label="Ir al último mensaje" />
          </Conversation>
        )}
      </div>
      <div className="composer-area">
        <div className="composer-wrap">
          <PromptInput onSubmit={() => send(draft)} className="canela-composer">
            <PromptInputTextarea
              ref={input}
              aria-label="Tu mensaje para Canela"
              placeholder="¿Qué te gustaría saber sobre tu mascota?"
              maxLength={500}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!app.listo}
            />
            <PromptInputFooter>
              <div className="composer-controls">
                <span aria-live="polite">
                  {draft.length}
                  <span className="muted-count"> / 500</span>
                </span>
                <PromptInputSubmit
                  status={busy ? "streaming" : "ready"}
                  disabled={busy || !draft.trim() || !app.listo}
                  aria-label="Enviar mensaje"
                />
              </div>
            </PromptInputFooter>
          </PromptInput>
          <p className="disclaimer">
            Canela es una IA y puede equivocarse. No reemplaza la atención veterinaria.
            <span>
              Ante una urgencia, <Contacto label="busca atención inmediata" urgente />
            </span>
          </p>
        </div>
        <footer className="chat-bottom">
          <span>
            Clínica ficticia · Datos de contacto de ejemplo <InfoIcon />
          </span>
        </footer>
      </div>
      <Dialog open={!!source} onOpenChange={() => setSource(null)}>
        <DialogContent>
          <DialogTitle>Fuente: {source}</DialogTitle>
          <DialogDescription>
            Información original de Clínica Veterinaria Patitas.
          </DialogDescription>
          <pre className="source-data">
            {source ? JSON.stringify(fuentes[source], null, 2) : ""}
          </pre>
        </DialogContent>
      </Dialog>
    </main>
  );
}
function InfoIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor">
      <circle cx="10" cy="10" r="8" />
      <path d="M10 9v5M10 5v1" />
    </svg>
  );
}
