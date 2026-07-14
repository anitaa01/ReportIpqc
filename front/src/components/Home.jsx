import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";

// Los tres módulos funcionales definidos en el documento de requerimientos.
const REPORTES = [
  {
    id: "lpr",
    codigo: "QR2QA14",
    nombre: "Line Patrol Report",
    nombreEs: "Reporte de patrullaje de línea",
    descripcion: "Auditoría de línea por sección, punto por punto.",
  },
  {
    id: "cm_ipqc",
    codigo: "QR2QA39-IPQC",
    nombre: "IPQC Countermeasures",
    nombreEs: "Contramedidas IPQC",
    descripcion: "Registro de no conformidades detectadas en línea.",
  },
  {
    id: "cm_oqa",
    codigo: "QR2QA39-OQA",
    nombre: "OQA Countermeasures",
    nombreEs: "Contramedidas OQA",
    descripcion: "Registro de contramedidas de auditoría de salida.",
  },
];

const ESTADO_CLASES = {
  OK: { clases: "bg-ok-bg text-ok-text", label: "Completo" },
  NG: { clases: "bg-ng-bg text-ng-text", label: "Con hallazgos" },
  PENDIENTE: { clases: "bg-na-bg text-na-text", label: "Pendiente" },
};

function EstadoBadge({ estado }) {
  const s = ESTADO_CLASES[estado] || ESTADO_CLASES.PENDIENTE;
  return <span className={`ipqc-badge ${s.clases}`}>{s.label}</span>;
}

/**
 * Pantalla de inicio posterior al login. Muestra los reportes disponibles
 * para iniciar captura y los reportes recientes del usuario (combinando
 * reportes_lpr y reportes_cm vía /api/reportes/recientes). Cada reporte
 * reciente es clicable para verlo/editarlo/eliminarlo.
 *
 * Props:
 *  - usuario: objeto del usuario autenticado ({ nombre, rol })
 *  - onSelectReporte(id): se invoca al elegir un módulo de reporte
 *  - onAbrirReciente(item): se invoca al hacer clic en un reporte reciente
 *  - onLogout()
 */
export default function Home({ usuario, onSelectReporte, onAbrirReciente, onLogout }) {
  const [recientes, setRecientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorRecientes, setErrorRecientes] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarRecientes() {
      try {
        const data = await apiFetch("/reportes/recientes");
        if (activo) setRecientes(data);
      } catch (err) {
        if (activo) setErrorRecientes(err.message || "No se pudieron cargar los reportes.");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarRecientes();
    return () => {
      activo = false;
    };
  }, []);

  const pendientes = recientes.filter((r) => r.estado === "PENDIENTE").length;

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader
        subtitulo="In Process Quality Control"
        usuario={usuario}
        rolLabel={usuario?.rol || "Inspector"}
        onLogout={onLogout}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <p className="text-[15px] font-bold text-heading mb-1">
          ¿Qué reporte necesitas capturar?
        </p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Selecciona un módulo para iniciar una nueva captura.
        </p>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 mb-10">
          {REPORTES.map((r) => (
            <button
              key={r.id}
              onClick={() => onSelectReporte(r.id)}
              className="text-left ipqc-card px-[18px] py-[18px] font-sans hover:border-french transition-colors"
            >
              <span className="ipqc-badge bg-wheat text-heading mb-2.5 inline-block">
                {r.codigo}
              </span>
              <p className="mt-2 mb-0.5 text-[15px] font-bold text-neutral-800">{r.nombre}</p>
              <p className="m-0 text-[12.5px] text-neutral-500 italic">{r.nombreEs}</p>
              <p className="mt-2.5 mb-0 text-[12.5px] text-neutral-500">{r.descripcion}</p>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-3">
          <p className="text-[15px] font-bold text-heading m-0">Reportes recientes</p>
          {!cargando && pendientes > 0 && (
            <span className="ipqc-badge bg-na-bg text-na-text">
              {pendientes} pendiente{pendientes === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <div className="bg-white border border-powder rounded-card overflow-hidden">
          {cargando && (
            <p className="px-4 py-4 text-[13px] text-neutral-500">Cargando reportes...</p>
          )}
          {!cargando && errorRecientes && (
            <p className="px-4 py-4 text-[13px] text-ng-text">{errorRecientes}</p>
          )}
          {!cargando && !errorRecientes && recientes.length === 0 && (
            <p className="px-4 py-4 text-[13px] text-neutral-500">Aún no hay reportes capturados.</p>
          )}
          {!cargando &&
            !errorRecientes &&
            recientes.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onAbrirReciente(r)}
                className={`w-full flex flex-wrap items-center justify-between gap-2 px-4 sm:px-[18px] py-3 text-left font-sans bg-transparent hover:bg-seashell cursor-pointer transition-colors ${
                  i < recientes.length - 1 ? "border-b border-powder" : ""
                }`}
              >
                <div>
                  <p className="m-0 text-[13.5px] text-neutral-800 uppercase">
                    {r.tipo} · {r.linea} · {r.modelo} · {r.turno}
                  </p>
                  <p className="mt-0.5 mb-0 text-[11.5px] text-neutral-500">{r.fecha}</p>
                </div>
                <EstadoBadge estado={r.estado} />
              </button>
            ))}
        </div>
      </main>
    </div>
  );
}
