from flask import jsonify


def api_error(mensaje, codigo=400):
    return jsonify({"error": mensaje, "codigo": codigo}), codigo
