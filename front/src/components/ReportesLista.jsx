import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";

const NOMBRES_TIPO = {
  LPR: "Line Patrol Report",
  IPQC: "IPQC Countermeasures",
  OQA: "OQA Countermeasures",
};

const TIPO_ID = {
  LPR: "lpr",
  IPQC: "cm_ipqc",
  OQA: "cm_oqa",
};

const ESTADO_CLASES = {
  borrador: { clases: "bg-na-bg text-na-text", label: "Pendiente" },
  guardado: { clases: "bg-ok-bg text-ok-text", label: "Completo" },
  exportado: { clases: "bg-ok-bg text-ok-text", label: "Completo" },
};

/**
 * Lista de todos los reportes de los inspectores (LPR + CM), para Encargado
 * y Supervisor. Al hacer clic en uno se abre la vista de solo lectura.
 *
 * Props:
 *  - onAbrir({ tipoId, reporteId })
 */
export default function ReportesLista({ onAbrir }) {
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    apiFetch("/admin/reportes")
      .then((data) => {
        if (activo) setReportes(data);
      })
      .catch((err) => {
        if (activo) setError(err.message || "No se pudieron cargar los reportes.");
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div>
      {cargando && <p className="px-4 py-4 text-[13px] text-neutral-500">Cargando reportes...</p>}
      {!cargando && error && <p className="px-4 py-4 text-[13px] text-ng-text">{error}</p>}
      {!cargando && !error && reportes.length === 0 && (
        <p className="px-4 py-4 text-[13px] text-neutral-500">No hay reportes capturados.</p>
      )}
      {!cargando && !error && reportes.length > 0 && (
        <div className="ipqc-card overflow-hidden">
          {reportes.map((r, i) => {
            const estado = ESTADO_CLASES[r.estado] || ESTADO_CLASES.borrador;
            return (
              <button
                key={`${r.tipo}-${r.id}`}
                type="button"
                onClick={() => onAbrir({ tipoId: TIPO_ID[r.tipo], reporteId: r.id })}
                className={`w-full flex flex-wrap items-center justify-between gap-2 px-4 sm:px-[18px] py-3 text-left font-sans bg-transparent hover:bg-seashell cursor-pointer transition-colors ${
                  i < reportes.length - 1 ? "border-b border-powder" : ""
                }`}
              >
                <div>
                  <p className="m-0 text-[13.5px] text-neutral-800 uppercase">
                    {NOMBRES_TIPO[r.tipo]} · {r.linea} · {r.modelo} · {r.turno}
                  </p>
                  <p className="mt-0.5 mb-0 text-[11.5px] text-neutral-500">
                    {r.fecha} · {r.inspector_ipqc}
                  </p>
                </div>
                <span className={`ipqc-badge ${estado.clases}`}>{estado.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
