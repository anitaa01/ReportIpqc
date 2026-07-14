import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import FormularioLPR from "./FormularioLPR";
import FormularioCM from "./FormularioCM";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

/**
 * Carga un reporte existente (LPR o CM) a partir de la selección hecha en
 * "Reportes recientes" y monta el formulario correspondiente ya precargado,
 * en modo edición (fecha/hora fijas, con opción de guardar cambios o eliminar).
 *
 * Props:
 *  - usuario: usuario autenticado
 *  - reporteId, tipoId: identifican el reporte ("lpr" | "cm_ipqc" | "cm_oqa")
 *  - onVolver(): regresa a Home sin cambios
 *  - onGuardado(): se invoca tras guardar o eliminar el reporte
 */
export default function AbrirReporte({ usuario, reporteId, tipoId, onVolver, onGuardado }) {
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState("");

  const tipoCM = tipoId === "cm_oqa" ? "oqa" : "ipqc";
  const rutaDetalle =
    tipoId === "lpr" ? `/reportes/lpr/${reporteId}` : `/reportes/cm/${tipoCM}/${reporteId}`;

  useEffect(() => {
    let activo = true;

    apiFetch(rutaDetalle)
      .then((data) => {
        if (activo) setReporte(data);
      })
      .catch((err) => {
        if (activo) setError(err.message || "No se pudo cargar el reporte.");
      });

    return () => {
      activo = false;
    };
  }, [rutaDetalle]);

  if (error) {
    return (
      <div className="min-h-screen bg-seashell font-sans">
        <AppHeader subtitulo="In Process Quality Control" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <BackButton onClick={onVolver} />
          <p className="text-ng-text text-[13px]">{error}</p>
        </main>
      </div>
    );
  }

  if (!reporte) {
    return (
      <div className="min-h-screen bg-seashell font-sans">
        <AppHeader subtitulo="In Process Quality Control" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <p className="text-[13px] text-neutral-500">Cargando reporte...</p>
        </main>
      </div>
    );
  }

  if (tipoId === "lpr") {
    return (
      <FormularioLPR
        usuario={usuario}
        linea={reporte.linea}
        modelo={reporte.modelo}
        turno={reporte.turno}
        reporteId={reporte.id}
        onVolver={onVolver}
        onGuardado={onGuardado}
      />
    );
  }

  return (
    <FormularioCM
      tipo={tipoCM}
      usuario={usuario}
      linea={reporte.linea}
      modelo={reporte.modelo}
      turno={reporte.turno}
      reporteId={reporte.id}
      onVolver={onVolver}
      onGuardado={onGuardado}
    />
  );
}
