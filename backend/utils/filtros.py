import datetime

from flask import request


def parsear_fecha(valor):
    if not valor:
        return None
    return datetime.datetime.strptime(valor, "%Y-%m-%d").date()


def aplicar_filtros_reporte(query, modelo):
    fecha_inicio = parsear_fecha(request.args.get("fecha_inicio"))
    fecha_fin = parsear_fecha(request.args.get("fecha_fin"))
    linea_id = request.args.get("linea_id", type=int)
    modelo_id = request.args.get("modelo_id", type=int)
    turno = request.args.get("turno")

    if fecha_inicio:
        query = query.filter(modelo.fecha >= fecha_inicio)
    if fecha_fin:
        query = query.filter(modelo.fecha <= fecha_fin)
    if linea_id:
        query = query.filter(modelo.linea_id == linea_id)
    if modelo_id:
        query = query.filter(modelo.modelo_id == modelo_id)
    if turno:
        query = query.filter(modelo.turno == turno)

    return query
