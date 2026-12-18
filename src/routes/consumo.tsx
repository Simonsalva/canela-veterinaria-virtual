import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Calculator, ChartNoAxesCombined } from "lucide-react";
import { useApp } from "@/components/canela/app-context";
import type { Metadata } from "@/lib/chat-types";
import { modelos, numero, type ModeloId } from "@/lib/modelos";
import { promediar, sumar, type CampoUso } from "@/lib/uso";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/consumo")({
  head: () =>
    pageHead(
      "Consumo",
      "Tokens que reportó el proveedor en este navegador y calculadora mensual en tokens.",
    ),
  component: Consumo,
});

const ESCENARIOS = [300, 1500, 6000];

const tokensDe = (registros: Metadata[], campo: CampoUso) =>
  registros.map((r) => r.uso?.[campo] ?? null);

function medidos(registros: Metadata[]) {
  const entrada = promediar(tokensDe(registros, "entrada"));
  const salida = promediar(tokensDe(registros, "salida"));
  return entrada !== null && salida !== null ? { entrada, salida } : null;
}

function Consumo() {
  const { consumo } = useApp();
  const [conversaciones, setConversaciones] = useState(300);
  const [mensajes, setMensajes] = useState(8);
  const [entrada, setEntrada] = useState(800);
  const [salida, setSalida] = useState(120);
  const [soloSupuestos, setSoloSupuestos] = useState(false);

  const porModelo = (id: ModeloId) => consumo.filter((r) => r.modelo === id);
  const estimacion = (id: ModeloId) => {
    const real = soloSupuestos ? null : medidos(porModelo(id));
    const porMensaje = real ?? { entrada, salida };
    return {
      origen: real ? "medido" : "supuesto",
      entrada: porMensaje.entrada,
      salida: porMensaje.salida,
      mensual: (porMensaje.entrada + porMensaje.salida) * conversaciones * mensajes,
    };
  };
  const estimaciones = modelos.map((m) => ({ modelo: m, ...estimacion(m.id) }));
  const maximo = Math.max(...estimaciones.map((e) => e.mensual), 1);
  const totalAcumulado = sumar(tokensDe(consumo, "total"));
  const sinDato = consumo.filter((r) => r.uso?.total == null).length;

  return (
    <main className="content-page">
      <span className="eyebrow">
        <ChartNoAxesCombined size={14} />
        Consumo de IA
      </span>
      <h1>Cuántos tokens consume Canela.</h1>
      <p className="page-intro">
        Estos son los tokens que reportó el proveedor en las respuestas de este navegador, incluidas
        las de la página Pruebas. Más abajo puedes estimar el consumo mensual con tus propios
        supuestos.
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Respuestas registradas</span>
          <strong>{numero(consumo.length)}</strong>
        </div>
        <div className="stat-card">
          <span>Tokens promedio por respuesta</span>
          <strong>{numero(promediar(tokensDe(consumo, "total")))}</strong>
        </div>
        <div className="stat-card">
          <span>Tokens acumulados</span>
          <strong>{numero(totalAcumulado)}</strong>
        </div>
      </div>

      <section className="panel">
        <h2>Consumo real por modelo</h2>
        <p className="small-muted">
          Uso reportado por el proveedor, sumando todos los pasos de cada respuesta. «Sin dato»
          significa que el proveedor no lo reportó; no se estima.
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Respuestas</th>
                <th>Entrada prom.</th>
                <th>Salida prom.</th>
                <th>Total prom.</th>
                <th>Total acumulado</th>
              </tr>
            </thead>
            <tbody>
              {modelos.map((m) => {
                const propios = porModelo(m.id);
                return (
                  <tr key={m.id}>
                    <td>{m.nombre}</td>
                    <td>{numero(propios.length)}</td>
                    <td>{numero(promediar(tokensDe(propios, "entrada")))}</td>
                    <td>{numero(promediar(tokensDe(propios, "salida")))}</td>
                    <td>{numero(promediar(tokensDe(propios, "total")))}</td>
                    <td>{numero(sumar(tokensDe(propios, "total")))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {sinDato > 0 && (
          <p className="small-muted">
            {sinDato} respuestas sin uso completo reportado; los promedios y totales de los modelos
            que las incluyen aparecen como «sin dato».
          </p>
        )}
      </section>

      <section className="panel">
        <h2>
          <Calculator size={19} className="inline mr-2" />
          Calculadora mensual en tokens
        </h2>
        <p className="small-muted">
          Una estimación: conversaciones × mensajes × (tokens de entrada + tokens de salida por
          mensaje). Para cada modelo se usa su promedio medido en este navegador; si no hay, se usan
          los supuestos de abajo.
        </p>
        <div className="form-grid">
          {[
            { label: "Conversaciones al mes", value: conversaciones, change: setConversaciones },
            { label: "Mensajes por conversación", value: mensajes, change: setMensajes },
            { label: "Tokens de entrada por mensaje", value: entrada, change: setEntrada },
            { label: "Tokens de salida por mensaje", value: salida, change: setSalida },
          ].map((f) => (
            <label key={f.label}>
              {f.label}
              <input
                type="number"
                min="0"
                value={f.value}
                onChange={(e) => f.change(Math.max(0, Number(e.target.value)))}
              />
              <small>supuesto, edítalo</small>
            </label>
          ))}
        </div>
        <label className="small-muted mt-4 block">
          <input
            type="checkbox"
            checked={soloSupuestos}
            onChange={(e) => setSoloSupuestos(e.target.checked)}
          />{" "}
          Usar solo mis supuestos, aunque haya datos medidos
        </label>
        <div className="scenario-buttons">
          {ESCENARIOS.map((n) => (
            <button
              key={n}
              className={conversaciones === n ? "selected" : ""}
              onClick={() => setConversaciones(n)}
            >
              {numero(n)} conversaciones
            </button>
          ))}
        </div>
        <div role="img" aria-label="Comparación de tokens mensuales por modelo">
          {estimaciones.map((e) => (
            <div className="chart-row" key={e.modelo.id}>
              <span className="chart-label">{e.modelo.nombre}</span>
              <div className="chart-track">
                <div className="chart-bar" style={{ width: `${(e.mensual / maximo) * 100}%` }} />
                <span className="chart-price">{numero(e.mensual)} tokens</span>
              </div>
            </div>
          ))}
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Entrada por mensaje</th>
                <th>Salida por mensaje</th>
                <th>Origen</th>
                <th>Tokens al mes</th>
              </tr>
            </thead>
            <tbody>
              {estimaciones.map((e) => (
                <tr key={e.modelo.id}>
                  <td>{e.modelo.nombre}</td>
                  <td>{numero(e.entrada)}</td>
                  <td>{numero(e.salida)}</td>
                  <td>{e.origen}</td>
                  <td>{numero(e.mensual)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small-muted">
          Esta página mide tokens, no dinero. OpenRouter cobra el uso de IA en dólares, y esa cuenta
          no se calcula aquí.
        </p>
      </section>
    </main>
  );
}
