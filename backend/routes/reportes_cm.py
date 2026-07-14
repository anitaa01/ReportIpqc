import datetime

from flask import Blueprint, g, jsonify, request

from extensions import db
from models import ItemCM, Linea, Modelo, PuntoIPQC, PuntoOQA, ReporteCM
from utils.auth import token_required
from utils.errors import api_error
from utils.filtros import aplicar_filtros_reporte, parsear_fecha

bp = Blueprint("reportes_cm", __name__, url_prefix="/api/reportes/cm")

CAMPOS_ENCABEZADO = [
    "linea_id",
    "modelo_id",
    "turno",
    "wo",
    "modelo_cliente",
    "cantidad",
    "modelo_tpv",
    "proveedor",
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
    "modelo_cliente",
    "cantidad",
    "modelo_tpv",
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
        ItemCM.query.filter_by(reporte_id=reporte.id).delete()
        db.session.flush()
    reporte.items = []
    for idx, item in enumerate(items_datos, start=1):
        reporte.items.append(
            ItemCM(
                numero_fila=item.get("numero_fila", idx),
                punto_id=item.get("punto_id"),
                area_modelo=item.get("area_modelo"),
                puntos_inspeccion=item.get("puntos_inspeccion"),
                acciones_correctivas=item.get("acciones_correctivas"),
                resultado=item.get("resultado", "N/A"),
                observaciones=item.get("observaciones"),
            )
        )

    catalogo = PuntoIPQC if reporte.tipo == "IPQC" else PuntoOQA
    total_puntos = catalogo.query.filter_by(activo=True).count()
    reporte.estado = "guardado" if len(items_datos) >= total_puntos else "borrador"


def _registrar_rutas(tipo, nombre_modulo):
    prefijo = f"/{tipo.lower()}"

    def listar():
        query = ReporteCM.query.filter_by(tipo=tipo)
        query = aplicar_filtros_reporte(query, ReporteCM)
        reportes = query.order_by(ReporteCM.fecha.desc(), ReporteCM.id.desc()).all()
        return jsonify([r.to_dict_list() for r in reportes])

    def obtener(reporte_id):
        reporte = ReporteCM.query.filter_by(id=reporte_id, tipo=tipo).first()
        if not reporte:
            return api_error(f"Reporte {nombre_modulo} no encontrado", 404)
        return jsonify(reporte.to_dict_full())

    def crear():
        datos = request.get_json(silent=True) or {}
        error = _validar_encabezado(datos)
        if error:
            return api_error(error, 400)

        reporte = ReporteCM(tipo=tipo)
        _aplicar_encabezado(reporte, datos)
        _reemplazar_items(reporte, datos.get("items"))

        db.session.add(reporte)
        db.session.commit()
        return (
            jsonify(
                {
                    "id": reporte.id,
                    "mensaje": f"Reporte {nombre_modulo} creado correctamente",
                }
            ),
            201,
        )

    def actualizar(reporte_id):
        reporte = ReporteCM.query.filter_by(id=reporte_id, tipo=tipo).first()
        if not reporte:
            return api_error(f"Reporte {nombre_modulo} no encontrado", 404)

        datos = request.get_json(silent=True) or {}
        error = _validar_encabezado(datos)
        if error:
            return api_error(error, 400)

        _aplicar_encabezado(reporte, datos)
        _reemplazar_items(reporte, datos.get("items"))

        db.session.commit()
        return jsonify({"mensaje": f"Reporte {nombre_modulo} actualizado correctamente"})

    def eliminar(reporte_id):
        reporte = ReporteCM.query.filter_by(id=reporte_id, tipo=tipo).first()
        if not reporte:
            return api_error(f"Reporte {nombre_modulo} no encontrado", 404)

        if reporte.inspector_ipqc != g.usuario_actual.nombre:
            return api_error("No tienes permiso para eliminar este reporte", 403)

        db.session.delete(reporte)
        db.session.commit()
        return jsonify({"mensaje": "Reporte eliminado correctamente"})

    bp.add_url_rule(prefijo, f"listar_{tipo}", token_required(listar), methods=["GET"])
    bp.add_url_rule(
        f"{prefijo}/<int:reporte_id>",
        f"obtener_{tipo}",
        token_required(obtener),
        methods=["GET"],
    )
    bp.add_url_rule(prefijo, f"crear_{tipo}", token_required(crear), methods=["POST"])
    bp.add_url_rule(
        f"{prefijo}/<int:reporte_id>",
        f"actualizar_{tipo}",
        token_required(actualizar),
        methods=["PUT"],
    )
    bp.add_url_rule(
        f"{prefijo}/<int:reporte_id>",
        f"eliminar_{tipo}",
        token_required(eliminar),
        methods=["DELETE"],
    )


_registrar_rutas("IPQC", "IPQC Countermeasures")
_registrar_rutas("OQA", "OQA Countermeasures")
