from flask import Blueprint, jsonify, request

from extensions import db
from models import ReporteCM, ReporteLPR
from routes import reportes_cm, reportes_lpr
from utils.auth import token_required

bp = Blueprint("sync", __name__, url_prefix="/api/sync")


@bp.route("", methods=["POST"])
@token_required
def sincronizar():
    datos = request.get_json(silent=True) or {}
    resultado = {"reportes_lpr": [], "reportes_cm": []}
    errores = []

    for item in datos.get("reportes_lpr", []):
        id_local = item.get("id_local")
        error = reportes_lpr._validar_encabezado(item)
        if error:
            errores.append({"id_local": id_local, "tipo": "lpr", "error": error})
            continue
        try:
            reporte = ReporteLPR()
            reportes_lpr._aplicar_encabezado(reporte, item)
            reportes_lpr._reemplazar_items(reporte, item.get("items"))
            reporte.sincronizado = True
            db.session.add(reporte)
            db.session.commit()
            resultado["reportes_lpr"].append(
                {"id_local": id_local, "id_servidor": reporte.id}
            )
        except Exception as e:  # noqa: BLE001
            db.session.rollback()
            errores.append({"id_local": id_local, "tipo": "lpr", "error": str(e)})

    for item in datos.get("reportes_cm", []):
        id_local = item.get("id_local")
        tipo = (item.get("tipo") or "").upper()
        if tipo not in ("IPQC", "OQA"):
            errores.append(
                {"id_local": id_local, "tipo": "cm", "error": "tipo debe ser IPQC u OQA"}
            )
            continue
        error = reportes_cm._validar_encabezado(item)
        if error:
            errores.append({"id_local": id_local, "tipo": "cm", "error": error})
            continue
        try:
            reporte = ReporteCM(tipo=tipo)
            reportes_cm._aplicar_encabezado(reporte, item)
            reportes_cm._reemplazar_items(reporte, item.get("items"))
            reporte.sincronizado = True
            db.session.add(reporte)
            db.session.commit()
            resultado["reportes_cm"].append(
                {"id_local": id_local, "id_servidor": reporte.id}
            )
        except Exception as e:  # noqa: BLE001
            db.session.rollback()
            errores.append({"id_local": id_local, "tipo": "cm", "error": str(e)})

    return jsonify({"sincronizados": resultado, "errores": errores})


@bp.route("/pendientes", methods=["GET"])
@token_required
def pendientes():
    pendientes_lpr = ReporteLPR.query.filter_by(sincronizado=False).count()
    pendientes_cm = ReporteCM.query.filter_by(sincronizado=False).count()
    return jsonify({"pendientes_lpr": pendientes_lpr, "pendientes_cm": pendientes_cm})
