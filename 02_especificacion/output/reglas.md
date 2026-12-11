---
estado: aprobado
fecha: 2026-12-11
---

# Reglas de especificación

Cada regla es verificable y cita el requisito que cubre. Textos de interfaz en italiano, tal como aparecerán.
`[?]` = decisión nueva mía, no tomada por el usuario; ver "Abiertos" al final. Las reglas sin `[?]` vienen de PortablePDF (ya aprobadas) o las fijó el usuario.

## Lista de archivos

- E-01 (R-01) Al arrancar: barra de búsqueda vacía con foco, lista completa visible. Si la lista (sin revisiones superadas) tiene un PDF cuyo nombre empieza por `Indice` (sin distinguir mayúsculas), se abre en una pestaña (el primero en orden alfabético) y el foco vuelve a la barra. Si no hay, ninguna pestaña abierta.
- E-02 (R-02) Entra a la lista todo archivo de la carpeta raíz y de sus subcarpetas, a cualquier profundidad, cuya extensión sea `.pdf`, `.docx`, `.xlsx`, `.csv` o `.md`, sin distinguir mayúsculas (`.PDF`). Quedan fuera los demás tipos, los archivos y carpetas ocultos (nombre que empieza con `.`) y los archivos de bloqueo de Office (nombre que empieza con `~$`). `[?]` sobre `~$`
- E-03 (R-03) Toggle "Mostra revisioni superate", desactivado al arrancar. Desactivado: se excluye todo archivo que tenga en su ruta una carpeta llamada `REV` (sin distinguir mayúsculas), a cualquier profundidad. Activado: se incluyen.
- E-04 (R-02) Cada resultado se muestra como nombre + carpeta relativa a la raíz (ej. `PF11849-01_INT-G.pdf — RELEASED`). Los de la raíz, solo el nombre.
- E-05 (R-04) La lista se arma al arrancar, al pulsar el botón de refrescar, al pulsar F5, al cambiar el toggle y al cambiar de carpeta raíz. Nunca en otro momento. Refrescar conserva texto de búsqueda, toggle y pestañas.
- E-06 (R-40) Orden de la lista: con la barra vacía, alfabético por nombre, sin distinguir mayúsculas, sin importar la carpeta. Con texto, primero por cantidad de palabras distintas que coinciden (más arriba los que tienen más); a igualdad, alfabético. Con el toggle activo, las revisiones superadas van después de todas las demás.

## Búsqueda de archivos

- E-07 (R-05) El texto tipeado se parte en palabras por los espacios (espacios repetidos se ignoran). Un archivo coincide si al menos una palabra aparece como fragmento en su nombre (con extensión, sin la ruta) o en la descripción de alguno de sus códigos (E-64). Sin distinguir mayúsculas ni acentos (`perche` = `perché`). El orden de las palabras no importa. `[?]` sobre acentos
- E-08 (R-05) El filtro se aplica con cada tecla, sin pulsar Enter. Barra vacía = lista completa.
- E-09 (R-06) En cada resultado se resaltan todas las apariciones de cada palabra coincidente, en el nombre y en la descripción.
- E-64 (R-05) Los códigos de un archivo son los códigos del registro que aparecen en su nombre (sin extensión) delimitados: antes y después hay inicio/fin del nombre o un carácter que no es letra, dígito ni `-`. Ej.: `GR012-01_INT-C(PF11849-02,PF11865-02).pdf` → GR012-01, PF11849-02, PF11865-02; `PF11849` no es código de `PF11849-01_INT-G.pdf`.
- E-65 (R-39) El registro de códigos es `ITEMS.csv` en la carpeta raíz, columnas `code` y `description`. Se lee cada vez que se arma la lista (E-05). Si no existe o no tiene esas columnas, la búsqueda es solo por nombre, sin aviso. Descripciones vacías se ignoran. `[?]` sobre sin aviso
- E-66 (R-41) Debajo del nombre de cada resultado, en letra más chica, las descripciones de sus códigos separadas por " · ", en una línea; si no caben, se cortan con "…" y el texto completo va en tooltip. Archivo sin códigos con descripción: sin segunda línea. `[?]`
- E-10 (R-05) Sin resultados: la lista muestra "Nessun file trovato".
- E-11 (R-07) Clic en un resultado, o flecha abajo/arriba para moverse y Enter, abre el archivo.
- E-12 Esc en la barra borra el texto.

