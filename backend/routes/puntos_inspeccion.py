from flask import Blueprint, jsonify, request

from extensions import db
from models import PuntoInspeccion, SeccionLPR
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("puntos_inspeccion", __name__, url_prefix="/api/puntos-inspeccion")


@bp.route("", methods=["GET"])
@token_required
def listar():
    secciones = (
        SeccionLPR.query.filter_by(activa=True).order_by(SeccionLPR.orden).all()
    )
    resultado = []
    for seccion in secciones:
        resultado.append(
            {
                "seccion_id": seccion.id,
                "seccion_es": seccion.nombre_es,
                "seccion_en": seccion.nombre_en,
                "puntos": [
                    p.to_dict() for p in seccion.puntos if p.activo
                ],
            }
        )
    return jsonify(resultado)


@bp.route("", methods=["POST"])
@encargado_required
def crear():
    datos = request.get_json(silent=True) or {}
    faltantes = [
        c
        for c in ("seccion_id", "numero", "descripcion_es", "descripcion_en", "orden")
        if not datos.get(c) and datos.get(c) != 0
    ]
    if faltantes:
        return api_error(f"Faltan campos requeridos: {', '.join(faltantes)}", 400)

    if not SeccionLPR.query.get(datos["seccion_id"]):
        return api_error("La sección indicada no existe", 400)
    if PuntoInspeccion.query.filter_by(numero=datos["numero"]).first():
        return api_error("Ya existe un punto con ese número", 400)

    punto = PuntoInspeccion(
        seccion_id=datos["seccion_id"],
        numero=datos["numero"],
        descripcion_es=datos["descripcion_es"],
        descripcion_en=datos["descripcion_en"],
        orden=datos["orden"],
    )
    db.session.add(punto)
    db.session.commit()
    return jsonify(punto.to_dict()), 201


@bp.route("/<int:punto_id>", methods=["PUT"])
@encargado_required
def actualizar(punto_id):
    punto = PuntoInspeccion.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    if "seccion_id" in datos:
        if not SeccionLPR.query.get(datos["seccion_id"]):
            return api_error("La sección indicada no existe", 400)
        punto.seccion_id = datos["seccion_id"]
    if "numero" in datos:
        punto.numero = datos["numero"]
    if "descripcion_es" in datos:
        punto.descripcion_es = datos["descripcion_es"]
    if "descripcion_en" in datos:
        punto.descripcion_en = datos["descripcion_en"]
    if "orden" in datos:
        punto.orden = datos["orden"]

    db.session.commit()
    return jsonify(punto.to_dict())


@bp.route("/<int:punto_id>", methods=["DELETE"])
@encargado_required
def desactivar(punto_id):
    punto = PuntoInspeccion.query.get(punto_id)
    if not punto:
        return api_error("Punto no encontrado", 404)

    punto.activo = False
    db.session.commit()
    return jsonify({"mensaje": "Punto desactivado correctamente"})
