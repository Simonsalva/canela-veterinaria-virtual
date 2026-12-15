import { useState } from "react";
import { ChevronDown, Check, Cpu } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { modelos, obtenerModelo } from "@/lib/modelos";
import { useApp } from "./app-context";
export function SelectorModelo() {
  const { modelo, cambiarModelo } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="model-button"
        onClick={() => setOpen(true)}
        aria-label={`IA · ${obtenerModelo(modelo).nombre}`}
      >
        <span className="status-dot" />
        <span>IA · {obtenerModelo(modelo).nombre}</span>
        <ChevronDown size={15} />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Elige la IA de Canela</DialogTitle>
          <DialogDescription>
            Puedes cambiar en cualquier momento. Tu conversación se conserva y cada respuesta
            mantiene su modelo original.
          </DialogDescription>
          <div className="model-options">
            {modelos.map((m) => (
              <button
                key={m.id}
                className={`model-option ${m.id === modelo ? "selected" : ""}`}
                onClick={() => {
                  cambiarModelo(m.id);
                  setOpen(false);
                }}
              >
                <Cpu size={20} />
                <span>
                  <strong>{m.nombre}</strong>
                  <small>{m.proveedor}</small>
                </span>
                {modelo === m.id && <Check size={18} />}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
