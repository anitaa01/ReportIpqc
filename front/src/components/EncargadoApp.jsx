import React, { useState } from "react";
import CatalogoLPR from "./CatalogoLPR";
import CatalogoCM from "./CatalogoCM";
import UsuariosEncargado from "./UsuariosEncargado";
import ReportesLista from "./ReportesLista";
import VistaReporte from "./VistaReporte";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const SECCIONES = [
  {
    id: "reportes",
    nombre: "Reportes de inspectores",
    descripcion: "Ver los reportes capturados y dejar comentarios cuando haya un error.",
  },
  {
    id: "catalogo_lpr",
    nombre: "Catálogo — Line Patrol Report",
    descripcion: "Agregar, editar o eliminar puntos del checklist QR2QA14.",
  },
  {
    id: "catalogo_ipqc",
    nombre: "Catálogo — IPQC Countermeasures",
    descripcion: "Agregar, editar o eliminar puntos del checklist QR2QA39-IPQC.",
  },
  {
    id: "catalogo_oqa",
    nombre: "Catálogo — OQA Countermeasures",
    descripcion: "Agregar, editar o eliminar puntos del checklist QR2QA39-OQA.",
  },
  {
    id: "usuarios",
    nombre: "Usuarios",
    descripcion: "Agregar supervisores e inspectores, o desactivar cuentas existentes.",
  },
];

/**
 * Módulo del Encargado: administra los catálogos de puntos (LPR/IPQC/OQA),
 * los usuarios (supervisores e inspectores), y revisa los reportes de los
 * inspectores dejando comentarios cuando encuentra un error (sin editarlos).
 *
 * Props:
 *  - usuario, onLogout()
 */
export default function EncargadoApp({ usuario, onLogout }) {
  const [seccion, setSeccion] = useState(null);
  const [reporteAbierto, setReporteAbierto] = useState(null);

  if (reporteAbierto) {
    return (
      <VistaReporte
        tipoId={reporteAbierto.tipoId}
        reporteId={reporteAbierto.reporteId}
        permiteComentar
        onVolver={() => setReporteAbierto(null)}
      />
    );
  }

  if (seccion === "catalogo_lpr") {
    return <CatalogoLPR onVolver={() => setSeccion(null)} />;
  }
  if (seccion === "catalogo_ipqc") {
    return <CatalogoCM tipo="ipqc" onVolver={() => setSeccion(null)} />;
  }
  if (seccion === "catalogo_oqa") {
    return <CatalogoCM tipo="oqa" onVolver={() => setSeccion(null)} />;
  }
  if (seccion === "usuarios") {
    return <UsuariosEncargado onVolver={() => setSeccion(null)} />;
  }
  if (seccion === "reportes") {
    return (
      <div className="min-h-screen bg-seashell font-sans">
        <AppHeader subtitulo="Reportes de inspectores" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <BackButton onClick={() => setSeccion(null)} />
          <ReportesLista onAbrir={(item) => setReporteAbierto(item)} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader
        subtitulo="In Process Quality Control"
        usuario={usuario}
        rolLabel="Encargado"
        onLogout={onLogout}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <p className="text-[15px] font-bold text-heading mb-1">Panel del Encargado</p>
        <p className="text-[13px] text-neutral-500 mt-0 mb-5">
          Administra los catálogos de checklist, los usuarios y revisa los reportes de los inspectores.
        </p>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {SECCIONES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSeccion(s.id)}
              className="text-left ipqc-card px-[18px] py-[18px] font-sans hover:border-french transition-colors"
            >
              <p className="mt-0 mb-1 text-[15px] font-bold text-neutral-800">{s.nombre}</p>
              <p className="m-0 text-[12.5px] text-neutral-500">{s.descripcion}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
