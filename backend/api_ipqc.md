# API REST — Sistema IPQC
**Trend Smart CE México S. de R.L. de C.V.**  
Versión 1.0 | Junio 2026  
Base URL: `http://localhost:5000/api`

---

## Índice

1. [Autenticación](#1-autenticación)
2. [Catálogo de Líneas](#2-catálogo-de-líneas)
3. [Catálogo de Modelos](#3-catálogo-de-modelos)
4. [Puntos de Inspección y Reglas de N/A](#4-puntos-de-inspección-y-reglas-de-na)
5. [Line Patrol Report (QR2QA14)](#5-line-patrol-report-qr2qa14)
6. [IPQC Countermeasures Check List (QR2QA39-IPQC)](#6-ipqc-countermeasures-check-list-qr2qa39-ipqc)
7. [OQA Countermeasures Check List (QR2QA39-OQA)](#7-oqa-countermeasures-check-list-qr2qa39-oqa)
8. [Exportación a Excel](#8-exportación-a-excel)
9. [Sincronización Offline](#9-sincronización-offline)
10. [Administración](#10-administración)

---

## Convenciones generales

- Todas las peticiones y respuestas usan `Content-Type: application/json`.
- La autenticación se realiza mediante token JWT en el encabezado `Authorization: Bearer <token>`.
- Los errores siguen la estructura:

```json
{
  "error": "Descripción del error",
  "codigo": 400
}
```

- Códigos de estado utilizados:

| Código | Significado |
|--------|-------------|
| 200 | OK |
| 201 | Creado correctamente |
| 400 | Solicitud inválida |
| 401 | No autenticado |
| 403 | Sin permisos |
| 404 | Recurso no encontrado |
| 500 | Error interno del servidor |

---

## 1. Autenticación

### POST `/auth/login`

Inicia sesión y devuelve el token JWT.

**Body:**
```json
{
  "usuario": "karen.farrera",
  "contrasena": "********"
}
```

**Respuesta 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": {
    "id": 1,
    "nombre": "Karen Farrera",
    "rol": "inspector"
  }
}
```

---

### POST `/auth/logout`

Invalida el token actual.

**Respuesta 200:**
```json
{
  "mensaje": "Sesión cerrada correctamente"
}
```

---

## 2. Catálogo de Líneas

### GET `/lineas`

Devuelve todas las líneas de producción activas.

**Respuesta 200:**
```json
[
  {
    "id": 1,
    "clave": "T01",
    "nombre": "Línea T01",
    "tipo": "larga",
    "activa": true
  },
  {
    "id": 2,
    "clave": "T02",
    "nombre": "Línea T02",
    "tipo": "corta",
    "activa": true
  }
]
```

---

### GET `/lineas/:id`

Devuelve una línea específica por ID.

**Respuesta 200:**
```json
{
  "id": 1,
  "clave": "T01",
  "nombre": "Línea T01",
  "tipo": "larga",
  "activa": true
}
```

---

### POST `/lineas`

Crea una nueva línea de producción. **Requiere rol admin.**

**Body:**
```json
{
  "clave": "T09",
  "nombre": "Línea T09",
  "tipo": "larga"
}
```

**Respuesta 201:**
```json
{
  "id": 9,
  "clave": "T09",
  "nombre": "Línea T09",
  "tipo": "larga",
  "activa": true
}
```

---

### PUT `/lineas/:id`

Actualiza una línea existente. **Requiere rol admin.**

**Body:**
```json
{
  "nombre": "Línea T09 actualizada",
  "tipo": "corta"
}
```

**Respuesta 200:**
```json
{
  "id": 9,
  "clave": "T09",
  "nombre": "Línea T09 actualizada",
  "tipo": "corta",
  "activa": true
}
```

---

### DELETE `/lineas/:id`

Desactiva una línea (baja lógica). **Requiere rol admin.**

**Respuesta 200:**
```json
{
  "mensaje": "Línea desactivada correctamente"
}
```

---

## 3. Catálogo de Modelos

### GET `/modelos`

Devuelve todos los modelos activos.

**Respuesta 200:**
```json
[
  { "id": 1, "clave": "BBY",       "nombre": "Best Buy",  "activo": true },
  { "id": 2, "clave": "SONY",      "nombre": "Sony",      "activo": true },
  { "id": 3, "clave": "ONN_VIZIO", "nombre": "ONN Vizio", "activo": true }
]
```

---

### GET `/modelos/:id`

Devuelve un modelo específico por ID.

---

### POST `/modelos`

Crea un nuevo modelo. **Requiere rol admin.**

**Body:**
```json
{
  "clave": "TCL",
  "nombre": "TCL"
}
```

**Respuesta 201:**
```json
{
  "id": 9,
  "clave": "TCL",
  "nombre": "TCL",
  "activo": true
}
```

---

### PUT `/modelos/:id`

Actualiza un modelo existente. **Requiere rol admin.**

---

### DELETE `/modelos/:id`

Desactiva un modelo (baja lógica). **Requiere rol admin.**

---

## 4. Puntos de Inspección y Reglas de N/A

### GET `/puntos-inspeccion`

Devuelve todos los puntos del checklist QR2QA14, agrupados por sección.

**Respuesta 200:**
```json
[
  {
    "seccion_id": 1,
    "seccion_es": "Aplicación de hoja de máquina de pegamento",
    "seccion_en": "Glue Machine Application Sheet",
    "puntos": [
      {
        "id": 1,
        "numero": "1.0",
        "descripcion_es": "...",
        "descripcion_en": "...",
        "orden": 1
      },
      {
        "id": 2,
        "numero": "1.1",
        "descripcion_es": "...",
        "descripcion_en": "...",
        "orden": 2
      }
    ]
  }
]
```

---

### GET `/reglas-na`

Devuelve todas las reglas de N/A. Se puede filtrar por modelo y tipo de línea.

**Query params opcionales:**
- `modelo_id` — filtra por modelo
- `tipo_linea` — `larga` o `corta`

**Ejemplo:** `GET /api/reglas-na?modelo_id=1&tipo_linea=corta`

**Respuesta 200:**
```json
[
  {
    "modelo_id": 1,
    "modelo_clave": "BBY",
    "punto_id": 14,
    "punto_numero": "2.5",
    "aplica_linea_corta": false
  }
]
```

---

### GET `/reglas-na/resolver`

Dado un modelo y una línea, devuelve la lista de IDs de puntos que deben marcarse N/A automáticamente. Este es el endpoint principal que consume el frontend al cargar el formulario.

**Query params requeridos:**
- `modelo_id`
- `linea_id`

**Ejemplo:** `GET /api/reglas-na/resolver?modelo_id=1&linea_id=2`

**Respuesta 200:**
```json
{
  "puntos_na": [5, 14, 22, 28, 29, 30, 38, 43, 1, 2]
}
```

---

### POST `/reglas-na`

Crea una nueva regla de N/A para un modelo y punto. **Requiere rol admin.**

**Body:**
```json
{
  "modelo_id": 9,
  "punto_id": 5,
  "aplica_linea_corta": false
}
```

**Respuesta 201:**
```json
{
  "id": 85,
  "modelo_id": 9,
  "punto_id": 5,
  "aplica_linea_corta": false,
  "activa": true
}
```

---

### DELETE `/reglas-na/:id`

Elimina una regla de N/A. **Requiere rol admin.**

---

## 5. Line Patrol Report (QR2QA14)

### GET `/reportes/lpr`

Devuelve el historial de reportes LPR con filtros opcionales.

**Query params opcionales:**
- `fecha_inicio` — formato `YYYY-MM-DD`
- `fecha_fin` — formato `YYYY-MM-DD`
- `linea_id`
- `modelo_id`
- `turno`

**Respuesta 200:**
```json
[
  {
    "id": 1,
    "linea": "T01",
    "modelo": "BBY",
    "turno": "Matutino",
    "fecha": "2026-06-26",
    "inspector_ipqc": "Karen Farrera",
    "estado": "guardado"
  }
]
```

---

### GET `/reportes/lpr/:id`

Devuelve un reporte LPR completo con su encabezado y todos los items.

**Respuesta 200:**
```json
{
  "id": 1,
  "linea_id": 1,
  "modelo_id": 1,
  "turno": "Matutino",
  "hora": "07:30",
  "wo": "WO-20260626-001",
  "cantidad_target": 150,
  "modelo_cliente": "55UN7300",
  "modelo_tpv": "TPV-55A",
  "cliente": "Best Buy",
  "responsable_linea": "Juan López",
  "inspector_ipqc": "Karen Farrera",
  "fecha": "2026-06-26",
  "auditor": "Karen Farrera",
  "pd_produccion": "Juan López",
  "revisado_por": "Ing. Durazo",
  "estado": "guardado",
  "items": [
    {
      "punto_id": 1,
      "numero": "1.0",
      "resultado": "N/A",
      "observaciones": "No aplica para este modelo/línea",
      "aplicado_auto": true
    },
    {
      "punto_id": 3,
      "numero": "1.2",
      "resultado": "OK",
      "observaciones": "",
      "aplicado_auto": false
    }
  ]
}
```

---

### POST `/reportes/lpr`

Crea un nuevo reporte LPR con su encabezado e items.

**Body:**
```json
{
  "linea_id": 1,
  "modelo_id": 1,
  "turno": "Matutino",
  "hora": "07:30",
  "wo": "WO-20260626-001",
  "cantidad_target": 150,
  "modelo_cliente": "55UN7300",
  "modelo_tpv": "TPV-55A",
  "cliente": "Best Buy",
  "responsable_linea": "Juan López",
  "inspector_ipqc": "Karen Farrera",
  "fecha": "2026-06-26",
  "auditor": "Karen Farrera",
  "pd_produccion": "Juan López",
  "revisado_por": "Ing. Durazo",
  "items": [
    {
      "punto_id": 1,
      "resultado": "N/A",
      "observaciones": "No aplica para este modelo/línea",
      "aplicado_auto": true
    },
    {
      "punto_id": 3,
      "resultado": "OK",
      "observaciones": ""
    }
  ]
}
```

**Respuesta 201:**
```json
{
  "id": 42,
  "mensaje": "Reporte LPR creado correctamente"
}
```

---

### PUT `/reportes/lpr/:id`

Actualiza un reporte LPR existente (encabezado e items).

**Body:** misma estructura que POST.

**Respuesta 200:**
```json
{
  "mensaje": "Reporte LPR actualizado correctamente"
}
```

---

### DELETE `/reportes/lpr/:id`

Elimina un reporte LPR. **Requiere rol admin.**

**Respuesta 200:**
```json
{
  "mensaje": "Reporte eliminado correctamente"
}
```

---

## 6. IPQC Countermeasures Check List (QR2QA39-IPQC)

### GET `/reportes/cm/ipqc`

Devuelve el historial de reportes IPQC Countermeasures con filtros opcionales.

**Query params opcionales:** `fecha_inicio`, `fecha_fin`, `linea_id`, `modelo_id`, `turno`

**Respuesta 200:**
```json
[
  {
    "id": 5,
    "tipo": "IPQC",
    "linea": "T05",
    "modelo": "SONY",
    "turno": "Matutino",
    "fecha": "2026-06-26",
    "inspector_ipqc": "Karen Farrera",
    "estado": "guardado"
  }
]
```

---

### GET `/reportes/cm/ipqc/:id`

Devuelve un reporte IPQC Countermeasures completo.

**Respuesta 200:**
```json
{
  "id": 5,
  "tipo": "IPQC",
  "linea_id": 2,
  "modelo_id": 2,
  "turno": "Matutino",
  "hora": "08:00",
  "wo": "WO-20260626-002",
  "modelo_cliente": "BRAVIA-55",
  "cantidad": 80,
  "modelo_tpv": "TPV-55S",
  "proveedor": "Proveedor XYZ",
  "responsable_linea": "María Ríos",
  "inspector_ipqc": "Karen Farrera",
  "fecha": "2026-06-26",
  "auditor": "Karen Farrera",
  "pd_produccion": "María Ríos",
  "revisado_por": "Ing. Durazo",
  "estado": "guardado",
  "items": [
    {
      "id": 1,
      "numero_fila": 1,
      "area_modelo": "Línea de ensamble",
      "puntos_inspeccion": "Tornillo faltante en módulo trasero",
      "acciones_correctivas": "Se reapretaron todos los tornillos del lote",
      "resultado": "OK",
      "observaciones": "Verificado a las 09:15"
    }
  ]
}
```

---

### POST `/reportes/cm/ipqc`

Crea un nuevo reporte IPQC Countermeasures.

**Body:**
```json
{
  "linea_id": 2,
  "modelo_id": 2,
  "turno": "Matutino",
  "hora": "08:00",
  "wo": "WO-20260626-002",
  "modelo_cliente": "BRAVIA-55",
  "cantidad": 80,
  "modelo_tpv": "TPV-55S",
  "proveedor": "Proveedor XYZ",
  "responsable_linea": "María Ríos",
  "inspector_ipqc": "Karen Farrera",
  "fecha": "2026-06-26",
  "auditor": "Karen Farrera",
  "pd_produccion": "María Ríos",
  "revisado_por": "Ing. Durazo",
  "items": [
    {
      "numero_fila": 1,
      "area_modelo": "Línea de ensamble",
      "puntos_inspeccion": "Tornillo faltante en módulo trasero",
      "acciones_correctivas": "Se reapretaron todos los tornillos del lote",
      "resultado": "OK",
      "observaciones": "Verificado a las 09:15"
    }
  ]
}
```

**Respuesta 201:**
```json
{
  "id": 5,
  "mensaje": "Reporte IPQC Countermeasures creado correctamente"
}
```

---

### PUT `/reportes/cm/ipqc/:id`

Actualiza un reporte IPQC Countermeasures existente.

**Body:** misma estructura que POST.

**Respuesta 200:**
```json
{
  "mensaje": "Reporte IPQC Countermeasures actualizado correctamente"
}
```

---

### DELETE `/reportes/cm/ipqc/:id`

Elimina un reporte IPQC Countermeasures. **Requiere rol admin.**

---

## 7. OQA Countermeasures Check List (QR2QA39-OQA)

La estructura es idéntica al módulo IPQC Countermeasures. La única diferencia es que el campo `area_modelo` representa el modelo o área OQA auditada en lugar de "Area/Problema".

### GET `/reportes/cm/oqa`

Devuelve el historial de reportes OQA Countermeasures.

**Query params opcionales:** `fecha_inicio`, `fecha_fin`, `linea_id`, `modelo_id`, `turno`

---

### GET `/reportes/cm/oqa/:id`

Devuelve un reporte OQA Countermeasures completo. Misma estructura de respuesta que IPQC con `"tipo": "OQA"`.

---

### POST `/reportes/cm/oqa`

Crea un nuevo reporte OQA Countermeasures. Mismo body que IPQC.

**Respuesta 201:**
```json
{
  "id": 12,
  "mensaje": "Reporte OQA Countermeasures creado correctamente"
}
```

---

### PUT `/reportes/cm/oqa/:id`

Actualiza un reporte OQA Countermeasures existente.

---

### DELETE `/reportes/cm/oqa/:id`

Elimina un reporte OQA Countermeasures. **Requiere rol admin.**

---

## 8. Exportación a Excel

### GET `/exportar/lpr/:id`

Genera y descarga el archivo `.xlsx` del reporte LPR con el formato visual del QR2QA14.

**Respuesta 200:**  
Archivo binario `.xlsx` con encabezado:
```
Content-Disposition: attachment; filename="LPR_T01_2026-06-26.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

---

### GET `/exportar/cm/ipqc/:id`

Genera y descarga el archivo `.xlsx` del reporte IPQC Countermeasures con el formato del QR2QA39-IPQC.

**Respuesta 200:**  
Archivo binario `.xlsx` con encabezado:
```
Content-Disposition: attachment; filename="CM_IPQC_T05_2026-06-26.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

---

### GET `/exportar/cm/oqa/:id`

Genera y descarga el archivo `.xlsx` del reporte OQA Countermeasures con el formato del QR2QA39-OQA.

**Respuesta 200:**  
Archivo binario `.xlsx` con encabezado:
```
Content-Disposition: attachment; filename="CM_OQA_T05_2026-06-26.xlsx"
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
```

---

## 9. Sincronización Offline

### POST `/sync`

Recibe un lote de reportes generados en modo offline (almacenados en IndexedDB) y los persiste en la base de datos del servidor.

**Body:**
```json
{
  "reportes_lpr": [
    {
      "id_local": "local-uuid-001",
      "linea_id": 1,
      "modelo_id": 1,
      "turno": "Matutino",
      "hora": "07:30",
      "wo": "WO-20260626-001",
      "cantidad_target": 150,
      "modelo_cliente": "55UN7300",
      "modelo_tpv": "TPV-55A",
      "cliente": "Best Buy",
      "responsable_linea": "Juan López",
      "inspector_ipqc": "Karen Farrera",
      "fecha": "2026-06-26",
      "auditor": "Karen Farrera",
      "pd_produccion": "Juan López",
      "revisado_por": "Ing. Durazo",
      "items": []
    }
  ],
  "reportes_cm": [
    {
      "id_local": "local-uuid-002",
      "tipo": "IPQC",
      "linea_id": 2,
      "modelo_id": 2,
      "items": []
    }
  ]
}
```

**Respuesta 200:**
```json
{
  "sincronizados": {
    "reportes_lpr": [
      { "id_local": "local-uuid-001", "id_servidor": 42 }
    ],
    "reportes_cm": [
      { "id_local": "local-uuid-002", "id_servidor": 5 }
    ]
  },
  "errores": []
}
```

---

### GET `/sync/pendientes`

Devuelve el número de reportes pendientes de sincronización en el servidor.

**Respuesta 200:**
```json
{
  "pendientes_lpr": 3,
  "pendientes_cm": 1
}
```

---

## 10. Administración

> Todos los endpoints de esta sección requieren **rol admin**.

### GET `/admin/usuarios`

Devuelve todos los usuarios registrados en el sistema.

**Respuesta 200:**
```json
[
  {
    "id": 1,
    "nombre": "Karen Farrera",
    "usuario": "karen.farrera",
    "rol": "inspector",
    "activo": true
  }
]
```

---

### POST `/admin/usuarios`

Crea un nuevo usuario.

**Body:**
```json
{
  "nombre": "María Ríos",
  "usuario": "maria.rios",
  "contrasena": "********",
  "rol": "inspector"
}
```

**Respuesta 201:**
```json
{
  "id": 2,
  "nombre": "María Ríos",
  "usuario": "maria.rios",
  "rol": "inspector",
  "activo": true
}
```

---

### PUT `/admin/usuarios/:id`

Actualiza los datos de un usuario (nombre, rol, estado activo).

**Body:**
```json
{
  "nombre": "María Ríos González",
  "rol": "admin",
  "activo": true
}
```

---

### DELETE `/admin/usuarios/:id`

Desactiva un usuario (baja lógica).

**Respuesta 200:**
```json
{
  "mensaje": "Usuario desactivado correctamente"
}
```

---

### GET `/admin/reportes`

Devuelve el historial completo de todos los reportes (LPR, IPQC y OQA) con filtros.

**Query params opcionales:** `tipo` (`lpr`, `ipqc`, `oqa`), `fecha_inicio`, `fecha_fin`, `linea_id`, `modelo_id`, `turno`

**Respuesta 200:**
```json
[
  {
    "id": 1,
    "tipo": "LPR",
    "linea": "T01",
    "modelo": "BBY",
    "turno": "Matutino",
    "fecha": "2026-06-26",
    "inspector_ipqc": "Karen Farrera",
    "estado": "exportado"
  }
]
```

---

*Fin del documento — API REST Sistema IPQC v1.0*
