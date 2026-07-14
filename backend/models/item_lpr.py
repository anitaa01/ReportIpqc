from extensions import db


class ItemLPR(db.Model):
    __tablename__ = "items_lpr"
    __table_args__ = (db.UniqueConstraint("reporte_id", "punto_id", name="uq_reporte_punto"),)

    id = db.Column(db.Integer, primary_key=True)
    reporte_id = db.Column(db.Integer, db.ForeignKey("reportes_lpr.id"), nullable=False)
    punto_id = db.Column(db.Integer, db.ForeignKey("puntos_inspeccion.id"), nullable=False)
    resultado = db.Column(
        db.Enum("OK", "NG", "N/A", name="resultado_lpr"), nullable=False, default="N/A"
    )
    observaciones = db.Column(db.Text)
    aplicado_auto = db.Column(db.Boolean, nullable=False, default=False)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())
    actualizado_en = db.Column(db.DateTime, server_default=db.func.now())

    reporte = db.relationship("ReporteLPR", back_populates="items")
    punto = db.relationship("PuntoInspeccion")

    def to_dict(self):
        return {
            "punto_id": self.punto_id,
            "numero": self.punto.numero if self.punto else None,
            "resultado": self.resultado,
            "observaciones": self.observaciones,
            "aplicado_auto": bool(self.aplicado_auto),
        }
