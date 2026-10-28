---
estado: aprobado
fecha: 2026-10-14
---

# Decisiones técnicas

Entradas: `../../02_especificacion/output/reglas.md` (aprobado), `../../01_requisitos/output/requisitos.md`.
`[decidir]` = necesita respuesta del usuario antes de aprobar.

## D-01 Stack

### Criterios (salen de las reglas)

1. Mismo comportamiento en Windows y macOS.
2. Capas (OCG) visibles y conmutables (E-27, E-28) **e** impresión respetando capas (E-38).
3. Selección de texto (E-26) y búsqueda en documento (E-22…E-25).
4. Interceptar todo link antes de que se siga (E-30…E-36).
5. Diálogo de impresión del sistema (E-37).
6. Una copia por carpeta: tamaño por copia y arranque.
7. Cuánto hay que construir a mano.

### Alternativas

| | A. Electron + pdf.js | B. Tauri + pdf.js | C. Python + Qt + PyMuPDF |
|---|---|---|---|
| Motor de render | Chromium integrado (igual en ambos SO) | WebView del SO: WebView2 en Win, WebKit en mac (distintos) | MuPDF |
| Capas + panel | Ya está en el visor de pdf.js | Ya está en el visor de pdf.js | API sí; panel hecho a mano |
| Imprimir con capas | pdf.js imprime con las capas actuales | Igual, **pero** `window.print` en WebKit/mac no es fiable | Rasterizar cada página a mano y mandarla a la impresora |
| Selección + buscar texto | Ya está en el visor | Ya está en el visor | Hechas a mano (capa de selección sobre la imagen) |
| Italiano | El visor ya trae traducción `it` | Igual | Todo a mano |
| Tamaño por copia (estimado) | Win ~80–90 MB; mac universal ~450–500 MB | ~10–15 MB | ~80–120 MB |
| Arranque | 2–4 s (ejecutable de archivo único se descomprime en temp) | <1 s | 2–4 s (igual) |
| Licencia | Apache 2.0 / MIT | Apache 2.0 / MIT | PyMuPDF AGPL: sin problema en uso interno; para distribuirlo afuera hay que liberar el código o comprar licencia |
| Trabajo propio | Shell (barra, lista, pestañas, avisos) + configurar el visor | Igual + resolver la impresión en mac | Todo el visor |

### Decisión

**A. Electron + pdf.js.** Es la única opción que cumple los criterios 1–5 sin construir el visor a mano y sin depender del navegador interno de cada SO. Lo que se paga: ~80–90 MB por copia en Windows, ~450–500 MB en mac, y 2–4 s de arranque. Tamaño aceptado por el usuario (cifras estimadas, se miden en 04).

## D-02 Usar el visor completo de pdf.js, no armar uno propio

pdf.js trae dos niveles: componentes sueltos o el visor completo de Firefox (`viewer.html`). Se usa **el visor completo, uno por pestaña**, cada uno en su propio marco dentro de la ventana:

- Ya trae: zoom, ajustar a ancho/página, página N de M, rotar, mano/selección, buscar, panel de capas, imprimir, traducción italiana.
- Se apaga por configuración: abrir archivo, descargar, guardar, editores de anotación, modo presentación, scripts del PDF, arrastrar y soltar archivos (E-43).
- Se activa: respetar permisos del documento (E-39), formularios visibles pero no editables (E-43).
- Se ocultan con CSS los botones que no se usan.
- Versión de pdf.js fija; no se actualiza sin pasar de nuevo por 05.

Contrapartida: la apariencia de la barra de herramientas es la de Firefox, retocada con CSS, no un diseño propio.

## D-03 Partes

| Parte | Responsabilidad | Reglas |
|---|---|---|
| **Proceso principal** (acceso a disco) | Detectar la carpeta raíz; listar PDFs; leer bytes de un PDF; resolver links a archivo; bloquear toda navegación y ventana nueva; no escribir nada | E-02…E-06, E-31…E-35, E-44 |
| **Puente** | Única puerta entre interfaz y disco: `listar(incluirSub)`, `leer(ruta)`, `resolverLink(nombre)`. La interfaz no toca el disco directamente | — |
| **Shell** (interfaz propia) | Barra de búsqueda, toggle, refrescar, lista con resaltado, pestañas, avisos | E-01, E-07…E-14, E-42, E-45 |
| **Visor** (pdf.js por pestaña) | Todo lo de dentro del documento; avisa al shell de cada clic en link | E-15…E-30, E-36…E-41 |

El visor nunca recibe la ruta del archivo, solo sus bytes: así no puede abrir nada por su cuenta.

## D-04 Carpeta raíz

- Windows: el ejecutable es un archivo único `.exe`. Raíz = carpeta donde está ese `.exe` (no la carpeta temporal donde se descomprime).
- macOS: la app es un `PortablePDF.app` instalado en el disco local; la raíz la elige el usuario (D-12). Ejecutarla desde el servidor falla (verificado: crash al arrancar; el servidor no conserva los enlaces simbólicos internos del `.app`).
- Al listar con subcarpetas se excluye cualquier `.app`.

## D-05 Links

pdf.js entrega el destino de cada clic; el shell lo clasifica:

1. Destino en el mismo documento → pdf.js navega (E-30).
2. Destino a otro archivo (acción GoToR o Launch con archivo): se toma solo el nombre, se pide al proceso principal que lo busque en la raíz sin distinguir mayúsculas → abre (E-33) o "File non trovato" (E-34).
3. Todo lo demás (URL, mailto, Launch de programa, JavaScript) → "Link bloccato" (E-35).

Defensa extra: el proceso principal rechaza cualquier navegación o ventana nueva, aunque un link se escapara de la clasificación.

## D-06 Mismo archivo, una pestaña

