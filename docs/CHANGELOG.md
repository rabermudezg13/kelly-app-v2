# Bitácora de cambios

Registrar cada tarea aquí, con las entradas más recientes primero. Actualizar su
estado cuando existan pruebas nuevas; conservar las limitaciones pendientes.

## Plantilla

```markdown
## AAAA-MM-DD — Título
- Estado: en curso / implementado / verificado localmente / publicado / verificado en producción.
- Objetivo y motivo:
- Cambios (archivos o áreas):
- Verificación (comando, resultado y límites):
- Pendientes:
- Referencia: commit o PR, cuando esté disponible.
```

## 2026-12-10 — DOB compacto en PC List
- Estado: verificado localmente.
- Cambios: los valores numéricos de ocho dígitos se validan como `YYYYMMDD`, incluso cuando una celda vacía hace que Excel se lea como una columna de decimales.
- Verificación: el harness comprueba la carga y búsqueda con fechas compactas, bisiestos, valores inválidos y números de serie en ambos calendarios de Excel.
- Pendientes: comprobar despliegue y volver a cargar el archivo fuente para corregir el contenido de la lista existente.
- Referencia: rama `codex/pc-list-compact-dob`.

## 2026-12-09 — Fecha y hora de Miami en la tabla de Teams
- Estado: verificado localmente.
- Cambios: Copy for Teams registra la hora del clic en Miami y añade `MM/DD/YYYY, hh:mm AM/PM` al encabezado de la tabla y al texto plano. Si falla el portapapeles, la opción manual conserva la misma hora.
- Verificación: pruebas de AM y PM, cruce de medianoche y horario de verano. Chrome comprobó los dos formatos y el respaldo manual con el navegador en otra zona horaria.
- Pendiente: comprobar despliegue. El pegado en un chat real de Teams no se probó.
- Referencia: rama `codex/talent-contact-miami-time`.

## 2026-12-09 — Estilo de la tabla de Talent Contact para Teams
- Estado: verificado localmente.
- Cambios: encabezado verde con el nombre, bordes suaves, etiquetas alineadas y motivo resaltado. La tabla sigue ocupando cinco filas y conserva la versión en texto plano.
- Verificación: harness completo aprobado. Chrome renderizó el HTML leído del portapapeles y verificó los estilos, el espacio, los datos de contacto y el escenario sin celular.
- Pendiente: comprobar la versión publicada. El pegado en un chat real de Teams no se probó.
- Referencia: rama `codex/talent-contact-teams-format`.

## 2026-12-09 — Celular y correo en Talent Contact
- Estado: verificado localmente.
- Cambios: lectura exclusiva de Cell Phone/Mobile, incluso con selección azul. El campo queda vacío si no se puede leer. El correo se relee en dos recortes y se avisa si las lecturas válidas difieren.
- Verificación: harness completo aprobado. Chrome comprobó la captura de referencia, un celular resaltado con un número de casa distinto, celular vacío con teléfono de casa presente y un correo ficticio con punto, apóstrofo y alias.
- Pendiente: comprobar el despliegue.
- Referencia: rama `codex/talent-contact-copy`.

## 2026-12-09 — Fechas de nacimiento en PC List
- Estado: verificado localmente.
- Causa y cambio: los números de serie de Excel se interpretaban como nanosegundos desde 1970. Se convierten con el calendario 1900 o 1904 del libro, se devuelven como fechas sin hora y se muestran con el mismo día en Admin y PC List.
- Importación: se admiten fechas de Excel, texto válido y números de serie, incluso en archivos .xls. Los datos incompletos se dejan vacíos y un fallo al guardar conserva la lista anterior.
- Verificación: harness completo aprobado, incluidos los resultados de búsqueda y la importación de fechas ficticias con ambos calendarios. Se probó también .xls en ambos calendarios.
- Pendientes: verificar despliegue. Para recuperar los DOB históricos que ya se guardaron como 1970 se necesita el Excel original.
- Referencia: rama `codex/pc-list-dob`.

## 2026-12-09 — Nombre del encabezado y tabla compacta
- Estado: verificado localmente.
- Cambios: Talent Contact toma el nombre completo junto al número grande de Bullhorn y lo relee en un recorte con el mismo OCR clásico. La tabla de Teams agrupa nombre y apellido en una sola fila y usa menos espacio entre celdas.
- Verificación: Chrome comprobó la captura de referencia y perfiles ficticios con iniciales J e I. Se revisaron los cuatro campos y el motivo en la tabla de cinco filas del portapapeles.
- Pendiente: comprobación del despliegue.
- Referencia: rama `codex/talent-contact-compact`.

## 2026-12-09 — Precisión del correo en Talent Contact
- Estado: verificado localmente.
- Cambios: segunda lectura específica del correo con el mismo worker clásico y un recorte de la columna.
- Verificación: Chrome extrajo los cinco campos exactos de un perfil ficticio con texto azul. El motivo se copió con los datos.
- Referencia: seguimiento del PR #31, integrado en `2bc32ef`.

## 2026-12-09 — Talent Contact para Teams
- Estado: implementado en una rama aislada.
- Objetivo y cambios: nueva pestaña en los siete dashboards para pegar el encabezado de un perfil, extraer el BH Number grande, nombre, apellido, teléfono y correo, y editar los resultados en una tabla. El motivo se añade abajo y Copy for Teams copia una tabla HTML con alternativa de texto.
- Privacidad y rendimiento: OCR clásico de Tesseract en un worker local, cargado al pegar o abrir una imagen. La captura, los campos y el motivo no se guardan ni se transmiten. El worker termina al completar, cancelar o salir de la pestaña.
- Verificación: pruebas de geometría de columnas, selección de identificador y teléfono y formateo seguro. Harness completo aprobado, con cero diagnósticos TypeScript nuevos. Chrome confirmó la apertura de la pestaña en siete dashboards con perfiles ficticios, los cinco campos exactos de la captura de referencia y el copiado HTML/texto.
- Pendientes: CI y comprobación del despliegue. El pegado dentro de un chat real de Teams no se ejercitó.
- Referencia: rama `codex/talent-contact`.

## 2026-12-09 — Payrate en la cuadrícula de My workspace
- Estado: verificado localmente.
- Objetivo y cambios: colocar Payrate como una tarjeta de copia en My workspace de Alfred en los siete dashboards. La tarjeta participa en la búsqueda y se muestra con las preferencias guardadas.
- Verificación: Chrome comprobó la ubicación, la búsqueda, el cambio de grupo, la fórmula exacta en el portapapeles y el respaldo manual. Harness completo aprobado, con cero diagnósticos TypeScript nuevos.
- Pendiente: verificar el despliegue en producción.
- Referencia: rama `codex/alfred-payrate-workspace`, corrección del PR #29.

