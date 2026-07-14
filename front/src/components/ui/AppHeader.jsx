import React from "react";
import ThemeToggle from "./ThemeToggle";

/**
 * Encabezado compartido por todas las pantallas del sistema. Centraliza el
 * estilo de la barra superior (fondo fijo, independiente del tema) y el
 * selector de modo claro/oscuro, y se adapta a pantallas angostas
 * (celular) apilando los bloques en vez de recortarlos.
 *
 * Props:
 *  - subtitulo: texto bajo "IPQC" (nombre del módulo o del reporte)
 *  - usuario: { nombre, rol } opcional, se muestra a la derecha
 *  - rolLabel: etiqueta de rol a mostrar (si no, usa usuario.rol)
 *  - onLogout: si se define, muestra el botón "Cerrar sesión"
 */
export default function AppHeader({ subtitulo, usuario, rolLabel, onLogout }) {
  return (
    <header className="bg-midnight px-4 sm:px-8 py-3.5 sm:py-4">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-frost font-bold text-base m-0 tracking-wide">IPQC</p>
          {subtitulo && (
            <p className="text-frost-muted text-xs italic m-0 truncate">{subtitulo}</p>
          )}
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          {usuario && (
            <div className="text-right">
              <p className="text-frost text-[13px] font-bold m-0">
                {usuario.nombre || "Usuario"}
              </p>
              <p className="text-frost-muted text-[11.5px] m-0">
                {rolLabel || usuario.rol}
              </p>
            </div>
          )}
          <ThemeToggle />
          {onLogout && (
            <button type="button" onClick={onLogout} className="ipqc-btn-onbar">
              Cerrar sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
