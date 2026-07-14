import bcrypt
from flask import Blueprint, request, jsonify

from models import Usuario
from utils.auth import generar_token, token_required
from utils.errors import api_error

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@bp.route("/login", methods=["POST"])
def login():
    datos = request.get_json(silent=True) or {}
    usuario_nombre = datos.get("usuario")
    contrasena = datos.get("contrasena")

    if not usuario_nombre or not contrasena:
        return api_error("Usuario y contraseña son requeridos", 400)

    usuario = Usuario.query.filter_by(usuario=usuario_nombre).first()
    if not usuario or not usuario.activo:
        return api_error("Usuario o contraseña incorrectos", 401)

    try:
        valido = bcrypt.checkpw(
            contrasena.encode("utf-8"), usuario.contrasena_hash.encode("utf-8")
        )
    except ValueError:
        valido = False

    if not valido:
        return api_error("Usuario o contraseña incorrectos", 401)

    token = generar_token(usuario)
    return jsonify({"token": token, "usuario": usuario.to_dict()})


@bp.route("/logout", methods=["POST"])
@token_required
def logout():
    return jsonify({"mensaje": "Sesión cerrada correctamente"})
