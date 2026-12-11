---
estado: aprobado
fecha: 2026-12-11
---

# Decisiones técnicas

Entradas: `../../02_especificacion/output/reglas.md` (aprobado), `../../01_requisitos/output/requisitos.md`.
`[decidir]` = necesita respuesta del usuario antes de aprobar. Base: PortablePDF (D-01…D-12 aprobadas); aquí se marca qué cambia.

## D-01 Stack — sin cambios

**Electron + pdf.js.** Motivos de PortablePDF siguen valiendo (mismo Chromium en ambos SO, capas, impresión con capas, links interceptables). Para docx/xlsx/csv/md, Chromium ya dibuja HTML: basta convertir cada archivo a HTML dentro de la app.

## D-02 Visor completo de pdf.js para PDF — sin cambios

Uno por pestaña PDF, configurado como en PortablePDF (E-15…E-29, E-37…E-39).

## D-03 Partes — cambia

| Parte | Responsabilidad | Reglas |
|---|---|---|
| **Proceso principal** (disco) | Carpeta raíz elegida y recordada; listar archivos soportados recursivo; leer bytes; detectar Office con contraseña; resolver links relativos; bloquear red, descargas y navegación; escribir solo `config.json` | E-02…E-05, E-31…E-35, E-40, E-44, E-46…E-50 |
| **Puente** | `info()`, `chooseRoot()`, `list(incluirRev)`, `read(ruta)`, `resolveLink(desdeArchivo, destino)` | — |
| **Shell** | Barra de búsqueda (palabras + descripciones), toggle revisiones, refrescar, lista con 2.ª línea, pestañas, avisos, imprimir | E-01, E-06…E-14, E-42, E-45, E-51, E-64…E-66 |
| **Visor PDF** (pdf.js por pestaña) | Como en PortablePDF | E-15…E-30, E-36…E-39 |
| **Visor documento** (nuevo, `doc.html` por pestaña) | Recibe bytes + tipo y dibuja docx/xlsx/csv/md como HTML; zoom; barra de búsqueda propia; avisa al shell de cada clic en link | E-52…E-63 |

Ningún visor recibe rutas para abrir por su cuenta: solo bytes. La ruta del archivo de origen la guarda el shell, para resolver links relativos.

## D-13 Conversión a HTML por tipo — nuevo

Criterios: sin dependencias externas instaladas (todo va dentro de la app), funciona en Chromium 128 (D-11), licencia libre, poco código propio.

| Tipo | Alternativas | Decisión | Por qué |
|---|---|---|---|
| docx | **mammoth.js** 1.13.1 (BSD-2) · docx-preview (MIT, imita maquetación) · LibreOffice externo | **mammoth** | Hace exactamente E-52: texto, títulos, listas, tablas, imágenes, links; ignora encabezados/pies y saltos de página. Tiene un gancho por imagen: las EMF/WMF se cambian por el recuadro de E-53. docx-preview imita páginas (no pedido); LibreOffice es instalación externa |
| xlsx | **SheetJS CE** 0.20.3 (Apache-2.0) · ExcelJS 4.4.0 (MIT) | **SheetJS** | Lee valores guardados sin recalcular, celdas combinadas, hipervínculos, hojas ocultas, fechas; detecta archivos con contraseña. La tabla HTML se arma a mano (~40 líneas) para controlar links y E-62. Se toma de `cdn.sheetjs.com`: el paquete `xlsx` de npm está congelado en 0.18.5, con fallos de seguridad conocidos |
| csv | Parser propio · SheetJS · PapaParse | **Parser propio** (~25 líneas) | E-55 es chico (coma o `;`, comillas estándar, UTF-8). El mismo parser lee `ITEMS.csv` para las descripciones |
| md | **marked** 18.4.1 (MIT) · markdown-it | **marked** | Tablas incluidas, sin dependencias. El HTML crudo del md se escapa a texto (E-56) |

Las tres librerías se copian a `src/vendor/` con versión fija, igual que pdf.js. No se actualizan sin pasar por 05.

## D-14 Visor documento — nuevo

- Una página `shell/doc.html` por pestaña no PDF, en su propio marco, igual que pdf.js.
- **Zoom** (E-57): propiedad CSS `zoom` sobre el documento, 50–300 %, botones +/− y Ctrl/Cmd + rueda / +/−.
- **Buscar** (E-22…E-24, E-58): barra propia; marca coincidencias con la API de resaltado de CSS de Chromium (todas en un color, la actual en otro), sin tocar el HTML. En xlsx busca solo en la hoja visible porque solo esa está dibujada.
- **Copiar** (E-26, E-59): selección normal de Chromium; al copiar celdas de una tabla, Chromium ya separa con tabulaciones.
- **Selector de hojas** (E-54): fila de botones debajo de la tabla.
- **Links** (E-61): todo clic en `<a>` se intercepta y se pasa al shell; los `#Hoja!A1` de xlsx cambian de hoja; los marcadores internos de docx no hacen nada.

## D-04 Carpeta raíz — cambia (reemplazada por D-12)

La raíz ya no es la carpeta del `.exe` en Windows: en ambos SO la elige el usuario (D-12). Se sigue excluyendo cualquier `.app` al listar.

## D-05 Links — cambia