## 2026-12-09 — Botón Payrate en Alfred
- Estado: implementado y verificado localmente en Chrome.
- Objetivo y motivo: copiar en un clic la fórmula de Payrate para la columna U de la fila actual desde Alfred en los siete dashboards.
- Cambios: botón compartido en la cabecera de Alfred, con el mismo aviso de copia y opción de copia manual que las acciones personales. Disponible con grupos guardados y durante la búsqueda.
- Verificación: `python scripts/verify.py` completo aprobado, incluidas seis pruebas de Alfred, build y cero diagnósticos TypeScript nuevos. Chrome comprobó el texto exacto en el portapapeles, el copiado de una acción personal y la copia manual ante permiso denegado, con perfiles ficticios y vistas de escritorio y 390 px.
- Pendientes: integración y verificación en producción.
- Referencia: rama `codex/alfred-payrate`.

## 2026-10-18 — Kelly Smart Capture (primera versión)
- Estado: PR #13 en borrador; preview Vercel READY para `1eaadeb0`. No integrado en producción.
- Cambios: pestaña independiente de reclutadores, pegar/abrir imagen/capturar pantalla,
  OCR local, detección del marco de foto y alternativa MediaPipe, X central y tamaño
  ajustables, revisión obligatoria y PNG aplanado `Nombre Apellido FP.png`.
- Privacidad: sin API de imágenes, sin persistir capturas o nombres. Recursos de OCR
  y detección servidos por el sitio; no requiere instalar aplicaciones/extensiones.
- Pruebas: 4 pruebas de nombre/geometría/formato; navegador con datos ficticios:
  apertura, pegado, OCR, detección del cuadro, arrastre de X, teclado y revisión.
  PNG descargado comprobado píxel a píxel: foto opaca completa, dimensiones originales,
  sin X en exportación. Harness final correcto: 16 tests backend, 4 de Smart Capture, build y cero TS nuevos.
  Servidor estático de prueba registró solo GET de recursos: ningún envío de imagen/nombre.
- CI: run `39139437093` correcto. Preview: `dpl_DhmmxCoTCzVKL3ikuEp4xU9dboaY`.
- Pendientes: comprobación del selector real de captura de pantalla;
  el control del navegador no permitió completar la selección de ventana.
  No publicar en main hasta terminar la validación necesaria.
- Detalles: `docs/SMART_CAPTURE.md`. No se guardaron ni publicaron datos de la captura real.

## 2026-10-05 — Corrección Session Configurations
- Estado: PR #12 integrado y desplegado; backend y frontend verificados en producción.
- Causa: horarios antiguos codificados como texto JSON fallaban antes de normalizarse.
- Cambios: lectura compatible con texto y arrays; guardado de arrays nativos,
  validación antes del commit y rollback ante fallo. Formularios bloqueados si
  falla la carga, con reintento para evitar sobrescribir datos con valores iniciales.
- Verificación: harness completo correcto, 16 pruebas backend, build y health;
  21 diagnósticos TypeScript conocidos y cero nuevos. Navegador con SQLite ficticio:
  carga de formato antiguo, edición, guardado, persistencia al recargar y reintento
  tras error correctos. No se modificaron configuraciones reales ni lista semanal NHO.
- Referencia: rama `codex/fix-session-configurations`; plan `docs/SESSION_CONFIG_FIX.md`.
- Verificación final: CI run `37311369636` correcto. Commit desplegado
  `c2f71f5a4b1e3832ad08571ab1fb678ae8d67ef4`; Vercel READY y health/las tres
  configuraciones GET 200. No se hicieron escrituras de prueba en producción.
- Pendientes: ninguno para esta corrección; se conserva la deuda TypeScript conocida.

## 2026-10-03 — Carpeta `.Agents/Skills`
- Estado: creada localmente.
- Objetivo y motivo: añadir Skills dentro de la carpeta de agentes existente.
- Cambios: `.Agents/Skills` y memoria actualizada.
- Verificación: directorio existente; sin cambios funcionales.
- Pendientes: ninguno. La carpeta vacía no se versiona en Git.

## 2026-10-03 — Despliegue de dashboards horizontales
- Estado: desplegado en producción, autorizado expresamente por el usuario.
- Cambios: integración de PR #10 y PR #11; versión funcional `b9d274a` en main.
- Verificación: CI heads `cdc1c43` y `1a120c5` aprobado; Vercel READY,
  deployment `dpl_Ew75QMtAMpTK6GjCj9k8aKN8DTzq`, dominio HTTP 200 y CSS nuevo.
  Railway backend/frontend success; `/health` HTTP 200 con status healthy.
  Navegador confirma diseño horizontal en producción (13 opciones de reclutador).
- Pendientes: comprobación de acciones autenticadas con sesiones reales; no se
  ejecutaron operaciones sobre registros de producción ni escaneo de logs runtime.
- Referencia: https://kelly-app-v2.vercel.app; PR #10 y #11 integrados.

## 2026-10-03 — Carpeta `.Agents`
- Estado: creada localmente.
- Objetivo y motivo: añadir la carpeta solicitada por el usuario.
- Cambios: `.Agents` en la raíz y actualización de la memoria.
- Verificación: directorio existente; sin cambios funcionales.
- Pendientes: ninguno. La carpeta vacía no se versiona en Git.

## 2026-10-03 — Dashboards horizontales translúcidos
- Estado: implementado, verificado localmente y publicado en PR #11 (borrador),
  dependiente de PR #10; sin despliegue.
- Objetivo: modernizar los siete roles conservando el ancho y los flujos operativos.
- Cambios: CSS acotado, atributos visuales/accesibles, estadísticas, fondos opacos
  para datos y protección frente al tema antiguo. Staff tenía `refreshing` y dos
  handlers indefinidos: se restauran siguiendo el patrón existente. Se retiran
  cinco diagnósticos resueltos de la referencia TypeScript.
- Verificación: harness correcto (11 pruebas, drivers, startup/health, build);
  21 diagnósticos conocidos, cero nuevos. Navegador en siete roles; NHO e historial,
  guardado ficticio Staff, estadísticas, teclado y anchos 390/768/1440. Comparación
  AST confirma lógica intacta en los otros siete componentes.
- Pendientes: CI y revisión antes de integrar; aceptación autenticada en preview.
- Referencia: rama `codex/horizontal-glass-dashboards`; evidencia y límites en
  `docs/DASHBOARD_VERIFICATION.md`.

## 2026-10-03 — Análisis de modernización visual
- Estado: plan documentado; sin implementación.
- Objetivo: dashboards con estilo translúcido inspirado en la imagen del usuario.
- Cambios: `docs/DASHBOARD_REDESIGN_PLAN.md` y memoria actualizada.
- Verificación: inspección de rutas, siete dashboards, estilos y consultas NHO;
  `git diff --check`. Sin cambios ejecutables; no se repitió el harness.
- Pendientes: preview, inventario detallado por rol y pruebas de interacción.

## 2026-10-03 — Plan y validación antes de aplicar funciones
- Estado: documentado localmente.
- Objetivo y motivo: exigir planificación y comprobación de nuevas funciones
  antes de integrarlas al flujo principal.
- Cambios: reglas en `memory.md` y `AGENTS.md` para planificar, trabajar aislado,
  validar criterios y regresiones, y corregir fallos antes de aplicar.
- Verificación: coherencia de instrucciones y `git diff --check`; solo documentación.
- Pendientes: cumplir el proceso en las próximas funciones.

