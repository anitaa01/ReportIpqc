import bcrypt
from flask import Blueprint, jsonify, request

from extensions import db
from models import ReporteCM, ReporteLPR, Rol, Usuario
from utils.auth import encargado_required, roles_required
from utils.errors import api_error
from utils.filtros import parsear_fecha

bp = Blueprint("admin", __name__, url_prefix="/api/admin")

ROL_SLUG_A_NOMBRE = {
    "supervisor": "Supervisor",
    "inspector": "Inspector",
}


def _hash_contrasena(contrasena):
    return bcrypt.hashpw(contrasena.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


@bp.route("/usuarios", methods=["GET"])
@encargado_required
def listar_usuarios():
    usuarios = Usuario.query.order_by(Usuario.nombre).all()
    return jsonify([u.to_dict() for u in usuarios])


@bp.route("/usuarios", methods=["POST"])
@encargado_required
def crear_usuario():
    datos = request.get_json(silent=True) or {}
    nombre = datos.get("nombre")
    usuario_login = datos.get("usuario")
    contrasena = datos.get("contrasena")
    rol_slug = datos.get("rol")

    if not nombre or not usuario_login or not contrasena or not rol_slug:
        return api_error("nombre, usuario, contrasena y rol son requeridos", 400)

    if Usuario.query.filter_by(usuario=usuario_login).first():
        return api_error("Ya existe un usuario con ese nombre de usuario", 400)

    rol_nombre = ROL_SLUG_A_NOMBRE.get(rol_slug)
    if not rol_nombre:
        return api_error("rol debe ser 'supervisor' o 'inspector'", 400)
    rol = Rol.query.filter_by(nombre=rol_nombre).first()
    if not rol:
        return api_error("El rol indicado no existe en el catálogo", 400)

    usuario = Usuario(
        nombre=nombre,
        usuario=usuario_login,
        contrasena_hash=_hash_contrasena(contrasena),
        rol_id=rol.id,
    )
    db.session.add(usuario)
    db.session.commit()
    return jsonify(usuario.to_dict()), 201


@bp.route("/usuarios/<int:usuario_id>", methods=["PUT"])
@encargado_required
def actualizar_usuario(usuario_id):
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return api_error("Usuario no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    if "nombre" in datos:
        usuario.nombre = datos["nombre"]
    if "rol" in datos:
        rol_nombre = ROL_SLUG_A_NOMBRE.get(datos["rol"])
        if not rol_nombre:
            return api_error("rol debe ser 'supervisor' o 'inspector'", 400)
        rol = Rol.query.filter_by(nombre=rol_nombre).first()
        usuario.rol_id = rol.id if rol else usuario.rol_id
    if "activo" in datos:
        usuario.activo = bool(datos["activo"])

    db.session.commit()
    return jsonify(usuario.to_dict())


@bp.route("/usuarios/<int:usuario_id>", methods=["DELETE"])
@encargado_required
def desactivar_usuario(usuario_id):
    usuario = Usuario.query.get(usuario_id)
    if not usuario:
        return api_error("Usuario no encontrado", 404)

    usuario.activo = False
    db.session.commit()
    return jsonify({"mensaje": "Usuario desactivado correctamente"})


@bp.route("/reportes", methods=["GET"])
@roles_required("encargado", "supervisor")
def listar_reportes():
    tipo = request.args.get("tipo")
    fecha_inicio = parsear_fecha(request.args.get("fecha_inicio"))
    fecha_fin = parsear_fecha(request.args.get("fecha_fin"))
    linea_id = request.args.get("linea_id", type=int)
    modelo_id = request.args.get("modelo_id", type=int)
    turno = request.args.get("turno")

    resultado = []

    if tipo in (None, "lpr"):
        query = ReporteLPR.query
        if fecha_inicio:
            query = query.filter(ReporteLPR.fecha >= fecha_inicio)
        if fecha_fin:
            query = query.filter(ReporteLPR.fecha <= fecha_fin)
        if linea_id:
            query = query.filter(ReporteLPR.linea_id == linea_id)
        if modelo_id:
            query = query.filter(ReporteLPR.modelo_id == modelo_id)
        if turno:
            query = query.filter(ReporteLPR.turno == turno)
        for r in query.all():
            d = r.to_dict_list()
            d["tipo"] = "LPR"
            resultado.append(d)

    if tipo in (None, "ipqc", "oqa"):
        query = ReporteCM.query
        if tipo:
            query = query.filter(ReporteCM.tipo == tipo.upper())
        if fecha_inicio:
            query = query.filter(ReporteCM.fecha >= fecha_inicio)
        if fecha_fin:
            query = query.filter(ReporteCM.fecha <= fecha_fin)
        if linea_id:
            query = query.filter(ReporteCM.linea_id == linea_id)
        if modelo_id:
            query = query.filter(ReporteCM.modelo_id == modelo_id)
        if turno:
            query = query.filter(ReporteCM.turno == turno)
        for r in query.all():
            resultado.append(r.to_dict_list())

    resultado.sort(key=lambda r: (r["fecha"] or "", r["id"]), reverse=True)
    return jsonify(resultado)
