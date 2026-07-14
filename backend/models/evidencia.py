from extensions import db


class Evidencia(db.Model):
    __tablename__ = "evidencias"

    id = db.Column(db.BigInteger, primary_key=True)
    reporte_id = db.Column(db.Integer, db.ForeignKey("reportes_lpr.id"), nullable=False)
    nombre_archivo = db.Column(db.String(255))
    ruta = db.Column(db.String(255))
    fecha = db.Column(db.DateTime, server_default=db.func.now())