## 2026-10-03 — Carpeta `.codex/commands`
- Estado: creada localmente.
- Objetivo y motivo: crear el subdirectorio solicitado por el usuario.
- Cambios: `.codex/commands` y actualización de la memoria.
- Verificación: existencia del directorio comprobada; sin cambios funcionales.
- Pendientes: ninguno. La carpeta vacía no se versiona en Git.

## 2026-10-03 — Carpeta `.codex`
- Estado: creada localmente.
- Objetivo y motivo: añadir el directorio solicitado por el usuario.
- Cambios: carpeta `.codex` en la raíz; memoria actualizada.
- Verificación: directorio existente; sin cambios funcionales ni pruebas nuevas.
- Pendientes: ninguno. La carpeta vacía no se versiona en Git.

## 2026-10-03 — Memoria permanente del proyecto
- Estado: verificado localmente; revisión destinada a PR #10.
- Objetivo y motivo: conservar continuidad, proteger los flujos existentes y
  registrar el estado de cada tarea y versión.
- Cambios: `memory.md` con compromisos, estado, historial y plantilla; `AGENTS.md`
  exige leerla al iniciar y actualizarla al terminar cada tarea. README la enlaza.
- Verificación: harness completo correcto (11 pruebas NHO, drivers, arranque/health
  y build); 26 diagnósticos TypeScript conocidos y cero nuevos. Control de
  bitácora y `git diff --check` correctos. CI de esta revisión aún no comprobado.
- Pendientes: comprobar CI de esta revisión e integrar PR #10.
- Referencia: https://github.com/rabermudezg13/kelly-app-v2/pull/10

## 2026-10-03 — Reglas, documentación y harness
- Estado: implementado, verificado localmente y publicado en PR #10.
- Objetivo y motivo: hacer el trabajo reproducible y conservar una historia clara
  de lo realizado sin afectar el flujo semanal.
- Cambios: `AGENTS.md`, README, arquitectura, esta bitácora, guía y script de
  verificación, dependencias de pruebas y workflow de CI. Prueba semanal con reloj
  fijo para que no dependa del día de ejecución. Lockfile sincronizado con la
  dependencia `xlsx` ya declarada para permitir `npm ci`; CI exige actualizar la bitácora.
- Verificación: `npm ci` y `python scripts/verify.py` correctos: 11 pruebas NHO,
  ambos drivers, arranque/health y build. TypeScript: 26 diagnósticos anteriores
  (18 mensajes distintos), cero nuevos. Siete comprobaciones del control de
  documentación y normalización de diagnósticos pasaron; `git diff --check` limpio.
  Ejecución local con Python 3.9. CI con Python 3.12 y Node 22 completado
  correctamente en el run `37124376590` para el commit `c90f33e`.
- Referencia: https://github.com/rabermudezg13/kelly-app-v2/pull/10
- Pendientes: integrar el PR y configuración opcional de protección de rama. El harness no cubre navegador ni conexión real a PostgreSQL. El
  arranque conserva una advertencia anterior de migración SQLite (`conn` no definido),
  sin impedir el health check; no se ha modificado esa migración.

## 2026-10-02 — Historial NHO independiente
- Estado: publicado; backend y frontend comprobados disponibles.
- Objetivo y motivo: consultar orientaciones pasadas conservando la lista semanal.
- Cambios: endpoint autenticado `/history`, diálogo de búsqueda independiente,
  filtros de nombre/fecha, paginación y aviso de inicio de sesión. Se añadió
  `psycopg` tras detectar un fallo de arranque del backend desplegado.
- Verificación: 11 pruebas de API y build frontend pasaron durante la implementación;
  `/health` respondió correctamente. La lista semanal excluyó registros históricos.
- Pendientes: confirmar la búsqueda en producción con una sesión de staff válida;
  la comprobación sin sesión obtuvo el 401 esperado. Existen errores TypeScript
  anteriores a este trabajo, registrados por el harness como deuda conocida.
- Referencia: PR #9; commits `858f02e` y `56e7426`.

Verificación web adicional (2026-10-18): preview Vercel reconoció el nombre ficticio
y cubrió automáticamente el marco de foto. Solo falta la selección nativa de ventana.

## 2026-10-18 — Smart Capture en inglés
- Solicitud: toda la interfaz del módulo en inglés.
- Cambios: botones, instrucciones, estados, errores, etiquetas accesibles, placeholder, nombre de archivo vacío y atributo lang. Se conserva el sufijo FP y la lógica.
- Verificación: harness PASS (16 backend, 4 Smart Capture, build, 0 errores TS nuevos). Preview Vercel READY y pantalla en inglés comprobada. Commit `6039538`, PR #13. Continúa pendiente la selección nativa de ventana; no integrado en producción.

## 2026-10-18 — Prueba solicitada con captura proporcionada
- Autorización: el usuario solicitó expresamente probar su imagen real en la preview.
- Resultado: OCR reconoció nombre/apellido; cobertura automática completa sin ajuste manual; descarga con sufijo FP.
- Verificación: PNG de 1555×679, foto opaca al 100%, sin X exportada, comparación RGB confirmó que el resto permanece igual.
- Privacidad: archivo abierto y procesado en navegador; resultado guardado solo en Descargas del usuario. Sin nombres, imagen ni datos personales en Git, fixtures o bitácora.
- Código: sin cambios; preview `6039538`, PR #13. La selección nativa de ventana sigue pendiente; producción no modificada.

## 2026-10-18 — Publicación y protección ante fallo de carga OCR
- Plan: verificar producción; resolver espera indefinida si falla la descarga de datos OCR antes de dar por terminada la publicación.
- PR #13 integrado (`3d7d2e3`), Vercel producción READY y backend health 200.
- Hallazgo: fallo de red en carga interna de idioma podía dejar pendiente la inicialización de Tesseract.
- Corrección: capturar errores de inicialización y limitar la espera a 30 segundos; un fallo ofrece ajuste manual en vez de bloquear la interfaz. No se envían imágenes ni nombres.
- Usuario autorizó explícitamente publicación tras probar su captura. Selección nativa de ventana sigue sin verificar por automatización.
- Estado: corrección en rama aislada. Harness PASS (16 backend, 4 de captura, build, 0 TS nuevos). Fallo HTTP 503 simulado: editor muestra aviso y habilita ajustes manuales, sin espera indefinida.

- Verificación adicional del inicio acotado: OCR recuperado con nombre ficticio y cubierta automática; HTTP 503 vuelve a edición manual. No cambia consultas semanales, permisos ni base de datos.

## Cierre de publicación — 2026-10-18
- PR #14 integrado: `8efc03b5053971840ab6a0649d9990b96d757cce`. Vercel producción READY (`dpl_6u13dLyPPLQtwtwyBzPheXYRT62j`).
- URL: https://kelly-app-v2.vercel.app/smart-capture.html
- Navegador de producción: pegado de captura ficticia, nombre y cubierta automática correctos; interfaz en inglés.
- Harness local y CI run `39170009560` PASS: 16 backend, 4 captura, build, 21 diagnósticos TS conocidos y 0 nuevos.
- Selector nativo de pantalla sigue pendiente de validación manual. No se modificó la consulta semanal.

