from flask import Blueprint, jsonify, request

from extensions import db
from models import Linea
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("lineas", __name__, url_prefix="/api/lineas")


@bp.route("", methods=["GET"])
@token_required
def listar():
    lineas = Linea.query.filter_by(activa=True).order_by(Linea.clave).all()
    return jsonify([l.to_dict() for l in lineas])


@bp.route("/<int:linea_id>", methods=["GET"])
@token_required
def obtener(linea_id):
    linea = Linea.query.get(linea_id)
    if not linea:
        return api_error("Línea no encontrada", 404)
    return jsonify(linea.to_dict())


@bp.route("", methods=["POST"])
@encargado_required
def crear():
    datos = request.get_json(silent=True) or {}
    clave = datos.get("clave")
    nombre = datos.get("nombre")
    tipo = datos.get("tipo")

    if not clave or not nombre or tipo not in ("larga", "corta"):
        return api_error("clave, nombre y tipo ('larga' o 'corta') son requeridos", 400)

    if Linea.query.filter_by(clave=clave).first():
        return api_error("Ya existe una línea con esa clave", 400)

    linea = Linea(clave=clave, nombre=nombre, tipo=tipo)
    db.session.add(linea)
    db.session.commit()
    return jsonify(linea.to_dict()), 201


@bp.route("/<int:linea_id>", methods=["PUT"])
@encargado_required
def actualizar(linea_id):
    linea = Linea.query.get(linea_id)
    if not linea:
        return api_error("Línea no encontrada", 404)

    datos = request.get_json(silent=True) or {}
    if "nombre" in datos:
        linea.nombre = datos["nombre"]
    if "tipo" in datos:
        if datos["tipo"] not in ("larga", "corta"):
            return api_error("tipo debe ser 'larga' o 'corta'", 400)
        linea.tipo = datos["tipo"]

    db.session.commit()
    return jsonify(linea.to_dict())


@bp.route("/<int:linea_id>", methods=["DELETE"])
@encargado_required
def desactivar(linea_id):
    linea = Linea.query.get(linea_id)
    if not linea:
        return api_error("Línea no encontrada", 404)

    linea.activa = False
    db.session.commit()
    return jsonify({"mensaje": "Línea desactivada correctamente"})
