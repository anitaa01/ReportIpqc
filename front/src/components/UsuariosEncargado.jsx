import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/client";
import AppHeader from "./ui/AppHeader";
import BackButton from "./ui/BackButton";

const ROL_LABEL = {
  supervisor: "Supervisor",
  encargado: "Encargado",
  inspector: "Inspector",
};

const FORM_VACIO = { nombre: "", usuario: "", contrasena: "", rol: "inspector" };

/**
 * Administración de usuarios para el Encargado: puede crear supervisores e
 * inspectores, editar nombre/rol/estado, y desactivar usuarios.
 */
export default function UsuariosEncargado({ onVolver }) {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [formNuevo, setFormNuevo] = useState(null);
  const [editando, setEditando] = useState(null); // { id, nombre, rol, activo }
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  function cargar() {
    setCargando(true);
    apiFetch("/admin/usuarios")
      .then(setUsuarios)
      .catch((err) => setError(err.message || "No se pudieron cargar los usuarios."))
      .finally(() => setCargando(false));
  }

  useEffect(cargar, []);

  async function crearUsuario() {
    if (!formNuevo.nombre.trim() || !formNuevo.usuario.trim() || !formNuevo.contrasena.trim()) {
      setErrorForm("Nombre, usuario y contraseña son requeridos.");
      return;
    }
    setGuardando(true);
    setErrorForm("");
    try {
      await apiFetch("/admin/usuarios", { method: "POST", body: JSON.stringify(formNuevo) });
      setFormNuevo(null);
      cargar();
    } catch (err) {
      setErrorForm(err.message || "No se pudo crear el usuario.");
    } finally {
      setGuardando(false);
    }
  }

  async function guardarEdicion() {
    setGuardando(true);
    setErrorForm("");
    try {
      await apiFetch(`/admin/usuarios/${editando.id}`, {
        method: "PUT",
        body: JSON.stringify({ nombre: editando.nombre, rol: editando.rol, activo: editando.activo }),
      });
      setEditando(null);
      cargar();
    } catch (err) {
      setErrorForm(err.message || "No se pudo actualizar el usuario.");
    } finally {
      setGuardando(false);
    }
  }

  async function desactivar(id) {
    if (!window.confirm("¿Desactivar este usuario? No podrá iniciar sesión.")) return;
    try {
      await apiFetch(`/admin/usuarios/${id}`, { method: "DELETE" });
      cargar();
    } catch (err) {
      setError(err.message || "No se pudo desactivar el usuario.");
    }
  }

  return (
    <div className="min-h-screen bg-seashell font-sans">
      <AppHeader subtitulo="Usuarios" />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <BackButton onClick={onVolver} />

        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <p className="text-[15px] font-bold text-heading m-0">Usuarios del sistema</p>
          <button
            onClick={() => {
              setErrorForm("");
              setFormNuevo(FORM_VACIO);
            }}
            className="ipqc-btn-secondary text-[12px] px-3 py-1.5"
          >
            + Agregar usuario
          </button>
        </div>

        {cargando && <p className="text-[13px] text-neutral-500">Cargando usuarios...</p>}
        {error && <p className="text-ng-text text-[13px]">{error}</p>}

        {!cargando && !error && (
          <div className="ipqc-card overflow-hidden mb-10">
            {usuarios.map((u, i) => (
              <div
                key={u.id}
                className={`flex flex-wrap items-center justify-between gap-2 px-4 sm:px-[18px] py-3 ${
                  i < usuarios.length - 1 ? "border-b border-powder" : ""
                }`}
              >
                <div>
                  <p className="m-0 text-[13.5px] text-neutral-800">
                    {u.nombre} <span className="text-neutral-500">· {u.usuario}</span>
                  </p>
                  <p className="mt-0.5 mb-0 text-[11.5px] text-neutral-500">
                    {ROL_LABEL[u.rol] || u.rol} · {u.activo ? "Activo" : "Inactivo"}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {u.rol !== "encargado" && (
                    <button
                      onClick={() => {
                        setErrorForm("");
                        setEditando({ id: u.id, nombre: u.nombre, rol: u.rol, activo: u.activo });
                      }}
                      className="ipqc-btn-secondary text-[12px] px-3 py-1.5"
                    >
                      Editar
                    </button>
                  )}
                  {u.activo && u.rol !== "encargado" && (
                    <button
                      onClick={() => desactivar(u.id)}
                      className="ipqc-btn-danger text-[12px] px-3 py-1.5"
                    >
                      Desactivar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {formNuevo && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center px-4 z-10">
            <div className="bg-white rounded-card px-6 py-5 w-full max-w-[420px] max-h-[90vh] overflow-y-auto">
              <p className="text-[15px] font-bold text-heading mb-4">Agregar usuario</p>

              <label className="block text-[11px] text-neutral-500 mb-1">Nombre completo</label>
              <input
                className="ipqc-input mb-3"
                value={formNuevo.nombre}
                onChange={(e) => setFormNuevo((p) => ({ ...p, nombre: e.target.value }))}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Usuario (login)</label>
              <input
                className="ipqc-input mb-3"
                value={formNuevo.usuario}
                onChange={(e) => setFormNuevo((p) => ({ ...p, usuario: e.target.value }))}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Contraseña</label>
              <input
                className="ipqc-input mb-3"
                type="password"
                value={formNuevo.contrasena}
                onChange={(e) => setFormNuevo((p) => ({ ...p, contrasena: e.target.value }))}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Rol</label>
              <select
                className="ipqc-input mb-3"
                value={formNuevo.rol}
                onChange={(e) => setFormNuevo((p) => ({ ...p, rol: e.target.value }))}
              >
                <option value="inspector">Inspector</option>
                <option value="supervisor">Supervisor</option>
              </select>

              {errorForm && <p className="text-ng-text text-[12.5px] mb-3">{errorForm}</p>}

              <div className="flex gap-3">
                <button onClick={crearUsuario} disabled={guardando} className="ipqc-btn-primary flex-1">
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
                <button onClick={() => setFormNuevo(null)} className="ipqc-btn-secondary">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {editando && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center px-4 z-10">
            <div className="bg-white rounded-card px-6 py-5 w-full max-w-[420px] max-h-[90vh] overflow-y-auto">
              <p className="text-[15px] font-bold text-heading mb-4">Editar usuario</p>

              <label className="block text-[11px] text-neutral-500 mb-1">Nombre completo</label>
              <input
                className="ipqc-input mb-3"
                value={editando.nombre}
                onChange={(e) => setEditando((p) => ({ ...p, nombre: e.target.value }))}
              />

              <label className="block text-[11px] text-neutral-500 mb-1">Rol</label>
              <select
                className="ipqc-input mb-3"
                value={editando.rol}
                onChange={(e) => setEditando((p) => ({ ...p, rol: e.target.value }))}
              >
                <option value="inspector">Inspector</option>
                <option value="supervisor">Supervisor</option>
              </select>

              <label className="flex items-center gap-2 mb-3 text-[13px] text-neutral-700">
                <input
                  type="checkbox"
                  checked={editando.activo}
                  onChange={(e) => setEditando((p) => ({ ...p, activo: e.target.checked }))}
                />
                Usuario activo
              </label>

              {errorForm && <p className="text-ng-text text-[12.5px] mb-3">{errorForm}</p>}

              <div className="flex gap-3">
                <button onClick={guardarEdicion} disabled={guardando} className="ipqc-btn-primary flex-1">
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
                <button onClick={() => setEditando(null)} className="ipqc-btn-secondary">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
