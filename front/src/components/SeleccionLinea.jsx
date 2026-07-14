import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

/**
 * Paso 1 de la captura: elegir la línea de producción a auditar.
 *
 * Props:
 *  - onSeleccionar(linea): se invoca al elegir una línea
 *  - onVolver(): regresa a la pantalla anterior (Home)
 */
export default function SeleccionLinea({ onSeleccionar, onVolver }) {
  const [lineas, setLineas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarLineas() {
      try {
        const data = await apiFetch("/lineas");
        if (activo) setLineas(data);
      } catch (err) {
        if (activo) setError(err.message || "No se pudieron cargar las líneas.");
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarLineas();
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="In Process Quality Control" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <p className="text-[15px] font-bold text-heading mb-1">Selecciona la línea</p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Elige la línea de producción que vas a auditar.
        </p>

        {cargando && <p className="text-[13px] text-neutral-500">Cargando líneas...</p>}
        {error && <p className="text-ng-text text-[13px]">{error}</p>}

        {!cargando && !error && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
            {lineas.map((linea) => (
              <button
                key={linea.id}
                onClick={() => onSeleccionar(linea)}
                className="text-left ipqc-card px-[18px] py-[18px] font-sans hover:border-french transition-colors"
              >
                <p className="mt-0 mb-1 text-[15px] font-bold text-neutral-800">{linea.clave}</p>
                <p className="m-0 text-[12.5px] text-neutral-500">{linea.nombre}</p>
                <span className="ipqc-badge bg-wheat text-heading mt-2.5 inline-block">
                  {linea.tipo === "corta" ? "Línea corta" : "Línea larga"}
                </span>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
