import datetime
from functools import wraps

import jwt
from flask import current_app, g, request

from models import Usuario
from utils.errors import api_error


def generar_token(usuario):
    ahora = datetime.datetime.utcnow()
    payload = {
        "sub": str(usuario.id),
        "usuario": usuario.usuario,
        "rol": usuario.rol_slug,
        "iat": ahora,
        "exp": ahora + datetime.timedelta(hours=current_app.config["JWT_EXP_HOURS"]),
    }
    return jwt.encode(payload, current_app.config["JWT_SECRET_KEY"], algorithm="HS256")


def _extraer_token():
    encabezado = request.headers.get("Authorization", "")
    if not encabezado.startswith("Bearer "):
        return None
    return encabezado[len("Bearer "):].strip()


def token_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = _extraer_token()
        if not token:
            return api_error("Falta el token de autenticación", 401)
        try:
            payload = jwt.decode(
                token, current_app.config["JWT_SECRET_KEY"], algorithms=["HS256"]
            )
        except jwt.ExpiredSignatureError:
            return api_error("El token ha expirado", 401)
        except jwt.InvalidTokenError:
            return api_error("Token inválido", 401)

        usuario = Usuario.query.get(int(payload.get("sub")))
        if not usuario or not usuario.activo:
            return api_error("Usuario no válido o inactivo", 401)

        g.usuario_actual = usuario
        return f(*args, **kwargs)

    return wrapper


def roles_required(*slugs):
    def decorador(f):
        @wraps(f)
        @token_required
        def wrapper(*args, **kwargs):
            if g.usuario_actual.rol_slug not in slugs:
                return api_error("No tienes permisos para esta acción", 403)
            return f(*args, **kwargs)

        return wrapper

    return decorador


encargado_required = roles_required("encargado")