## Pestañas

- E-13 (R-08) Cada documento abierto tiene una pestaña con su nombre de archivo; ruta relativa a la raíz en tooltip. Se cierra con × o Ctrl/Cmd+W.
- E-14 (R-09) Dos rutas que designan el mismo archivo son el mismo archivo. Abrir uno ya abierto activa su pestaña y no cambia su posición, zoom, hoja ni capas.
- E-42 (R-10) Cerrar la app no pregunta ni guarda nada (salvo E-47); la próxima vez arranca como E-01.

## Vista de PDF

- E-15 (R-11) Zoom con botones +/−, Ctrl/Cmd + rueda y Ctrl/Cmd +/−. Rango 10 %–800 %.
- E-16 (R-11) Botones "Adatta larghezza" y "Adatta pagina". El ajuste elegido se mantiene al redimensionar la ventana hasta que el usuario cambie el zoom a mano.
- E-17 (R-11) Al abrir, un PDF se muestra en "Adatta larghezza".
- E-18 (R-12) Las páginas se muestran en columna continua con desplazamiento vertical (rueda, barra, teclas, arrastre con herramienta mano conmutable con selección).
- E-19 (R-12) Campo "pagina N di M": muestra la página visible; escribir N + Enter salta a ella. N fuera de rango → se ajusta al extremo más cercano.
- E-20 (R-13) Botón rotar 90° horario, aplicado a todas las páginas de la pestaña. Solo vista: no afecta al archivo ni a la impresión.
- E-21 (R-12) Atajos Inicio/Fin = primera/última página; RePág/AvPág = página anterior/siguiente.

## Buscar texto en el documento

- E-22 (R-14, R-36) Ctrl/Cmd+F abre una barra de búsqueda dentro de la pestaña activa (distinta de la barra de archivos). Vale para todos los tipos.
- E-23 (R-14, R-36) Busca sin distinguir mayúsculas; resalta todas las coincidencias y marca la actual con otro color.
- E-24 (R-14, R-36) Enter / Shift+Enter (o botones ▲▼) van a la siguiente / anterior, dando la vuelta al final. Contador "k di n". Sin coincidencias: "0 risultati".
- E-25 (R-14) Un PDF sin texto (escaneado) da "0 risultati"; no hay OCR.

## Selección

- E-26 (R-15, R-36) Arrastrar sobre texto lo selecciona; Ctrl/Cmd+C copia el texto plano al portapapeles. Vale para todos los tipos. Sin menú de anotar/resaltar.

## Vista de docx, xlsx, csv y md

