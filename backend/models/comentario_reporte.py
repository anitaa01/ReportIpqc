from extensions import db


class ComentarioReporte(db.Model):
    __tablename__ = "comentarios_reporte"

    id = db.Column(db.BigInteger, primary_key=True)
    reporte_tipo = db.Column(db.Enum("lpr", "cm", name="reporte_tipo_comentario"), nullable=False)
    reporte_id = db.Column(db.Integer, nullable=False)
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuarios.id"), nullable=False)
    texto = db.Column(db.Text, nullable=False)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())

    autor = db.relationship("Usuario")

    def to_dict(self):
        return {
            "id": self.id,
            "texto": self.texto,
            "autor": self.autor.nombre if self.autor else None,
            "creado_en": self.creado_en.isoformat() if self.creado_en else None,
        }
