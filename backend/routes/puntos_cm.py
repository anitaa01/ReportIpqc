from flask import Blueprint, jsonify, request

from extensions import db
from models import Linea, Modelo, PuntoIPQC, PuntoOQA
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("puntos_cm", __name__, url_prefix="/api/puntos-inspeccion")


def _tipo_linea():
    linea_id = request.args.get("linea_id", type=int)
    if not linea_id:
        return None
    linea = Linea.query.get(linea_id)
    return linea.tipo if linea else None


@bp.route("/ipqc", methods=["GET"])
@token_required
def listar_ipqc():
    modelo_id = request.args.get("modelo_id", type=int)
    tipo_linea = _tipo_linea()
    puntos = PuntoIPQC.query.filter_by(activo=True).order_by(PuntoIPQC.orden).all()
    return jsonify([p.to_dict(modelo_id, tipo_linea) for p in puntos])


@bp.route("/oqa", methods=["GET"])
@token_required
def listar_oqa():
    modelo_id = request.args.get("modelo_id", type=int)
    puntos = PuntoOQA.query.filter_by(activo=True).order_by(PuntoOQA.orden).all()
    return jsonify([p.to_dict(modelo_id) for p in puntos])


def _validar_modelo_aplica(datos):
    if datos.get("modelo_aplica_id") and not Modelo.query.get(datos["modelo_aplica_id"]):
        return api_error("El modelo indicado no existe", 400)
    return None


@bp.route("/ipqc", methods=["POST"])
@encargado_required
def crear_ipqc():
    datos = request.get_json(silent=True) or {}
    faltantes = [
        c
        for c in ("area_problema", "puntos_ins", "accion_correctiva", "orden")
        if not datos.get(c) and datos.get(c) != 0
    ]
    if faltantes:
        return api_error(f"Faltan campos requeridos: {', '.join(faltantes)}", 400)

    error = _validar_modelo_aplica(datos)
    if error:
        return error

    punto = PuntoIPQC(
        area_problema=datos["area_problema"],
        puntos_ins=datos["puntos_ins"],
        accion_correctiva=datos["accion_correctiva"],
        orden=datos["orden"],
        modelo_aplica_id=datos.get("modelo_aplica_id"),
        solo_linea_larga=bool(datos.get("solo_linea_larga", False)),
    )
    db.session.add(punto)
    db.session.commit()
    return jsonify(punto.to_dict()), 201


@bp.route("/ipqc/<int:punto_id>", methods=["PUT"])
@encargado_required
def actualizar_ipqc(punto_id):
    punto = PuntoIPQC.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    error = _validar_modelo_aplica(datos)
    if error:
        return error

    for campo in ("area_problema", "puntos_ins", "accion_correctiva", "orden"):
        if campo in datos:
            setattr(punto, campo, datos[campo])
    if "modelo_aplica_id" in datos:
        punto.modelo_aplica_id = datos["modelo_aplica_id"] or None
    if "solo_linea_larga" in datos:
        punto.solo_linea_larga = bool(datos["solo_linea_larga"])

    db.session.commit()
    return jsonify(punto.to_dict())


@bp.route("/ipqc/<int:punto_id>", methods=["DELETE"])
@encargado_required
def desactivar_ipqc(punto_id):
    punto = PuntoIPQC.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    punto.activo = False
    db.session.commit()
    return jsonify({"mensaje": "Punto desactivado correctamente"})


@bp.route("/oqa", methods=["POST"])
@encargado_required
def crear_oqa():
    datos = request.get_json(silent=True) or {}
    faltantes = [
        c
        for c in ("modelo_area", "puntos_ins", "accion_correctiva", "orden")
        if not datos.get(c) and datos.get(c) != 0
    ]
    if faltantes:
        return api_error(f"Faltan campos requeridos: {', '.join(faltantes)}", 400)

    error = _validar_modelo_aplica(datos)
    if error:
        return error

    punto = PuntoOQA(
        modelo_area=datos["modelo_area"],
        puntos_ins=datos["puntos_ins"],
        accion_correctiva=datos["accion_correctiva"],
        orden=datos["orden"],
        modelo_aplica_id=datos.get("modelo_aplica_id"),
    )
    db.session.add(punto)
    db.session.commit()
    return jsonify(punto.to_dict()), 201


@bp.route("/oqa/<int:punto_id>", methods=["PUT"])
@encargado_required
def actualizar_oqa(punto_id):
    punto = PuntoOQA.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    error = _validar_modelo_aplica(datos)
    if error:
        return error

    for campo in ("modelo_area", "puntos_ins", "accion_correctiva", "orden"):
        if campo in datos:
            setattr(punto, campo, datos[campo])
    if "modelo_aplica_id" in datos:
        punto.modelo_aplica_id = datos["modelo_aplica_id"] or None

    db.session.commit()
    return jsonify(punto.to_dict())


@bp.route("/oqa/<int:punto_id>", methods=["DELETE"])
@encargado_required
def desactivar_oqa(punto_id):
    punto = PuntoOQA.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    punto.activo = False
    db.session.commit()
    return jsonify({"mensaje": "Punto desactivado correctamente"})
