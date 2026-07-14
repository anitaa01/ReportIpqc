import datetime

from flask import Blueprint, g, jsonify, request

from extensions import db
from models import ItemLPR, Linea, Modelo, PuntoInspeccion, ReporteLPR
from utils.auth import token_required
from utils.errors import api_error
from utils.filtros import aplicar_filtros_reporte, parsear_fecha

bp = Blueprint("reportes_lpr", __name__, url_prefix="/api/reportes/lpr")

CAMPOS_ENCABEZADO = [
    "linea_id",
    "modelo_id",
    "turno",
    "wo",
    "cantidad_target",
    "modelo_cliente",
    "modelo_tpv",
    "cliente",
    "responsable_linea",
    "inspector_ipqc",
    "auditor",
    "pd_produccion",
    "revisado_por",
]

CAMPOS_REQUERIDOS = [
    "linea_id",
    "modelo_id",
    "turno",
    "hora",
    "wo",
    "cantidad_target",
    "modelo_cliente",
    "modelo_tpv",
    "cliente",
    "responsable_linea",
    "inspector_ipqc",
    "fecha",
]


def _parsear_hora(valor):
    return datetime.datetime.strptime(valor, "%H:%M").time()


def _validar_encabezado(datos):
    faltantes = [c for c in CAMPOS_REQUERIDOS if not datos.get(c) and datos.get(c) != 0]
    if faltantes:
        return f"Faltan campos requeridos: {', '.join(faltantes)}"
    if not Linea.query.get(datos["linea_id"]):
        return "La línea indicada no existe"
    if not Modelo.query.get(datos["modelo_id"]):
        return "El modelo indicado no existe"
    return None


def _aplicar_encabezado(reporte, datos):
    for campo in CAMPOS_ENCABEZADO:
        if campo in datos:
            setattr(reporte, campo, datos[campo])
    if "hora" in datos:
        reporte.hora = _parsear_hora(datos["hora"])
    if "fecha" in datos:
        reporte.fecha = parsear_fecha(datos["fecha"])


def _reemplazar_items(reporte, items_datos):
    items_datos = items_datos or []
    if reporte.id:
        ItemLPR.query.filter_by(reporte_id=reporte.id).delete()
        db.session.flush()
    reporte.items = []
    for item in items_datos:
        reporte.items.append(
            ItemLPR(
                punto_id=item["punto_id"],
                resultado=item.get("resultado", "N/A"),
                observaciones=item.get("observaciones"),
                aplicado_auto=bool(item.get("aplicado_auto", False)),
            )
        )

    total_puntos = PuntoInspeccion.query.filter_by(activo=True).count()
    reporte.estado = "guardado" if len(items_datos) >= total_puntos else "borrador"


@bp.route("", methods=["GET"])
@token_required
def listar():
    query = aplicar_filtros_reporte(ReporteLPR.query, ReporteLPR)
    reportes = query.order_by(ReporteLPR.fecha.desc(), ReporteLPR.id.desc()).all()
    return jsonify([r.to_dict_list() for r in reportes])


@bp.route("/<int:reporte_id>", methods=["GET"])
@token_required
def obtener(reporte_id):
    reporte = ReporteLPR.query.get(reporte_id)
    if not reporte:
        return api_error("Reporte no encontrado", 404)
    return jsonify(reporte.to_dict_full())


@bp.route("", methods=["POST"])
@token_required
def crear():
    datos = request.get_json(silent=True) or {}
    error = _validar_encabezado(datos)
    if error:
        return api_error(error, 400)

    reporte = ReporteLPR()
    _aplicar_encabezado(reporte, datos)
    _reemplazar_items(reporte, datos.get("items"))

    db.session.add(reporte)
    db.session.commit()
    return jsonify({"id": reporte.id, "mensaje": "Reporte LPR creado correctamente"}), 201


@bp.route("/<int:reporte_id>", methods=["PUT"])
@token_required
def actualizar(reporte_id):
    reporte = ReporteLPR.query.get(reporte_id)
    if not reporte:
        return api_error("Reporte no encontrado", 404)

    datos = request.get_json(silent=True) or {}
    error = _validar_encabezado(datos)
    if error:
        return api_error(error, 400)

    _aplicar_encabezado(reporte, datos)
    _reemplazar_items(reporte, datos.get("items"))

    db.session.commit()
    return jsonify({"mensaje": "Reporte LPR actualizado correctamente"})


@bp.route("/<int:reporte_id>", methods=["DELETE"])
@token_required
def eliminar(reporte_id):
    reporte = ReporteLPR.query.get(reporte_id)
    if not reporte:
        return api_error("Reporte no encontrado", 404)

    if reporte.inspector_ipqc != g.usuario_actual.nombre:
        return api_error("No tienes permiso para eliminar este reporte", 403)

    db.session.delete(reporte)
    db.session.commit()
    return jsonify({"mensaje": "Reporte eliminado correctamente"})