## 2026-10-18 — Simplificar Smart Capture
- Plan: retirar captura mediante Share screen, conservar pegar/abrir y mover la pestaña después de New Hire Orientation. Verificar build, harness y navegador sin cambiar consultas.
- Estado: implementación aislada en `codex/smart-capture-simplify`.

- Cambios: retirados botón, video, getDisplayMedia y permiso del iframe; pestaña movida inmediatamente después de New Hire Orientation.
- Validación: harness PASS (16 backend, 4 captura, build, 0 TS nuevos); navegador confirma solo Paste image/Open image. Consultas semanales sin cambios.

- Publicación completada: PR #15, commit `5b2cbc9309abea58600eb72cd25705a845ddf121`, Vercel READY `dpl_HLe9jmTuct9GAShV7oZHwZNs3ue3`; CI run `39171766776` PASS. Navegador de producción confirma ausencia de Take screenshot y botones Paste image/Open image. Orden de pestañas comprobado en diff; no se probó dashboard autenticado en producción.

## 2026-10-18 — Onboarding Tracker
- Plan y alcance: `docs/DASHTRACKER.md`; rama `codex/recruiter-dashtracker`.
- Integración completa del HTML y PDF de Dashtracker, dependencias locales, ayuda faltante, preferencias por reclutador y retención en memoria al cambiar pestañas. Sin API ni cambios en consultas NHO.
- Pruebas iniciales: 3 tests de reglas, escape/CSV y recursos correctos. Harness y navegador en curso.

- Verificación: harness completo PASS (16 backend, 4 Smart Capture, 4 Tracker, build, 21 TS conocidos/0 nuevos). Navegador: Excel multireclutador, pendientes, texto escapado, plantillas, Help y descargas Drug Screen/Scanner/Checklist correctas. Los tres PDFs se abrieron con pdf-lib y tienen una página válida.
- Corrección adicional: FP Info Requested ahora cuenta en tarjeta y lista; prueba de regresión incluida. Sin impresión física ni prueba de cámara móvil.

## Cierre Onboarding Tracker — 2026-10-18
- PR #16 integrado: `54959a7097d014987295b3a5db21609f5496dff0`. Vercel producción READY `dpl_32vGnooKesioVtHjKu7uuskF9QeF`. CI run `39172715705` PASS.
- Preview: Excel y contador FP verificados. Producción: página con las cinco secciones visible en `/dashtracker/index.html`.
- Límites: dashboard autenticado y retención al cambiar pestañas revisados en código, no ejercitados con sesión de producción. Cámara móvil e impresión física no probadas. El navegador bloqueó la comprobación independiente de health; no hubo cambios de backend.
- Datos originales de GitHub Pages no se migran; cada reclutador abre su archivo. Se preservan todas las funciones del módulo.

## 2026-10-19 — Importación por reclutador (plan)
- Leer solo la hoja asignada al perfil del dashboard: Rodrigo → Rodrigo, Miccael Val → Miccael, Jorge Silva → Jorge, Demetrius Lee → Demetrius. No usar el remitente editable para seleccionar datos.
- Inspeccionar nombres de hojas antes de parsear; seleccionar solo la hoja correspondiente. Retirar selector/fallback a primera hoja. Perfil no reconocido, hoja faltante/ambigua o CSV sin hojas: rechazar y limpiar datos anteriores.
- Detectar encabezado por Applicant Name dentro de la hoja seleccionada. Probar correspondencias, hojas generales ignoradas, errores y cargas consecutivas. Excel real solo para lectura local; ningún dato de candidatos en Git.
- Rama: `codex/tracker-recruiter-sheet`.

- Confirmación del usuario: Nicolette ya no pertenece al equipo; se elimina del selector de importación sin cambiar cuentas ni historial.
- Implementado: selección por perfil, lectura selectiva, encabezado dinámico, rechazo explícito sin coincidencia/CSV y limpieza de resultados. 11 pruebas Tracker PASS.

- Verificación final local: harness PASS (16 backend, 4 captura, 11 tracker, build y 0 TS nuevos). Excel proporcionado leído localmente: las cuatro correspondencias cargan exclusivamente su hoja y detectan encabezados válidos; sin datos personales en pruebas/reportes. Navegador ficticio: carga automática sin selector y aviso de hoja faltante correctos.

## Cierre — filtro por reclutador, 2026-10-19
- PR #17 integrado: `cd8c0c919f80f04e0e5ef0e28516b4357cb958b8`; Vercel READY `dpl_E3aaAnkTewkCDP2ogwo2fAmmkyra`, backend health 200. CI run `39245551039` PASS.
- Navegador local: Rodrigo automático y error de hoja Miccael ausente en fixture. Preview/producción: perfil de prueba Jorge Silva carga exclusivamente Jorge, sin selector. Prueba local con libro proporcionado: cuatro correspondencias PASS, ningún dato de candidatos guardado.
- Límites: prueba web con perfiles sintéticos mediante el mismo fragmento que genera el dashboard; no se inició sesión como cada reclutador en producción. Correspondencias confirmadas expresamente por el usuario.

## 2026-10-19 — Smart Capture Ctrl+V (plan)
- Causa probable: el evento paste del dashboard padre no llega al listener del iframe cuando el foco permanece en la pestaña.
- Plan: escuchar pegado en editor y padre del mismo origen, retirar ambos listeners al desmontar; admitir items y files del portapapeles. No interceptar texto ni depender de permisos clipboard.read para Ctrl+V.
- Validar foco fuera/dentro del marco, limpieza al salir y OCR/descarga conservados. Harness completo y prueba web con imagen ficticia antes de publicar.

- Reproducción confirmada con iframe local y captura ficticia: pegado con foco en botón padre no carga imagen. Corrección: listener de paste en padre del mismo origen, fallback files, limpieza al desmontar y área de pegado enfocable. No cambia OCR, cobertura ni exportación. Pruebas de comportamiento añadidas; harness en curso.

- Validación local: harness completo PASS (16 backend, 8 Smart Capture, 11 Tracker, build; 21 diagnósticos TS conocidos, 0 nuevos). Navegador con captura ficticia: pegado nativo con foco en padre y dentro del editor carga imagen y reconoce ANA PEREZ; texto normal conserva su pegado y la descarga se habilita tras revisión. Pruebas unitarias confirman limpieza y aislamiento de origen. Prueba nativa realizada en macOS, no en Windows. Publicación pendiente.

## Cierre — Smart Capture Ctrl+V, 2026-10-19
- PR #18 integrado: `9f00e301574ba8b151e598b2b5cf0228a727f565`; CI run `39291180526` PASS. Vercel producción READY `dpl_GXJXa9K3UysqZw1ZJCXV1W8aYoPZ`, alias kelly-app-v2.vercel.app asignado; backend health 200.
- Archivo JS de producción coincide por SHA-256 con build local verificado. Navegador de producción: pegado nativo de imagen ficticia, OCR ANA PEREZ, cubierta sugerida y descarga habilitada tras revisión correctos.
- Foco del padre y texto normal comprobados en iframe local del mismo origen. No se ejercitó dashboard autenticado en producción ni teclado nativo de Windows; pruebas realizadas en macOS. No se cambió backend ni datos.
- Código, pruebas y plan documentados en PR #18. Este cierre posterior al despliegue queda guardado localmente para la próxima sincronización documental.

