import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const TITULOS = {
  lpr: "Line Patrol Report · QR2QA14",
  cm_ipqc: "IPQC Countermeasures · QR2QA39-IPQC",
  cm_oqa: "OQA Countermeasures · QR2QA39-OQA",
};

const RESULTADO_CLASES = {
  OK: "bg-ok-bg text-ok-text",
  NG: "bg-ng-bg text-ng-text",
  "N/A": "bg-na-bg text-na-text",
};

function fechaLegible(iso) {
  if (!iso) return "—";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Vista de solo lectura de un reporte (LPR o CM), con hilo de comentarios.
 * Usada por Encargado (puede comentar) y Supervisor (solo ver).
 *
 * Props:
 *  - tipoId: "lpr" | "cm_ipqc" | "cm_oqa"
 *  - reporteId
 *  - permiteComentar: bool — si se muestra el cuadro para agregar comentario
 *  - onVolver()
 */
export default function VistaReporte({ tipoId, reporteId, permiteComentar, onVolver }) {
  const [reporte, setReporte] = useState(null);
  const [puntosPorId, setPuntosPorId] = useState({});
  const [comentarios, setComentarios] = useState([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const tipoCM = tipoId === "cm_oqa" ? "oqa" : "ipqc";
  const rutaDetalle =
    tipoId === "lpr" ? `/reportes/lpr/${reporteId}` : `/reportes/cm/${tipoCM}/${reporteId}`;
  const rutaComentarios =
    tipoId === "lpr"
      ? `/reportes/lpr/${reporteId}/comentarios`
      : `/reportes/cm/${reporteId}/comentarios`;

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const promesas = [apiFetch(rutaDetalle), apiFetch(rutaComentarios)];
        if (tipoId === "lpr") {
          promesas.push(apiFetch("/puntos-inspeccion"));
        }
        const [reporteData, comentariosData, catalogo] = await Promise.all(promesas);
        if (!activo) return;

        if (catalogo) {
          const mapa = {};
          for (const seccion of catalogo) {
            for (const punto of seccion.puntos) {
              mapa[punto.id] = punto;
            }
          }
          setPuntosPorId(mapa);
        }

        setReporte(reporteData);
        setComentarios(comentariosData);
      } catch (err) {
        if (activo) setError(err.message || "No se pudo cargar el reporte.");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargar();
    return () => {
      activo = false;
    };
  }, [rutaDetalle, rutaComentarios, tipoId]);

  async function handleComentar() {
    if (!nuevoComentario.trim()) return;
    setEnviando(true);
    setError("");
    try {
      const creado = await apiFetch(rutaComentarios, {
        method: "POST",
        body: JSON.stringify({ texto: nuevoComentario.trim() }),
      });
      setComentarios((prev) => [...prev, creado]);
      setNuevoComentario("");
    } catch (err) {
      setError(err.message || "No se pudo enviar el comentario.");
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-seashell font-sans">
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-[13px] text-neutral-500">Cargando reporte...</p>
        </main>
      </div>
    );
  }

  if (error && !reporte) {
    return (
      <div className="min-h-screen bg-seashell font-sans">
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <BackButton onClick={onVolver} />
          <p className="text-ng-text text-[13px]">{error}</p>
        </main>
      </div>
    );
  }

  const esLPR = tipoId === "lpr";
  const items = reporte.items || [];

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo={`${TITULOS[tipoId]} · Solo lectura`} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <div className="ipqc-card px-4 sm:px-5 py-4 mb-6">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Fecha</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0">
                {fechaLegible(reporte.fecha)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Inspector IPQC</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.inspector_ipqc}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Línea</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.linea?.clave}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Modelo</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.modelo?.clave}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Turno</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{reporte.turno}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Hora</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0">{reporte.hora}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">W.O.</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{reporte.wo}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">
                {esLPR ? "Cantidad / Target" : "Cantidad"}
              </p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0">
                {esLPR ? reporte.cantidad_target : reporte.cantidad}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Modelo TPV</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{reporte.modelo_tpv}</p>
            </div>
            {esLPR && (
              <div>
                <p className="text-[11px] text-neutral-500 m-0">Cliente</p>
                <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                  {reporte.cliente}
                </p>
              </div>
            )}
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Responsable de línea</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.responsable_linea}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[15px] font-bold text-heading mb-3">
          {esLPR ? "Puntos de inspección" : "Hallazgos"}
        </p>

        <div className="ipqc-card overflow-hidden mb-6">
          {items.length === 0 && (
            <p className="px-4 py-4 text-[13px] text-neutral-500">
              Este reporte todavía no tiene puntos contestados.
            </p>
          )}
          {items.map((item, i) => {
            const punto = esLPR ? puntosPorId[item.punto_id] : null;
            return (
              <div
                key={item.id || item.punto_id || i}
                className={`px-4 sm:px-[18px] py-3.5 ${
                  i < items.length - 1 ? "border-b border-powder" : ""
                }`}
              >
                <p className="m-0 text-[13px] text-neutral-800 uppercase">
                  {esLPR ? (
                    <>
                      <b>{item.numero}</b> — {punto?.descripcion_es || ""}
                    </>
                  ) : (
                    <b>{item.area_modelo}</b>
                  )}
                </p>
                {!esLPR && (
                  <p className="mt-1 mb-0 text-[12.5px] text-neutral-600 uppercase">
                    {item.puntos_inspeccion}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  <span className={`ipqc-badge ${RESULTADO_CLASES[item.resultado] || ""}`}>
                    {item.resultado}
                  </span>
                  {item.observaciones && (
                    <span className="text-[12px] text-neutral-500 italic uppercase">
                      {item.observaciones}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="ipqc-card px-4 sm:px-5 py-4 mb-6">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Auditor</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.auditor || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">PD</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.pd_produccion || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Revisado por</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {reporte.revisado_por || "—"}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[15px] font-bold text-heading mb-3">Comentarios</p>
        <div className="ipqc-card px-4 sm:px-5 py-4 mb-10">
          {comentarios.length === 0 && (
            <p className="text-[13px] text-neutral-500 m-0">Sin comentarios todavía.</p>
          )}
          {comentarios.map((c) => (
            <div key={c.id} className="mb-3 pb-3 border-b border-powder last:border-0 last:mb-0 last:pb-0">
              <p className="m-0 text-[13px] text-neutral-800 uppercase">{c.texto}</p>
              <p className="mt-1 mb-0 text-[11px] text-neutral-500">
                {c.autor} · {new Date(c.creado_en).toLocaleString("es-MX")}
              </p>
            </div>
          ))}

          {permiteComentar && (
            <div className="mt-4">
              <textarea
                className="ipqc-input ipqc-input-upper mb-2"
                rows={2}
                placeholder="ESCRIBE UN COMENTARIO PARA EL INSPECTOR..."
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value.toUpperCase())}
              />
              {error && <p className="text-ng-text text-[12.5px] mb-2">{error}</p>}
              <button
                onClick={handleComentar}
                disabled={enviando || !nuevoComentario.trim()}
                className="ipqc-btn-primary"
              >
                {enviando ? "Enviando..." : "Comentar"}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