- E-52 (R-30) Un `.docx` se muestra en una columna continua: párrafos, títulos, negrita/cursiva, listas, tablas e imágenes, en el orden del documento. No se muestran encabezados, pies de página ni saltos de página.
- E-53 (R-31) Una imagen EMF o WMF del `.docx` se sustituye por un recuadro gris con el texto "Immagine non visualizzabile — aprire in Word". (En los DC actuales las EMF están solo en el encabezado, que no se muestra: el recuadro no aparece.)
- E-54 (R-32) Un `.xlsx` abre en la primera hoja visible. Debajo de la tabla, un selector con los nombres de las hojas visibles, en el orden del archivo; clic = cambia de hoja. Las hojas ocultas no se muestran. `[?]` sobre ocultas
- E-62 (R-32) Una hoja se muestra como tabla con todas sus filas y columnas, incluidas filas y columnas ocultas o agrupadas. Cada celda muestra el valor guardado en el archivo (para una fórmula, su último resultado guardado; no se recalcula). Las celdas combinadas se ven combinadas. Sin colores, fuentes ni bordes del archivo. `[?]`
- E-63 (R-32) Fechas en formato `gg/mm/aaaa`; números tal como están guardados, sin el formato de celda de Excel. `[?]`
- E-55 (R-34) Un `.csv` se muestra como tabla con todas sus filas; la primera fila es el encabezado (en negrita). Separador: coma o punto y coma, el que aparezca en la primera línea. Codificación UTF-8. Comillas según el estándar CSV (un campo entre comillas puede contener comas y saltos de línea). `[?]`
- E-60 (R-33) En xlsx y csv no hay ordenar, filtrar ni editar: clic en un encabezado o una celda sin link no hace nada.
- E-56 (R-35) Un `.md` se muestra con formato: títulos, párrafos, negrita/cursiva, listas, tablas, código y links. El HTML que contenga el `.md` se muestra como texto, no se interpreta. `[?]`
- E-57 (R-36) Zoom en docx, xlsx, csv y md con Ctrl/Cmd + rueda, Ctrl/Cmd +/− y botones +/−. Rango 50 %–300 %; al abrir, 100 %. No hay "Adatta larghezza/pagina", páginas, rotar ni capas. `[?]` sobre el rango
- E-58 (R-36) En un `.xlsx`, Ctrl/Cmd+F busca solo en la hoja que se está viendo. `[?]`
- E-59 (R-36) Copiar celdas de una tabla da texto separado por tabulaciones (se pega bien en Excel).

## Capas (solo PDF)

- E-27 (R-16) Panel lateral "Livelli" por pestaña PDF, plegable. Lista cada capa con casilla de visibilidad, respetando nombres y jerarquía del PDF. Las pestañas no PDF no tienen panel.
- E-28 (R-16) Estado inicial de cada capa = el que define el PDF. Cambiar una casilla redibuja la vista al instante.
- E-29 (R-17) El estado de capas vive solo mientras la pestaña está abierta. PDF sin capas: "Nessun livello".

## Links

- E-30 (R-20) Link interno de PDF (destino en el mismo documento): salta a esa página en la misma pestaña.
- E-31 (R-21) Link a archivo: el destino se resuelve como ruta relativa a la carpeta del archivo que contiene el link (`../RELEASED/X.pdf` desde `VIEWS/` = `RELEASED/X.pdf`). Se decodifica `%20` y similares; se ignora cualquier fragmento (`#page=…`). Una ruta absoluta (`C:\…`, `\\servidor\…`, `/Volumes/…`, `file://…`) se trata como externa. `[?]` sobre absolutas
- E-32 (R-21) La ruta resuelta debe quedar dentro de la carpeta raíz. La existencia del archivo se comprueba sin distinguir mayúsculas. Un link a una revisión superada se sigue aunque el toggle esté apagado (el toggle solo afecta a la lista). `[?]` sobre revisiones
- E-33 (R-21) Si existe y es un archivo soportado: se abre según E-14 / CU-02, al principio del documento (PDF: página 1; xlsx: primera hoja).
- E-34 (R-22) Si no existe: aviso "File non trovato: «nombre»". Nada más.
- E-35 (R-23) URL web (`http`, `https`, `mailto`, etc.), ruta fuera de la raíz, ruta absoluta, carpeta, tipo no soportado, o acción de ejecutar/lanzar programa: aviso "Link bloccato". Nada se abre ni se ejecuta.
- E-36 (R-23) Al pasar el mouse sobre un link, tooltip con su destino; los bloqueados se indican como tales.
- E-61 (R-37) En xlsx son links los hipervínculos de celda; se muestran subrayados en azul. Un hipervínculo a otra hoja del mismo archivo (`#Hoja!A1`) cambia a esa hoja. En docx y md se siguen los links a archivo y web según E-31…E-35; los marcadores internos de un docx no hacen nada. `[?]` sobre marcadores

## Impresión (solo PDF)

- E-37 (R-18, R-38) Botón Imprimir y Ctrl/Cmd+P abren el diálogo del sistema para la pestaña activa si es PDF. Sin pestaña activa o con una pestaña no PDF, el botón está deshabilitado y el atajo no hace nada.
- E-38 (R-19) Lo impreso refleja la visibilidad de capas actual de la pestaña.
- E-39 (R-18) Si el PDF prohíbe imprimir (permisos del documento), se respeta: aviso "Stampa non consentita da questo PDF".

