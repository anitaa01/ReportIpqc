import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const TITULOS = {
  ipqc: { titulo: "Catálogo — IPQC Countermeasures", areaLabel: "Área / Problema" },
  oqa: { titulo: "Catálogo — OQA Countermeasures", areaLabel: "Modelo / Área" },
};

const FORM_VACIO = {
  area: "",
  descripcion: "",
  accion_correctiva: "",
  orden: "",
  modelo_aplica_id: "",
  solo_linea_larga: false,
};

/**
 * Administración del catálogo de puntos de Countermeasures (IPQC u OQA,
 * según prop `tipo`). El Encargado puede agregar, editar o eliminar puntos,
 * y definir a qué modelo (y, en IPQC, tipo de línea) aplica cada uno.
 */
export default function CatalogoCM({ tipo, onVolver }) {
  const info = TITULOS[tipo];
  const campoArea = tipo === "ipqc" ? "area_problema" : "modelo_area";

  const [puntos, setPuntos] = useState([]);
  const [modelos, setModelos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [formulario, setFormulario] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  function cargar() {
    setCargando(true);
    Promise.all([apiFetch(`/puntos-inspeccion/${tipo}`), apiFetch("/modelos")])
      .then(([puntosData, modelosData]) => {
        setPuntos(puntosData);
        setModelos(modelosData);
      })
      .catch((err) => setError(err.message || "No se pudo cargar el catálogo."))
      .finally(() => setCargando(false));
  }

  useEffect(cargar, [tipo]);

  function abrirNuevo() {
    setErrorForm("");
    setFormulario({ modo: "nuevo", ...FORM_VACIO });
  }

  function abrirEditar(punto) {
    setErrorForm("");
    setFormulario({
      modo: "editar",
      puntoId: punto.id,
      area: punto.area,
      descripcion: punto.descripcion,
      accion_correctiva: punto.accion_correctiva,
      orden: punto.orden,
      modelo_aplica_id: punto.modelo_aplica_id || "",
      solo_linea_larga: !!punto.solo_linea_larga,
    });
  }

  function cambiarCampo(campo, valor) {
    setFormulario((prev) => ({ ...prev, [campo]: valor }));
  }

  async function guardar() {
    const { modo, puntoId, area, descripcion, accion_correctiva, orden, modelo_aplica_id, solo_linea_larga } =
      formulario;
    if (!area.trim() || !descripcion.trim() || !accion_correctiva.trim() || !orden) {
      setErrorForm("Área, descripción, acción correctiva y orden son requeridos.");
      return;
    }

    setGuardando(true);
    setErrorForm("");
    try {
      const payload = {
        [campoArea]: area,
        puntos_ins: descripcion,
        accion_correctiva,
        orden: Number(orden),
        modelo_aplica_id: modelo_aplica_id ? Number(modelo_aplica_id) : null,
      };
      if (tipo === "ipqc") {
        payload.solo_linea_larga = solo_linea_larga;
      }

      if (modo === "nuevo") {
        await apiFetch(`/puntos-inspeccion/${tipo}`, { method: "POST", body: JSON.stringify(payload) });
      } else {
        await apiFetch(`/puntos-inspeccion/${tipo}/${puntoId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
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
      await apiFetch(`/puntos-inspeccion/${tipo}/${puntoId}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message || "No se pudo eliminar el punto.");
    }
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo={info.titulo} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <p className="text-[15px] font-bold text-heading m-0">Puntos del catálogo</p>
          <button onClick={abrirNuevo} className="ipqc-btn-secondary text-[12px] px-3 py-1.5">
            + Agregar punto
          </button>
        </div>

        {cargando && <p className="text-[13px] text-neutral-500">Cargando catálogo...</p>}
        {error && <p className="text-ng-text text-[13px]">{error}</p>}

        {!cargando && !error && (
          <div className="ipqc-card overflow-hidden mb-10">
            {puntos.map((punto, i) => (
              <div
                key={punto.id}
                className={`px-4 sm:px-[18px] py-3.5 ${i < puntos.length - 1 ? "border-b border-powder" : ""}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <p className="m-0 text-[13px] font-bold text-neutral-800">{punto.area}</p>
                    <p className="mt-1 mb-0 text-[12.5px] text-neutral-600">{punto.descripcion}</p>
                    <p className="mt-2 mb-0 text-[11.5px] text-neutral-500">
                      {punto.modelo_aplica_id
                        ? `Aplica solo a: ${modelos.find((m) => m.id === punto.modelo_aplica_id)?.clave || punto.modelo_aplica_id}`
                        : "Aplica a todos los modelos"}
                      {tipo === "ipqc" && punto.solo_linea_larga ? " · Solo línea larga" : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => abrirEditar(punto)}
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
              </div>
            ))}
            {puntos.length === 0 && (
              <p className="px-4 sm:px-[18px] py-3 text-[13px] text-neutral-500">Sin puntos en este catálogo.</p>
            )}
          </div>
        )}

        {formulario && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center px-4 z-10">
            <div className="bg-white rounded-card px-6 py-5 w-full max-w-[480px] max-h-[90vh] overflow-y-auto">
              <p className="text-[15px] font-bold text-heading mb-4">
                {formulario.modo === "nuevo" ? "Agregar punto" : "Editar punto"}
              </p>

              <label className="block text-[11px] text-neutral-500 mb-1">{info.areaLabel}</label>
              <input
                className="ipqc-input mb-3"
                value={formulario.area}
                onChange={(e) => cambiarCampo("area", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Puntos de inspección</label>
              <textarea
                className="ipqc-input mb-3"
                rows={3}
                value={formulario.descripcion}
                onChange={(e) => cambiarCampo("descripcion", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Acción correctiva de referencia</label>
              <textarea
                className="ipqc-input mb-3"
                rows={3}
                value={formulario.accion_correctiva}
                onChange={(e) => cambiarCampo("accion_correctiva", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Orden</label>
              <input
                className="ipqc-input mb-3"
                type="number"
                value={formulario.orden}
                onChange={(e) => cambiarCampo("orden", e.target.value)}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">
                Aplica solo a este modelo (opcional)
              </label>
              <select
                className="ipqc-input mb-3"
                value={formulario.modelo_aplica_id}
                onChange={(e) => cambiarCampo("modelo_aplica_id", e.target.value)}
              >
                <option value="">Todos los modelos</option>
                {modelos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.clave} — {m.nombre}
                  </option>
                ))}
              </select>

              {tipo === "ipqc" && (
                <label className="flex items-center gap-2 mb-3 text-[13px] text-neutral-700">
                  <input
                    type="checkbox"
                    checked={formulario.solo_linea_larga}
                    onChange={(e) => cambiarCampo("solo_linea_larga", e.target.checked)}
                  />
                  N/A en líneas cortas (solo aplica en líneas largas)
                </label>
              )}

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
