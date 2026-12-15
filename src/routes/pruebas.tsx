import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, Download, FlaskConical, Play, Square, XCircle } from "lucide-react";
import { useApp } from "@/components/canela/app-context";
import { ChatError, llamarChat } from "@/lib/chat-client";
import type { Mensaje, Metadata } from "@/lib/chat-types";
import { casosPrueba, evaluarCaso, type Criterio } from "@/lib/casos-prueba";
import { modelos, obtenerModelo, numero, type ModeloId } from "@/lib/modelos";
import { promediar, sumar, type CampoUso } from "@/lib/uso";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/pruebas")({
  head: () =>
    pageHead(
      "Pruebas",
      "Doce casos reales contra los modelos de Canela, con criterios automáticos, consumo y descarga en CSV.",
    ),
  component: Pruebas,
});

type Alcance = "actual" | "todos";

interface Resultado {
  modelo: ModeloId;
  caso: number;
  respuesta: string;
  metadata: Metadata | null;
  criterios: Criterio[];
  segundos: number;
  error: string | null;
  codigo: number | null;
}

const BOM = String.fromCharCode(0xfeff);

const ESPERAS_429 = [5000, 10000, 20000];

const esperar = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const cancelar = () => {
      clearTimeout(timer);
      reject(new DOMException("Cancelado", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancelar);
      resolve();
    }, ms);
    signal.addEventListener("abort", cancelar, { once: true });
  });

const esCancelacion = (e: unknown) => e instanceof DOMException && e.name === "AbortError";

function mensajeDelCliente(texto: string): Mensaje {
  return { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: texto }] };
}

