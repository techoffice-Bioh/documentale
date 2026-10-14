---
estado: aprobado
fecha: 2026-10-14
---

# Casos de uso

Términos según `../../_shared/glosario.md`. Reglas citadas: `reglas.md`.

## CU-01 Abrir la app

1. El usuario hace doble clic en el ejecutable dentro de la carpeta raíz.
2. La app arma la lista de archivos (toggle subcarpetas desactivado).
3. Muestra la barra de búsqueda con el foco puesto y la lista completa debajo. Área de documento vacía.

Resultado: el usuario puede tipear de inmediato. — E-01…E-05

## CU-02 Encontrar y abrir un PDF por fragmento del nombre

1. El usuario tipea `pf15465`.
2. La lista se reduce en vivo a los archivos cuyo nombre contiene el texto; el fragmento aparece resaltado.
3. El usuario elige un resultado (clic, o flechas + Enter).
4. Si el archivo no estaba abierto, se abre en una pestaña nueva en la página 1. Si ya estaba abierto, se activa su pestaña sin cambiar su página.

Variantes:
- Ningún resultado → la lista muestra "Nessun file trovato".
- El archivo desapareció entre el refresco y el clic → aviso "File non trovato", la lista no cambia.
- El archivo tiene contraseña → aviso "PDF protetto da password: non supportato", no se abre pestaña.
- El archivo está dañado → aviso "Impossibile aprire il file", no se abre pestaña.

— E-06…E-12, E-40, E-41

## CU-03 Buscar también en subcarpetas

1. El usuario activa "Includi sottocartelle".
2. La lista se vuelve a armar incluyendo subcarpetas; los resultados de subcarpetas muestran su ruta relativa.
3. El texto de la barra se mantiene y el filtro se aplica a la nueva lista.

— E-03, E-04, E-08

## CU-04 Refrescar la lista

1. Se agregó o renombró un PDF en la carpeta.
2. El usuario pulsa el botón de refrescar o F5.
3. La lista se rearma; filtro y toggle se mantienen. Las pestañas abiertas no se tocan.

— E-05

## CU-05 Leer y navegar un documento

Zoom, ajustar a ancho/página, desplazar, ir a página N, rotar vista, buscar texto, seleccionar y copiar.

— E-15…E-26

## CU-06 Seguir un link dentro de un PDF

1. El usuario hace clic en un link.
2. La app clasifica el link:
   - **Interno** → salta a la página destino en la misma pestaña.
   - **A archivo, existente en la raíz** → como CU-02 paso 4 (pestaña nueva o salto a la existente; página 1).
   - **A archivo, inexistente en la raíz** → aviso "File non trovato: «nombre»".
   - **Externo** → aviso "Link bloccato", no se abre nada.

— E-30…E-36

## CU-07 Capas

1. El usuario abre el panel de capas de la pestaña activa.
2. Ve la lista de capas con su visibilidad inicial (la que define el PDF).
3. Activa/desactiva capas; la vista se actualiza al instante.
4. Al cerrar la pestaña el estado se pierde; al reabrir el archivo vuelve al estado inicial.

Variante: PDF sin capas → el panel dice "Nessun livello".

— E-27…E-29

## CU-08 Imprimir

1. El usuario pulsa Imprimir (o Ctrl/Cmd+P) con una pestaña activa.
2. Se abre el diálogo de impresión del sistema.
3. Lo impreso corresponde a las capas visibles en ese momento.

— E-37…E-39

## CU-09 Cerrar

- Cerrar pestaña: botón × o Ctrl/Cmd+W.
- Cerrar la app: no pregunta nada, no guarda nada.

— E-13, E-14, E-42
