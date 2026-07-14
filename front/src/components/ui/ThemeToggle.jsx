import React from "react";
import useTheme from "../../theme/useTheme";

const CLASES_VARIANTE = {
  onbar: "ipqc-btn-onbar",
  standalone: "ipqc-btn-secondary",
};

/**
 * Botón para alternar entre modo claro y oscuro.
 *
 * Props:
 *  - variante: "onbar" (por defecto, para usarse sobre AppHeader, fondo
 *    oscuro fijo) | "standalone" (para pantallas sin encabezado, como Login)
 */
export default function ThemeToggle({ variante = "onbar" }) {
  const { tema, alternarTema } = useTheme();
  const esOscuro = tema === "dark";

  return (
    <button
      type="button"
      onClick={alternarTema}
      className={`${CLASES_VARIANTE[variante]} !px-2.5 !py-2 flex items-center justify-center`}
      title={esOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-label={esOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      {esOscuro ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 1020.354 15.354z" />
        </svg>
      )}
    </button>
  );
}
