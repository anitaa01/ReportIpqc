from extensions import db


class Usuario(db.Model):
    __tablename__ = "usuarios"

    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    usuario = db.Column(db.String(50), nullable=False, unique=True)
    contrasena_hash = db.Column(db.String(255), nullable=False)
    rol_id = db.Column(db.Integer, db.ForeignKey("roles.id"))
    activo = db.Column(db.Boolean, nullable=False, default=True)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())
    actualizado_en = db.Column(db.DateTime, server_default=db.func.now())

    rol = db.relationship("Rol")

    ROL_SLUGS = {
        "supervisor": "supervisor",
        "encargado": "encargado",
        "inspector": "inspector",
    }

    @property
    def rol_slug(self):
        if not self.rol:
            return None
        return self.ROL_SLUGS.get(self.rol.nombre.lower(), self.rol.nombre.lower())

    def to_dict(self):
        return {
            "id": self.id,
            "nombre": self.nombre,
            "usuario": self.usuario,
            "rol": self.rol_slug,
            "activo": bool(self.activo),
        }
