-- ============================================================
-- BASE DE DATOS: Sistema Web de Captura de Reportes IPQC
-- Empresa: Trend Smart CE México S. de R.L. de C.V.
-- Versión: 1.0 | Junio 2026
-- Autor: Karen Farrera
-- ============================================================

CREATE DATABASE IF NOT EXISTS ipqc_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ipqc_db;

-- ============================================================
-- SECCIÓN 1: CATÁLOGOS BASE
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: lineas
-- Catálogo de líneas de producción con su clasificación.
-- Líneas largas: T01, T05, T07, T08
-- Líneas cortas: T02, T03, T06, C01
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lineas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(10) NOT NULL UNIQUE COMMENT 'Identificador de línea, ej. T01, C01',
    nombre VARCHAR(50) NOT NULL COMMENT 'Nombre descriptivo de la línea',
    tipo ENUM('larga', 'corta') NOT NULL COMMENT 'Clasif. que determina reglas de N/A adicionales',
    activa TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = activa, 0 = desactivada',
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Catálogo de líneas de producción';

-- Datos iniciales de líneas
INSERT INTO lineas (clave, nombre, tipo) VALUES
    ('T01', 'Línea T01', 'larga'),
    ('T02', 'Línea T02', 'corta'),
    ('T03', 'Línea T03', 'corta'),
    ('T05', 'Línea T05', 'larga'),
    ('T06', 'Línea T06', 'corta'),
    ('T07', 'Línea T07', 'larga'),
    ('T08', 'Línea T08', 'larga'),
    ('C01', 'Línea C01', 'corta');


