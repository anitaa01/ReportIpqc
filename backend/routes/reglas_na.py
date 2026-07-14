from flask import Blueprint, jsonify, request
from sqlalchemy import or_

from extensions import db
from models import Linea, Modelo, PuntoInspeccion, ReglaNA
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("reglas_na", __name__, url_prefix="/api/reglas-na")


@bp.route("", methods=["GET"])
@token_required
def listar():
    modelo_id = request.args.get("modelo_id", type=int)
    tipo_linea = request.args.get("tipo_linea")

    query = ReglaNA.query.filter_by(activa=True)
    if modelo_id:
        query = query.filter(ReglaNA.modelo_id == modelo_id)
    if tipo_linea in ("larga", "corta"):
        query = query.filter(ReglaNA.aplica_linea_corta == (tipo_linea == "corta"))

    reglas = query.all()
    return jsonify([r.to_dict() for r in reglas])


@bp.route("/resolver", methods=["GET"])
@token_required
def resolver():
    modelo_id = request.args.get("modelo_id", type=int)
    linea_id = request.args.get("linea_id", type=int)

    if not modelo_id or not linea_id:
        return api_error("modelo_id y linea_id son requeridos", 400)

    linea = Linea.query.get(linea_id)
    if not linea:
        return api_error("Línea no encontrada", 404)
    if not Modelo.query.get(modelo_id):
        return api_error("Modelo no encontrado", 404)

    reglas = ReglaNA.query.filter(
        ReglaNA.activa == True,  # noqa: E712
        or_(ReglaNA.modelo_id == modelo_id, ReglaNA.modelo_id.is_(None)),
    ).all()

    puntos_na = []
    for regla in reglas:
        if regla.aplica_linea_corta and linea.tipo != "corta":
            continue
        if regla.punto_id not in puntos_na:
            puntos_na.append(regla.punto_id)

    return jsonify({"puntos_na": puntos_na})


@bp.route("", methods=["POST"])
@encargado_required
def crear():
    datos = request.get_json(silent=True) or {}
    modelo_id = datos.get("modelo_id")
    punto_id = datos.get("punto_id")
    aplica_linea_corta = bool(datos.get("aplica_linea_corta", False))

    if not punto_id:
        return api_error("punto_id es requerido", 400)
    if not PuntoInspeccion.query.get(punto_id):
        return api_error("El punto de inspección no existe", 400)
    if modelo_id and not Modelo.query.get(modelo_id):
        return api_error("El modelo no existe", 400)

    regla = ReglaNA(
        modelo_id=modelo_id, punto_id=punto_id, aplica_linea_corta=aplica_linea_corta
    )
    db.session.add(regla)
    db.session.commit()
    return (
        jsonify(
            {
                "id": regla.id,
                "modelo_id": regla.modelo_id,
                "punto_id": regla.punto_id,
                "aplica_linea_corta": bool(regla.aplica_linea_corta),
                "activa": bool(regla.activa),
            }
        ),
        201,
    )


@bp.route("/<int:regla_id>", methods=["DELETE"])
@encargado_required
def eliminar(regla_id):
    regla = ReglaNA.query.get(regla_id)
    if not regla:
        return api_error("Regla de N/A no encontrada", 404)

    db.session.delete(regla)
    db.session.commit()
    return jsonify({"mensaje": "Regla de N/A eliminada correctamente"})
