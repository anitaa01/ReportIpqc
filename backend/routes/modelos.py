from flask import Blueprint, jsonify, request

from extensions import db
from models import Modelo
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("modelos", __name__, url_prefix="/api/modelos")


@bp.route("", methods=["GET"])
@token_required
def listar():
    modelos = Modelo.query.filter_by(activo=True).order_by(Modelo.clave).all()
    return jsonify([m.to_dict() for m in modelos])


@bp.route("/<int:modelo_id>", methods=["GET"])
@token_required
def obtener(modelo_id):
    modelo = Modelo.query.get(modelo_id)
    if not modelo:
        return api_error("Modelo no encontrado", 404)
    return jsonify(modelo.to_dict())


@bp.route("", methods=["POST"])
@encargado_required
def crear():
    datos = request.get_json(silent=True) or {}
    clave = datos.get("clave")
    nombre = datos.get("nombre")

    if not clave or not nombre:
        return api_error("clave y nombre son requeridos", 400)

    if Modelo.query.filter_by(clave=clave).first():
        return api_error("Ya existe un modelo con esa clave", 400)

    modelo = Modelo(clave=clave, nombre=nombre)
    db.session.add(modelo)
    db.session.commit()
    return jsonify(modelo.to_dict()), 201


@bp.route("/<int:modelo_id>", methods=["PUT"])
@encargado_required
def actualizar(modelo_id):
    modelo = Modelo.query.get(modelo_id)
    if not modelo:
        return api_error("Modelo no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    if "nombre" in datos:
        modelo.nombre = datos["nombre"]
    if "clave" in datos:
        modelo.clave = datos["clave"]

    db.session.commit()
    return jsonify(modelo.to_dict())


@bp.route("/<int:modelo_id>", methods=["DELETE"])
@encargado_required
def desactivar(modelo_id):
    modelo = Modelo.query.get(modelo_id)
    if not modelo:
        return api_error("Modelo no encontrado", 404)

    modelo.activo = False
    db.session.commit()
    return jsonify({"mensaje": "Modelo desactivado correctamente"})
