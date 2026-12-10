# Memoria del proyecto — Kelly App v2

Última actualización: 2026-12-10 (America/New_York).

## 2026-12-10 — DOB `YYYYMMDD` en PC List
- Plan y estado: reproducir la pérdida de DOB en una columna numérica de ocho dígitos, interpretar fechas completas y validar importación y búsqueda. Regresión reproducida antes del cambio y corregida. Pendiente confirmar el despliegue y recargar el Excel original.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-10--dob-compacto-en-pc-list).

## 2026-12-09 — Hora de Miami en Talent Contact
- Plan y estado: añadir la hora del clic en Copy for Teams a la tabla de cinco filas y al texto plano. Verificado en Chrome con hora de Tokio, cruce de fecha y copia manual. PR #37 integrado en `bb86106` y publicado en Vercel. Chrome verificó la fecha y hora en el HTML y texto de producción, y el respaldo manual. El pegado en Teams quedó sin probar.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--fecha-y-hora-de-miami-en-la-tabla-de-teams).

## 2026-12-09 — Tabla para Teams
- Plan y estado: mejorar el diseño de cinco filas sin ampliar el contenido. Chrome verificó el encabezado verde, motivo, exactitud y respaldo de texto. Harness completo aprobado. PR #36 integrado en `a18a094` y desplegado en Vercel. Chrome comprobó la tabla de producción, el celular seleccionado, el celular ausente y el correo con alias usando datos ficticios. El pegado en un chat real de Teams quedó sin probar.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--estilo-de-la-tabla-de-talent-contact-para-teams).

## 2026-12-09 — Lectura de celular y correo en Talent Contact
- Plan y estado: reproducir lectura incorrecta con captura ficticia, leer solo la columna de celular y comparar recortes de correo antes de copiar. Chrome y harness completo aprobados. PR #35 integrado en `a7d60db`.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--celular-y-correo-en-talent-contact).

## 2026-12-09 — DOB en PC List
- Plan: reproducir la conversión de números de serie Excel a 1970, verificar ambos calendarios y confirmar que las búsquedas muestran cada fecha original.
- Estado: PR #34 integrado en `c5ff242`. Railway y Vercel confirmaron el despliegue, y el backend respondió healthy. Chrome verificó PC List y Admin publicados con respuestas ficticias en hora de Miami. Harness completo y pruebas .xls en SQLite aprobados. El usuario informó que no tiene el Excel original. Railway confirmó que PostgreSQL de producción no tiene copias disponibles. La fecha guardada no permite recuperar el DOB, por lo que los registros no se modificaron.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--fechas-de-nacimiento-en-pc-list).

## 2026-12-09 — Nombre y tabla compacta de Talent Contact
- Plan: tomar el nombre grande junto al número de Bullhorn, probar iniciales J e I, y copiar una tabla de cinco filas con un campo de nombre completo.
- Estado: Chrome aprobó la captura de referencia y dos capturas ficticias con J e I. El portapapeles conserva nombre, datos de contacto y motivo. PR #33 integrado en `6df0e64`. Vercel publicó la corrección. Chrome comprobó J e I y la tabla compacta en el dashboard publicado con perfiles ficticios. El backend respondió healthy.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--nombre-del-encabezado-y-tabla-compacta).

## 2026-12-09 — Talent Contact
- Plan y aceptación: reutilizar los recursos de Smart Capture con OCR clásico, validar los cinco campos contra la captura y comprobar edición, motivo, copiado para Teams y carga diferida en los siete roles.
- Estado: PR #31 integrado en `2bc32ef`. La prueba de un perfil ficticio detectó una confusión de letras en el correo. El PR #32 corrigió la lectura y se publicó en `e5b47e5`. El dashboard Staff publicado pasó la prueba con sesión simulada, perfil ficticio, cinco campos exactos y copia del motivo. Railway /health respondió healthy. Chrome confirmó los cinco valores exactos de la captura y el contenido HTML/texto del portapapeles. Harness completo aprobado y acceso comprobado en siete dashboards con perfiles ficticios. Sin pruebas dentro de un chat real de Teams.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--talent-contact-para-teams).