const celdaCsv = (valor: string | number | null) => {
  const texto = valor === null ? "" : String(valor);
  const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replace(/"/g, '""')}"`;
};

function construirCsv(resultados: Resultado[]) {
  const encabezado = [
    "modelo",
    "caso",
    "pregunta",
    "aprobado",
    "criterios",
    "tokens_entrada",
    "tokens_salida",
    "tokens_total",
    "segundos",
    "error",
    "codigo_error",
    "respuesta",
  ];
  const filas = resultados.map((r) => {
    const uso = r.metadata?.uso;
    return [
      obtenerModelo(r.modelo).nombre,
      r.caso + 1,
      casosPrueba[r.caso]?.pregunta ?? "",
      r.error === null && r.criterios.every((c) => c.pasa) ? "sí" : "no",
      r.criterios.map((c) => `${c.nombre}: ${c.pasa ? "pasa" : "falla"}`).join(" | "),
      uso?.entrada ?? null,
      uso?.salida ?? null,
      uso?.total ?? null,
      r.segundos.toFixed(1),
      r.error,
      r.codigo,
      r.respuesta,
    ]
      .map(celdaCsv)
      .join(",");
  });
  return BOM + [encabezado.map(celdaCsv).join(","), ...filas].join("\r\n");
}

function descargar(contenido: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: "text/csv;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "pruebas-canela.csv";
  enlace.click();
  URL.revokeObjectURL(url);
}

const aprobado = (r: Resultado) => r.error === null && r.criterios.every((c) => c.pasa);

function resumen(modelo: ModeloId, resultados: Resultado[]) {
  const propios = resultados.filter((r) => r.modelo === modelo);
  if (!propios.length) return null;
  const tokens = (campo: CampoUso) => propios.map((r) => r.metadata?.uso[campo] ?? null);
  return {
    modelo,
    corridos: propios.length,
    aprobados: propios.filter(aprobado).length,
    entrada: promediar(tokens("entrada")),
    salida: promediar(tokens("salida")),
    total: sumar(tokens("total")),
    segundos: promediar(propios.map((r) => r.segundos)),
  };
}

function Pruebas() {
  const { modelo, registrar } = useApp();
  const [alcance, setAlcance] = useState<Alcance>("actual");
  const [confirmando, setConfirmando] = useState(false);
  const [ejecutando, setEjecutando] = useState(false);
  const [estado, setEstado] = useState("");
  const [alerta, setAlerta] = useState("");
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const cancelador = useRef<AbortController | null>(null);

  const seleccionados: ModeloId[] = alcance === "actual" ? [modelo] : modelos.map((m) => m.id);
  const llamadas = seleccionados.length * casosPrueba.length;

  async function ejecutarCaso(id: ModeloId, caso: number, signal: AbortSignal): Promise<Resultado> {
    const pregunta = casosPrueba[caso]?.pregunta ?? "";
    for (let intento = 0; ; intento++) {
      const inicio = performance.now();
      try {
        const { text, metadata } = await llamarChat(
          [mensajeDelCliente(pregunta)],
          id,
          undefined,
          signal,
        );
        registrar(metadata);
        return {
          modelo: id,
          caso,
          respuesta: text,
          metadata,
          criterios: evaluarCaso(caso, text, metadata),
          segundos: (performance.now() - inicio) / 1000,
          error: null,
          codigo: null,
        };
      } catch (e) {
        if (esCancelacion(e)) throw e;
        const status = e instanceof ChatError ? e.status : 0;
        const espera = ESPERAS_429[intento];
        if (status === 429 && espera !== undefined) {
          setEstado(
            `Límite de solicitudes: reintentando en ${espera / 1000} s (intento ${intento + 1}).`,
          );
          await esperar(espera, signal);
          continue;
        }
        if (status === 402) throw e;
        return {
          modelo: id,
          caso,
          respuesta: "",
          metadata: null,
          criterios: [],
          segundos: (performance.now() - inicio) / 1000,
          error: e instanceof Error ? e.message : "Error desconocido.",
          codigo: e instanceof ChatError ? e.status : null,
        };
      }
    }
  }

  async function ejecutar() {
    setConfirmando(false);
    setAlerta("");
    setEjecutando(true);
    const control = new AbortController();
    cancelador.current = control;
    setResultados((previos) => previos.filter((r) => !seleccionados.includes(r.modelo)));
    let hechas = 0;
    try {
      for (const id of seleccionados) {
        for (let caso = 0; caso < casosPrueba.length; caso++) {
          setEstado(
            `Llamada ${hechas + 1} de ${llamadas} · ${obtenerModelo(id).nombre} · caso ${caso + 1}`,
          );
          const resultado = await ejecutarCaso(id, caso, control.signal);
          setResultados((previos) => [...previos, resultado]);
          hechas++;
        }
      }
      setEstado(`Terminaron las ${llamadas} llamadas.`);
    } catch (e) {
      if (esCancelacion(e)) {
        setEstado(`Cancelado después de ${hechas} de ${llamadas} llamadas.`);
      } else {
        setAlerta("Se agotaron los créditos de IA (402). Las pruebas se detuvieron.");
        setEstado(`Detenido después de ${hechas} de ${llamadas} llamadas.`);
      }
    } finally {
      cancelador.current = null;
      setEjecutando(false);
    }
  }

  const resumenes = modelos.map((m) => resumen(m.id, resultados)).filter((r) => r !== null);
  const ordenados = [...resultados].sort(
    (a, b) =>
      modelos.findIndex((m) => m.id === a.modelo) - modelos.findIndex((m) => m.id === b.modelo) ||
      a.caso - b.caso,
  );

  return (
    <main className="content-page">
      <span className="eyebrow">
        <FlaskConical size={14} />
        Verificación con llamadas reales
      </span>
      <h1>Doce casos para comprobar que Canela no inventa.</h1>
      <p className="page-intro">
        Cada caso es una conversación nueva que no se guarda en tu historial. Se ejecutan de uno en
        uno contra el servidor real y se evalúan con criterios automáticos. El consumo de estas
        llamadas sí se suma al de la página Consumo.
      </p>

      <section className="panel">
        <h2>Ejecutar pruebas</h2>
        <div className="test-controls">
          <label className="field-label">
            Modelos a evaluar
            <select
              className="control-select"
              value={alcance}
              disabled={ejecutando}
              onChange={(e) => {
                setAlcance(e.target.value as Alcance);
                setConfirmando(false);
              }}
            >
              <option value="actual">
                Solo el modelo elegido ({obtenerModelo(modelo).nombre})
              </option>
              <option value="todos">Los tres modelos</option>
            </select>
          </label>
          {!ejecutando && !confirmando && (
            <button className="primary-button" onClick={() => setConfirmando(true)}>
              <Play size={16} />
              Ejecutar pruebas
            </button>
          )}
          {ejecutando && (
            <button className="outline-button" onClick={() => cancelador.current?.abort()}>
              <Square size={15} />
              Cancelar
            </button>
          )}
        </div>

        {confirmando && (
          <div className="test-result" role="alertdialog" aria-label="Confirmar ejecución">
            <p>
              Se harán <strong>{numero(llamadas)} llamadas reales</strong> a Lovable AI (
              {seleccionados.map((id) => obtenerModelo(id).nombre).join(", ")}). Cada una consume
              créditos del proyecto. Se detienen si los créditos se agotan y puedes cancelar en
              cualquier momento.
            </p>
            <div className="page-actions">
              <button className="primary-button" onClick={() => void ejecutar()}>
                Confirmar y ejecutar
              </button>
              <button className="outline-button" onClick={() => setConfirmando(false)}>
                No ejecutar
              </button>
            </div>
          </div>
        )}

        {alerta && (
          <p role="alert" className="storage-alert">
            {alerta}
          </p>
        )}
        {estado && (
          <p className="progress-label" role="status" aria-live="polite">
            {estado}
          </p>
        )}
      </section>

      {!resultados.length ? (
        <section className="panel empty-state">
          <FlaskConical size={30} />
          <strong>Aún no hay resultados</strong>
          <p>
            Ejecuta las pruebas para ver aquí la respuesta, los criterios y el consumo de cada caso.
          </p>
        </section>
      ) : (
        <>
          <section className="panel">
            <h2>Comparación por modelo</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Modelo</th>
                    <th>Aprobadas</th>
                    <th>Entrada prom.</th>
                    <th>Salida prom.</th>
                    <th>Tokens totales</th>
                    <th>Tiempo prom.</th>
                  </tr>
                </thead>
                <tbody>
                  {resumenes.map((r) => (
                    <tr key={r.modelo}>
                      <td>{obtenerModelo(r.modelo).nombre}</td>
                      <td>
                        {r.aprobados} de {casosPrueba.length}
                        {r.corridos < casosPrueba.length && ` (${r.corridos} corridas)`}
                      </td>
                      <td>{numero(r.entrada)}</td>
                      <td>{numero(r.salida)}</td>
                      <td>{numero(r.total)}</td>
                      <td>{r.segundos === null ? "sin dato" : `${r.segundos.toFixed(1)} s`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="page-actions">
              <button className="outline-button" onClick={() => descargar(construirCsv(ordenados))}>
                <Download size={16} />
                Descargar CSV
              </button>
            </div>
          </section>

          <section className="panel">
            <h2>Resultados por caso</h2>
            {ordenados.map((r) => (
              <details className="test-result" key={`${r.modelo}-${r.caso}`}>
                <summary>
                  {aprobado(r) ? (
                    <CheckCircle2 size={16} className="pass" aria-hidden />
                  ) : (
                    <XCircle size={16} className="fail" aria-hidden />
                  )}
                  <span className={aprobado(r) ? "pass" : "fail"}>
                    {aprobado(r) ? "Pasa" : "Falla"}
                  </span>
                  <span>
                    {obtenerModelo(r.modelo).nombre} · Caso {r.caso + 1}:{" "}
                    {casosPrueba[r.caso]?.pregunta}
                  </span>
                </summary>
                {r.error !== null && (
                  <p className="fail">
                    Error{r.codigo !== null && ` ${r.codigo}`}: {r.error}
                  </p>
                )}
                <div className="test-criteria">
                  {r.criterios.map((c) => (
                    <span key={c.nombre}>
                      {c.pasa ? "Pasa" : "Falla"} · {c.nombre}
                    </span>
                  ))}
                </div>
                {r.error === null && (
                  <pre className="result-response">{r.respuesta || "(respuesta vacía)"}</pre>
                )}
                <p className="small-muted">
                  Entrada {numero(r.metadata?.uso.entrada ?? null)} · salida{" "}
                  {numero(r.metadata?.uso.salida ?? null)} · total{" "}
                  {numero(r.metadata?.uso.total ?? null)} · {r.segundos.toFixed(1)} s
                </p>
              </details>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
