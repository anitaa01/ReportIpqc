from extensions import db


class Auditoria(db.Model):
    __tablename__ = "auditoria"

    id = db.Column(db.BigInteger, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuarios.id"))
    accion = db.Column(db.String(100), nullable=False)
    tabla_afectada = db.Column(db.String(80), nullable=False)
    registro_id = db.Column(db.BigInteger)
    fecha = db.Column(db.DateTime, server_default=db.func.now())

    @classmethod
    def registrar(cls, usuario_id, accion, tabla_afectada, registro_id):
        db.session.add(
            cls(
                usuario_id=usuario_id,
                accion=accion,
                tabla_afectada=tabla_afectada,
                registro_id=registro_id,
            )
        )
