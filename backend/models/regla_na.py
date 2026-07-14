from extensions import db


class ReglaNA(db.Model):
    __tablename__ = "reglas_na"

    id = db.Column(db.Integer, primary_key=True)
    modelo_id = db.Column(db.Integer, db.ForeignKey("modelos.id"))
    punto_id = db.Column(db.Integer, db.ForeignKey("puntos_inspeccion.id"), nullable=False)
    aplica_linea_corta = db.Column(db.Boolean, nullable=False, default=False)
    activa = db.Column(db.Boolean, nullable=False, default=True)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())

    modelo = db.relationship("Modelo")
    punto = db.relationship("PuntoInspeccion")

    def to_dict(self):
        return {
            "id": self.id,
            "modelo_id": self.modelo_id,
            "modelo_clave": self.modelo.clave if self.modelo else None,
            "punto_id": self.punto_id,
            "punto_numero": self.punto.numero if self.punto else None,
            "aplica_linea_corta": bool(self.aplica_linea_corta),
            "activa": bool(self.activa),
        }