1. Destino dentro del mismo documento → lo maneja el visor (página de PDF, hoja de xlsx) (E-30, E-61).
2. Destino con esquema (`http:`, `mailto:`, …) o ruta absoluta (`C:\`, `\\`, `/`, `file:`) → "Link bloccato" (E-31, E-35).
3. Destino relativo → el proceso principal lo resuelve desde la carpeta del archivo de origen, decodifica `%20`, quita `#…`, y comprueba: queda dentro de la raíz, extensión soportada, existe (el sistema de archivos ya no distingue mayúsculas en Windows ni en el servidor SMB). Abre (E-33) o "File non trovato" (E-34).

Defensa extra sin cambios: el proceso principal rechaza toda navegación o ventana nueva y todo acceso a la red.

## D-06 Mismo archivo, una pestaña — sin cambios

Clave = ruta real en minúsculas (E-14).

## D-07 Impresión — cambia

Solo pestañas PDF (E-37, R-38): en pestañas no PDF el botón se deshabilita y Ctrl/Cmd+P se ignora. El resto igual (diálogo nativo, 300 ppp, capas actuales).

## D-08 Empaquetado — cambia nombres

| | Windows | macOS |
|---|---|---|
| Formato | `PortableDocs.exe` portable, archivo único | `PortableDocs.app` Intel x64 (zip `PortableDocs-mac.zip`) |
| Dónde se construye | En esta PC | GitHub Actions, en el repo público `techoffice-Bioh/documentale` (construcciones ilimitadas; el código queda visible: decisión del usuario) |
| Icono | `build/icon.ico`, el mismo de PortablePDF | `build/icon.icns`, el mismo |
| Firma / verificación | Sin firma; verificación completa en 05 | Sin firma (D-09); sin verificación |

`productName` PortableDocs, `appId` `local.portabledocs`: la carpeta de datos pasa a ser `%APPDATA%\PortableDocs` / `~/Library/Application Support/PortableDocs`, separada de PortablePDF.

## D-09 Gatekeeper y translocación (macOS) — sin cambios

Sin firmar; instrucciones para quitar la cuarentena. La translocación ya no afecta a la raíz (la elige el usuario).

## D-10 Fuera de la carpeta raíz — sin cambios

Caché de Electron y `config.json` en la carpeta de datos del usuario; nada en la raíz (E-44, E-47).

## D-11 macOS 10.15 Catalina — sin cambios, una condición nueva

Electron 44.7.2 en Windows, 32.3.3 en mac; pdf.js legacy 6.4.299 en ambos. Las librerías de D-13 deben funcionar en Chromium 128: se prueban con Electron 32 en Windows (ver riesgos).

## D-12 Carpeta raíz elegida y recordada — cambia: ahora en ambos SO

| Tema | Decisión |
|---|---|
| Raíz fija | Se elimina `MAC_ROOT`: no hay carpeta fija en ningún SO (R-26) |
| Selector | `dialog.showOpenDialog`, solo carpetas, título "Scegli la cartella" (E-46) |
| Memoria | `config.json` con la ruta, en la carpeta de datos de la app (E-47) |
| No disponible | Si la recordada no existe al arrancar: aviso "Cartella non disponibile: «ruta»" + selector (E-49) |
| Shell | Botón "Cambia cartella" y nombre de la carpeta actual, visibles en ambos SO (E-48, E-51) |

## D-15 Búsqueda por nombre y descripción — nuevo

- Al armar la lista, el shell lee `ITEMS.csv` de la raíz con el parser de D-13 (si falta, sin descripciones, E-65) y asigna a cada archivo sus códigos según E-64 (búsqueda del código en el nombre con control de bordes; ~430 códigos × ~1300 archivos, instantáneo).
- Para cada archivo guarda un texto de búsqueda = nombre + descripciones, en minúsculas y sin acentos (E-07).
- Por tecla: partir en palabras, contar cuántas aparecen, filtrar ≥ 1, ordenar por cantidad y luego alfabético (E-06); revisiones superadas al final.
- Todo en el shell, sin índice ni base de datos: es poco volumen.

## D-16 Office con contraseña — nuevo

Un docx/xlsx con contraseña no es un zip sino un contenedor OLE (empieza con los bytes `D0 CF 11 E0`). El proceso principal lo detecta al leer y el shell muestra "File protetto da password: non supportato" sin abrir pestaña (E-40). PDF con contraseña: como en PortablePDF.

## Tamaño del cambio

Estimado de código propio nuevo o cambiado: proceso principal ~+30, shell ~+90, visor documento ~200, parser csv ~25. **~350 líneas** (más de 100: se avisa de nuevo antes de escribirlo en 04).

## Riesgos a verificar en 05

| Riesgo | Cómo se verifica |
|---|---|
| Heredados de PortablePDF (A0 a 300 ppp, rotación en impresión, links raros de SolidWorks, arranque del `.exe`, pdf.js legacy, mac sin verificar) | Como en PortablePDF |
| mammoth/SheetJS/marked en Chromium 128 (mac) | Correr las pruebas de 04 también con Electron 32.3.3 en Windows |
| Los 99 DC: alguno no abre o pierde contenido importante además de las EMF | Abrir todos los DC de la carpeta real; revisar a ojo una muestra contra Word |
| Vistas xlsx: links `../RELEASED/…` no resuelven, celdas combinadas o fechas mal | Abrir las 10 vistas de `VIEWS/`, seguir links de where-used y de una AD |
| Lista lenta por red con el toggle encendido (~1300 archivos + `ITEMS.csv`) | Medir refresco sobre la carpeta real del servidor |
| Búsqueda por descripción da resultados inesperados (códigos cortos dentro de otros) | Repetir con la app las consultas de la simulación: `pompa centrale` 21, `blocchetto` 19 |
| URL de SheetJS 0.20.3 en el CDN | Descargar y fijar la versión al copiar a `vendor/` |

## Abiertos

Ninguno.
