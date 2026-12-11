---
estado: aprobado
fecha: 2026-12-11
---

# Casos de uso

Términos según `../../_shared/glosario.md`. Reglas citadas: `reglas.md`.

## CU-01 Abrir la app

1. El usuario abre el ejecutable.
2. Si es la primera vez o la carpeta recordada no está disponible → CU-10.
3. La app arma la lista de archivos de la carpeta raíz y todas sus subcarpetas (toggle revisiones desactivado).
4. Muestra la barra de búsqueda con el foco puesto y la lista completa debajo. Área de documento vacía.

Resultado: el usuario puede tipear de inmediato. — E-01…E-06, E-46, E-51

## CU-02 Encontrar y abrir un archivo por fragmento del nombre

1. El usuario tipea `pf11849`.
2. La lista se reduce en vivo a los archivos cuyo nombre contiene el texto; el fragmento aparece resaltado. Cada resultado muestra su carpeta.
3. El usuario elige un resultado (clic, o flechas + Enter).
4. Si el archivo no estaba abierto, se abre en una pestaña nueva, al principio del documento (PDF: página 1; xlsx: primera hoja). Si ya estaba abierto, se activa su pestaña sin cambiar su posición.

Variantes:
- El usuario tipea palabras de una descripción, en cualquier orden (`centrale pompa`) → salen los archivos cuyos códigos tienen esa descripción, con la descripción debajo del nombre; primero los que tienen todas las palabras, después los que tienen alguna.
- Ningún resultado → la lista muestra "Nessun file trovato".
- El archivo desapareció entre el refresco y el clic → aviso "File non trovato", la lista no cambia.
- El archivo tiene contraseña → aviso "File protetto da password: non supportato", no se abre pestaña.
- El archivo está dañado → aviso "Impossibile aprire il file", no se abre pestaña.

— E-06…E-14, E-40, E-41, E-64…E-66

## CU-03 Ver también las revisiones superadas

1. El usuario activa "Mostra revisioni superate".
2. La lista se vuelve a armar incluyendo los archivos dentro de carpetas `REV` (y `REV/LEGACY`).
3. El texto de la barra se mantiene y el filtro se aplica a la nueva lista.

— E-03, E-05, E-06

## CU-04 Refrescar la lista

1. Se emitió una nueva versión de la carpeta (o se agregó/renombró un archivo).
2. El usuario pulsa el botón de refrescar o F5.
3. La lista se rearma; filtro y toggle se mantienen. Las pestañas abiertas no se tocan.

— E-05

## CU-05 Leer y navegar un PDF

Zoom, ajustar a ancho/página, desplazar, ir a página N, rotar vista, buscar texto, seleccionar y copiar.

— E-15…E-26

## CU-11 Leer un docx (ej. un DC)

1. El usuario abre `DC-001_ModificaSportelli_Vasca.docx`.
2. Ve el texto con títulos, listas, tablas e imágenes, en una sola columna continua, sin páginas.
3. Donde había una imagen EMF/WMF aparece un recuadro "Immagine non visualizzabile — aprire in Word".
4. Puede hacer zoom, buscar texto, seleccionar y copiar.

— E-52, E-53, E-57…E-59

## CU-12 Leer un xlsx (ej. una vista)

1. El usuario abre `VIEWS/where-used.xlsx`.
2. Ve la primera hoja como tabla, con todas las filas y columnas; las filas agrupadas desplegadas.
3. Cambia de hoja con el selector de hojas.
4. Hace clic en una celda con link (ej. un código) → CU-06.
5. Para filtrar u ordenar, abre el archivo en Excel por su cuenta, fuera de la app.

— E-54, E-57…E-61

## CU-13 Leer un csv o un md

1. El usuario abre `ITEMS.csv` o `LEDGER.md`.
2. csv: ve una tabla con todas las filas, la primera como encabezado. md: ve el texto con formato (títulos, listas, tablas).
3. Puede hacer zoom, buscar texto, seleccionar y copiar.

— E-55…E-59

## CU-06 Seguir un link

Vale para links de PDF, celdas de xlsx, docx y md.

1. El usuario hace clic en un link.
2. La app clasifica el link:
   - **Interno** (página del mismo PDF, u hoja del mismo xlsx) → salta allí en la misma pestaña.
   - **A archivo soportado, existente dentro de la raíz** (ruta resuelta desde la carpeta del archivo que contiene el link) → como CU-02 paso 4.
   - **A archivo, inexistente** → aviso "File non trovato: «nombre»".
   - **Externo** (web, fuera de la raíz, tipo no soportado) → aviso "Link bloccato", no se abre nada.

— E-30…E-36, E-61

## CU-07 Capas (solo PDF)

1. El usuario abre el panel de capas de la pestaña activa.
2. Ve la lista de capas con su visibilidad inicial (la que define el PDF).
3. Activa/desactiva capas; la vista se actualiza al instante.
4. Al cerrar la pestaña el estado se pierde; al reabrir el archivo vuelve al estado inicial.

Variante: PDF sin capas → el panel dice "Nessun livello".

— E-27…E-29

## CU-08 Imprimir (solo PDF)

1. El usuario pulsa Imprimir (o Ctrl/Cmd+P) con una pestaña PDF activa.
2. Se abre el diálogo de impresión del sistema.
3. Lo impreso corresponde a las capas visibles en ese momento.

Variante: pestaña activa no PDF → el botón está deshabilitado y Ctrl/Cmd+P no hace nada.

— E-37…E-39

## CU-09 Cerrar

- Cerrar pestaña: botón × o Ctrl/Cmd+W.
- Cerrar la app: no pregunta nada, no guarda nada (salvo la carpeta raíz recordada).

— E-13, E-14, E-42

## CU-10 Elegir la carpeta raíz

1. Primera vez: la app abre el selector de carpetas "Scegli la cartella".
2. El usuario elige NUOVA SB SYSTEM. La app la recuerda y sigue con CU-01 paso 3.
3. Más tarde, "Cambia cartella" abre el mismo selector; elegir otra carpeta cierra las pestañas y rearma la lista.

Variantes:
- La carpeta recordada no está disponible (servidor no conectado) → aviso "Cartella non disponibile: «ruta»" y se abre el selector.
- El usuario cancela el selector sin carpeta previa → la lista dice "Nessuna cartella selezionata".

— E-46…E-51
