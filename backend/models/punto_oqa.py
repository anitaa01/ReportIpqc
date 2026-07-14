from extensions import db


class PuntoOQA(db.Model):
    __tablename__ = "puntos_inspeccionQA"

    id = db.Column(db.Integer, primary_key=True)
    modelo_area = db.Column(db.Text, nullable=False)
    puntos_ins = db.Column(db.Text, nullable=False)
    accion_correctiva = db.Column(db.Text, nullable=False)
    modelo_aplica_id = db.Column(db.Integer, db.ForeignKey("modelos.id"), nullable=True)
    orden = db.Column(db.SmallInteger, nullable=False)
    activo = db.Column(db.Boolean, nullable=False, default=True)

    def es_na(self, modelo_id):
        return bool(self.modelo_aplica_id and self.modelo_aplica_id != modelo_id)

    def to_dict(self, modelo_id=None):
        dato = {
            "id": self.id,
            "area": self.modelo_area,
            "descripcion": self.puntos_ins,
            "accion_correctiva": self.accion_correctiva,
            "orden": self.orden,
            "modelo_aplica_id": self.modelo_aplica_id,
        }
        if modelo_id is not None:
            dato["na_automatico"] = self.es_na(modelo_id)
        return dato