## 2026-10-19 — Reconocimiento tras pegado (plan)
- Usuario informa imagen pegada sin nombre ni cuadro. Revisar lectura limitada al 55% superior, dependencia del cuadro respecto del nombre y esperas sin límite en reconocimiento/detector.
- Criterios: aceptar perfil desplazado dentro de una captura de pantalla completa; sugerir cuadro aunque OCR falle; mostrar resultados parciales y liberar modo manual si falla un recurso. Mantener procesamiento local, revisión y formato de descarga.
- Implementar en rama aislada, reproducir con perfil ficticio desplazado, probar regresiones y harness antes de publicar. No asumir que la causa local confirma todavía el mensaje concreto del usuario.

- Reproducción confirmada en producción anterior con perfil ficticio reducido y desplazado dentro de pantalla 1920×1300: aparecen exactamente los avisos de nombre vacío y foto ausente. Nueva versión local encuentra el cuadro antes del OCR; verificación de nombre en curso. Harness completo PASS (16 backend, 9 captura, 11 tracker, build, 0 TS nuevos).

- Verificación completada: misma captura completa que fallaba reconoce ANA PEREZ y ubica cuadro en (596,758); recorte original conserva nombre y cuadro. En origen local nuevo con idioma OCR forzado a HTTP 503, la cubierta permanece y se habilita nombre manual con aviso claro. Harness final PASS (16 backend, 9 Smart Capture, 11 Tracker, build; 21 TS conocidos/0 nuevos). Pendiente publicación.

## Prueba con captura proporcionada — 2026-10-19
- Imagen IMG_5541.PNG procesada exclusivamente en navegador local: ambos campos reconocidos correctamente y cuadro automático (65,89,200,200). PNG descargado al equipo con nombre esperado.
- Verificación del PNG: dimensiones originales conservadas, toda la región de foto (68,94)-(259,284) opaca uniforme, tabla sin cambios. La captura se limpió del editor y portapapeles. No se incorporaron datos personales, imágenes ni nombre del candidato a Git/documentación.
- PR #19 integrado en `0b24d96288f12d2c2c33e1642343ae20b8acbd21`; CI `39294396070` PASS. Despliegue y verificación final pendientes en este punto.

## Cierre — reconocimiento de capturas, 2026-10-19
- PR #19: `0b24d96288f12d2c2c33e1642343ae20b8acbd21`; CI `39294396070` PASS; Vercel producción READY `dpl_4epNgAA9WDFAd6w1hX8haLNtj9Sz`, alias principal asignado. Backend health 200.
- Bundle de producción idéntico por SHA-256 al build local verificado. Navegador publicado con captura ficticia completa reconoce nombre y sugiere cuadro correcto. Imagen real del usuario comprobada exclusivamente en entorno local: nombre, opacidad completa, dimensiones y tabla preservadas.
- Límites: no se probó teclado nativo Windows ni dashboard autenticado de producción. Detección es una sugerencia que exige revisión; texto ilegible puede necesitar entrada manual. No cambios de backend/datos. Cierre posterior al deploy guardado localmente para próxima sincronización documental.

## 2026-10-21 — Registros visibles en inicio (plan)
- Objetivo: facilitar registro desde el contenido principal; en móvil estaba escondido en menú de la derecha.
- Plan explícito (modo de herramienta Plan no disponible): mostrar las seis opciones de visita bajo bienvenida en móvil/escritorio, mantener acceso de staff separado y reutilizar las mismas rutas actuales. Compartir catálogo con /register-visit para no divergir.
- Criterios: opciones sin abrir menú, nombres legibles, enlaces correctos, navegación atrás y formularios existentes sin envíos de prueba a producción. Verificar móvil/escritorio, teclado, build y harness antes de publicar.

- Corrección de alcance indicada por usuario: inicio debe mostrar únicamente Register Visit y Staff, iguales a las opciones del menú; las seis categorías siguen apareciendo solo tras elegir Register Visit. Se retiró la propuesta de accesos directos y catálogo compartido. /register-visit queda sin modificaciones.

- Implementado: dos tarjetas principales visibles en todos los tamaños; menú móvil retirado, sin espacio de 43vh; registros antes de anuncios. /register-visit y formularios sin cambios. Pruebas: harness PASS (16 backend, 9 captura, 11 tracker, build; 21 TS conocidos/0 nuevos); navegador 390×844 y 375×667 sin desbordamiento, escritorio, Tab/Enter → categorías → formulario Info Session y Staff → login correctos. Sin enviar registros ni credenciales. Pendiente publicación.

## Cierre — accesos de inicio, 2026-10-21
- PR #20 integrado: `2b5d8fd9bfaa6ba39eb266958fbf407444961ce8`; CI `39598337726` PASS. Vercel producción READY `dpl_9kTzuhohe68fnZokhGh66qixs3WM`, alias kelly-app-v2.vercel.app asignado. Backend health 200.
- Navegador de producción en móvil: dos tarjetas Register Visit/Staff visibles en inicio; Register Visit abre las seis categorías y Staff abre login. Sin envíos de formularios ni credenciales. Escritorio/teclado y ausencia de desbordamiento comprobados localmente.
- Formularios, categorías, APIs y datos sin cambios. Plan y validación previa publicados en PR #20; este cierre posterior al deploy se guarda localmente para próxima sincronización documental.

## 2026-10-23 — Retirar TV Kiosk y Storage (plan)
- Alcance: retirar pestañas, renders e imports de los seis dashboards que los ofrecen; eliminar acceso Open TV Kiosk en Info Session Progress. Conservar Info Session Progress normal.
- Retirar pantallas/componentes frontend obsoletos y cliente Storage sin consumidores. Enlaces antiguos /info-session-progress/tv → /info-session-progress y /storage/scan/:code → inicio, con replace.
- No eliminar tablas, registros, snapshots de archivo ni API backend histórica. Sin migraciones. Validar navegación con datos ficticios, redirecciones y harness completo antes de publicar.

- Implementado y verificado: harness completo PASS (16 backend, 9 Smart Capture, 11 Tracker, build; 21 TS conocidos/0 nuevos). Navegador mediante login UI con seis roles ficticios y API local: pestañas retiradas ausentes, NHO y módulos vigentes presentes; Info Session Progress abre sin Open TV Kiosk. Ambas rutas antiguas redirigen correctamente. Sin sesiones ni datos reales de producción. Pendiente publicación.

## Cierre — TV Kiosk y Storage retirados, 2026-10-23
- PR #21 integrado: `163c4cd78099d75b316de741c0b07de0375b5ccf`; CI `39986280212` PASS. Vercel producción READY `dpl_BofHuRnPAFrgbstqH4J3YiS1rYb4`, alias principal asignado. Backend health 200.
- Publicación comprobada: ruta Storage antigua redirige a inicio en navegador; bundle publicado contiene redirecciones TV → progreso normal y Storage → inicio. TV Kiosk solo aparece en metadatos Git de Vercel, no como etiqueta de interfaz. El bundle no coincide por hash con local debido a metadatos Vercel; no se afirma identidad binaria.
- Seis dashboards verificados mediante login UI con perfiles ficticios y API local; no se inició sesión en dashboards reales de producción. Info Session Progress normal conservado. No se tocaron tablas, registros ni snapshots Storage.
- Plan y pruebas previas están publicados en PR #21; cierre posterior al despliegue guardado localmente para próxima sincronización documental.

