from flask import Blueprint, g, jsonify, request

from models import ReporteCM, ReporteLPR
from utils.auth import token_required

bp = Blueprint("reportes_recientes", __name__, url_prefix="/api/reportes")

NOMBRES_TIPO = {
    "lpr": "Line Patrol Report",
    "IPQC": "IPQC Countermeasures",
    "OQA": "OQA Countermeasures",
}


def _estado_visual(estado, tiene_ng):
    if estado != "guardado" and estado != "exportado":
        return "PENDIENTE"
    return "NG" if tiene_ng else "OK"


def _serializar(reporte, nombre_tipo, tipo_id, id_prefijo):
    tiene_ng = any(item.resultado == "NG" for item in reporte.items)
    return {
        "id": f"{id_prefijo}-{reporte.id}",
        "reporte_id": reporte.id,
        "tipo_id": tipo_id,
        "tipo": nombre_tipo,
        "linea": reporte.linea.clave if reporte.linea else None,
        "modelo": reporte.modelo.clave if reporte.modelo else None,
        "turno": reporte.turno,
        "fecha": reporte.fecha.strftime("%d/%m/%Y") if reporte.fecha else None,
        "fecha_iso": reporte.fecha.isoformat() if reporte.fecha else "",
        "estado": _estado_visual(reporte.estado, tiene_ng),
    }


@bp.route("/recientes", methods=["GET"])
@token_required
def recientes():
    limite = request.args.get("limite", default=15, type=int)
    inspector = g.usuario_actual.nombre

    lprs = (
        ReporteLPR.query.filter_by(inspector_ipqc=inspector)
        .order_by(ReporteLPR.fecha.desc(), ReporteLPR.id.desc())
        .limit(limite)
        .all()
    )
    cms = (
        ReporteCM.query.filter_by(inspector_ipqc=inspector)
        .order_by(ReporteCM.fecha.desc(), ReporteCM.id.desc())
        .limit(limite)
        .all()
    )

    resultado = [_serializar(r, NOMBRES_TIPO["lpr"], "lpr", "lpr") for r in lprs]
    resultado += [
        _serializar(r, NOMBRES_TIPO[r.tipo], f"cm_{r.tipo.lower()}", f"cm-{r.tipo.lower()}")
        for r in cms
    ]
    resultado.sort(key=lambda r: r["fecha_iso"], reverse=True)

    for r in resultado:
        r.pop("fecha_iso", None)

    return jsonify(resultado[:limite])
