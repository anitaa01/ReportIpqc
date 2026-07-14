import React, { useState } from "react";
import "./index.css";
import { clearToken } from "./api/client";
import Login from "./components/Login";
import InspectorApp from "./components/InspectorApp";
import EncargadoApp from "./components/EncargadoApp";
import SupervisorApp from "./components/SupervisorApp";

/**
 * Punto de entrada visual del sistema IPQC.
 * Tras iniciar sesión, enruta al módulo correspondiente según el rol del
 * usuario: Inspector (captura reportes), Encargado (administra catálogos,
 * usuarios y revisa/comenta reportes) o Supervisor (solo visualiza reportes).
 */
export default function App() {
  const [usuario, setUsuario] = useState(null);

  function handleLogout() {
    clearToken();
    setUsuario(null);
  }

  if (!usuario) {
    return <Login onLoginSuccess={setUsuario} />;
  }

  if (usuario.rol === "encargado") {
    return <EncargadoApp usuario={usuario} onLogout={handleLogout} />;
  }

  if (usuario.rol === "supervisor") {
    return <SupervisorApp usuario={usuario} onLogout={handleLogout} />;
  }

  return <InspectorApp usuario={usuario} onLogout={handleLogout} />;
}
