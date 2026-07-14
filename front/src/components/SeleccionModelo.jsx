import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

/**
 * Paso 2 de la captura: elegir el modelo que se está corriendo en la línea
 * ya seleccionada.
 *
 * Props:
 *  - linea: línea elegida en el paso anterior
 *  - onSeleccionar(modelo): se invoca al elegir un modelo
 *  - onVolver(): regresa a la selección de línea
 */
export default function SeleccionModelo({ linea, onSeleccionar, onVolver }) {
  const [modelos, setModelos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarModelos() {
      try {
        const data = await apiFetch("/modelos");
        if (activo) setModelos(data);
      } catch (err) {
        if (activo) setError(err.message || "No se pudieron cargar los modelos.");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarModelos();
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="In Process Quality Control" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <p className="text-[15px] font-bold text-heading mb-1">Selecciona el modelo</p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Línea: <b>{linea?.clave}</b> 
        </p>

        {cargando && <p className="text-[13px] text-neutral-500">Cargando modelos...</p>}
        {error && <p className="text-ng-text text-[13px]">{error}</p>}

        {!cargando && !error && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
            {modelos.map((modelo) => (
              <button
                key={modelo.id}
                onClick={() => onSeleccionar(modelo)}
                className="text-left ipqc-card px-[18px] py-[18px] font-sans hover:border-french transition-colors"
              >
                <p className="mt-0 mb-1 text-[15px] font-bold text-neutral-800">{modelo.clave}</p>
                <p className="m-0 text-[12.5px] text-neutral-500">{modelo.nombre}</p>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