## Errores y solo lectura

- E-40 (R-25) Archivo con contraseña (PDF, docx o xlsx): aviso "File protetto da password: non supportato". No se abre pestaña.
- E-41 Archivo dañado o ilegible: aviso "Impossibile aprire il file". No se abre pestaña.
- E-43 (R-24) La app no ofrece ninguna acción que escriba: no hay guardar, guardar como, anotar, comentar, editar celdas, rellenar formularios, ni arrastrar y soltar archivos dentro. Los campos de formulario de un PDF se muestran pero no son editables.
- E-44 (R-24) La app no crea ningún archivo en la carpeta raíz ni en subcarpetas (ni configuración, ni log, ni caché).
- E-45 Los avisos son no bloqueantes (barra/mensaje que desaparece solo), no ventanas modales.

## Carpeta raíz (Windows y macOS)

- E-46 (R-26, R-27) Al arrancar: si hay una carpeta recordada y existe, se usa. Si no hay ninguna recordada, se abre el selector de carpetas del sistema con el título "Scegli la cartella".
- E-47 (R-27) La carpeta elegida se guarda en la carpeta de datos de la app del usuario (Windows: `%APPDATA%`; macOS: `~/Library/Application Support`), nunca en la carpeta raíz. Es lo único que la app guarda.
- E-48 (R-28) Botón "Cambia cartella" junto a refrescar. Al elegir otra carpeta: se cierran todas las pestañas, la lista se rearma, se conserva el texto de búsqueda y se abre el índice de la carpeta nueva como en E-01. Cancelar el selector no cambia nada.
- E-49 (R-29) Si la carpeta recordada no existe al arrancar: aviso "Cartella non disponibile: «ruta»" y se abre el selector como en E-46.
- E-50 (R-26) Si se cancela el selector sin carpeta previa: la lista muestra "Nessuna cartella selezionata" y el botón "Cambia cartella" sigue disponible.
- E-51 (R-26) El nombre de la carpeta raíz actual se muestra arriba de la barra de búsqueda; la ruta completa en tooltip.

## Abiertos

Decisiones nuevas marcadas `[?]`. Si no decís nada, quedan como están escritas.

| Regla | Decisión tomada | Alternativa |
|---|---|---|
| E-02 | Ignorar archivos `~$…` (los crea Office cuando alguien tiene el archivo abierto) | Mostrarlos |
| E-06 | Orden alfabético por nombre, sin agrupar por carpeta; revisiones superadas al final | Agrupar por carpeta |
| E-07 | La búsqueda ignora acentos | Distinguirlos |
| E-65 | Sin `ITEMS.csv`, búsqueda solo por nombre sin aviso | Avisar "Registro codici non trovato" |
| E-66 | Descripción en una segunda línea, cortada con "…" y tooltip | Mostrarla entera en varias líneas |
| E-54 | Hojas ocultas del xlsx no se muestran | Mostrarlas |
| E-62 | Se ven filas/columnas ocultas; celdas combinadas; sin colores ni bordes | Respetar colores y bordes (más trabajo) |
| E-63 | Fechas `gg/mm/aaaa`, números sin formato de Excel | Aplicar el formato de celda |
| E-55 | csv: separador `,` o `;` según la primera línea; UTF-8 | Solo coma |
| E-56 | HTML dentro de un md se muestra como texto | Interpretarlo |
| E-57 | Zoom 50–300 % en no PDF | Otro rango |
| E-58 | Buscar en xlsx: solo la hoja visible | Todas las hojas |
| E-31 | Links con ruta absoluta = bloqueados | Seguirlos si caen dentro de la raíz |
| E-32 | Links a revisiones superadas se siguen aunque el toggle esté apagado | Bloquearlos |
| E-61 | Marcadores internos de docx: no hacen nada | Saltar al marcador |
