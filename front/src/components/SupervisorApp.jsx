import React, { useState } from "react";
import ReportesLista from "./ReportesLista";
import VistaReporte from "./VistaReporte";
import AppHeader from "./ui/AppHeader";

/**
 * Módulo del Supervisor: solo puede visualizar los reportes de los
 * inspectores (LPR y CM), sin editarlos ni comentarlos.
 *
 * Props:
 *  - usuario, onLogout()
 */
export default function SupervisorApp({ usuario, onLogout }) {
  const [reporteAbierto, setReporteAbierto] = useState(null);

  if (reporteAbierto) {
    return (
      <VistaReporte
        tipoId={reporteAbierto.tipoId}
        reporteId={reporteAbierto.reporteId}
        permiteComentar={false}
        onVolver={() => setReporteAbierto(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader
        subtitulo="In Process Quality Control"
        usuario={usuario}
        rolLabel="Supervisor"
        onLogout={onLogout}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <p className="text-[15px] font-bold text-heading mb-1">Reportes de inspectores</p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Consulta de solo lectura de los reportes capturados por los inspectores.
        </p>

        <ReportesLista onAbrir={(item) => setReporteAbierto(item)} />
      </main>
    </div>
  );
}
