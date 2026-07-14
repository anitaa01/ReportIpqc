from extensions import db


class Linea(db.Model):
    __tablename__ = "lineas"

    id = db.Column(db.Integer, primary_key=True)
    clave = db.Column(db.String(10), nullable=False, unique=True)
    nombre = db.Column(db.String(50), nullable=False)
    tipo = db.Column(db.Enum("larga", "corta", name="tipo_linea"), nullable=False)
    activa = db.Column(db.Boolean, nullable=False, default=True)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())
    actualizado_en = db.Column(db.DateTime, server_default=db.func.now())

    def to_dict(self):
        return {
            "id": self.id,
            "clave": self.clave,
            "nombre": self.nombre,
            "tipo": self.tipo,
            "activa": bool(self.activa),
        }
