from flask import Blueprint, g, jsonify, request

from extensions import db
from models import ComentarioReporte, ReporteCM, ReporteLPR
from utils.auth import encargado_required, token_required
from utils.errors import api_error

bp = Blueprint("comentarios", __name__, url_prefix="/api/reportes")

MODELOS_REPORTE = {"lpr": ReporteLPR, "cm": ReporteCM}


def _obtener_reporte(reporte_tipo, reporte_id):
    modelo = MODELOS_REPORTE[reporte_tipo]
    return modelo.query.get(reporte_id)


def _registrar_rutas(reporte_tipo):
    prefijo = f"/{reporte_tipo}/<int:reporte_id>/comentarios"

    def listar(reporte_id):
        if not _obtener_reporte(reporte_tipo, reporte_id):
            return api_error("Reporte no encontrado", 404)
        comentarios = (
            ComentarioReporte.query.filter_by(reporte_tipo=reporte_tipo, reporte_id=reporte_id)
            .order_by(ComentarioReporte.creado_en)
            .all()
        )
        return jsonify([c.to_dict() for c in comentarios])

    def crear(reporte_id):
        if not _obtener_reporte(reporte_tipo, reporte_id):
            return api_error("Reporte no encontrado", 404)

        datos = request.get_json(silent=True) or {}
        texto = (datos.get("texto") or "").strip()
        if not texto:
            return api_error("El comentario no puede estar vacío", 400)

        comentario = ComentarioReporte(
            reporte_tipo=reporte_tipo,
            reporte_id=reporte_id,
            usuario_id=g.usuario_actual.id,
            texto=texto,
        )
        db.session.add(comentario)
        db.session.commit()
        return jsonify(comentario.to_dict()), 201

    bp.add_url_rule(prefijo, f"listar_comentarios_{reporte_tipo}", token_required(listar), methods=["GET"])
    bp.add_url_rule(
        prefijo, f"crear_comentario_{reporte_tipo}", encargado_required(crear), methods=["POST"]
    )


_registrar_rutas("lpr")
_registrar_rutas("cm")
