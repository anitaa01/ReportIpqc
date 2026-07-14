import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const CAMPOS_ENCABEZADO = [
  { campo: "hora", label: "Hora", tipo: "time" },
  { campo: "wo", label: "W.O.", tipo: "text" },
  { campo: "cantidad_target", label: "Cantidad / Target", tipo: "number" },
  { campo: "modelo_tpv", label: "Modelo TPV", tipo: "text" },
  { campo: "responsable_linea", label: "Responsable de línea", tipo: "text" },
];

function fechaHoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function fechaLegible(iso) {
  const fecha = iso ? new Date(`${iso}T00:00:00`) : new Date();
  return fecha.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/**
 * Formulario de captura del Line Patrol Report (QR2QA14).
 *
 * Carga los puntos de inspección (agrupados por sección) y resuelve
 * automáticamente los puntos N/A según las reglas del modelo/línea elegidos.
 *
 * Si se recibe reporteId, el formulario se precarga con ese reporte existente
 * (fecha y hora quedan fijas, no editables) y "Guardar" actualiza en vez de crear.
 *
 * Props:
 *  - usuario, linea, modelo, turno: contexto ya elegido en los pasos previos
 *  - reporteId: opcional, id del reporte a editar
 *  - onVolver(): regresa a la selección de turno (o a Home si es edición)
 *  - onGuardado(): se invoca tras guardar o eliminar el reporte exitosamente
 */
export default function FormularioLPR({
  usuario,
  linea,
  modelo,
  turno,
  reporteId,
  onVolver,
  onGuardado,
}) {
  const modoEdicion = !!reporteId;

  const [secciones, setSecciones] = useState([]);
  const [items, setItems] = useState({});
  const [encabezado, setEncabezado] = useState({
    hora: "",
    wo: "",
    cantidad_target: "",
    modelo_tpv: "",
    responsable_linea: "",
    revisado_por: "",
  });
  const [fechaReporte, setFechaReporte] = useState(fechaHoyISO());
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorGuardado, setErrorGuardado] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const [puntosData, reglasData] = await Promise.all([
          apiFetch("/puntos-inspeccion"),
          apiFetch(`/reglas-na/resolver?modelo_id=${modelo.id}&linea_id=${linea.id}`),
        ]);

        if (!activo) return;

        const puntosNA = new Set(reglasData.puntos_na);
        const itemsIniciales = {};
        for (const seccion of puntosData) {
          for (const punto of seccion.puntos) {
            const esNA = puntosNA.has(punto.id);
            itemsIniciales[punto.id] = {
              resultado: esNA ? "N/A" : "",
              observaciones: esNA ? "No aplica para este modelo/línea" : "",
              aplicado_auto: esNA,
            };
          }
        }

        if (reporteId) {
          const reporte = await apiFetch(`/reportes/lpr/${reporteId}`);
          if (!activo) return;

          setFechaReporte(reporte.fecha);
          setEncabezado({
            hora: reporte.hora || "",
            wo: reporte.wo || "",
            cantidad_target: reporte.cantidad_target ?? "",
            modelo_tpv: reporte.modelo_tpv || "",
            responsable_linea: reporte.responsable_linea || "",
            revisado_por: reporte.revisado_por || "",
          });

          for (const item of reporte.items) {
            if (!itemsIniciales[item.punto_id]) continue;
            if (itemsIniciales[item.punto_id].aplicado_auto) continue;
            itemsIniciales[item.punto_id] = {
              resultado: item.resultado,
              observaciones: item.observaciones || "",
              aplicado_auto: false,
            };
          }
        }

        setSecciones(puntosData);
        setItems(itemsIniciales);
      } catch (err) {
        if (activo) setErrorCarga(err.message || "No se pudo cargar el checklist.");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargar();
    return () => {
      activo = false;
    };
  }, [linea.id, modelo.id, reporteId]);

  const resumen = useMemo(() => {
    const valores = Object.values(items);
    return {
      ok: valores.filter((v) => v.resultado === "OK").length,
      ng: valores.filter((v) => v.resultado === "NG").length,
      na: valores.filter((v) => v.resultado === "N/A").length,
      total: valores.length,
    };
  }, [items]);

  const camposEditables = modoEdicion
    ? CAMPOS_ENCABEZADO.filter((c) => c.campo !== "hora")
    : CAMPOS_ENCABEZADO;

  function handleEncabezadoChange(campo, valor, esTexto) {
    setEncabezado((prev) => ({ ...prev, [campo]: esTexto ? valor.toUpperCase() : valor }));
  }

  function handleResultadoChange(puntoId, resultado) {
    setItems((prev) => ({
      ...prev,
      [puntoId]: { ...prev[puntoId], resultado },
    }));
  }

  function handleObservacionesChange(puntoId, observaciones) {
    setItems((prev) => ({
      ...prev,
      [puntoId]: { ...prev[puntoId], observaciones: observaciones.toUpperCase() },
    }));
  }

  function validar() {
    for (const campo of camposEditables) {
      if (!String(encabezado[campo.campo]).trim()) {
        return `El campo "${campo.label}" es requerido.`;
      }
    }
    for (const seccion of secciones) {
      for (const punto of seccion.puntos) {
        const item = items[punto.id];
        if (item.aplicado_auto || !item.resultado) continue;
        if (item.resultado === "NG" && !item.observaciones.trim()) {
          return `El punto ${punto.numero} está marcado NG y requiere observaciones.`;
        }
      }
    }
    return null;
  }

  async function handleGuardar() {
    setErrorGuardado("");
    const errorValidacion = validar();
    if (errorValidacion) {
      setErrorGuardado(errorValidacion);
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        linea_id: linea.id,
        modelo_id: modelo.id,
        turno,
        fecha: fechaReporte,
        inspector_ipqc: usuario?.nombre || "",
        modelo_cliente: modelo.clave,
        cliente: modelo.nombre,
        auditor: usuario?.nombre || "",
        pd_produccion: encabezado.responsable_linea,
        ...encabezado,
        cantidad_target: Number(encabezado.cantidad_target),
        items: Object.entries(items)
          .filter(([, item]) => item.resultado)
          .map(([punto_id, item]) => ({
            punto_id: Number(punto_id),
            resultado: item.resultado,
            observaciones: item.observaciones,
            aplicado_auto: item.aplicado_auto,
          })),
      };

      await apiFetch(modoEdicion ? `/reportes/lpr/${reporteId}` : "/reportes/lpr", {
        method: modoEdicion ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      onGuardado();
    } catch (err) {
      setErrorGuardado(err.message || "No se pudo guardar el reporte.");
    } finally {
      setGuardando(false);
    }
  }

  async function handleEliminar() {
    if (!window.confirm("¿Eliminar este reporte? Esta acción no se puede deshacer.")) {
      return;
    }
    setEliminando(true);
    setErrorGuardado("");
    try {
      await apiFetch(`/reportes/lpr/${reporteId}`, { method: "DELETE" });
      onGuardado();
    } catch (err) {
      setErrorGuardado(err.message || "No se pudo eliminar el reporte.");
    } finally {
      setEliminando(false);
    }
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="Line Patrol Report · QR2QA14" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <div className="ipqc-card px-4 sm:px-5 py-4 mb-6">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 mb-4">
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Fecha</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0">
                {fechaLegible(fechaReporte)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Inspector IPQC</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                {usuario?.nombre || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Línea</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{linea.clave}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Modelo</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{modelo.clave}</p>
            </div>
            <div>
              <p className="text-[11px] text-neutral-500 m-0">Turno</p>
              <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">{turno}</p>
            </div>
            {modoEdicion && (
              <div>
                <p className="text-[11px] text-neutral-500 m-0">Hora</p>
                <p className="text-[13.5px] font-bold text-neutral-800 m-0">
                  {encabezado.hora || "—"}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {camposEditables.map((campo) => {
              const angosto = campo.tipo === "time" || campo.tipo === "number";
              return (
                <div key={campo.campo} className={angosto ? "w-[108px] shrink-0" : "flex-1 min-w-[140px]"}>
                  <label className="block text-[11px] text-neutral-500 mb-1">
                    {campo.label}
                  </label>
                  <input
                    className={`ipqc-input ${campo.tipo === "text" ? "ipqc-input-upper" : ""}`}
                    type={campo.tipo}
                    value={encabezado[campo.campo]}
                    onChange={(e) =>
                      handleEncabezadoChange(campo.campo, e.target.value, campo.tipo === "text")
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>

        {cargando && <p className="text-[13px] text-neutral-500">Cargando checklist...</p>}
        {errorCarga && <p className="text-ng-text text-[13px]">{errorCarga}</p>}

        {!cargando && !errorCarga && (
          <>
            <div className="flex gap-3 mb-5">
              <span className="ipqc-badge bg-ok-bg text-ok-text">OK: {resumen.ok}</span>
              <span className="ipqc-badge bg-ng-bg text-ng-text">NG: {resumen.ng}</span>
              <span className="ipqc-badge bg-na-bg text-na-text">N/A: {resumen.na}</span>
              <span className="ipqc-badge bg-wheat text-heading">Total: {resumen.total}</span>
            </div>

            {secciones.map((seccion) => (
              <div key={seccion.seccion_id} className="mb-6">
                <p className="text-[14px] font-bold text-heading mb-2.5">
                  {seccion.seccion_es}
                </p>
                <div className="ipqc-card overflow-hidden">
                  {seccion.puntos.map((punto, i) => {
                    const item = items[punto.id];
                    return (
                      <div
                        key={punto.id}
                        className={`px-4 sm:px-[18px] py-3.5 ${
                          i < seccion.puntos.length - 1 ? "border-b border-powder" : ""
                        }`}
                      >
                        <p className="m-0 text-[13px] text-neutral-800 uppercase">
                          <b>{punto.numero}</b> — {punto.descripcion_es}
                        </p>

                        {item.aplicado_auto ? (
                          <div className="mt-2 flex flex-wrap items-center gap-2.5">
                            <span className="ipqc-badge bg-na-bg text-na-text">
                              N/A · aplica automático
                            </span>
                            <span className="text-[12px] text-neutral-500 italic uppercase">
                              {item.observaciones}
                            </span>
                          </div>
                        ) : (
                          <div className="mt-2.5">
                            <div className="flex gap-2 mb-2">
                              <button
                                type="button"
                                onClick={() => handleResultadoChange(punto.id, "OK")}
                                className={`ipqc-badge cursor-pointer transition-colors ${
                                  item.resultado === "OK"
                                    ? "bg-ok-bg text-ok-text"
                                    : "bg-transparent text-neutral-500 border border-powder"
                                }`}
                              >
                                OK
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResultadoChange(punto.id, "NG")}
                                className={`ipqc-badge cursor-pointer transition-colors ${
                                  item.resultado === "NG"
                                    ? "bg-ng-bg text-ng-text"
                                    : "bg-transparent text-neutral-500 border border-powder"
                                }`}
                              >
                                NG
                              </button>
                            </div>
                            {item.resultado && (
                              <textarea
                                className="ipqc-input ipqc-input-upper"
                                rows={2}
                                placeholder={
                                  item.resultado === "NG"
                                    ? "DESCRIBE EL HALLAZGO..."
                                    : "OBSERVACIONES (OPCIONAL)..."
                                }
                                value={item.observaciones}
                                onChange={(e) =>
                                  handleObservacionesChange(punto.id, e.target.value)
                                }
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="ipqc-card px-4 sm:px-5 py-4 mb-6">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
                <div>
                  <p className="block text-[11px] text-neutral-500 mb-1">Auditor</p>
                  <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                    {usuario?.nombre || "—"}
                  </p>
                </div>
                <div>
                  <p className="block text-[11px] text-neutral-500 mb-1">PD</p>
                  <p className="text-[13.5px] font-bold text-neutral-800 m-0 uppercase">
                    {encabezado.responsable_linea || "—"}
                  </p>
                </div>
                <div>
                  <label className="block text-[11px] text-neutral-500 mb-1">
                    Revisado por
                  </label>
                  <input
                    className="ipqc-input ipqc-input-upper"
                    type="text"
                    value={encabezado.revisado_por}
                    onChange={(e) => handleEncabezadoChange("revisado_por", e.target.value, true)}
                  />
                </div>
              </div>
            </div>

            {errorGuardado && (
              <p className="text-ng-text text-[13px] mb-3">{errorGuardado}</p>
            )}

            <div className="flex gap-3 mb-10">
              <button
                onClick={handleGuardar}
                disabled={guardando || eliminando}
                className="ipqc-btn-primary flex-1 py-3"
              >
                {guardando ? "Guardando..." : modoEdicion ? "Guardar cambios" : "Guardar reporte"}
              </button>
              {modoEdicion && (
                <button
                  onClick={handleEliminar}
                  disabled={guardando || eliminando}
                  className="ipqc-btn-danger"
                >
                  {eliminando ? "Eliminando..." : "Eliminar"}
                </button>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
