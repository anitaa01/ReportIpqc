from io import BytesIO

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ENCABEZADO_FILL = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
ENCABEZADO_FONT = Font(color="FFFFFF", bold=True)
TITULO_FONT = Font(bold=True, size=14)
NEGRITA = Font(bold=True)


def _autoajustar_columnas(hoja):
    for col_cells in hoja.columns:
        letra = get_column_letter(col_cells[0].column)
        longitud = max((len(str(c.value)) if c.value is not None else 0) for c in col_cells)
        hoja.column_dimensions[letra].width = min(max(longitud + 2, 10), 60)


def _escribir_datos_generales(hoja, fila_inicio, campos):
    fila = fila_inicio
    for etiqueta, valor in campos:
        hoja.cell(row=fila, column=1, value=etiqueta).font = NEGRITA
        hoja.cell(row=fila, column=2, value=valor)
        fila += 1
    return fila


def construir_workbook_lpr(reporte):
    wb = Workbook()
    hoja = wb.active
    hoja.title = "QR2QA14 - LPR"

    hoja.merge_cells("A1:D1")
    hoja["A1"] = "Line Patrol Report (QR2QA14)"
    hoja["A1"].font = TITULO_FONT

    fila = _escribir_datos_generales(
        hoja,
        3,
        [
            ("Línea", reporte.linea.clave if reporte.linea else ""),
            ("Modelo", reporte.modelo.clave if reporte.modelo else ""),
            ("Turno", reporte.turno),
            ("Hora", reporte.hora.strftime("%H:%M") if reporte.hora else ""),
            ("W.O.", reporte.wo),
            ("Cantidad / Target", reporte.cantidad_target),
            ("Modelo del cliente", reporte.modelo_cliente),
            ("Modelo TPV", reporte.modelo_tpv),
            ("Cliente", reporte.cliente),
            ("Responsable de línea", reporte.responsable_linea),
            ("Inspector IPQC", reporte.inspector_ipqc),
            ("Fecha", reporte.fecha.isoformat() if reporte.fecha else ""),
            ("Auditor", reporte.auditor or ""),
            ("PD Producción", reporte.pd_produccion or ""),
            ("Revisó", reporte.revisado_por or ""),
        ],
    )

    fila += 1
    encabezados = ["No.", "Descripción (ES)", "Descripción (EN)", "Resultado", "Observaciones"]
    for col, texto in enumerate(encabezados, start=1):
        celda = hoja.cell(row=fila, column=col, value=texto)
        celda.fill = ENCABEZADO_FILL
        celda.font = ENCABEZADO_FONT
        celda.alignment = Alignment(horizontal="center")

    fila += 1
    for item in reporte.items:
        punto = item.punto
        hoja.cell(row=fila, column=1, value=punto.numero if punto else "")
        hoja.cell(row=fila, column=2, value=punto.descripcion_es if punto else "")
        hoja.cell(row=fila, column=3, value=punto.descripcion_en if punto else "")
        hoja.cell(row=fila, column=4, value=item.resultado)
        hoja.cell(row=fila, column=5, value=item.observaciones or "")
        fila += 1

    _autoajustar_columnas(hoja)

    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer


def construir_workbook_cm(reporte):
    wb = Workbook()
    hoja = wb.active
    titulo = "IPQC" if reporte.tipo == "IPQC" else "OQA"
    hoja.title = f"QR2QA39 - {titulo}"

    hoja.merge_cells("A1:D1")
    hoja["A1"] = f"{titulo} Countermeasures Check List (QR2QA39-{titulo})"
    hoja["A1"].font = TITULO_FONT

    fila = _escribir_datos_generales(
        hoja,
        3,
        [
            ("Línea", reporte.linea.clave if reporte.linea else ""),
            ("Modelo", reporte.modelo.clave if reporte.modelo else ""),
            ("Turno", reporte.turno),
            ("Hora", reporte.hora.strftime("%H:%M") if reporte.hora else ""),
            ("W.O.", reporte.wo),
            ("Modelo del cliente", reporte.modelo_cliente),
            ("Cantidad", reporte.cantidad),
            ("Modelo TPV", reporte.modelo_tpv),
            ("Proveedor", reporte.proveedor or ""),
            ("Responsable de línea", reporte.responsable_linea),
            ("Inspector IPQC", reporte.inspector_ipqc),
            ("Fecha", reporte.fecha.isoformat() if reporte.fecha else ""),
            ("Auditor", reporte.auditor or ""),
            ("PD Producción", reporte.pd_produccion or ""),
            ("Revisó", reporte.revisado_por or ""),
        ],
    )

    fila += 1
    encabezados = [
        "No.",
        "Área / Modelo",
        "Puntos de inspección",
        "Acciones correctivas",
        "Resultado",
        "Observaciones",
    ]
    for col, texto in enumerate(encabezados, start=1):
        celda = hoja.cell(row=fila, column=col, value=texto)
        celda.fill = ENCABEZADO_FILL
        celda.font = ENCABEZADO_FONT
        celda.alignment = Alignment(horizontal="center")

    fila += 1
    for item in reporte.items:
        hoja.cell(row=fila, column=1, value=item.numero_fila)
        hoja.cell(row=fila, column=2, value=item.area_modelo or "")
        hoja.cell(row=fila, column=3, value=item.puntos_inspeccion or "")
        hoja.cell(row=fila, column=4, value=item.acciones_correctivas or "")
        hoja.cell(row=fila, column=5, value=item.resultado)
        hoja.cell(row=fila, column=6, value=item.observaciones or "")
        fila += 1

    _autoajustar_columnas(hoja)

    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer
