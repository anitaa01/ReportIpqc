from extensions import db


class PuntoIPQC(db.Model):
    __tablename__ = "puntos_inspeccionIPQC"

    id = db.Column(db.Integer, primary_key=True)
    area_problema = db.Column(db.Text, nullable=False)
    puntos_ins = db.Column(db.Text, nullable=False)
    accion_correctiva = db.Column(db.Text, nullable=False)
    modelo_aplica_id = db.Column(db.Integer, db.ForeignKey("modelos.id"), nullable=True)
    solo_linea_larga = db.Column(db.Boolean, nullable=False, default=False)
    orden = db.Column(db.SmallInteger, nullable=False)
    activo = db.Column(db.Boolean, nullable=False, default=True)

    def es_na(self, modelo_id, tipo_linea):
        if self.modelo_aplica_id and self.modelo_aplica_id != modelo_id:
            return True
        if self.solo_linea_larga and tipo_linea == "corta":
            return True
        return False

    def to_dict(self, modelo_id=None, tipo_linea=None):
        dato = {
            "id": self.id,
            "area": self.area_problema,
            "descripcion": self.puntos_ins,
            "accion_correctiva": self.accion_correctiva,
            "orden": self.orden,
            "modelo_aplica_id": self.modelo_aplica_id,
            "solo_linea_larga": bool(self.solo_linea_larga),
        }
        if modelo_id is not None or tipo_linea is not None:
            dato["na_automatico"] = self.es_na(modelo_id, tipo_linea)
        return dato
