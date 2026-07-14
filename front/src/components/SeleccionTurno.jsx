import React from "react";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const TURNOS = ["Matutino", "Vespertino", "Nocturno"];

function sugerirTurno() {
  const hora = new Date().getHours();
  if (hora < 14) return "Matutino";
  if (hora < 22) return "Vespertino";
  return "Nocturno";
}

/**
 * Paso 3 de la captura: elegir el turno de la auditoría.
 *
 * Props:
 *  - linea, modelo: selecciones previas, mostradas como referencia
 *  - onSeleccionar(turno): se invoca al elegir un turno
 *  - onVolver(): regresa a la selección de modelo
 */
export default function SeleccionTurno({ linea, modelo, onSeleccionar, onVolver }) {
  const sugerido = sugerirTurno();

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="In Process Quality Control" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <p className="text-[15px] font-bold text-heading mb-1">Selecciona el turno</p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Línea: <b>{linea?.clave}</b> · Modelo: <b>{modelo?.clave}</b>
        </p>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
          {TURNOS.map((turno) => (
            <button
              key={turno}
              onClick={() => onSeleccionar(turno)}
              className="text-left ipqc-card px-[18px] py-[18px] font-sans hover:border-french transition-colors"
            >
              <p className="mt-0 mb-1 text-[15px] font-bold text-neutral-800">{turno}</p>
              {turno === sugerido && (
                <span className="ipqc-badge bg-wheat text-heading inline-block">
                  Sugerido
                </span>
              )}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
