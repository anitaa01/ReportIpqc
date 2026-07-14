import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const FORM_VACIO = {
  seccion_id: "",
  numero: "",
  descripcion_es: "",
  descripcion_en: "",
  orden: "",
};

/**
 * Administración del catálogo de puntos del Line Patrol Report (QR2QA14).
 * El Encargado puede agregar, editar o eliminar (desactivar) puntos.
 */
export default function CatalogoLPR({ onVolver }) {
  const [secciones, setSecciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [formulario, setFormulario] = useState(null); // null | { modo, puntoId, ...campos }
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  function cargar() {
    setCargando(true);
    apiFetch("/puntos-inspeccion")
      .then(setSecciones)
      .catch((err) => setError(err.message || "No se pudo cargar el catálogo."))
      .finally(() => setCargando(false));
  }

  useEffect(cargar, []);

  function abrirNuevo(seccionId) {
    setErrorForm("");
    setFormulario({ modo: "nuevo", ...FORM_VACIO, seccion_id: seccionId });
  }

  function abrirEditar(punto, seccionId) {
    setErrorForm("");
    setFormulario({
      modo: "editar",
      puntoId: punto.id,
      seccion_id: seccionId,
      numero: punto.numero,
      descripcion_es: punto.descripcion_es,
      descripcion_en: punto.descripcion_en,
      orden: punto.orden,
    });
  }

  function cambiarCampo(campo, valor) {
    setFormulario((prev) => ({ ...prev, [campo]: valor }));
  }

  async function guardar() {
    const { modo, puntoId, ...campos } = formulario;
    if (!campos.numero.trim() || !campos.descripcion_es.trim() || !campos.descripcion_en.trim() || !campos.orden) {
      setErrorForm("Todos los campos son requeridos.");
      return;
    }

    setGuardando(true);
    setErrorForm("");
    try {
      const payload = { ...campos, orden: Number(campos.orden), seccion_id: Number(campos.seccion_id) };
      if (modo === "nuevo") {
        await apiFetch("/puntos-inspeccion", { method: "POST", body: JSON.stringify(payload) });
      } else {
        await apiFetch(`/puntos-inspeccion/${puntoId}`, { method: "PUT", body: JSON.stringify(payload) });
      }
      setFormulario(null);
      cargar();
    } catch (err) {
      setErrorForm(err.message || "No se pudo guardar el punto.");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(puntoId) {
    if (!window.confirm("¿Eliminar (desactivar) este punto del checklist?")) return;
    try {
      await apiFetch(`/puntos-inspeccion/${puntoId}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message || "No se pudo eliminar el punto.");
    }
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="Catálogo — Line Patrol Report" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        {cargando && <p className="text-[13px] text-neutral-500">Cargando catálogo...</p>}
        {error && <p className="text-ng-text text-[13px]">{error}</p>}

        {!cargando &&
          !error &&
          secciones.map((seccion) => (
            <div key={seccion.seccion_id} className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <p className="text-[14px] font-bold text-heading m-0">{seccion.seccion_es}</p>
                <button
                  onClick={() => abrirNuevo(seccion.seccion_id)}
                  className="ipqc-btn-secondary text-[12px] px-3 py-1.5"
                >
                  + Agregar punto
                </button>
              </div>
              <div className="ipqc-card overflow-hidden">
                {seccion.puntos.map((punto, i) => (
                  <div
                    key={punto.id}
                    className={`flex flex-wrap items-start justify-between gap-3 px-4 sm:px-[18px] py-3 ${
                      i < seccion.puntos.length - 1 ? "border-b border-powder" : ""
                    }`}
                  >
                    <p className="m-0 text-[13px] text-neutral-800 flex-1 min-w-[200px]">
                      <b>{punto.numero}</b> — {punto.descripcion_es}
                    </p>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => abrirEditar(punto, seccion.seccion_id)}
                        className="ipqc-btn-secondary text-[12px] px-3 py-1.5"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminar(punto.id)}
                        className="ipqc-btn-danger text-[12px] px-3 py-1.5"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
                {seccion.puntos.length === 0 && (
                  <p className="px-4 sm:px-[18px] py-3 text-[13px] text-neutral-500">Sin puntos en esta sección.</p>
                )}
              </div>
            </div>
          ))}

        {formulario && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center px-4 z-10">
            <div className="bg-white rounded-card px-6 py-5 w-full max-w-[480px] max-h-[90vh] overflow-y-auto">
              <p className="text-[15px] font-bold text-heading mb-4">
                {formulario.modo === "nuevo" ? "Agregar punto" : "Editar punto"}
              </p>

              <label className="block text-[11px] text-neutral-500 mb-1">Número (ej. 1.2)</label>
              <input
                className="ipqc-input mb-3"
                value={formulario.numero}
                onChange={(e) => cambiarCampo("numero", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Descripción (español)</label>
              <textarea
                className="ipqc-input mb-3"
                rows={3}
                value={formulario.descripcion_es}
                onChange={(e) => cambiarCampo("descripcion_es", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Descripción (inglés)</label>
              <textarea
                className="ipqc-input mb-3"
                rows={3}
                value={formulario.descripcion_en}
                onChange={(e) => cambiarCampo("descripcion_en", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Orden dentro de la sección</label>
              <input
                className="ipqc-input mb-3"
                type="number"
                value={formulario.orden}
                onChange={(e) => cambiarCampo("orden", e.target.value)}
              />

              {errorForm && <p className="text-ng-text text-[12.5px] mb-3">{errorForm}</p>}

              <div className="flex gap-3">
                <button onClick={guardar} disabled={guardando} className="ipqc-btn-primary flex-1">
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
                <button onClick={() => setFormulario(null)} className="ipqc-btn-secondary">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
