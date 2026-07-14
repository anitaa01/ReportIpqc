// Paleta definida para el sistema IPQC — azul, sobria, alto contraste.
// Se conserva un juego para modo claro y otro para modo oscuro; en la app
// ambos se aplican automáticamente vía variables CSS en index.css (la
// clase "dark" en <html> alterna entre uno y otro).
//
// La fuente de verdad para los componentes en React es index.css
// (bloque @theme y .dark). Este archivo se conserva como referencia en
// valores hexadecimales, útil para contextos fuera de Tailwind (por
// ejemplo, la exportación a Excel o el documento de reporte académico).

export const colorsLight = {
  background: "#EEF3FA", // fondo principal
  surface: "#FFFFFF",    // tarjetas y formularios
  border: "#D6E1EC",     // bordes y divisores
  primary: "#2B57B0",    // botones y acciones primarias
  primaryDark: "#1E3F86", // hover/active de primary
  accentBar: "#142545",  // barra de encabezado (fija en ambos temas)
  heading: "#1E3A66",    // títulos y texto destacado
  highlight: "#E1EBFA",  // uso puntual (badges, detalles)

  textPrimary: "#1E293B",
  textSecondary: "#64748B",
  textOnDark: "#F4F8FF",

  status: {
    ok: { bg: "#E7F4E5", text: "#2E6B2E" },
    ng: { bg: "#FCEAEA", text: "#B23B3B" },
    na: { bg: "#E9EFF6", text: "#57697F" },
  },
};

export const colorsDark = {
  background: "#0A1220",
  surface: "#131F33",
  border: "#29394F",
  primary: "#6396F2",
  primaryDark: "#82AEFA",
  accentBar: "#142545",
  heading: "#9CC0F5",
  highlight: "#1C2E4D",

  textPrimary: "#E7EDF6",
  textSecondary: "#8593A8",
  textOnDark: "#F4F8FF",

  status: {
    ok: { bg: "#173622", text: "#7FDB92" },
    ng: { bg: "#3A1C1C", text: "#F1A3A3" },
    na: { bg: "#1B2738", text: "#A6B6C9" },
  },
};

export const colors = colorsLight;

export default colors;