## 2026-10-23 — Text Talents (plan)
- Usuario solicita pestaña en todos los dashboards: Excel → CSV con máximo 180 registros (más encabezado) y prompt copiable para invitar sustitutos a trabajar un día concreto, con engagement/CTA. Confirmó exportar solo nombre y teléfono.
- Estructura revisada localmente: Substitute/Identifier/Email/Phone/Address/Substitute Creation Date/Call Details. No guardar contactos en Git, fixtures ni reportes. Una fila sin teléfono requiere revisión explícita.
- Plan explícito: módulo común local, selección de hoja y columnas, resumen de válidos/excluidos/duplicados, lotes ordenados de 180, encabezados Name/Phone, CSV UTF-8 con escape y conservación de teléfonos; revisión previa. No importar automáticamente columnas privadas.
- Prompt independiente de los contactos, con fecha, zona, tono, idioma, detalles verificados y CTA; copiar para IA externa a elección sin llamada IA ni envío de SMS. English UI. Conservar archivo al cambiar pestañas durante la sesión, liberar al salir.
- Integrar Staff/Management/Frontdesk/Talent/User/Recruiter/Admin sin tocar consultas semanales ni formularios. Pruebas de límites, formato, teléfonos, hojas/columnas faltantes, cambio de archivo, prompt sin contactos; harness y navegador antes de publicar. Sense requiere mapear columnas usando su plantilla/configuración de cuenta, no se afirma envío probado.

- Implementación: pestaña común de carga diferida en los siete dashboards; solo Name/Phone, deduplicación opcional, teléfono US 10/11 dígitos, revisión obligatoria y lotes individuales. Prompt editable separado, copia/fallback manual. Sin dependencias nuevas ni API IA/Sense.
- Validación: harness PASS (16 backend, 9 captura, 11 tracker, 6 Text Talents; build y 21 TS conocidos/0 nuevos). Libro real procesado solo localmente: 1204 contactos válidos, 1 fila omitida, lotes 180×6 +124. Descargas reales primer/último CSV validadas con lector independiente: dos columnas y 180/124 filas; no PII en logs/reportes.
- Navegador: siete roles ficticios con API local, pestañas abiertas y Admin vuelve a sus herramientas; cambio de hoja y limpieza; retención normal al cambiar pestaña Staff; fecha seleccionada con calendario y CTA actualizan prompt y copia sin teléfonos; móvil 390×844 sin desbordamiento. Capturas solo con fixture ficticio. Pendiente publicación; importación real en Sense no probada.

## Cierre — Text Talents, 2026-10-23
- PR #22 integrado: `252d87bd606605aeff1dd53636757c5978e3ac2f`; CI `39993209047` PASS. Vercel producción READY `dpl_FGnQewM5x4ataJGV31PGtWVwWvQe`, alias principal asignado; backend health 200.
- Recursos JS/CSS publicados HTTP 200; CSS idéntico al local y código del módulo idéntico al normalizar nombres de dependencias generados por build. Navegación/funcionalidad probadas en siete roles con API ficticia local, no con sesiones autenticadas reales de producción.
- Libro real leído/exportado solo localmente; no contactos en Git, capturas ni reportes. CSV inicial/final verificados independientemente. Screenshots usan contactos ficticios. No se envió ningún SMS, ni contactos a IA/Sense.
- Disponible en todos los dashboards de roles; prompt con fecha, tono, idioma y CTA. Importación real de Sense pendiente de validar con plantilla de cuenta. Mantener revisión de excluidos y mapeo antes de usar los CSV.
- Plan, implementación y pruebas publicados en PR #22; este cierre posterior al deploy queda local para próxima sincronización documental.

## 2026-10-23 — Alfred
- Estado: en curso, rama codex/alfred.
- Objetivo: command deck editable en los siete dashboards, basado en treamdeck (63a1727).
- Plan: copia de texto/comandos, enlaces, grupos, cuadrícula, búsqueda y respaldo JSON; persistencia local por usuario, interfaz English moderna y adaptable. Sin ejecución de scripts ni cambios de API/datos.
- Verificación pendiente: comportamiento, aislamiento/validación, navegador y harness. Ver memory.md para criterios previos a implementación.
- Implementado: Copy text/Open link exclusivamente, botones editables, grupos, búsqueda y respaldos; límites/esquema/URLs validados y preferencias locales aisladas por ID de usuario. Legacy script se importa como texto. Native links con noopener/noreferrer; sin ejecutar programas.
- Verificado localmente: siete dashboards con perfiles/API ficticios; creación/edición/copia/recarga, grupos/búsqueda, exportación/importación y enlace en nueva pestaña. Móvil 390px sin overflow. Se conserva navegación y consultas previas. Harness final pendiente antes de publicación. Detalles docs/ALFRED.md.
- Harness final PASS: 16 backend, 9 captura, 11 tracker, 6 Text Talents, 6 Alfred; build y 21 TS conocidos/0 nuevos. Navegador adicional: separación por dos IDs ficticios, rechazo javascript, Escape, columnas, regreso a Admin. Sin modificaciones de backend ni registros reales. Publicación pendiente.


## Cierre — Alfred, 2026-10-23
- Publicado PR #23 / `93aedf274e80c0c48c9d42826e92487657e99e22`. CI `39998937926` PASS, Vercel READY `dpl_6BoMxm5A8kTcS29aejq4d6AjRztF`, alias principal asignado, backend health 200.
- JS/CSS Alfred HTTP 200; CSS idéntico al local, módulo idéntico tras normalizar nombres de dependencias de build. Solo Copy text/Open link. Harness 48 pruebas y build PASS, 0 TS nuevos.
- Siete roles y flujos verificados con API/usuarios ficticios locales, no sesiones autenticadas reales de producción. Preferencias locales sin sincronización automática. No cambios de backend/datos; cierre posterior al deploy local para próxima sincronización documental.

## 2026-10-28 — Drug Screening: nombre manuscrito
- Estado: investigación/prueba local, codex/drug-screen-name-ocr.
- Objetivo: OCR Python gratuito al tomar/elegir foto en Scanner y nombre de PDF con Drug Screening. Original y PDF locales; únicamente recorte Kelly Candidate Name temporal en RAM si se integra servidor, sin persistencia ni terceros.
- Plan y criterios previos en memory.md. Probar modelo abierto/calidad/recursos antes de cambiar producción. No PII en repositorio ni reportes.
- Implementado: OCR manuscrito Python TrOCR CPU (modelo MIT fijado), recorte por etiquetas con Tesseract local, puente autenticado y endpoint en memoria sin persistencia de imágenes/nombres. Inference offline en proceso corto limitado; modelo estático se descarga en preparación separada. UI English con nombre editable/revisión y Name Drug Screening.pdf; Education/RFPI conservados.
- Verificación local: nombre del ejemplo y recorte automático correctos; flujo completo con formulario ficticio en navegador, galería y handler Take Photo, PDF de 1 página/imagen descargado y leído independientemente. Herramienta IAB no soporta blob en iframe; descarga se verifica en Scanner directo. Cámara física/Windows no comprobados. Límites/casos tardíos/privacidad en docs/DRUG_SCREEN_OCR.md. Harness final en curso; publicación pendiente.

