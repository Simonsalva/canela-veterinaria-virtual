import { useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  MessageSquare,
  ChartNoAxesCombined,
  FlaskConical,
  Info,
  Plus,
  Moon,
  Sun,
  PanelLeftClose,
  Menu,
  ArrowUpRight,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Marca } from "./brand";
import { SelectorModelo } from "./model-selector";
import { Contacto } from "./contacto";
import { useApp } from "./app-context";
export function Shell({ children }: { children: React.ReactNode }) {
  const app = useApp();
  const path = useLocation().pathname;
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const nav = [
    { to: "/" as const, text: "Chat", icon: MessageSquare },
    { to: "/consumo" as const, text: "Consumo", icon: ChartNoAxesCombined },
    { to: "/pruebas" as const, text: "Pruebas", icon: FlaskConical },
    { to: "/sobre" as const, text: "Sobre Canela", icon: Info },
  ];
  const nuevo = () => {
    const id = crypto.randomUUID();
    app.actualizar({
      id,
      titulo: "Nueva conversación",
      mensajes: [],
      fecha: new Date().toISOString(),
    });
    void navigate({ to: "/chat/$id", params: { id } });
    setMenu(false);
  };
  return (
    <div className="app-layout">
      {menu && (
        <button
          className="mobile-overlay"
          aria-label="Cerrar menú"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <Link className="brand" to="/" onClick={() => setMenu(false)}>
          <div className="brand-icon">
            <Marca />
          </div>
          <span>
            canela<span className="brand-sub">POR CLÍNICA PATITAS</span>
          </span>
        </Link>
        <button className="new-chat" onClick={nuevo} disabled={!app.listo}>
          <Plus size={18} />
          Nueva conversación<span className="keyboard-shortcut">↗</span>
        </button>
        <nav aria-label="Navegación principal">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`nav-link ${(n.to === "/" ? path === "/" || path.startsWith("/chat/") : path === n.to) ? "active" : ""}`}
              onClick={() => setMenu(false)}
            >
              <n.icon size={18} />
              {n.text}
              {n.to === "/pruebas" && <span className="nav-counter">12</span>}
            </Link>
          ))}
        </nav>
        <div className="history">
          <div className="section-label">
            CONVERSACIONES <MessageSquare size={13} />
          </div>
          {!app.conversaciones.length ? (
            <p className="empty-history">Tus conversaciones aparecerán aquí.</p>
          ) : (
            app.conversaciones.map((c) => (
              <div className={`history-row ${path.endsWith(c.id) ? "chosen" : ""}`} key={c.id}>
                <Link to="/chat/$id" params={{ id: c.id }} onClick={() => setMenu(false)}>
                  <MessageSquare size={14} />
                  <span>{c.titulo}</span>
                </Link>
                <button
                  aria-label={`Borrar ${c.titulo}`}
                  onClick={() => {
                    if (confirm("¿Borrar esta conversación? El consumo medido se conserva.")) {
                      app.borrar(c.id);
                      if (path.endsWith(c.id)) void navigate({ to: "/" });
                    }
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="sidebar-bottom">
          <div className="privacy-note">
            <ShieldCheck size={17} />
            <p>
              Solo en este navegador<span>Sin cuentas. Tu historial es local.</span>
            </p>
          </div>
          <div className="clinic-sign">
            <span className="clinic-symbol">p.</span>
            <div>
              <strong>Clínica Veterinaria Patitas</strong>
              <small>Envigado, Colombia</small>
            </div>
            <ArrowUpRight size={16} />
          </div>
          <div className="sidebar-foot">
            <span>Un proyecto académico</span>
            <button
              aria-label={app.oscuro ? "Activar modo claro" : "Activar modo oscuro"}
              onClick={app.toggleTema}
            >
              {app.oscuro ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="header-title">
            <button className="mobile-menu" aria-label="Abrir menú" onClick={() => setMenu(!menu)}>
              <Menu size={21} />
            </button>
            <PanelLeftClose className="desktop-panel" size={18} />
            <span>
              {path === "/consumo"
                ? "Consumo de IA"
                : path === "/pruebas"
                  ? "Laboratorio de pruebas"
                  : path === "/sobre"
                    ? "Sobre Canela"
                    : "Tu asistente veterinaria"}
            </span>
            <span className="academic-tag">Proyecto académico</span>
          </div>
          <div className="header-actions">
            <SelectorModelo />
            <div className="header-contact">
              <Contacto />
            </div>
          </div>
        </header>
        {app.aviso && (
          <p role="alert" className="storage-alert">
            {app.aviso}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
