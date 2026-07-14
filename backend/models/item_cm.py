from extensions import db


class ItemCM(db.Model):
    __tablename__ = "items_cm"

    id = db.Column(db.Integer, primary_key=True)
    reporte_id = db.Column(db.Integer, db.ForeignKey("reportes_cm.id"), nullable=False)
    numero_fila = db.Column(db.SmallInteger, nullable=False)
    punto_id = db.Column(db.Integer, nullable=True)
    area_modelo = db.Column(db.String(255))
    puntos_inspeccion = db.Column(db.Text)
    acciones_correctivas = db.Column(db.Text)
    resultado = db.Column(
        db.Enum("OK", "NG", "N/A", name="resultado_cm"), nullable=False, default="N/A"
    )
    observaciones = db.Column(db.Text)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())
    actualizado_en = db.Column(db.DateTime, server_default=db.func.now())

    reporte = db.relationship("ReporteCM", back_populates="items")

    def to_dict(self):
        return {
            "id": self.id,
            "numero_fila": self.numero_fila,
            "punto_id": self.punto_id,
            "area_modelo": self.area_modelo,
            "puntos_inspeccion": self.puntos_inspeccion,
            "acciones_correctivas": self.acciones_correctivas,
            "resultado": self.resultado,
            "observaciones": self.observaciones,
        }
