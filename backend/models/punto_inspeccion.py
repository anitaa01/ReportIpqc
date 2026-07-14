from extensions import db


class PuntoInspeccion(db.Model):
    __tablename__ = "puntos_inspeccion"

    id = db.Column(db.Integer, primary_key=True)
    seccion_id = db.Column(db.Integer, db.ForeignKey("secciones_lpr.id"), nullable=False)
    numero = db.Column(db.String(10), nullable=False, unique=True)
    descripcion_es = db.Column(db.Text, nullable=False)
    descripcion_en = db.Column(db.Text, nullable=False)
    orden = db.Column(db.SmallInteger, nullable=False)
    activo = db.Column(db.Boolean, nullable=False, default=True)

    seccion = db.relationship("SeccionLPR", back_populates="puntos")

    def to_dict(self):
        return {
            "id": self.id,
            "numero": self.numero,
            "descripcion_es": self.descripcion_es,
            "descripcion_en": self.descripcion_en,
            "orden": self.orden,
        }
