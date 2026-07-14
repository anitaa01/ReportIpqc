import { useEffect, useState } from "react";

const STORAGE_KEY = "ipqc-theme";

function temaGuardado() {
  const guardado = localStorage.getItem(STORAGE_KEY);
  if (guardado === "dark" || guardado === "light") return guardado;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Hook de modo claro/oscuro. Aplica la clase "dark" en <html> (de donde
 * cuelgan todas las variables de color en index.css) y persiste la
 * preferencia del usuario en localStorage.
 */
export default function useTheme() {
  const [tema, setTema] = useState(temaGuardado);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", tema === "dark");
    localStorage.setItem(STORAGE_KEY, tema);
  }, [tema]);

  function alternarTema() {
    setTema((t) => (t === "dark" ? "light" : "dark"));
  }

  return { tema, alternarTema };
}
