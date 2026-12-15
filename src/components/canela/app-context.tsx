import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { esModelo, modeloInicial, type ModeloId } from "@/lib/modelos";
import type { Conversacion, Metadata } from "@/lib/chat-types";
interface Estado {
  conversaciones: Conversacion[];
  modelo: ModeloId;
  consumo: Metadata[];
  oscuro: boolean;
}
interface App extends Estado {
  listo: boolean;
  cambiarModelo: (id: ModeloId) => void;
  actualizar: (c: Conversacion) => void;
  borrar: (id: string) => void;
  registrar: (m: Metadata) => void;
  toggleTema: () => void;
  aviso: string;
}
const Context = createContext<App | null>(null);
const initial: Estado = { conversaciones: [], modelo: modeloInicial, consumo: [], oscuro: false };
export function AppProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(initial);
  const [listo, setListo] = useState(false);
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem("canela-v1");
      if (raw) {
        const saved = JSON.parse(raw);
        setEstado({
          conversaciones: Array.isArray(saved.conversaciones) ? saved.conversaciones : [],
          modelo: esModelo(saved.modelo) ? saved.modelo : modeloInicial,
          consumo: Array.isArray(saved.consumo) ? saved.consumo : [],
          oscuro: !!saved.oscuro,
        });
      }
    } catch {
      setAviso("No pudimos recuperar el historial de este navegador.");
    }
    setListo(true);
  }, []);
  const change = useCallback(
    (fn: (e: Estado) => Estado) =>
      setEstado((e) => {
        const next = fn(e);
        try {
          localStorage.setItem("canela-v1", JSON.stringify(next));
        } catch {
          setAviso(
            "El navegador no pudo guardar los cambios. No cierres esta pestaña si necesitas conservarlos.",
          );
        }
        return next;
      }),
    [],
  );
  useEffect(() => {
    if (listo) document.documentElement.classList.toggle("dark", estado.oscuro);
  }, [estado.oscuro, listo]);
  return (
    <Context.Provider
      value={{
        ...estado,
        listo,
        aviso,
        cambiarModelo: (id) => change((e) => ({ ...e, modelo: id })),
        actualizar: (c) =>
          change((e) => ({
            ...e,
            conversaciones: [c, ...e.conversaciones.filter((x) => x.id !== c.id)],
          })),
        borrar: (id) =>
          change((e) => ({ ...e, conversaciones: e.conversaciones.filter((c) => c.id !== id) })),
        registrar: (m) => change((e) => ({ ...e, consumo: [...e.consumo, m] })),
        toggleTema: () => change((e) => ({ ...e, oscuro: !e.oscuro })),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useApp() {
  const c = useContext(Context);
  if (!c) throw new Error("Falta contexto de Canela");
  return c;
}
