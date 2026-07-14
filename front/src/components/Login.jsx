import React, { useState } from "react";
import { apiFetch, setToken } from "../api/client";
import ThemeToggle from "./ui/ThemeToggle";


export default function Login({ onLoginSuccess }) {
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!usuario.trim() || !contrasena.trim()) {
      setError("Ingresa tu usuario y contraseña.");
      return;
    }

    setCargando(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ usuario, contrasena }),
      });

      setToken(data.token);
      onLoginSuccess(data.usuario);
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-seashell font-sans px-4">
      <div className="fixed top-3 right-3 sm:top-4 sm:right-4">
        <ThemeToggle variante="standalone" />
      </div>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[340px] ipqc-card px-7 py-8"
      >
        <div className="text-center mb-6">
          <p className="text-heading font-bold text-xl">IPQC</p>
          <p className="text-neutral-500 text-[13px] italic mt-1">
            In Process Quality Control
          </p>
        </div>

        <label className="block text-xs text-neutral-500 mb-1">Usuario</label>
        <input
          className="ipqc-input mb-4"
          type="text"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          placeholder="Número de empleado"
          autoComplete="username"
        />

        <label className="block text-xs text-neutral-500 mb-1">Contraseña</label>
        <input
          className="ipqc-input mb-2"
          type="password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
        />

        {error && (
          <p className="text-ng-text text-[12.5px] mt-1 mb-2">{error}</p>
        )}

        <button
          type="submit"
          className="ipqc-btn-primary w-full mt-3 py-3"
          disabled={cargando}
        >
          {cargando ? "Ingresando..." : "Iniciar sesión"}
        </button>

        <p className="text-center text-[11.5px] text-neutral-500 mt-5">
          Trend Smart CE México, S. de R.L. de C.V.
        </p>
      </form>
    </div>
  );
}
