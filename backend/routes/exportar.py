from flask import Blueprint, send_file

from models import ReporteCM, ReporteLPR
from utils.auth import token_required
from utils.errors import api_error
from utils.excel import construir_workbook_cm, construir_workbook_lpr

bp = Blueprint("exportar", __name__, url_prefix="/api/exportar")

MIME_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"


@bp.route("/lpr/<int:reporte_id>", methods=["GET"])
@token_required
def exportar_lpr(reporte_id):
    reporte = ReporteLPR.query.get(reporte_id)
    if not reporte:
        return api_error("Reporte no encontrado", 404)

    buffer = construir_workbook_lpr(reporte)
    linea_clave = reporte.linea.clave if reporte.linea else reporte.linea_id
    nombre = f"LPR_{linea_clave}_{reporte.fecha.isoformat()}.xlsx"
    return send_file(
        buffer,
        mimetype=MIME_XLSX,
        as_attachment=True,
        download_name=nombre,
    )


@bp.route("/cm/<string:tipo>/<int:reporte_id>", methods=["GET"])
@token_required
def exportar_cm(tipo, reporte_id):
    tipo_upper = tipo.upper()
    if tipo_upper not in ("IPQC", "OQA"):
        return api_error("Tipo de reporte inválido", 400)

    reporte = ReporteCM.query.filter_by(id=reporte_id, tipo=tipo_upper).first()
    if not reporte:
        return api_error("Reporte no encontrado", 404)

    buffer = construir_workbook_cm(reporte)
    linea_clave = reporte.linea.clave if reporte.linea else reporte.linea_id
    nombre = f"CM_{tipo_upper}_{linea_clave}_{reporte.fecha.isoformat()}.xlsx"
    return send_file(
        buffer,
        mimetype=MIME_XLSX,
        as_attachment=True,
        download_name=nombre,
    )
