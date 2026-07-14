from extensions import db


class Sincronizacion(db.Model):
    __tablename__ = "sincronizacion"

    id = db.Column(db.BigInteger, primary_key=True)
    tabla_afectada = db.Column(db.String(80))
    registro_id = db.Column(db.BigInteger)
    accion = db.Column(db.Enum("INSERT", "UPDATE", "DELETE", name="accion_sync"))
    sincronizado = db.Column(db.Boolean, default=False)
    fecha = db.Column(db.DateTime, server_default=db.func.now())