- Harness final PASS: 57 pruebas (22 backend, 9 captura, 14 tracker/scanner, 6 Text Talents, 6 Alfred), build y 0 TS nuevos (21 conocidos). Descarga PDF ficticio verificada; modelo real probado localmente con nombre manuscrito y recorte automático. Publicación pendiente.


## Cierre parcial — Drug Screening OCR, 2026-10-28
- Integrado PR #24 / `3c738de19efafdcafc9f69802ea38903dde4823a`. CI PR `40745197143`, main `40745493847` success; 57 pruebas, build y 0 TS nuevos.
- Web Vercel READY `dpl_4t72EGFtujaZV2G3TUTVGCSZkoT3`; recursos Scanner/OCR publicados coinciden con local. Backend health 200 pero nueva versión OCR sigue QUEUED (`32f62b2d-5069-4c13-811b-852d1ea21b3b`), sin build iniciado.
- Incidencia oficial Railway activa: https://status.railway.com/, identificada 17:49 UTC, retrasa builds/deployments. No falta aprobación humana. Activación y modelo listo en producción PENDIENTES; no se afirma OCR publicado/operativo. Manual/PDF local se conservan. Cierre local para próxima sincronización documental.

## 2026-10-28 — Seguimiento de lectura Drug Screening
- Usuario informa que no lee el nombre. Nueva consulta Railway confirma backend OCR todavía QUEUED (32f62b2d-5069-4c13-811b-852d1ea21b3b), sin arranque/modelo listo. Web publicada no equivale a OCR activo.
- Sin cambios funcionales ni de datos: bloqueo de activación externo continúa. No se ejecutan nuevas pruebas redundantes ni se duplican despliegues.

## 2026-10-28 — Consulta de plazo OCR
- Revisión de status.railway.com: no se publica ETA para el bloqueo de despliegues. No cambios funcionales; activación sigue pendiente y requiere despliegue/modelo/prueba antes de confirmarse.


## 2026-10-28 — OCR: servidor y modelo listos
- Despliegue Railway 32f62b2d-5069-4c13-811b-852d1ea21b3b SUCCESS, commit 3c738de. Modelo listo confirmado por log a 19:03:44 UTC (15:03 Miami). Sustituye estado pendiente anterior.
- Sin cambios de código/datos ni nuevas pruebas redundantes. Inferencia autenticada de producción no ejercitada; lectura manuscrita y descarga comprobadas previamente en local. Recargar interfaz e importar foto de nuevo para reintentar.

## 2026-10-28 — Corregir localización de nombre en Scanner
- Estado: diagnóstico reproducido, rama codex/fix-drug-name-field.
- Hallazgo: foto/encabezado a resolución del navegador no reconoce el texto del campo derecho, por lo que no crea recorte ni llama a Python. La lectura anterior de página completa no reproducía ese paso.
- Plan: reintento local acotado de OCR de etiquetas sin adivinar recortes ni subir página completa; probar mismo camino del navegador y regresiones. Mensaje concreto del usuario pendiente.
- Implementación: lectura local explícita AUTO + reintento SPARSE_TEXT y combinación de límites confirmados sobre mismos píxeles. Sin recortes adivinados ni cambios de backend/privacidad. Usuario confirmó mensaje reproducido.
- Harness PASS: 59 pruebas, build y 0 TS nuevos (21 conocidos). Mismo encabezado del ejemplo pasa de recorte null a válido y Python reconoce nombre correcto en local. Navegador en curso antes de publicación.
- Navegador local completo con imagen del documento real y motor Python: reconocimiento automático y campo completado correctamente, comparación exacta con resultado revisado. Sin imagen/nombre real en Git ni capturas. Publicación pendiente.


## Cierre — detección de nombre Drug Screening, 2026-10-28
- PR #25 integrado en main: d1e8c23685238883056e2eb3a7fe9462fd8d6e24; CI 40767346630 success. Harness local 59 pruebas PASS, build y 21 TS conocidos/0 nuevos.
- Vercel producción READY dpl_D2StubBNq7VeDjyFMKehoJNJByKb; scan-name.js HTTP 200 idéntico al archivo probado. Backend health 200; redeploy automático b111ee42-7bd8-4ae6-92c8-4fdd2d6106b1 en DEPLOYING al cierre provisional (sin cambios backend).
- Prueba completa local del formulario real reconoce el nombre revisado; evidencia visual solo Alex Example. Inferencia autenticada en producción no probada. Se eliminaron los intermediarios privados creados para esta prueba; original intacto.
- Recargar producción y volver a seleccionar la foto para ejecutar el detector corregido. Cierre documental posterior a merge queda local para próxima sincronización.


## 2026-10-28 — Foto real: reintento de etiquetas a distinta escala (plan)
- IMG_5663 reproduce recorte null con AUTO y SPARSE a 1792px: falta Reason. Mismos píxeles a 1200px reconocen todos los límites y producen recorte válido. La escala influye en segmentación de las líneas de tabla.
- Plan antes de editar: añadir un tercer intento SPARSE local a 1200px solo si faltan límites; remapear geometría a resolución original y conservar recorte de calidad original, plazo/cancelación y validaciones. Probar foto exacta, nombre en Python y flujo de navegador; regresiones de fallback/cancelación y harness completo antes de publicar. Sin datos personales en Git/evidencia.

- Segundo corte roto confirmado: recorte ya localizado contiene regla inclinada de tabla; TrOCR original devuelve vacío. Experimento local elimina regla larga y restos estrechos, ajusta al texto y reconoce el nombre revisado exactamente. Plan ampliado antes de editar Python: preprocesar solo la copia OCR en RAM si se confirma una regla larga en mitad inferior; conservar original si no hay límites fiables/ink suficiente. Sin OCR externo ni persistencia. Añadir pruebas sintéticas con regla inclinada, sin regla y blanco, y repetir harness/navegador.

- Implementado reintento local a 1200px y limpieza de regla larga solo en copia OCR RAM. Harness PASS: 62 pruebas (24 backend, 9 Smart Capture, 17 Tracker/Scanner, 6 TT, 6 Alfred), build, 21 TS conocidos/0 nuevos. Prueba de foto real/navegador en curso; publicación pendiente.

- Ajuste de limpieza conserva trazos que cruzan la regla; regresión sintética añadida. Foto exacta en navegador → recorte → Python → campo: Name suggested y coincidencia exacta con nombre revisado true. Foto retirada del editor; evidencia solo ficticia. Harness final PASS 63 pruebas (25 backend, 9 Smart Capture, 17 Tracker/Scanner, 6 TT, 6 Alfred), build, 21 TS conocidos/0 nuevos. No se probó cámara física ni inferencia autenticada producción. Publicación pendiente.


