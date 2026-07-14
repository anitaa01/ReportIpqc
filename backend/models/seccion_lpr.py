from extensions import db


class SeccionLPR(db.Model):
    __tablename__ = "secciones_lpr"

    id = db.Column(db.Integer, primary_key=True)
    orden = db.Column(db.SmallInteger, nullable=False)
    nombre_es = db.Column(db.String(150), nullable=False)
    nombre_en = db.Column(db.String(150), nullable=False)
    activa = db.Column(db.Boolean, nullable=False, default=True)

    puntos = db.relationship(
        "PuntoInspeccion", back_populates="seccion", order_by="PuntoInspeccion.orden"
    )
