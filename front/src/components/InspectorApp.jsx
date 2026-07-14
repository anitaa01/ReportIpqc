import React, { useState } from "react";
import Home from "./Home";
import SeleccionLinea from "./SeleccionLinea";
import SeleccionModelo from "./SeleccionModelo";
import SeleccionTurno from "./SeleccionTurno";
import FormularioLPR from "./FormularioLPR";
import FormularioCM from "./FormularioCM";
import AbrirReporte from "./AbrirReporte";

/**
 * Flujo completo del rol Inspector: Home -> (Línea -> Modelo -> Turno ->
 * Formulario) para capturar un reporte nuevo, o abrir uno existente desde
 * "Reportes recientes" para verlo/editarlo/eliminarlo.
 *
 * Props:
 *  - usuario: usuario autenticado (rol inspector)
 *  - onLogout()
 */
export default function InspectorApp({ usuario, onLogout }) {
  const [reporteActivo, setReporteActivo] = useState(null);
  const [linea, setLinea] = useState(null);
  const [modelo, setModelo] = useState(null);
  const [turno, setTurno] = useState(null);
  const [reporteAbierto, setReporteAbierto] = useState(null);

  function handleReporteGuardado() {
    setReporteActivo(null);
    setLinea(null);
    setModelo(null);
    setTurno(null);
    setReporteAbierto(null);
  }

  if (reporteAbierto) {
    return (
      <AbrirReporte
        usuario={usuario}
        reporteId={reporteAbierto.reporte_id}
        tipoId={reporteAbierto.tipo_id}
        onVolver={() => setReporteAbierto(null)}
        onGuardado={handleReporteGuardado}
      />
    );
  }

  if (!reporteActivo) {
    return (
      <Home
        usuario={usuario}
        onSelectReporte={(id) => setReporteActivo(id)}
        onAbrirReciente={(item) => setReporteAbierto(item)}
        onLogout={onLogout}
      />
    );
  }

  if (!linea) {
    return (
      <SeleccionLinea
        onSeleccionar={(l) => setLinea(l)}
        onVolver={() => setReporteActivo(null)}
      />
    );
  }

  if (!modelo) {
    return (
      <SeleccionModelo
        linea={linea}
        onSeleccionar={(m) => setModelo(m)}
        onVolver={() => setLinea(null)}
      />
    );
  }

  if (!turno) {
    return (
      <SeleccionTurno
        linea={linea}
        modelo={modelo}
        onSeleccionar={(t) => setTurno(t)}
        onVolver={() => setModelo(null)}
      />
    );
  }

  if (reporteActivo === "lpr") {
    return (
      <FormularioLPR
        usuario={usuario}
        linea={linea}
        modelo={modelo}
        turno={turno}
        onVolver={() => setTurno(null)}
        onGuardado={handleReporteGuardado}
      />
    );
  }

  return (
    <FormularioCM
      tipo={reporteActivo === "cm_oqa" ? "oqa" : "ipqc"}
      usuario={usuario}
      linea={linea}
      modelo={modelo}
      turno={turno}
      onVolver={() => setTurno(null)}
      onGuardado={handleReporteGuardado}
    />
  );
}