## Cierre — foto Drug Screening, 2026-10-28
- PR #26 integrado: 714aecaa81aa35602aaaf0ab8b8c3514196825fe; head e0277888a2a29522cc1ecaf332c6edaa017f1fee. CI 40769400080 success. Harness final 63 pruebas PASS, build y 21 TS conocidos/0 nuevos.
- Vercel producción READY dpl_BFNhds7HqkuUFw9dgefAq5kXfnNS; scan-name.js HTTP 200 idéntico al archivo probado. Railway f137dda5-91b0-47d8-a08d-44dca4c1cdf5 SUCCESS, mismo merge; log Document name OCR model ready a 21:10:56 UTC (17:10:56 Miami), health 200 después del despliegue.
- Foto exacta suministrada: prueba completa navegador local con autenticación ficticia y modelo Python real reconoce nombre correcto, coincidencia exacta true; control ficticio Alex Example también Name suggested. Evidencia outputs/drug-photo-ocr-fixed.png solo datos ficticios. No se declara inferencia autenticada de producción probada ni cámara física.
- Localización con 1200px y limpieza RAM de regla inclinada preservando trazos; fotos/PDF originales, revisión, privacidad, NHO y demás módulos conservados. Se detuvieron servicios locales y borraron copias privadas de prueba; original Downloads intacto. Recargar producción y cargar foto de nuevo para usar versión nueva. Documentación posterior a merge permanece local para próxima sincronización.


## 2026-11-09 — OCR speed and missed labels (plan)
- User confirms slow reads and intermittent failures in Scanner inside recruiter Onboarding Tracker. Current Python subprocess imports Torch/Transformers and reloads identical weights for every crop; label detection also assumes OCR array order.
- Plan: reuse one isolated offline model worker per API process for a maximum five-minute idle window, keeping one-request concurrency and the existing 60s kill/reap timeout. Each framed request/response is bounded; candidate bytes/names/tensors must be released before waiting, no image/response cache or disk writes. Cold reads may still take longer. Stop worker on shutdown/error/timeout/cancellation/idle. No service/plan, DB, authentication or API response changes.
- Improve local label matching using adjacent printed-word geometry, independent of OCR reading order, while still requiring right/next-row boundaries. Preserve PDF, user confirmation, corrections and late-response cancellation. No guessed name or whole-page uploads.
- Acceptance: subprocess reuse/idle/restart/timeout/cancellation/protocol regressions without weights; actual model cold/warm timings and name quality local only; label-order geometry regressions; full harness/browser synthetic photo; deployment health/model readiness and exact frontend assets. Document limits.

- Implemented isolated framed worker reuse with five-minute idle shutdown and unchanged 60s request deadline, local crop reuse on retry and spatial printed-label matching. Full harness PASS: 73 tests (33 backend, 9 Smart Capture, 19 Tracker/Scanner, 6 Text Talents, 6 Alfred), build and 21 known TS/0 new.
- Resource read-only review: production memory ~1.54GB current / 24GB limit, one replica; no infrastructure changes. Local real-model synthetic benchmark (same Bradley Hand strip, all names correct): one-shot 33.17s, resident cold 29.93s, warm 15.42s/19.31s. CPU/load-dependent local sample, not production SLA. First unrelated synthetic fonts and a privately reviewed manually extracted strip were not exact: handwriting recognition remains fallible; no model/beam changes or accuracy promise.
- Browser with fictitious local authentication + real Python model: automatic full-form crop→name Alex Example correct, Read name again correct. Wait helper timed out at tool-level before response, then status/name confirmed; not an API timeout. Tests prove cached crop avoids another Tesseract worker and invalidates with a new photo. Candidate sources only processed locally; no real name/image in repo/evidence. Publication pending.


## Cierre — Scanner OCR speed, 2026-11-09
- PR #27 integrado: 68050dd4d428c067ea899ad67fe5abd9538c89f1; head 17dfa4d9e30a6d147f6949958c5c38481f7d51fa. CI 42653106901 success; 73 local tests PASS, build, 21 TS conocidos/0 nuevos.
- Vercel producción READY dpl_GEwN13pw1Kj4pSH3Lxx1C4N52Km5; index.html y scan-name.js HTTP200 e idénticos al árbol local. Railway 729755d6-f77f-45fc-8dfe-3e985df8074a SUCCESS para mismo merge; log estático Document name OCR model ready a 2026-11-09 16:20:36 UTC (11:20:36 Miami), health200 después.
- Reutilización aislada del modelo por cinco minutos de inactividad + recorte actual en reintentos + etiquetas por geometría. No caché de documentos/resultados del servidor, no cambios de modelo/infra/DB/NHO/PDF. Lector se mata/recolecta ante timeout, cancelación, error, idle y shutdown.
- Verificación completa navegador+Python local con cuenta/imagen ficticias: primera lectura y retry correctos. Medición sintética local correcta: one-shot33.17s, frío29.93s, caliente15.42/19.31s; no SLA. OCR aún puede fallar en otras escrituras. Inferencia autenticada producción y cámara física no probadas. Evidencia outputs/ocr-speed-scanner.png solo ficticia.
- Servicios locales detenidos, script privado de prueba eliminado; original Downloads intacto. Recargar Kelly App, abrir Onboarding Tracker > Scanner y revisar el nombre antes de descargar. Cierre posterior a merge guardado local para próxima sincronización documental.


## 2026-11-11 — Retirar OCR de Scanner (plan)
- Usuario pide quitar OCR por consumo de memoria y utilidad insuficiente. Alcance: OCR manuscrito de Drug Screening en Scanner/Onboarding Tracker de Kelly App; Smart Capture y Text Talents independientes se conservan.
- Plan: retirar endpoint/puente/arranque/worker/modelos/dependencias Torch-Transformers-SentencePiece y pruebas obsoletas; dejar Scanner 100% local con nombre manual y formato Name Drug Screening.pdf. Mantener cámara/galería, fotos/PDF, Education/RFPI, Tracker y NHO. No borrar documentos/datos ni cambiar plan del servidor.
- Validación: nombres/manual PDF, startup sin módulos pesados ni ruta OCR, harness completo, navegador con imagen ficticia y PDF descargado leído independientemente, CI y deploy; confirmar ruta404, health200 y memoria tras retirar contenedor anterior.

- Implementado retiro completo del OCR de Scanner: endpoint/puente/worker/modelos/arranque fuera, dependencias pesadas retiradas; nombre manual y PDF local preservados. El primer script de edición falló por sintaxis antes de modificar archivos, y el segundo se detuvo en el texto del manual después de aplicar código; ambos resueltos antes del harness.
- Harness PASS: 51 pruebas (16 backend, 9 Smart Capture, 14 Tracker/Scanner, 6 TT, 6 Alfred), build y 21 TS conocidos/0 nuevos. Startup confirma OCR404 y Torch/Transformers/SentencePiece no importados. Pruebas antiguas del OCR eliminado se sustituyen por validación manual de nombre/PDF.
- Navegador directo Scanner local: foto ficticia, nombre manual, PDF descargado sin OCR; lector independiente confirma 1 página/1 imagen. DOM confirma UI OCR ausente y Tesseract no cargado. Captura outputs/scanner-manual-no-ocr.png solo ficticia. Publicación pendiente.