## 2026-12-09 — Ubicación de Payrate
- Plan y alcance: mover la acción integrada a la cuadrícula de My workspace para los siete roles. Comprobar ubicación con preferencias nuevas y guardadas, búsqueda y texto exacto.
- Estado: PR #30 integrado en `9aeb10f`. Harness y Chrome local aprobados. Vercel publicó la corrección y el archivo de Alfred de producción coincidió con la compilación probada localmente. El PR #29 se publicó en `9a39bfe` con la ubicación inicial en la cabecera.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--payrate-en-la-cuadrícula-de-my-workspace).

## 2026-12-09 — Payrate en Alfred
- Plan y alcance: añadir un botón fijo al panel compartido de los siete roles y reutilizar el copiado de Alfred. Criterios: fórmula idéntica a la solicitada, acceso con preferencias existentes y opción manual cuando el portapapeles esté bloqueado.
- Estado: implementado en `codex/alfred-payrate`. Harness completo y comprobaciones de Chrome con datos ficticios aprobados. Integración y verificación en producción pendientes.
- Detalles: [bitácora](docs/CHANGELOG.md#2026-12-09--botón-payrate-en-alfred).

## Estado actual — 2026-10-28
- Drug Screening OCR: PR #24 (`3c738de`), 57 pruebas/CI PASS; web READY y backend SUCCESS. Modelo listo confirmado en log 2026-10-28 19:03:44 UTC (15:03 Miami). Inferencia autenticada de producción todavía no ejercitada; reconocimiento real probado localmente.
- Alfred publicado en siete dashboards, PR #23 (`93aedf2`), Vercel READY; Stream Deck solo enlaces/copia con preferencias locales por usuario. Harness/CI y pruebas locales correctos; recursos publicados y health comprobados.
- Text Talents publicado en los siete dashboards, PR #22 (`252d87b`), Vercel READY: Excel local a CSV Name/Phone de máximo 180 contactos y plantilla de prompt de invitación. Harness/CI y navegador local correctos; Sense real no probado.
- TV Kiosk y Storage retirados de los seis dashboards y pantallas frontend. PR #21 (`163c4cd`), Vercel READY. Datos y backend históricos conservados; Info Session Progress normal permanece.
- Inicio: Register Visit y Staff visibles directamente en móvil y escritorio. Categorías solo después de Register Visit. Publicado PR #20 (`2b5d8fd`), Vercel READY, navegación comprobada.
- Smart Capture: reconocimiento de capturas completas y cubierta independiente publicado en PR #19 (`0b24d96`), Vercel READY. Captura real validada localmente; prueba ficticia en producción y harness PASS. Pegado corregido previamente en PR #18.
- Onboarding Tracker: filtro por reclutador publicado en PR #17 (`cd8c0c9`).
- Detalles y límites en los cierres de cada tarea al final de este archivo.

## Estado de publicación — 2026-10-18 (historial)
- Smart Capture publicado mediante PR #13 (`3d7d2e3`). Usuario autorizó producción después de la prueba real.
- Corrección de inicio OCR validada en navegador: reconocimiento automático y fallback manual ante HTTP 503.
- Selección nativa de ventana pendiente de prueba manual; pegado, apertura, cobertura y exportación ya comprobados.

## 2026-10-18 — Kelly Smart Capture (primera versión; historial)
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

## Compromisos permanentes

- Toda función nueva debe comenzar en **modo plan**: definir objetivo, alcance,
  dependencias, riesgos, criterios de aceptación y pruebas antes de implementarla.
  Si el modo Plan de la herramienta no está disponible, elaborar y registrar el
  plan explícitamente antes de editar; no afirmar que se activó ese modo.
- Implementar y probar primero en una rama o entorno aislado. Comprobar que la
  función cumple los criterios de aceptación y que los flujos existentes siguen
  funcionando mediante pruebas de regresión relevantes.
- Solo integrar al flujo principal o desplegar cuando la función opere como se
  espera y las comprobaciones pasen. Si falla algo o falta una validación necesaria,
  corregir y repetir las pruebas; mantener el cambio aislado hasta resolverlo.
  Registrar el plan, resultados, límites y estado en esta memoria y la bitácora.
  Las pruebas reducen el riesgo; no garantizan ausencia absoluta de errores.

- Mantener el proyecto funcional y consistente. Antes de cambiar algo, revisar
  el estado de Git, las instrucciones, esta memoria y los flujos afectados.
- Evaluar el impacto y verificar que el cambio no rompa funciones existentes,
  autenticación, datos ni despliegues. No prometer ausencia de errores sin pruebas;
  registrar expresamente lo que no pudo verificarse.
- Proteger la lista NHO de la semana actual de Miami. La búsqueda histórica debe
  conservar consulta y estado independientes, ser de solo lectura y exigir permisos.
- Documentar cualquier cambio en `docs/CHANGELOG.md` y actualizar la documentación
  del área afectada. No guardar secretos ni datos personales en estos archivos.
- Documentar aquí cada versión o revisión realizada, con fecha, referencia Git o
  PR, cambios, verificación, estado y pendientes. Usar la versión/tag real cuando
  exista; si no existe, identificar la revisión por PR o commit, sin inventar releases.
- Actualizar esta memoria al terminar **cada tarea**, incluidas tareas de análisis,
  documentación, mantenimiento o tareas que queden incompletas. Registrar resultados,
  limitaciones y el siguiente paso antes de entregar la respuesta final.
- Conservar el historial: añadir revisiones nuevas arriba y actualizar el resumen
  del estado actual. No borrar decisiones anteriores; explicar cuándo se sustituyen.

## Cómo usar esta memoria

Leerla junto con `AGENTS.md` al comenzar. Contrastar el estado guardado con Git y
las verificaciones actuales: esta memoria es continuidad de trabajo, no evidencia
por sí sola de que producción esté sana. Al cerrar, actualizar el estado actual y
la entrada de la tarea, enlazando la bitácora para los detalles. Mantener ambos
registros coherentes. No se requiere un commit adicional solo para escribir el
hash del propio commit: el PR o un identificador de revisión sirve como referencia.

## Estado actual

Tracker por reclutador publicado (PR #17, `cd8c0c9`): solo hoja asignada para los cuatro perfiles confirmados; Nicolette excluida del importador. Sin selector ni fallback.

Onboarding Tracker publicado (PR #16, `54959a7`), después de Smart Capture, con Tracker/Drug Screen/Scanner/Checklist/Help. Pruebas y límites en `docs/DASHTRACKER.md`.

Smart Capture publicado y comprobado en producción: PR #13 y #14, commit `8efc03b`. Ver cierre de publicación al final.

- Smart Capture simplificado publicado (PR #15, `5b2cbc9`): solo pegar/abrir; pestaña después de New Hire Orientation. Captura directa retirada por solicitud del usuario.

- Modernización horizontal desplegada en producción: PR #10 y #11 integrados.
  Versión funcional `b9d274a`, Vercel READY y backend healthy.
  Evidencia en `docs/DASHBOARD_VERIFICATION.md`.
  La elección horizontal sustituye la propuesta inicial de sidebar.

- Frontend React/Vite en Vercel; backend FastAPI/SQLAlchemy en Railway.
- El historial NHO está publicado mediante PR #9 y correcciones posteriores.
  Falta verificar la búsqueda en producción con una sesión válida de staff.
- Reglas, documentación y harness integrados mediante PR #10. CI del head final
  de PR #10 y PR #11 pasó antes del despliegue.
- Deuda conocida: 21 diagnósticos TypeScript tras corregir cinco referencias
  indefinidas de Staff; advertencia
  de migración SQLite sobre `conn` no definido. El harness no cubre navegador ni
  una conexión real a PostgreSQL. Consultar `docs/HARNESS.md`.

## Historial de versiones y revisiones

### 2026-10-03 — Revisión local: carpeta `.Agents/Skills`
- Objetivo: crear Skills dentro de la carpeta de agentes existente.
- Cambios: directorio `.Agents/Skills`, conservando la carpeta padre existente.
- Verificación: existencia del directorio comprobada; sin cambios funcionales.
- Estado: creado localmente; una carpeta vacía no se versiona en Git.
- Pendientes: ninguno para esta tarea.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Despliegue a producción (`b9d274a`)
- Objetivo: publicar los cambios pendientes, por instrucción expresa del usuario.
- Cambios: PR #10 integrado con merge `7c7030c`; PR #11 integrado con `b9d274a`.
- Verificación: CI de los heads finales aprobado. Vercel READY para `b9d274a`,
  dominio principal HTTP 200, CSS horizontal servido; backend HTTP 200/healthy.
  Checks Railway backend y frontend correctos. Navegador confirma encabezado,
  13 botones horizontales y ausencia del tema antiguo en dashboard de reclutador.
- Estado: desplegado en https://kelly-app-v2.vercel.app.
- Pendientes: validación de operaciones autenticadas con sesiones reales; no se
  modificaron registros de producción. No se realizó escaneo de logs de runtime.
- Detalle: `docs/CHANGELOG.md` y `docs/DASHBOARD_VERIFICATION.md`.

### 2026-10-03 — Revisión local: carpeta `.Agents`
- Objetivo: crear la carpeta solicitada, respetando la A mayúscula.
- Cambios: directorio `.Agents` en la raíz del proyecto.
- Verificación: existencia del directorio comprobada; sin cambios funcionales.
- Estado: creado localmente; una carpeta vacía no se versiona en Git.
- Pendientes: ninguno para esta tarea.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Revisión horizontal de dashboards
- Objetivo: aplicar el estilo translúcido conservando navegación horizontal y datos.
- Cambios: presentación compartida de siete roles y estadísticas; aislamiento del
  tema antiguo; superficies legibles. Corrección del fallo previo de Staff.
- Verificación: harness correcto, 11 pruebas NHO, build y 21 errores TypeScript
  conocidos sin errores nuevos; navegador en siete rutas, NHO semanal/historial,
  guardado ficticio de Staff, estadísticas y tamaños 390/768/1440.
- Estado: implementado y verificado localmente; publicado en PR #11 (borrador).
- Referencia: https://github.com/rabermudezg13/kelly-app-v2/pull/11
- Pendientes: CI, revisión e integración; aceptación con sesiones autorizadas.
  No desplegado. Límites específicos en `docs/DASHBOARD_VERIFICATION.md`.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Análisis de dashboards translúcidos
- Objetivo: estudiar el rediseño según la imagen del usuario sin alterar funciones.
- Hallazgos: siete dashboards de roles, navegación propia, estilos repetidos y
  diferencia entre filtro semanal explícito del reclutador y llamadas de otros roles.
- Cambios: plan en `docs/DASHBOARD_REDESIGN_PLAN.md`; sin modificaciones de app.
- Verificación: lectura de rutas, navegación, estilos y consultas; revisión documental.
- Estado: análisis terminado; diseño aún no implementado ni probado en navegador.
- Pendientes: inventario detallado, preview aislada, implementación progresiva y
  verificación por rol antes de integrar.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Revisión local: plan y validación de nuevas funciones
- Objetivo: planificar, probar y verificar regresiones antes de aplicar funciones.
- Cambios: regla permanente en esta memoria y referencia explícita en `AGENTS.md`.
- Verificación: revisión de coherencia de las instrucciones y `git diff --check`.
- Estado: documentado localmente; sin cambios funcionales.
- Pendientes: aplicar esta regla en las siguientes tareas de desarrollo.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Revisión local: carpeta `.codex/commands`
- Objetivo: crear `commands` dentro de `.codex` por solicitud del usuario.
- Cambios: directorio `.codex/commands`; sin cambios funcionales.
- Verificación: existencia del directorio comprobada.
- Estado: creado localmente; una carpeta vacía no se versiona en Git.
- Pendientes: ninguno para esta tarea.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — Revisión local: carpeta `.codex`
- Objetivo: crear la carpeta solicitada en la raíz del proyecto.
- Cambios: directorio `.codex`, sin mover archivos ni modificar la aplicación.
- Verificación: existencia del directorio comprobada.
- Estado: creado localmente; una carpeta vacía no se versiona en Git.
- Pendientes: ninguno para esta tarea.
- Detalle en bitácora: `docs/CHANGELOG.md`.

### 2026-10-03 — PR #10, revisión de memoria del proyecto
- Objetivo: mantener continuidad, registrar cada versión y documentar cada tarea.
- Cambios: creación de `memory.md`, lectura y actualización obligatorias en
  `AGENTS.md`, enlace en README y entrada en `docs/CHANGELOG.md`.
- Verificación: harness completo correcto (11 pruebas NHO, drivers, arranque/health
  y build); 26 diagnósticos TypeScript conocidos y cero nuevos. Control de
  bitácora y `git diff --check` correctos. CI de esta revisión aún no comprobado.
- Estado: verificado localmente; revisión destinada a PR #10.
- Pendientes: integrar PR #10 y realizar las verificaciones de producción indicadas
  arriba cuando se trabaje en ese flujo.

### 2026-10-03 — PR #10, reglas y harness (`c90f33e`, `0079cf7`)
- Cambios: instrucciones de agentes, arquitectura, bitácora obligatoria, harness,
  workflow CI y lockfile sincronizado. Reloj fijo en pruebas semanales.
- Verificación: 11 pruebas NHO, drivers, arranque/health y build correctos; cero
  diagnósticos TypeScript nuevos. CI del commit `c90f33e` pasó (run `37124376590`).
- Estado: publicado en PR #10; pendiente de integración.
- Pendientes: protección de rama opcional y deuda conocida del estado actual.

### 2026-10-02 — PR #9 y correcciones (`858f02e`, `56e7426`)
- Cambios: búsqueda histórica NHO independiente y autenticada, fechas de Miami,
  paginación, driver PostgreSQL y aviso de inicio de sesión.
- Verificación: pruebas locales y build correctos; backend/health disponible;
  lista semanal conserva su filtro. Sin sesión, el historial devuelve 401.
- Estado: publicado; verificación autenticada en producción pendiente.
- Detalles: `docs/CHANGELOG.md`.

## Plantilla para próximas tareas

```markdown
### AAAA-MM-DD — Versión/tag real o revisión y referencia PR/commit
- Objetivo:
- Cambios o hallazgos:
- Verificación y límites:
- Estado real:
- Pendientes y siguiente paso:
- Detalle en bitácora:
```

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

## 2026-10-23 — Alfred (plan explícito)
- Base revisada: treamdeck commit 63a17278d7da5859c82c7e50d925b771a42857db, una página KeyForge. Copiar texto/comandos, abrir URL, grupos renombrables, cuadrícula 3–6, respaldo JSON y edición de botones. Los scripts originales solo se copian.
- Plan (herramienta Plan no disponible): módulo React compartido diferido en siete dashboards, CSS acotado, botones accesibles con edición visible, búsqueda, grupos y respaldos compatibles. Persistencia local versionada por usuario autenticado; sin sincronización entre equipos ni backend nuevo.
- Validar esquema/tamaño de importación, enlaces http/https sin credenciales, sin HTML ejecutable ni ejecución de scripts. Confirmar reemplazo/importación y borrados; informar fallos de almacenamiento/portapapeles. No guardar datos personales ni secretos en botones.
- Criterios: crear/editar/borrar, copiar/abrir, renombrar grupos, conservar al recargar y aislar usuarios; móvil/teclado y siete roles; pruebas de validación/compatibilidad y harness completo antes de integrar/publicar. Conservar NHO y módulos anteriores.
- Aclaración del usuario: es un Stream Deck web. Solo dos acciones expuestas: abrir enlaces y copiar el contenido del botón. Se retira opción de comandos; respaldos antiguos script se convierten a copia de texto, nunca se ejecutan.
- Implementado en siete roles: Stream Deck con solo Copy text/Open link, edición visible, grupos, búsqueda, columnas y respaldos compatibles. HTML importado no se ejecuta; scripts legacy normalizados a texto. Validación acotada y guardado por usuario/navegador con aviso ante fallo, sin backend nuevo.
- Navegador con API/perfiles ficticios: siete roles abren Alfred; crear/editar/copiar al clipboard, persistencia tras recarga, crear/renombrar grupo, búsqueda, exportación y restauración confirmada, enlace nativo en nueva pestaña correctos. Móvil 390px sin overflow. Capturas solo con contenido ficticio. No sesiones reales ni datos de producción usados.
- Verificación final local PASS: 16 backend, 9 Smart Capture, 11 Tracker, 6 Text Talents y 6 Alfred; build correcto, 21 TS conocidos y 0 nuevos. Segundo usuario ficticio con ID distinto no recibe botón personalizado del primero. URL javascript rechazada en editor, Escape cierra diálogo y columnas se guardan. Admin vuelve a herramientas previas.
- Revisión React: carga diferida, sin listeners globales ni HTML inyectado, diálogos nativos con teclado/foco, CSS acotado; enlaces nativos target=_blank con noopener/noreferrer. Publicación pendiente.


## Cierre — Alfred, 2026-10-23
- PR #23 integrado: `93aedf274e80c0c48c9d42826e92487657e99e22`; head verificado `0e443e215525ccc1436252d43dec677085519adc`. CI `39998937926` PASS. Vercel producción READY `dpl_6BoMxm5A8kTcS29aejq4d6AjRztF`, alias kelly-app-v2.vercel.app asignado. Backend health 200.
- Recursos JS/CSS publicados HTTP 200. CSS idéntico al local; código Alfred idéntico al normalizar nombres de dependencias generados por build. Dos acciones publicadas Copy text/Open link. No ejecución de scripts.
- Harness final 48 pruebas PASS, build correcto y 21 TS conocidos/0 nuevos. Navegador con siete roles ficticios y API local; dos IDs diferentes aislados; persistencia, clipboard, edición, grupos, backup, enlace, teclado, columnas y móvil 390px comprobados. No sesión autenticada real de producción ni pruebas nativas Windows.
- Sin cambios de backend/datos. Botones locales por usuario/navegador; respaldo para otro equipo, sin sincronización automática. Plan e implementación publicados en PR #23; cierre posterior al despliegue guardado localmente para próxima sincronización documental.

## 2026-10-28 — Nombre manuscrito en Drug Screening (plan)
- Solicitud: al tomar/elegir foto Drug Screening en Scanner, leer Kelly Candidate Name y completar nombre/archivo PDF; OCR Python gratuito. Usuario aclara procesar al tomar foto y no guardar documento en servidor. Se explicó envío exclusivamente del recorte de nombre, temporal en RAM, documento completo permanece local.
- Plan explícito: probar primero OCR de manuscritos abierto sobre recorte local del ejemplo, sin PII en Git/logs. Evaluar recursos/calidad antes de añadir motor al backend. Interfaz English, propuesta editable y confirmación; no adivinar nombres ni sobrescribir correcciones manuales. Mantener Education/RFPI y PDF local.
- Integración prevista: detectar/ajustar recorte de la casilla, endpoint autenticado con cuerpo pequeño en memoria sin archivos/DB/logs, límites de concurrencia/tamaño/tiempo; modelo descargado durante preparación, sin enviar imágenes a terceros. Revisión de impacto en servidor antes de publicar. OCR gratuito no implica infraestructura de alojamiento sin costo.
- Criterios: nombre manuscrito correcto en ejemplo local y casos ficticios; archivo Name Drug Screening.pdf seguro, fallos/timeout/cambio de documento sin resultados tardíos, revisión manual, cámara/galería y PDF sin cambios; pruebas backend/frontend, navegador y harness. No publicar sin validación necesaria.
- Prueba local de TrOCR base handwritten (revision eaacaf4) correcta sobre recorte del PDF proporcionado y sobre recorte automático por etiquetas; nombre comprobado visualmente, sin datos del candidato en Git ni logs. Inferencia inicial ~8 s con modelo cargado; proceso corto libera recursos. Recursos producción revisados de solo lectura: límite 24 GB, uso base ~0.19 GB, sin cambiar plan/servicios.
- Implementado: Tesseract local para límites de casilla, puente seguro iframe→parent, endpoint staff con cuerpo binario en RAM ≤256KiB, proceso Python offline por solicitud, 1 concurrente, límites lectura/inferencia y respuesta no-store. Fotos y PDF completos no se suben. Modelos estáticos se preparan aparte al arrancar PostgreSQL; no son documentos de candidatos.
- Navegador local con API/cuenta ficticia y motor Python real: galería y handler Take Photo reconocen Alex Example, completan archivo Name Drug Screening.pdf, revisión y PDF generado. Descarga desde iframe no soportada por herramienta IAB; descarga directa del mismo Scanner comprobada con lector independiente: 1 página, 1 imagen, 594×792, 38249 bytes. Enlace visible permite repetir descarga. No se prueba cámara física ni Windows.
- Prueba de corrección manual/respuesta tardía añadida al harness. Fallo inicial de sintaxis de esa prueba corregido; no fallo funcional del OCR. Harness final pendiente; no publicado todavía. No aprobación humana pendiente: usuario aclaró procesamiento al tomar foto sin guardar documentos.

- Harness final PASS: 22 backend, 9 Smart Capture, 14 Tracker/Scanner, 6 Text Talents, 6 Alfred (57 total), build correcto y 21 TS conocidos/0 nuevos. Corrección tardía protegida en prueba de comportamiento; descarga real del PDF ficticio comprobada. Fuente del documento real solo se examinó/procesó localmente.
- Preparado para PR/publicación, sin aprobación humana pendiente. Se agrega log genérico de modelo listo para verificar preparación en producción sin inferencias sobre candidatos reales. No hay nombres/documentos en ese log.


## Cierre parcial — Drug Screening OCR, 2026-10-28
- PR #24 integrado: `3c738de19efafdcafc9f69802ea38903dde4823a`; head `9e7439b58436f07828f2a0be0a7913e7746b9bfd`. CI PR `40745197143` y main `40745493847` success. 57 pruebas locales PASS, build y 21 TS conocidos/0 nuevos.
- Frontend producción READY `dpl_4t72EGFtujaZV2G3TUTVGCSZkoT3`. HTML/scan-name.js/manual/Tesseract HTTP 200 e idénticos a archivos locales. Backend actual health 200, pero despliegue nuevo `32f62b2d-5069-4c13-811b-852d1ea21b3b` sigue QUEUED, sin logs de build; NO se confirma OCR en producción ni modelo listo.
- Railway identifica incidencia activa desde 2026-10-28 17:49 UTC: deployments stuck in initializing / builds and deployments not progressing, regiones incluida US West. Fuente https://status.railway.com/ consultada hoy. Main CI pasó, no pendientes de aprobación ni configuración staged. No reiniciar/borrar servicio sano ni duplicar despliegues para sortear una incidencia de plataforma.
- Pendiente externo: Railway debe avanzar la cola. Después revisar SUCCESS para ese commit, log genérico Document name OCR model ready, health y endpoint autenticado (sin candidatos reales). Hasta entonces entrada manual y PDF local disponibles; la UI maneja OCR no disponible.
- Prueba real y recorte automático correctos solo localmente. Navegador con motor Python real y fixture ficticio: Take Photo/galería reconocen nombre; PDF descargado leído independientemente. Education/RFPI conservan sus nombres. Cámara física/Windows e inferencia autenticada de producción no probadas. Captura de evidencia solo ficticia.
- Usuario preguntó qué aprobación se esperaba: se aclaró que ninguna; espera actual es plataforma, no humano. No se crea seguimiento programado sin solicitud. Cierre posterior a integración guardado localmente para próxima sincronización documental; tarea de activación queda pendiente, no se declara completa.

## 2026-10-28 — Seguimiento: «no lee el nombre»
- Verificación nueva de solo lectura: despliegue OCR 32f62b2d-5069-4c13-811b-852d1ea21b3b continúa QUEUED, mismo commit 3c738de; sin logs de arranque ni modelo listo. No hay evidencia de un fallo nuevo de reconocimiento: el motor Python aún no está publicado en servidor.
- No se modifican datos, código, configuración ni se duplican despliegues. Estado funcional real: web nueva visible, OCR remoto todavía no disponible; entrada manual/PDF local permanecen. No declarar lectura activada ni atribuir el problema a la foto del usuario. Activación pendiente de Railway.

## 2026-10-28 — Consulta de plazo de activación
- Estado oficial Railway consultado otra vez: incidencia de despliegues continúa identificada, sin hora estimada de resolución publicada. La actualización diaria de recuperación de otro incidente no equivale a ETA de este fallo.
- Criterio de disponibilidad: despliegue backend SUCCESS, modelo listo y prueba de lectura satisfactoria. No prometer hora ni notificación automática sin un seguimiento programado solicitado.


## 2026-10-28 — Nueva revisión: OCR desplegado
- Railway deployment 32f62b2d-5069-4c13-811b-852d1ea21b3b cambió a SUCCESS para commit 3c738de. Log explícito: Document name OCR model ready, 19:03:44.412 UTC (15:03:44 America/New_York). Ya no está en cola.
- No se hizo inferencia con documentos de candidatos en producción ni se abrió sesión real. Confirmados despliegue y preparación del modelo; prueba completa previa fue local. Indicar recargar el dashboard y volver a seleccionar Drug Screening/foto para iniciar una nueva solicitud.

## 2026-10-28 — Corrección de lectura tras despliegue (plan)
- Usuario informa OCR aún sin nombre. Backend SUCCESS/modelo listo; logs consultados no muestran solicitudes al endpoint. Se reproduce primer corte roto localmente: Tesseract sobre mitad superior de la foto a ~1800px reconoce Kelly Candidate Name/Reason, pero no Candidate en campo derecho; locateNameCrop devuelve null. La prueba anterior del ejemplo usó reconocimiento de página completa, no la misma mitad superior/resolución del navegador.
- Plan explícito antes de editar: probar escalas de lectura del encabezado y reintento local limitado, conservando exigencia de límites verificables/no subir foto completa. Añadir regresión con geometría ficticia para ese caso y probar el mismo flujo real exacto del navegador con el ejemplo solo local. Mantener corrección manual, cancelación/generaciones y PDF. Confirmar el mensaje del usuario en paralelo; no asumir que esta reproducción explica todos los casos.
- Validar harness y navegador antes de publicar; no duplicar cambios de backend ni guardar documentos en servidor/Git.
- Usuario confirmó el mensaje exacto de campo no localizado/sin recorte enviado, coincidente con reproducción. Se fija explícitamente segmentación de página AUTO y alternativa SPARSE_TEXT, combinando geometría sobre mismos píxeles solo cuando haga falta. No coordenadas fijas ni envíos de foto completa.
- Reproducción Node con mismos píxeles del encabezado: antes null; ahora recorte de nombre válido. Motor Python lee nombre correcto, verificado visualmente solo localmente. Harness PASS 59 pruebas (22 backend, 9 captura, 16 tracker/scanner, 6 TT, 6 Alfred), build y 21 TS conocidos/0 nuevos. Validación navegador en curso.
- Navegador sobre build local final con API ficticia y motor Python real: imagen completa del PDF proporcionado entra por Gallery, reconoce automáticamente y completa el mismo nombre revisado. Estado Name suggested y comparación exacta true; sin PII en reporte/captura/Git. Se limpia del editor y se usa fixture ficticio para evidencia. Publicación pendiente.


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
