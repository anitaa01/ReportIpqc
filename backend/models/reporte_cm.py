from extensions import db


class ReporteCM(db.Model):
    __tablename__ = "reportes_cm"

    id = db.Column(db.Integer, primary_key=True)
    tipo = db.Column(db.Enum("IPQC", "OQA", name="tipo_cm"), nullable=False)
    linea_id = db.Column(db.Integer, db.ForeignKey("lineas.id"), nullable=False)
    modelo_id = db.Column(db.Integer, db.ForeignKey("modelos.id"), nullable=False)
    turno = db.Column(db.String(20), nullable=False)
    hora = db.Column(db.Time, nullable=False)
    wo = db.Column(db.String(50), nullable=False)
    modelo_cliente = db.Column(db.String(100), nullable=False)
    cantidad = db.Column(db.Integer, nullable=False)
    modelo_tpv = db.Column(db.String(100), nullable=False)
    proveedor = db.Column(db.String(100))
    responsable_linea = db.Column(db.String(100), nullable=False)
    inspector_ipqc = db.Column(db.String(100), nullable=False)
    fecha = db.Column(db.Date, nullable=False)
    auditor = db.Column(db.String(100))
    pd_produccion = db.Column(db.String(100))
    revisado_por = db.Column(db.String(100))
    estado = db.Column(
        db.Enum("borrador", "guardado", "exportado", name="estado_reporte_cm"),
        nullable=False,
        default="borrador",
    )
    sincronizado = db.Column(db.Boolean, nullable=False, default=False)
    creado_en = db.Column(db.DateTime, server_default=db.func.now())
    actualizado_en = db.Column(db.DateTime, server_default=db.func.now())

    linea = db.relationship("Linea")
    modelo = db.relationship("Modelo")
    items = db.relationship(
        "ItemCM", back_populates="reporte", cascade="all, delete-orphan",
        order_by="ItemCM.numero_fila",
    )

    def to_dict_list(self):
        return {
            "id": self.id,
            "tipo": self.tipo,
            "linea": self.linea.clave if self.linea else None,
            "modelo": self.modelo.clave if self.modelo else None,
            "turno": self.turno,
            "fecha": self.fecha.isoformat() if self.fecha else None,
            "inspector_ipqc": self.inspector_ipqc,
            "estado": self.estado,
        }

    def to_dict_full(self):
        return {
            "id": self.id,
            "tipo": self.tipo,
            "linea_id": self.linea_id,
            "modelo_id": self.modelo_id,
            "linea": self.linea.to_dict() if self.linea else None,
            "modelo": self.modelo.to_dict() if self.modelo else None,
            "turno": self.turno,
            "hora": self.hora.strftime("%H:%M") if self.hora else None,
            "wo": self.wo,
            "modelo_cliente": self.modelo_cliente,
            "cantidad": self.cantidad,
            "modelo_tpv": self.modelo_tpv,
            "proveedor": self.proveedor,
            "responsable_linea": self.responsable_linea,
            "inspector_ipqc": self.inspector_ipqc,
            "fecha": self.fecha.isoformat() if self.fecha else None,
            "auditor": self.auditor,
            "pd_produccion": self.pd_produccion,
            "revisado_por": self.revisado_por,
            "estado": self.estado,
            "items": [item.to_dict() for item in self.items],
        }