-- ------------------------------------------------------------
-- Tabla: modelos
-- Catálogo de modelos de cliente actualmente en producción.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS modelos (
    id          INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    clave       VARCHAR(30)     NOT NULL UNIQUE          COMMENT 'Nombre del modelo, ej. BBY, SONY',
    nombre      VARCHAR(100)    NOT NULL                 COMMENT 'Nombre completo del cliente/modelo',
    activo      TINYINT(1)      NOT NULL DEFAULT 1       COMMENT '1 = activo, 0 = desactivado',
    creado_en   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Catálogo de modelos de cliente';

-- Datos iniciales de modelos
INSERT INTO modelos (clave, nombre) VALUES
    ('BBY',       'Insignia'),
    ('SONY',      'Sony'),
    ('ONN_VIZIO', 'ONN-Vizio Element'),
    ('VIZIO',     'Vizio'),
    ('ELEMENT',   'Element'),
    ('PHILIPS',   'Philips'),
    ('SKYWORTH',  'Skyworth'),
    ('ROKU',      'Roku');


-- ============================================================
-- SECCIÓN 2: PUNTOS DE INSPECCIÓN (Line Patrol Report)
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: secciones_lpr
-- Agrupaciones del checklist QR2QA14.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS secciones_lpr (
    id          INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    orden       TINYINT UNSIGNED NOT NULL               COMMENT 'Orden de aparición en el formulario',
    nombre_es   VARCHAR(150)    NOT NULL                 COMMENT 'Nombre de la sección en español',
    nombre_en   VARCHAR(150)    NOT NULL                 COMMENT 'Nombre de la sección en inglés',
    activa      TINYINT(1)      NOT NULL DEFAULT 1
) ENGINE=InnoDB COMMENT='Secciones del formulario Line Patrol Report';

INSERT INTO secciones_lpr (orden, nombre_es, nombre_en) VALUES
    (0, 'Carros de almacenaje y Transporte', 'Storage and Transport Carts'),
    (1, 'Aplicación de hoja de máquina de pegamento', 'Glue Machine Application Sheet'),
    (2, 'Procesos de BLU expuestos con goma', 'BLU processes exposed with rubber'),
    (3, 'Grabado de provisiong General', 'Provisioning recordGeneral'),
    (4, 'General: condiciones de trabajo', 'General: work condition'),
    (5, 'Inspección', 'Inspection'),
    (6, 'Empaque: accesorios y empaque', 'Accessories & packing'),
    (7, 'Almacen', 'Werehouse  Finish Good'),
    (8, 'General', 'General');


-- ------------------------------------------------------------
-- Tabla: puntos_inspeccion
-- Todos los puntos del checklist QR2QA14 con su sección.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS puntos_inspeccion (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    seccion_id      INT UNSIGNED    NOT NULL,
    numero          VARCHAR(10)     NOT NULL UNIQUE      COMMENT 'Número del punto, ej. 1.0, 2.5, 6.4',
    descripcion_es  TEXT            NOT NULL             COMMENT 'Descripción en español',
    descripcion_en  TEXT            NOT NULL             COMMENT 'Descripción en inglés',
    orden           SMALLINT UNSIGNED NOT NULL           COMMENT 'Orden dentro de la sección',
    activo          TINYINT(1)      NOT NULL DEFAULT 1,
    CONSTRAINT fk_pi_seccion FOREIGN KEY (seccion_id) REFERENCES secciones_lpr(id)
) ENGINE=InnoDB COMMENT='Definición de puntos de inspección del QR2QA14';

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (1, '0.0', 'Verificar que los carros de los materiales en stock ,y carros de reparacion de traslado deben estar aterrizados , y que tengan su cadena tocando el piso.', 'Verify that the stock material carts and transfer repair carts are grounded and have their chains touching the loor', 1),
    (2, '1.0', 'Verificar al inicio de turno visual la maquina del engomado de las Light Bar Glue / RF sheet Glue , se encuentren dentro de rango de la barra leds  y spec cumpliendo con el peso. / Revisar antes de las 10:00 am el formato lleno por parte del tecnico de mantenimeto del peso de la goma.', 'At the beginning of the shift, check that the Light Bar Glue / RF sheet Glue gluing machine is within the range of the LED bar and complies with the weight specification. / Check the form filled out by the maintenance technician before 10:00 am for the weight of the rubber.', 2),
    (3, '1.1', 'Verificar, que no haya BLU,S en la linea de ensamble LCM expuestos con goma antes de ensamblar los light bar y en la maquina durante en los descansos de LCM. En caso de encontrar BLU  expuestos se tendran que regresar para retrabajar, para aplicar nuevamente la goma.', 'Verify that there are no BLUs on the LCM assembly line exposed with glue before assembling the light bars and on the machine during LCM breaks. If exposed BLUs are found, they will have to be returned for rework to reapply the glue.', 3),
    (4, '1.2', 'Revisar el area de provisiong que se este realizando la prueba y verificar el operador que coloque una marca como P1/P2/P3/P5/C01 en la placa main board una vez terminado la prueba. Verificar como OK en la caja como identificacion una vez terminado los procesos.', 'Check the provision area where the test is being performed and verify that the operator places a mark such as P1/P2/P3/P5/C01 on the main board once the test is completed. Verify as OK in the box as identification once the processes are finished.', 4);

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (5, '1.3', 'Se revisaran  todas las areas general ,Produccion , QC y Empaque, las condiciones de seguridad (Ruta de Cableados, incluyendo , condiciones de trabajo con riesgo al factor humano ,equipos , electricidad e incluyendo 8s.', 'All general areas, Production, QC and Packaging, safety conditions (Wiring Route, including, working conditions with risk to the human factor, equipment, electricity and 8s) will be reviewed.', 1),
    (5, '1.4', 'Todo operador / inspector debera de contar con su SOP, si el operador no cuenta con una SOP no debe de realizar ninguna labor en su estacion de Trabajo.  Todo personal debe cumplir con los requerimientos establecidos en su operacion de Trabajo SOP (Uniformes,  Protecciones de ESD, herramientas,  equipos,  ETC). Usandolos adecuadamente.', 'A The operator / inspector must have his SOP, if the operator does not have an SOP, he should not do any work at his work station. All personnel must comply with the requirements established in their operation of SOP Work (Uniforms, ESD Protections, tools, equipment, ETC). Using them properly.', 2),
    (5, '1.5', 'Todo el material utilizado para el producto final en la linea de produccion debera de contar con identificacion de ello, al igual que asegurarse que sea el numero de orden correcta y que el material coincida con la identificacion.', 'All materials used for the final product on the production line must be properly identified, and it must also be ensured that the order number is correct and that the material matches the identification.', 3),
    (5, '1.6', 'Se auditaran los process  con exceso de material preparado y mal manejo del material (encimado) como Main boards, power,ir board  Wifi, Bocinas Etc.', 'Processes with excess prepared material Overstock) and overlapad, piled material are audited on Main, Power, IR and Wifi Boards, Speakers, etc.', 4),
    (5, '1.7', 'Todo operador / inspector debera contar con la herramienta correcta uso de navaja en el proceso correcto ,en todas las lineas y/u otras areas.', 'Every operator/inspector must have the correct tool to use a knife in the correct process, in all lines and/or other areas.', 5),
    (5, '1.8', 'Las estaciones de trabajo deben de estar en condiciones optimas para su uso (Cuarto Limpio y Lineas General Debe de contar con las caracteristicas requeridas para su funcionamiento. Limpieza en el cuarto, Ionizadores Funcionando,  Extractores, Vaporizadores, Unificadores. ETC). Usar formato LCM Cleaness Check List. Para la evaluacion.', 'The workstations must be in optimal conditions for their use (Clean Room and General Lines It must have the characteristics required for its operation. Room Cleaning, Ionizers Running, Extractors, Vaporizers, Unifiers. ETC). Use LCM Cleaness Check List format. For evaluation.', 6),
    (5, '1.9', 'Verificar que la SOP corresponda con el modelo que se esta produciendo, y que esten aprobadas, / Verificar que el Operador entienda el proceso establecido en la SOP (Se auditara custionando al Operados sobre su SOP) / Identifique las operaciones Criticas del proceso y verifique que el operador en su credencial y la SOP esten identificados como operacion Critica.', 'Verify that the SOP corresponds to the model that is being produced, and that they are approved, / Verify that the Operator understands the process established in the SOP (It will be audited by asking the Operators about their SOP) / Identify the Critical operations of the process and verify that The operator in his credential and the SOP are identified as Critical operation.', 7),
    (5, '2.0', 'Todos Los materiales usados como producto terminado para el TV en producción deberan estar colocados sobren superficies como Pallet , Carton, Rieles, Mesas de trabajo, Etc.( El material no debe  tocar el piso directamente ).', 'All the materials used as finished product for the TV in production must be placed on surfaces such as Pallet, Cardboard, Rails, Work Tables, Etc. (The material must not touch the floor directl).', 8),
    (5, '2.1', 'Los operadores no deben usar joyas, relojes, u  objetos que puedan dañar el televisor.', 'Operators should not use jewels (watches, rings, bracelets, etc).', 9),
    (5, '2.2', 'No debe haber material ajeno al área de producción en la linea (alimentos, bebidas, cosas personales, etc).', 'No foreign materials should be on the production work areas (food, drinks, personal accessories, etc.).', 10),
    (5, '2.3', 'Se verificaran todas las contramedidad de los problemas encontrados en OQA,IPQC (Verificar acciones preventivas y correctivas E-FLOW).', 'All the countermeasures of the problems found in OQA (Verify E-FLO preventive and corrective actions).', 11),
    (5, '2.4', 'Verificar las acciones de contencion de defectos diarios establecidas para el FOR.', '1.9 Verify the daily defect containment actions established for the  FOR.', 12),
    (5, '2.5', 'Escanear la etiqueta del Codigo QR, Con la camara del celular, para verificar ,numero de serie y aplicaciones  correcto del control remoto.', 'Scan the QR Code label, with the cell phone camera, to verify the correct serial number and applications of the remote control.', 13);

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (6, '2.6', 'Protección ESD debe ser usada cuando se manejan  placas PCBs  Tarjetas de circuitos Impresos (guantes, taloneras,etc.)', 'ESD protection should be used when handling PCB boards circuit boards (gloves, heels, etc.)', 1),
    (6, '2.7', 'Verifique el correcto ensamble de los Heat Pad en las placas donde aplique sea de Acuerdo como lo indica la SOP Verifique el uso adecuado de plantillas para el Ensamble.', 'Check the correct assembly of the Heat Pad On the plates where Apply Apply as indicated by the SOP Check if Correct Jig is used for the Assembly.', 2),
    (6, '2.8', 'Verifique el correcto ensamble de las Hojas Mylar en las placas donde aplique sea de Acuerdo como lo indica la SOP.', 'Check the proper assembly of the Mylar Sheets On the plates where Apply agrees as indicated by the SOP.', 3),
    (6, '2.9', 'Cables FFC Deben estar debidamente colocados en recipiente con la proteccion del plastico hasta que sean utilizados para su ensamble, Verifique que el Recipiente Donde se mantiene el alcohol y el trapo para la limpieza del cable FFC esten libres de suciedad -Aplicable para los modelos CKD.', 'FFC cables must be properly stored in the container with the plastic protection until they are used for assembly. Verify that the container where the alcohol and cloth for cleaning the FFC cable are kept is free of dirt. -Applicable to CKD models.', 4),
    (6, '3.0', 'Verificar la conexión a tierra de los tapetes conductivos en las areas establecidas de ensamble y a fecha de vencimiento.', 'Verify grounding of conductive mats in established assembly areas and expiration date.', 5),
    (6, '3.1', 'El Color de los torques de los desarmadores debe estár de acuerdo a las SOPs  como indica el color / Se reportara si hay algun torque extra del proceso de atornillado y no haya SOP.', 'The Color of the torques of the screwdrivers must be in accordance with the SOPs as indicated by the color / It will be reported if there is any extra torque from the screwing process and there is no SOP.', 6),
    (6, '3.2', 'Verificar Letras de Revision en todas las Etiquetas del tv, que correspondan al Model Name y Modelo / Para todos los modelos de BBY.', 'Check Review Letters on all TV Labels, corresponding to Model Name and Model / For all BBY models.', 7),
    (6, '3.3', 'Verifique el correcto ensamble de las bases en el TV, Uso correcto de bases (JIgs) en todos los modelos SONY. / Verifique que se revisen los orificios de las bases visualmente ,para los modelos de (Vizio,Element,Php,Roku,BBY).', 'Verify the correct assembly of the bases on the TV / Correct use of Jigs bases in all models SONY. / Verify that the holes in the bases are visually checked, for the following models: (Vizio, Element, Php, Roku,BBY).', 8),
    (6, '3.4', 'Se verificara las areas de calentamiento en todas las lineas, que cumplan con el tiempo y proceso de calentamiento para las televisiones, para todos los modelos.', 'The heating areas are audited in all lines, which comply with the time and heating process for televisions, for all models.', 9),
    (6, '3.5', 'Registro diario de verificación de Hi-pot /  Revisar que el numero de serie de la etiqueta del equipo sea correcto con  la hoja de verificacion.', 'Daily Hi-pot Verification Log / Check that the serial number on the equipment label matches the verification sheet.', 10),
    (6, '3.6', 'Verificar las especificaciones de Hi-po t, Ground Bound y Consumo de potencia  sean las correctas para el modelo que se esta producciendo.', 'Check Hi-po t, Ground Bound and Power Consumption specifications are correct for the model being produced.', 11),
    (6, '3.7', 'Revisar Tabla de modelos con Version actualizada, en el menu interno cuando se este inspeccionando en el area de ajustes ,Que sea la correcta.', 'Review in the Table of General Models with the Updated Versions in the internal menu, when inspecting in the settings area, that the correct Model and Version correspond.', 12),
    (6, '3.8', 'Verificar fecha de calibración de los equipos,   Safety analyzer y analizador de color No se encuentren Vencidas.', 'Check calibration date of equipment,  and color meter Do not be Overdue', 13),
    (6, '3.9', 'Se verificara en la computadora de ajuste de WHITE BALANCE , que corresponda el TPV MODEL CORRECTO,al modelo que se esta produciendo en linea NOTA: Se revisaran en ambas celdas.', 'It is verified in the WHITE BALANCE adjustment computer, that the CORRECT TPV MODEL corresponds to the model that is being produced online. NOTE: They will be reviewed in both cells.', 14),
    (6, '4.0', 'Revisar en los Modelos para ROKU ABILENE 55/65/75 R8 CX Debe llevar la nomenclatura ¨PRO Series LCD TV¨ Nota: En caso de detectar la etiqueta pegada al raiting que no lleve, avisar inmediatamente y parar la produccion.', 'For ROKU ABILENE 55/65/75 R8 CX models, check that the unit bears the "PRO Series LCD TV" designation. Note: If a unit is found to be missing the label next to the rating plate, notify the relevant parties immediately and halt production.', 15),
    (6, '4.1', 'Revisar en los Modelos para ROKU 55CC / 65CC / 75CC Debe llevar la nomenclatura ¨LCD TV¨ Nota: En caso de detectar la etiqueta pegada al raiting que no lleve, avisar inmediatamente y parar la produccion.', 'Check ROKU models 55CC, 65CC, and 75CC; they must bear the "LCD TV" designation. Note: If a unit is found where the label next to the rating plate is missing this designation, notify immediately and halt production.', 16),
    (6, '4.2', 'Revisar en los modelos de ROKU en general que lleve impreso el DID Numero de Serie en la etiqueta pegada en el Raiting al momento de imprimirla.', 'For Roku models in general, verify that the DID/Serial Number is printed on the label affixed to the rating section.', 17),
    (6, '4.3', 'Verificar Version de Sofware de White-Balance en el area de ajustes que sea correcto de acuerdo al modelo. Asi como tambien verificar el ajuste de las provetas esten posicionadas a la distancia requerida en la especificacion (3 Cm retirado de la pantalla).', 'Check White-Balance Software Version in the settings area that is correct according to the model. As well as check that the fitting of the props are positioned at the distance required in the specification (3 cm removed from the screen).', 18),
    (6, '4.4', 'Impresión y apariencia de Rating label Verificar procedencia del pais en donde se ensambla el TV, Verifique la leyenda (Assembled in Mexico) Registre el numero de parte  del Rating.', 'Print and appearance of Rating label Check the country where the TV was assembled, (Assembled in Mexico) Check the rating part number.', 19),
    (6, '4.5', 'Impresión y apariencia de Etiquetas Frontales y laterales  Verificar.  Informacion legible y clara.', 'Printing and appearance of Front and Side Tags Check. Clear and readable information.', 20),
    (6, '4.6', 'Verificar etiquetas de Back cover entradas y salidas de Audio y Video sean las correstas para el modelo.', 'Check Back Cover labels Audio and Video inputs and outputs are correct for the model.', 21),
    (6, '4.7', 'Checar que la fecha de manufactura no exceda 3 meses de anterioridad a la fecha actual modelos general / Checar que la fecha de manufactura no exceda 1 mes de anteriodidad a la fecha actual , para los modelos de Sony (UCM-LA8).', 'Check the manufacturing date is not older than 3 months from the current date. / Check that the manufacturing date does not exceed 1 month prior to the current date, for Sony models (UCM-LA8).', 22),
    (6, '4.8', 'Verificar que la fecha de Manufactura de la Etiqueta DSN,corresponda con el mes en curso.', 'Verify that the manufacturing date of the DSN match with the current month.', 23),
    (6, '4.9', 'Verifique el Grabado de S/N- Mac- ULPK. Sean los correctos para cada modelo en proceso de produccion.', 'Check the S / N - Mac- ULPK Data Recorder. Are the correct ones for each model in production process.', 24),
    (6, '5.0', 'Verifique que el UID se encuentro dentro del rango  MG302/MG312 -H1  models New(2k21): UID 10,000,000 and up (for MG302/MG312 -J01 models para los moelos K01 (MG342-100<UID<10M) (30M<UID<40M-VIZSCKG302--).', 'Verify that the UID falls within the range for MG302/MG312-H1 New (2k21) models: UID 10,000,000 and up (for MG302/MG312 -J01 models for the models K01 (MG342-100<UID<10M) (30M<UID<40M-VIZSCKG302--).', 25),
    (6, '5.1', 'El procedimiento de reseteo de fabrica debe ser realizado de acuerdo a la SOP.', 'Factory reset procedure should be according with the SOP.', 26);

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (7, '5.2', 'Checar el manejo apropiado del producto final (Empaque del TV en su caja Final).', 'Check the proper handling of the final product (Packing the TV in its final box).', 1),
    (7, '5.3', 'La caja, etiquetas, cushions y bolsas de empaque deben estár libre de daño físico.', 'Carton box, Shipping tag, cushions and PE bag packing  should be physical damage free.', 2),
    (7, '5.4', 'Verifique la posicion correcta de todas las etiquetas. Como lo indica la SOP.', 'Check the correct position of all labels. As the SOP indicates.', 3),
    (7, '5.5', 'Checar la correcta aplicación de la cinta inferior y superior del sellado de la caja.', 'Check the correct application of the lower and upper tape sealing box.', 4),
    (7, '5.6', 'Verifique que la maquina selladora no se encuentre en modo manual.', 'Check that the sealing machine does not pass the set if all packing accessories are not scanned.', 5),
    (7, '5.7', 'Verificar la posicion correcta del cincho final en la caja según la especificacion del modelo basado en la SOP.', 'Verify the correct position of the end strap in the box according to the model specification based on the SOP.', 6);

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (8, '5.8', 'El material de empaque (fleje, esquineros, separadores de carton)debe ser el adeacuado y debe estar en buenas condiciones.', 'Packing material (strech film, corners board, paper board, slip sheet) must be the adeacuado and must be in good condition.', 1),
    (8, '5.9', 'Verifique que los set se encuentren libres de humedad o que las caja se encuentren mojadas (por posibles goteras en almacen en tiempos de lluvia).', 'Check that the sets are free of moisture or that the boxes are wet (for possible leaks in storage in times of rain).', 2),
    (8, '6.0', 'Una vez aprovado el lote verifique los sellos de aprovacion por QA correspondientes en la hoja viajera del pallet antes de su envio a los contenedores.', 'Once the lot is approved, check the corresponding QA approval stamps on the pallet traveler sheet before sending them to the containers.', 3),
    (8, '6.1', 'Verificar la SOP del USO De Maquina Flejadora y verificar la PRUEBA de TENSION  en area de Almacen , Revise en el formato el registro diario de la prueba de tension.', 'Verify the SOP of the Strapping Machine USE and verify the TENSION TEST in the storage area, Check in the format the daily record of the stress test.', 4),
    (8, '6.2', 'Verificar los pallets , que no esten borrosos numeros de serie y codigo de barras revisar que sea legible y se pueda escanear Revisar la posicion del tape que no este encima de la impresión de los códigos de barra para poder escanear.', 'Check the pallets, that the serial numbers and barcode are not blurred, check that it is legible and can be scanned Check the position of the tape that is not on top of the barcode printing to be able to scan.', 5);

INSERT INTO puntos_inspeccion (seccion_id, numero, descripcion_es, descripcion_en, orden) VALUES
    (9, '6.3', 'Se verificara a los inspectores y Operadores  de MFG que tengan visible y porten su Credencial de sus entrenamiento del area y procesos.', 'Inspectors and MFG Operators are checked to ensure they have their training credentials for the area and processes visible and are wearing them.', 1),
    (9, '6.4', 'Inspectores y Operadores deben portar su kardex de acuerdo a lo que domina en su area y proceso.', 'Inspectors and Operators must carry their kardex according to what they are proficient in within their area and process', 2);


-- ============================================================
-- SECCIÓN 2B: PUNTOS DE INSPECCIÓN — COUNTERMEASURES (QR2QA39)
-- Catálogos fijos usados por los reportes IPQC y OQA Countermeasures,
-- con el mismo patrón que puntos_inspeccion para el LPR: el catálogo
-- es de solo lectura y cada reporte guarda su propia respuesta
-- (OK/NG/N/A + observaciones) en items_cm.
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: puntos_inspeccionIPQC
-- Catálogo de puntos del checklist IPQC Countermeasures QR2QA39.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS puntos_inspeccionIPQC (
    id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    area_problema       TEXT            NOT NULL             COMMENT 'Area/Problema',
    puntos_ins          TEXT            NOT NULL             COMMENT 'Puntos de Inspección',
    accion_correctiva   TEXT            NOT NULL             COMMENT 'Acción correctiva de referencia',
    modelo_aplica_id    INT UNSIGNED    NULL                 COMMENT 'NULL = aplica a todos los modelos; si tiene valor, el punto solo aplica a ese modelo (N/A para los demás)',
    solo_linea_larga    TINYINT(1)      NOT NULL DEFAULT 0   COMMENT '1 = el punto es N/A cuando la línea es de tipo "corta"',
    orden               SMALLINT UNSIGNED NOT NULL           COMMENT 'Orden de aparición',
    activo              TINYINT(1)      NOT NULL DEFAULT 1,
    CONSTRAINT fk_pipqc_modelo FOREIGN KEY (modelo_aplica_id) REFERENCES modelos(id)
) ENGINE=InnoDB COMMENT='Catálogo de puntos de inspección — IPQC Countermeasures QR2QA39';

INSERT INTO puntos_inspeccionIPQC (area_problema, puntos_ins, accion_correctiva, orden) VALUES
    ('Material extraño  tornillos sueltos dentro del televisor.', 'En la inspeccion del modelo en OQA,se detecto problema con material extraño entre back cover y Metal Base ( Dentro del TV ) Tornillo atrapado ANTERIORMENTE HA SIDO UN PROBLEMA SIMULTANEAMENTE EN OTRAS OCASIONES Y DIFERENTES MODELOS', 'Se determino una REGLA, para el atornillado Una vez estandarizada la tabla de sanciones, se Informo a Supervisores, lideres de Linea y Multifuncionales para estar realizando verificaciones constantes de la correcta implementación de las medidas preventivas, se entregaron etiquetas de tornillo ausente y se re- entreno al personal encargado del atornillado.', 1),
    ('GLUE MACHINE APPLICATION SHEET', 'Verificar al inicio de turno visual la maquina del engomado de las Light Bar Glue / RF sheet Glue , se encuentren dentro de rango de la barra leds  y spec cumpliendo con el peso. / Revisar antes de las 10:00 am el formato lleno por parte del tecnico de mantenimeto del peso de la goma / 1.0- At the beginning of the shift, check that the Light Bar Glue / RF sheet Glue gluing machine is within the range of the LED bar and complies with the weight specification. / Check the form filled out by the maintenance technician before 8:00 am for the weight of the rubber.', 'Re-entrenamiento al personal, actualmente se tiene el documento de vertificacion diara de la goma y silicon', 2),
    ('BLU processes exposed with rubber', '1.1-Verificar , que no haya BLU,S en la linea de ensamble LCM expuestos con goma antes de ensamblar los light bar y en la maquina durante en los descansos de LCM.  En caso de encontrar BLU  expuestos se tendran que regresar para retrabajar, para aplicar nuevamente la goma./ Verify that there are no BLUs on the LCM assembly line exposed with glue before assembling the light bars and on the machine during LCM breaks. If exposed BLUs are found, they will have to be returned for rework to reapply the glue.', 'SE LE AVISO AL PERSONAL AMBOS TURNOS PARA QUE DEJE UN ESPACIO EN LA BANADA Y NO HAY NINGUN BLU EXPUESTO A GOMA SE DETENDRA EL PROCESO MINUTS ANTES DEL BRAKE ', 3),
    ('Grabado de provisiong General', '1.2-Revisar el area de provisiong que se este realizando la prueba y verificar el operador que coloque una marca como P1/P2/P3/P5/C01 en la placa main board una vez terminado la prueba. Verificar como OK en la caja como identificacion una vez terminado los procesos.', 'SE actualizo la sop para la operadora y en cada placa terminada verficara en el monitor de revisar el PASS', 4),
    ('PARTICULAS, HUMEDAD Y TEMPERATURA FUERA DE ESPECIFICACIONES T01/T05', ' PARTICULAS, HUMEDAD Y TEMPERATURA FUERA DE ESPECIFICACIONES T01/T05', ' Los filtros se estan cambiando 2 veces al año y mtto estara tomando las mediciones del flujo de aire (10/19). Se han istalado cortinas de aire en el area de produccion para disminuir la cantidad de polvo que entra. (2) Los aires acondicionados se estan reparando y se reinstalaran las 3 manaejadoras que se quitaron por modificacion al cuarto limpio (10/30). (3) Los Humidificadores se volveran a instalar con tuberia y ruteo differente (10/30)', 5),
    ('VERIFICACION NUMEROS DE PARTE EN LOS MATERIALES', 'DURANTE LOS PATRULLAJES DIARIOS EN LAS PRODUCCIONES DE LINEAS, EN LOS DOS TURNOS SE AH TENIDO PROBLEMAS DE MATERIALES SIN IDENTIFICACIONES DE NUMEROS DE PARTE.Y NO SE RETIRA EL NUMERO DE PARTE ANTERIOR DEL MODELO QUE SE PRODUCIO, INCLUYENDO EN MODELOS NUEVOS, PRODUCCIONES EN MASA EN TODOS LOS MODELOS.', '1- Se mantendra stock de identificaciones en blanco para identificacion manual durante el proceso en caso de daño o extravio', 6),
    ('RODILL MANUAL', 'Durante en los patrullajes de línea por parte de IPQC, se han detectado por parte del tercer turno en el proceso de Rodillo manual en la celda, no se está realizando correctamente el proceso por el operador, cómo indica la sop en linea T08 DEL DIA SABADO 30-05-2026.', 'MONITOREO DE PROCEO CADA 30 MINUTOS', 7),
    ('Indicadores De Flujo De Aire(IONIZADORES)', 'Durante en los patrullajes diarios de IPQC, se ha reportado con el dpto. de PE en apoyarnos con los indicadores de flujo de aire en los ionizadores, para observar fácilmente si los ionizadores están encendidos o no, hasta el momento no se ha tenido ningún avance y/o mejora en estos casos.', 'Se dio seguimiento por parte de PE, El ara de IPQC, reportara cuando un liston este ausente en un ionizador.', 8),
    ('Calibracion de torques', 'DURANTE LOS CAMBIOS DE MODELO EL DEPARTAMENTO DE INGENIERIA (PE), NO SE ESTA REALIZANDO LA CALIBRACION DE FUERZA REQUERIDA DE LOS TORQUE CON EL EQUIPO PARA VERIFICAR LA FUERZA, COMO MARCA LA SOP Y SOLO ESTA REALIZANDO EL CAMBIO DE COLOR DE TAPE.', 'Se retroalimento a todo el personal de PE de la importancia de calibrar correctamente el desarmador eléctrico. Se suspenderá al personal en caso que se sorprendo.', 9),
    ('Check List Verificacion de Area de  de empaque (modelo SONY 65problema del sincho en caja equivocado', 'Problema: En la línea T03, durante el segundo turno, se utilizó el pedido 7541596 con el SINCHO incorrecto en la caja final para el modelo SONY 65” general   BOE.', 'Medidas de seguimiento: 1. Agregar el punto de verificación de la correa a la lista de verificación de empaque. 2. Una vez que se ensambla un modelo con correa en la línea, el operario de manejo de materiales y el supervisor de empaque deben verificar que el número de pieza coincida e indicarlo en la lista de verificación de empaque. Fecha de implementación: 8 de mayo de 2026, al inicio del tercer turno. Responsables: Turno de noche: Alvin Colmenares; turno de noche: Rodrigo Sandoval y turno de mañana: María Carrillo.', 10),
    ('Gafete de entrenamiento y/o Kardex PD', 'Durante en los patrullajes realizados por parte de IPQC, se ha reportado personal que no portan su gafete de entrenamiento y/o Kardex, se tiene personal operando más de 1 año el cual no se ha registrado actualizado, esta incidencia se tiene por arte de los 3 turnos.', 'Implementar un sistema de gestión de tarjetas de capacitación y Kardex para garantizar que todos los nuevos empleados reciban sus registros de capacitación durante la primera semana posterior a su incorporación. Exigir a los jefes de equipo que verifiquen diariamente, antes del inicio del turno, que todos los operarios lleven consigo su tarjeta de capacitación y Kardex, y que mantengan registros de inspección. Los supervisores de producción realizarán auditorías mensuales de los registros de capacitación para garantizar que los cambios de puesto, las mejoras de habilidades y los registros de recertificación anual se actualicen oportunamente. Incluir tarjeta de capacitación', 11),
    ('ETIQUETA DSN Todos los modelos de BBY con mes equivocado.', 'Durante el patrullaje de línea, por parte de IPQC, SE DETECTO LA ETIQUETA DSN con mes equivocado, las etiquetas se imprimen en el proceso de PE bag en el area de QC, este incidente sucedio en línea T07, TURNO 1 , El problema sucedio que se manipulo la impresora donde se coloca el rollo, inspector no aseguro al momento de imprimir y asegurar que sea corrrecto el mes.', 'Despues de cada descanso el jefe de grupo revisará las etiquetas de DSN que coincida con el mes actual.', 12),
    ('Gafete de entrenamiento y/o Kardex QC', 'Durante en los patrullajes realizados por parte de IPQC, se ha reportado personal QC que no portan su gafete de entrenamiento y/o Kardex, se tiene personal operando más de 1 año el cual no se ha registrado actualizado, la BASE DE DATOS esta incidencia se tiene por arte de los 3 turnos.', 'Actualizarlo, y cada encargado de turno de la area de control de calidad dara seguimiento con el personal nuevo de ingreso. Seguimiento al nuevo personal por cada encargado de turno. (Turno A 5/06/2026, Turno B 19/6/2026, Turno C 30/06/2026)', 13);

-- Reglas de N/A del catálogo IPQC:
-- Puntos 2, 3, 5 y 7 son exclusivos de líneas largas (N/A en líneas cortas).
UPDATE puntos_inspeccionIPQC SET solo_linea_larga = 1 WHERE orden IN (2, 3, 5, 7);

-- Puntos 3 y 12 solo aplican al modelo BBY.
UPDATE puntos_inspeccionIPQC
SET modelo_aplica_id = (SELECT id FROM modelos WHERE clave = 'BBY')
WHERE orden IN (3, 12);

-- Punto 10 solo aplica al modelo SONY.
UPDATE puntos_inspeccionIPQC
SET modelo_aplica_id = (SELECT id FROM modelos WHERE clave = 'SONY')
WHERE orden = 10;


-- ------------------------------------------------------------
-- Tabla: puntos_inspeccionQA
-- Catálogo de puntos del checklist OQA Countermeasures QR2QA39.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS puntos_inspeccionQA (
    id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    modelo_area         TEXT            NOT NULL             COMMENT 'Modelo/Área',
    puntos_ins          TEXT            NOT NULL             COMMENT 'Puntos de Inspección',
    accion_correctiva   TEXT            NOT NULL             COMMENT 'Acción correctiva de referencia',
    modelo_aplica_id    INT UNSIGNED    NULL                 COMMENT 'NULL = aplica a todos los modelos; si tiene valor, el punto solo aplica a ese modelo (N/A para los demás)',
    orden               SMALLINT UNSIGNED NOT NULL           COMMENT 'Orden de aparición',
    activo              TINYINT(1)      NOT NULL DEFAULT 1,
    CONSTRAINT fk_pqa_modelo FOREIGN KEY (modelo_aplica_id) REFERENCES modelos(id)
) ENGINE=InnoDB COMMENT='Catálogo de puntos de inspección — OQA Countermeasures QR2QA39';

INSERT INTO puntos_inspeccionQA (modelo_area, puntos_ins, accion_correctiva, orden) VALUES
    ('ROKU 65R8C5 OQA', 'Durante la inspeccion del Modelo se detecto Problema con WB mal Ajustado.', 'En la estación de WB se agregó un chequeo de la escritura de 3D_LUT.', 1),
    ('NS-70F501NA26 CHOT', 'Durante una inspeccion aleatoria de audio se detecto problema con Numero de serie no corresponde con el numero de serie que tiene la etiqueta de la caja Shipping Label Diferente a Rating Label.', 'En caso de encontrar un televisor que su etiqueta marque que ya se envió y no se pueda recuperar del almacén para corregir el error, se transferirán los datos del televisor que se quedo a una nueva serie.', 2),
    ('NS-50F501NA26 INX', 'Durante la inspeccion del modelo se detecto problema con Tape Aucente parte inferior central.', 'IPQC evaluara aleatoriamente a los inspectores y operadores para confirmar que entiende la SOP, si el operadore / inspector no sabe sera reportado al supervisor.', 3),
    ('ONN. 32" 100012589 AUO/CT', 'Durante la Inspeccin del modeo se detecto problema con Back cover de bocina mal ensamblado provocando GAP entre Metal Base y back cover de bocina.', 'Se modifico el reporte patrullaje de linea formato Q-R1-QA-60 , agregando la revisión del ensamble del back cover y confirmandose por los jefes de grupos de Control de Calidad.', 4),
    ('NS-50F501NA26 AUO', 'Durante la inspeccion del Modelo. Se detecto problema con No reset (Televisor encendio conPantalla Verde).', 'Agrego la confirmación de la desconectada del cable AC,agregandolo en patrullaje de linea realizado por los jefes de grupos de Control Calidad.', 5),
    ('55S4V1 AUO OTS2', 'Durante la Inspeccion del Modelo se detecto problema con Gamma Fuera de Especificaciones.', 'Se cancelo el calentamiento para los modelos 55S4V1 AUO OTS2 Jefes de grupos de PD y de Control de Calidad: Revisarán que esta sea la ruta directa de la posición de Hi Pot a Ajuste de White Balance. Si se usa el elevador para el segundo nivel, informar para asegurar que no estén encendidos los televisores. Se fijo la posición del Angulo en la tabla y se desactivaron las luces en el área WB.', 6),
    ('NS-70F501NA26 CHOT W/O OC', 'En la Inspeccion del modelo se Detecto problema con Baterias de control remoto aucentes.', 'Cerrado de caja: Confirmar que el inspector revise que lleven todos los accesorios, 1 bolsa de accesorios, 2 bases, 1 C/R, 2 baterias, 1 cable AC.', 7);

-- Reglas de N/A del catálogo OQA:
-- Punto 1 (ROKU 65R8C5 OQA) solo aplica al modelo ROKU.
UPDATE puntos_inspeccionQA
SET modelo_aplica_id = (SELECT id FROM modelos WHERE clave = 'ROKU')
WHERE orden = 1;

-- Puntos con modelo "NS-..." (2, 3, 5, 7) solo aplican al modelo BBY.
UPDATE puntos_inspeccionQA
SET modelo_aplica_id = (SELECT id FROM modelos WHERE clave = 'BBY')
WHERE orden IN (2, 3, 5, 7);

-- Puntos 4 (ONN. 32" ...) y 6 (55S4V1 ...) solo aplican al modelo ONN_VIZIO.
UPDATE puntos_inspeccionQA
SET modelo_aplica_id = (SELECT id FROM modelos WHERE clave = 'ONN_VIZIO')
WHERE orden IN (4, 6);

-- ============================================================
-- SECCIÓN 3: REGLAS DE N/A
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: reglas_na
-- Relación modelo-punto que indica qué puntos no aplican.
-- El campo aplica_linea_corta=1 indica que la regla aplica
-- únicamente cuando la línea es de tipo "corta".
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reglas_na (
    id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    modelo_id           INT UNSIGNED    NULL            COMMENT 'NULL = aplica a todos los modelos',
    punto_id            INT UNSIGNED    NOT NULL,
    aplica_linea_corta  TINYINT(1)      NOT NULL DEFAULT 0
                                                        COMMENT '1 = regla activa solo en línea corta',
    activa              TINYINT(1)      NOT NULL DEFAULT 1,
    creado_en           DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rna_modelo FOREIGN KEY (modelo_id) REFERENCES modelos(id),
    CONSTRAINT fk_rna_punto  FOREIGN KEY (punto_id)  REFERENCES puntos_inspeccion(id),
    UNIQUE KEY uq_modelo_punto_corta (modelo_id, punto_id, aplica_linea_corta)
) ENGINE=InnoDB COMMENT='Reglas de N/A por modelo y tipo de línea';

-- ---------------------------------------------------------------
-- Reglas de N/A según tabla del documento de requerimientos (§2.1.4)
-- Se usa subquery para obtener los IDs correctos sin hardcodear.
-- ---------------------------------------------------------------

-- BBY: 2.5, 3.4, 4.0, 4.1, 4.2, 4.9, 5.0, 5.7
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'BBY' AND p.numero IN ('2.5','3.4','4.0','4.1','4.2','4.9','5.0','5.7');

-- SONY: 1.2, 2.5, 3.2, 4.0, 4.1, 4.2, 4.8, 4.9, 5.0
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'SONY' AND p.numero IN ('1.2','2.5','3.2','4.0','4.1','4.2','4.8','4.9','5.0');

-- VIZIO: 1.2, 2.5, 3.2, 3.4, 4.0, 4.1, 4.2, 4.7, 4.8
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'VIZIO' AND p.numero IN ('1.2','2.5','3.2','3.4','4.0','4.1','4.2','4.7','4.8');

-- ONN VIZIO: 1.2, 2.5, 3.2, 3.4, 4.0, 4.1, 4.2, 4.8
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'ONN_VIZIO' AND p.numero IN ('1.2','2.5','3.2','3.4','4.0','4.1','4.2','4.8');

-- ELEMENT: 1.0, 1.1, 1.2, 2.5, 2.7, 2.8, 2.9, 3.2, 4.0, 4.1, 4.2, 4.8, 4.9, 5.0
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'ELEMENT'
  AND p.numero IN ('1.0','1.1','1.2','2.5','2.7','2.8','2.9','3.2','4.0','4.1','4.2','4.8','4.9','5.0');

-- PHILIPS: 1.0, 1.1, 1.2, 2.5, 3.2, 3.3, 4.0, 4.1, 4.2, 4.8, 4.9, 5.0
-- Además: no aplican en líneas largas (aplica_linea_corta=0 para los N/A,
-- pero se bloquea la combinación modelo+línea larga a nivel de frontend/backend)
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'PHILIPS'
  AND p.numero IN ('1.0','1.1','1.2','2.5','3.2','3.3','4.0','4.1','4.2','4.8','4.9','5.0');

-- SKYWORTH: 1.0, 1.1, 1.2, 2.5, 2.7, 3.2, 3.3, 4.0, 4.1, 4.2, 4.8, 4.9, 5.0
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'SKYWORTH'
  AND p.numero IN ('1.0','1.1','1.2','2.5','2.7','3.2','3.3','4.0','4.1','4.2','4.8','4.9','5.0');

-- ROKU: 1.0, 1.1, 1.2, 3.2, 3.3, 4.7, 4.8, 4.9, 5.0
INSERT INTO reglas_na (modelo_id, punto_id)
SELECT m.id, p.id FROM modelos m, puntos_inspeccion p
WHERE m.clave = 'ROKU'
  AND p.numero IN ('1.0','1.1','1.2','3.2','3.3','4.7','4.8','4.9','5.0');

-- Regla global: líneas cortas → puntos 1.0 y 1.1 son N/A (todos los modelos)
-- modelo_id = NULL significa "aplica a todos", aplica_linea_corta = 1
INSERT INTO reglas_na (modelo_id, punto_id, aplica_linea_corta)
SELECT NULL, p.id, 1 FROM puntos_inspeccion p
WHERE p.numero IN ('1.0', '1.1');


-- ============================================================
-- SECCIÓN 4: REPORTES — LINE PATROL REPORT (QR2QA14)
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: reportes_lpr
-- Encabezados de los reportes Line Patrol Report.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reportes_lpr (
    id                      INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    linea_id                INT UNSIGNED    NOT NULL,
    modelo_id               INT UNSIGNED    NOT NULL,
    turno                   VARCHAR(20)     NOT NULL                 COMMENT 'Turno / Shift',
    hora                    TIME            NOT NULL                 COMMENT 'Hora del reporte',
    wo                      VARCHAR(50)     NOT NULL                 COMMENT 'Orden de trabajo / W.O.',
    cantidad_target         INT UNSIGNED    NOT NULL                 COMMENT 'Cantidad / Target',
    modelo_cliente          VARCHAR(100)    NOT NULL                 COMMENT 'Modelo del cliente / Customer Model',
    modelo_tpv              VARCHAR(100)    NOT NULL                 COMMENT 'Modelo TPV / Model',
    cliente                 VARCHAR(100)    NOT NULL                 COMMENT 'Cliente / Customer',
    responsable_linea       VARCHAR(100)    NOT NULL                 COMMENT 'Responsable de Línea',
    inspector_ipqc          VARCHAR(100)    NOT NULL                 COMMENT 'Inspector de IPQC',
    fecha                   DATE            NOT NULL                 COMMENT 'Fecha / Date',
    auditor                 VARCHAR(100)    NULL                     COMMENT 'Pie: Auditor',
    pd_produccion           VARCHAR(100)    NULL                     COMMENT 'Pie: PD (Producción)',
    revisado_por            VARCHAR(100)    NULL                     COMMENT 'Pie: Reviso / Revise',
    estado                  ENUM('borrador','guardado','exportado') NOT NULL DEFAULT 'borrador',
    sincronizado            TINYINT(1)      NOT NULL DEFAULT 0       COMMENT '0 = pendiente de sincronizar',
    creado_en               DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rlpr_linea  FOREIGN KEY (linea_id)  REFERENCES lineas(id),
    CONSTRAINT fk_rlpr_modelo FOREIGN KEY (modelo_id) REFERENCES modelos(id)
) ENGINE=InnoDB COMMENT='Encabezados de reportes Line Patrol Report QR2QA14';


-- ------------------------------------------------------------
-- Tabla: items_lpr
-- Respuestas por punto de inspección para cada reporte LPR.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS items_lpr (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    reporte_id      INT UNSIGNED    NOT NULL,
    punto_id        INT UNSIGNED    NOT NULL,
    resultado       ENUM('OK','NG','N/A')   NOT NULL DEFAULT 'N/A',
    observaciones   TEXT            NULL                             COMMENT 'Observaciones / Remarks',
    aplicado_auto   TINYINT(1)      NOT NULL DEFAULT 0              COMMENT '1 = N/A aplicado automáticamente por regla',
    creado_en       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ilpr_reporte FOREIGN KEY (reporte_id) REFERENCES reportes_lpr(id) ON DELETE CASCADE,
    CONSTRAINT fk_ilpr_punto   FOREIGN KEY (punto_id)   REFERENCES puntos_inspeccion(id),
    UNIQUE KEY uq_reporte_punto (reporte_id, punto_id)
) ENGINE=InnoDB COMMENT='Respuestas por punto de inspección — QR2QA14';


-- ============================================================
-- SECCIÓN 5: REPORTES — COUNTERMEASURES (IPQC y OQA)
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: reportes_cm
-- Encabezados compartidos para IPQC Countermeasures y OQA.
-- El campo tipo diferencia el módulo de origen.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reportes_cm (
    id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    tipo                ENUM('IPQC','OQA') NOT NULL               COMMENT 'Módulo de origen del reporte',
    linea_id            INT UNSIGNED    NOT NULL,
    modelo_id           INT UNSIGNED    NOT NULL,
    turno               VARCHAR(20)     NOT NULL,
    hora                TIME            NOT NULL,
    wo                  VARCHAR(50)     NOT NULL,
    cantidad            INT UNSIGNED    NOT NULL,
    modelo_tpv          VARCHAR(100)    NOT NULL,
    proveedor           VARCHAR(100)    NULL                       COMMENT 'Vendor / Proveedor',
    responsable_linea   VARCHAR(100)    NOT NULL,
    inspector_ipqc      VARCHAR(100)    NOT NULL,
    fecha               DATE            NOT NULL,
    auditor             VARCHAR(100)    NULL,
    pd_produccion       VARCHAR(100)    NULL,
    revisado_por        VARCHAR(100)    NULL,
    estado              ENUM('borrador','guardado','exportado') NOT NULL DEFAULT 'borrador',
    sincronizado        TINYINT(1)      NOT NULL DEFAULT 0,
    creado_en           DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rcm_linea  FOREIGN KEY (linea_id)  REFERENCES lineas(id),
    CONSTRAINT fk_rcm_modelo FOREIGN KEY (modelo_id) REFERENCES modelos(id)
) ENGINE=InnoDB COMMENT='Encabezados de reportes Countermeasures QR2QA39';


-- ------------------------------------------------------------
-- Tabla: items_cm
-- Filas de contramedidas por reporte (IPQC y OQA).
-- El campo area_modelo almacena "Area/Problema" (IPQC)
-- o "Modelo/Área OQA" (OQA) según el tipo del reporte.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS items_cm (
    id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    reporte_id          INT UNSIGNED    NOT NULL,
    numero_fila         SMALLINT UNSIGNED NOT NULL                  COMMENT 'Orden de la fila dentro del reporte',
    punto_id            INT UNSIGNED    NULL                        COMMENT 'Referencia al punto del catálogo IPQC u OQA según el tipo del reporte (sin FK por ser polimórfica)',
    area_modelo         VARCHAR(255)    NULL                        COMMENT 'Area/Problema (IPQC) o Modelo/Área (OQA)',
    puntos_inspeccion   TEXT            NULL                        COMMENT 'Inspection Items — descripción del hallazgo',
    acciones_correctivas TEXT           NULL                        COMMENT 'Actions Correctives',
    resultado           ENUM('OK','NG','N/A') NOT NULL DEFAULT 'N/A' COMMENT 'OK / NG',
    observaciones       TEXT            NULL                        COMMENT 'Observaciones / Remarks',
    creado_en           DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_icm_reporte FOREIGN KEY (reporte_id) REFERENCES reportes_cm(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Filas de contramedidas — QR2QA39 IPQC y OQA';


-- ------------------------------------------------------------
-- Tabla: comentarios_reporte
-- Retroalimentación del Encargado sobre un reporte de un
-- Inspector (LPR o CM). reporte_tipo + reporte_id son polimórficos
-- (sin FK directa) ya que apuntan a reportes_lpr o reportes_cm
-- según el valor de reporte_tipo. El Encargado puede comentar,
-- pero no editar el reporte en sí.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS comentarios_reporte (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    reporte_tipo    ENUM('lpr','cm') NOT NULL,
    reporte_id      INT UNSIGNED    NOT NULL,
    usuario_id      INT UNSIGNED    NOT NULL                COMMENT 'Autor del comentario (Encargado)',
    texto           TEXT            NOT NULL,
    creado_en       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_comentario_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB COMMENT='Comentarios del Encargado sobre reportes de Inspectores';


-- ============================================================
-- SECCIÓN 6: USUARIOS (acceso básico al sistema)
-- ============================================================

-- ------------------------------------------------------------
-- Tabla: usuarios
-- Personal que accede al sistema (inspectores y administrador).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(100)    NOT NULL,
    usuario         VARCHAR(50)     NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255)    NOT NULL                        COMMENT 'Hash bcrypt de la contraseña',
    rol             ENUM('inspector','admin') NOT NULL DEFAULT 'inspector',
    activo          TINYINT(1)      NOT NULL DEFAULT 1,
    creado_en       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB COMMENT='Usuarios del sistema';


-- ============================================================
-- SECCIÓN 7: ÍNDICES ADICIONALES PARA CONSULTAS FRECUENTES
-- ============================================================

-- Histórico: filtros por fecha, línea, modelo, turno
CREATE INDEX idx_rlpr_fecha    ON reportes_lpr (fecha);
CREATE INDEX idx_rlpr_linea    ON reportes_lpr (linea_id);
CREATE INDEX idx_rlpr_modelo   ON reportes_lpr (modelo_id);
CREATE INDEX idx_rlpr_turno    ON reportes_lpr (turno);
CREATE INDEX idx_rlpr_sync     ON reportes_lpr (sincronizado);

CREATE INDEX idx_rcm_fecha     ON reportes_cm (fecha);
CREATE INDEX idx_rcm_linea     ON reportes_cm (linea_id);
CREATE INDEX idx_rcm_modelo    ON reportes_cm (modelo_id);
CREATE INDEX idx_rcm_turno     ON reportes_cm (turno);
CREATE INDEX idx_rcm_tipo      ON reportes_cm (tipo);
CREATE INDEX idx_rcm_sync      ON reportes_cm (sincronizado);

-- Consulta de reglas de N/A por modelo
CREATE INDEX idx_rna_modelo    ON reglas_na (modelo_id);
CREATE INDEX idx_rna_punto     ON reglas_na (punto_id);

-- ============================================================
-- FIN DEL SCRIPT
-- ============================================================

-- =======================
-- MEJORAS PROPUESTAS
-- =======================

CREATE TABLE IF NOT EXISTS roles(
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(30) NOT NULL UNIQUE
);

INSERT IGNORE INTO roles(nombre) VALUES
('Supervisor'),('Encargado'),('Inspector');

ALTER TABLE usuarios
ADD COLUMN rol_id INT UNSIGNED NULL AFTER contrasena_hash,
ADD CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES roles(id);

CREATE TABLE IF NOT EXISTS auditoria(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 usuario_id INT UNSIGNED,
 accion VARCHAR(100) NOT NULL,
 tabla_afectada VARCHAR(80) NOT NULL,
 registro_id BIGINT,
 fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS sincronizacion(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 tabla_afectada VARCHAR(80),
 registro_id BIGINT,
 accion ENUM('INSERT','UPDATE','DELETE'),
 sincronizado TINYINT(1) DEFAULT 0,
 fecha DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS evidencias(
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 reporte_id INT UNSIGNED NOT NULL,
 nombre_archivo VARCHAR(255),
 ruta VARCHAR(255),
 fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(reporte_id) REFERENCES reportes_lpr(id) ON DELETE CASCADE
);

-- Se recomienda migrar los ENUM de estados a catálogos en futuras versiones.