Clave de pestaña = ruta real en minúsculas (Windows y macOS no distinguen mayúsculas por defecto). Abrir un archivo con clave ya abierta activa esa pestaña (E-14).

## D-07 Impresión

- La impresión dentro de Electron abre el diálogo nativo del SO (E-37).
- pdf.js imprime renderizando cada página a imagen con las capas actuales (E-38). Resolución de impresión: 300 ppp.

## D-08 Empaquetado

| | Windows | macOS |
|---|---|---|
| Formato | Un `.exe` portable de archivo único | `PortablePDF.app` Intel (x64), ver D-11 |
| Dónde se construye | En esta PC | En un servidor de compilación macOS en la nube (ej. GitHub Actions). No hay Mac disponible y construir desde Windows no es fiable |
| Icono | `build/icon.ico` (256×256) | `build/icon.icns`, generado ampliando el `.ico` a 1024×1024 |
| Firma | Sin firma: Windows muestra un aviso de seguridad la primera vez si el archivo llegó por descarga o correo | Ver D-09 |
| Verificación | Completa en 05 | **Ninguna**: se entrega sin haber corrido en una Mac |

Construcción mac: GitHub Actions con la cuenta Free del usuario. En un repo privado, los minutos de macOS cuentan x10 sobre los 2000 min/mes gratuitos (~200 min reales); a ~10 min por construcción alcanza para ~20 construcciones al mes. En un repo público es ilimitado.

## D-09 Riesgo macOS: Gatekeeper y "translocación"

Si el `.app` llegó por descarga, correo o zip descargado, macOS lo marca en cuarentena. Una app marcada y **sin firmar** (a) se bloquea al abrir y (b) se ejecuta desde una ubicación temporal aleatoria. Con (b) la app **no ve la carpeta raíz** y la lista sale vacía. Afecta a cualquier stack.

Salidas:
- **Firmar y notarizar** con cuenta Apple Developer (99 USD/año). Resuelve todo.
- **Sin firma**: distribuir la carpeta por red o USB (no se marca en cuarentena), o quitar la marca una vez con `xattr -dr com.apple.quarantine PortablePDF.app`. Si aun así la app detecta que corre desde una ubicación temporal, muestra un aviso explicando esto en vez de una lista vacía.

Decisión: **sin firmar**. Se entrega con instrucciones para abrir la app la primera vez y para quitar la cuarentena.

## D-10 Fuera de la carpeta raíz

Electron guarda su caché interna en la carpeta de usuario del SO (`%APPDATA%` / `~/Library/Application Support`), nunca en la raíz: E-44 se cumple. Se reduce a lo mínimo (sin historial, sin preferencias de pdf.js).

## D-11 macOS 10.15 Catalina

Electron 44 exige macOS 12+. La última versión de Electron que funciona en Catalina es la **32.3.3** (Chromium 128, sin parches de seguridad desde 2025).

| Tema | Decisión |
|---|---|
| Electron | Windows sigue con 44.7.2. El build de mac empaqueta 32.3.3 (`electronVersion` en el script `dist:mac`). Un único `package.json` |
| pdf.js | Se reemplaza el visor por la variante **legacy** de la misma versión (6.4.299), hecha para navegadores más viejos. Se usa en los dos SO: una sola copia del visor |
| Arquitectura mac | Solo Intel (x64). Corre también en Mac con chip Apple vía Rosetta, sin necesitar firma |
| Peso mac | Se espera ~200–250 MB (solo x64, antes ~450–500 universal). Se mide en el build |
| Código propio | Sin cambios esperados: todo lo que usa existe en Electron 32 |

Riesgo aceptado: Chromium 128 sin parches. Mitigado porque la app no accede a la red (D-05) y solo abre PDFs de la carpeta raíz.

## D-12 Selección de carpeta raíz en macOS

| Tema | Decisión |
|---|---|
| Raíz fija | Constante `MAC_ROOT` en `main.js` (`/Volumes/raccolte/...`): es donde macOS monta `smb://192.168.5.10/raccolte`. Tiene prioridad sobre la recordada |
| Selector | Respaldo si la fija no existe. Diálogo nativo de carpetas de Electron (`dialog.showOpenDialog`, solo carpetas) |
| Memoria | Un `config.json` con la ruta, en la carpeta de datos de la app (`~/Library/Application Support/PortablePDF`) |
| Proceso principal | En mac la raíz deja de ser fija: se lee de `config.json` al arrancar y cambia con "Cambia cartella". Listar, leer y resolver links usan siempre la raíz actual |
| Shell | Botón "Cambia cartella" y nombre de la carpeta actual, visibles solo en mac |
| Windows | Sin cambios |
| D-09 | La detección de translocación deja de aplicar: la raíz ya no depende de dónde está el `.app` |

## Riesgos a verificar en 05

| Riesgo | Cómo se verifica |
|---|---|
| Planos grandes (A0/A1) a 300 ppp superan el límite de imagen del navegador → impresión borrosa o en blanco | Imprimir a PDF un A0 con capas y revisar |
| La rotación de la vista podría filtrarse a la impresión (E-20) | Rotar, imprimir a PDF, comparar |
| Links GoToR/Launch generados por SolidWorks u otros con rutas absolutas o raras | Carpeta de prueba con links reales del usuario |
| Arranque lento del `.exe` de archivo único | Medir tiempo desde doble clic hasta barra con foco |
| Translocación en mac (D-09) | No verificable sin Mac: queda como riesgo aceptado |
| Versión mac en general | No verificable sin Mac: errores solo aparecerán cuando un usuario de mac la use |
| pdf.js legacy en Windows (D-11) | Repetir en Windows las pruebas automáticas de 04 con el visor legacy |

## Abiertos

Ninguno.
