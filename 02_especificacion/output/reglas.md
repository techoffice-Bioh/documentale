---
estado: aprobado
fecha: 2026-10-14
---

# Reglas de especificación

Cada regla es verificable y cita el requisito que cubre. Textos de interfaz en italiano, tal como aparecerán.
`[?]` = decisión mía no tomada por el usuario; ver "Abiertos" al final.

## Lista de archivos

- E-01 (R-01) Al arrancar: barra de búsqueda vacía con foco, lista completa visible, ninguna pestaña abierta.
- E-02 (R-02) Entra a la lista todo archivo de la carpeta raíz cuya extensión sea `.pdf` sin distinguir mayúsculas (`.PDF`, `.Pdf`). Carpetas, otros tipos y archivos ocultos (que empiezan con `.`) quedan fuera. `[?]`
- E-03 (R-03) Toggle "Includi sottocartelle", desactivado al arrancar. Activado: se suman los `.pdf` de todas las subcarpetas, a cualquier profundidad. `[?]`
- E-04 (R-03) Un archivo de subcarpeta se muestra como nombre + ruta relativa a la raíz (ej. `GR958.pdf — Archivio/2024`). Los de la raíz, solo el nombre.
- E-05 (R-04) La lista se arma al arrancar, al pulsar el botón de refrescar, al pulsar F5 y al cambiar el toggle. Nunca en otro momento. Refrescar conserva texto de búsqueda, toggle y pestañas.
- E-06 Orden de la lista: alfabético por nombre, sin distinguir mayúsculas; los de la raíz antes que los de subcarpetas. `[?]`

## Búsqueda de archivos

- E-07 (R-05) Coincide todo archivo cuyo nombre (con extensión, sin la ruta) contenga el texto tipeado como substring, sin distinguir mayúsculas. Espacios incluidos tal cual: `REV E` no coincide con `REV-E`.
- E-08 (R-05) El filtro se aplica con cada tecla, sin pulsar Enter. Barra vacía = lista completa.
- E-09 (R-06) En cada resultado se resalta la primera aparición del texto dentro del nombre. `[?]`
- E-10 (R-05) Sin resultados: la lista muestra "Nessun file trovato".
- E-11 (R-07) Clic en un resultado, o flecha abajo/arriba para moverse y Enter, abre el archivo.
- E-12 Esc en la barra borra el texto. `[?]`

## Pestañas

- E-13 (R-08) Cada documento abierto tiene una pestaña con su nombre de archivo; nombre completo en tooltip. Se cierra con × o Ctrl/Cmd+W.
- E-14 (R-09) Dos rutas que designan el mismo archivo son el mismo archivo. Abrir uno ya abierto activa su pestaña y no cambia ni su página, ni zoom, ni capas.
- E-42 (R-10) Cerrar la app no pregunta ni guarda nada; la próxima vez arranca como E-01.

## Vista

- E-15 (R-11) Zoom con botones +/−, Ctrl/Cmd + rueda y Ctrl/Cmd +/−. Rango 10 %–800 %. `[?]`
- E-16 (R-11) Botones "Adatta larghezza" y "Adatta pagina". El ajuste elegido se mantiene al redimensionar la ventana hasta que el usuario cambie el zoom a mano.
- E-17 (R-11) Al abrir, un documento se muestra en "Adatta larghezza". `[?]`
- E-18 (R-12) Las páginas se muestran en columna continua con desplazamiento vertical (rueda, barra, teclas, arrastre con mano). `[?]` sobre arrastre
- E-19 (R-12) Campo "pagina N di M": muestra la página visible; escribir N + Enter salta a ella. N fuera de rango → se ajusta al extremo más cercano.
- E-20 (R-13) Botón rotar 90° horario, aplicado a todas las páginas de la pestaña. Solo vista: no afecta al archivo ni a la impresión. `[?]` sobre impresión
- E-21 (R-12) Atajos Inicio/Fin = primera/última página; RePág/AvPág = página anterior/siguiente.

## Buscar texto en el documento

- E-22 (R-14) Ctrl/Cmd+F abre una barra de búsqueda dentro de la pestaña activa (distinta de la barra de archivos).
- E-23 (R-14) Busca sin distinguir mayúsculas; resalta todas las coincidencias visibles y marca la actual con otro color.
- E-24 (R-14) Enter / Shift+Enter (o botones ▲▼) van a la siguiente / anterior, dando la vuelta al final. Contador "k di n". Sin coincidencias: "0 risultati".
- E-25 (R-14) Un PDF sin texto (escaneado) da "0 risultati"; no hay OCR.

## Selección

- E-26 (R-15) Arrastrar sobre texto lo selecciona; Ctrl/Cmd+C copia el texto plano al portapapeles. Sin menú de anotar/resaltar.

## Capas

- E-27 (R-16) Panel lateral "Livelli" por pestaña, plegable. Lista cada capa con casilla de visibilidad, respetando nombres y jerarquía del PDF.
- E-28 (R-16) Estado inicial de cada capa = el que define el PDF. Cambiar una casilla redibuja la vista al instante.
- E-29 (R-17) El estado de capas vive solo mientras la pestaña está abierta. PDF sin capas: "Nessun livello".

## Links

- E-30 (R-20) Link interno (destino en el mismo documento): salta a esa página en la misma pestaña.
- E-31 (R-21) Link a archivo: se toma solo el nombre de archivo del destino, ignorando cualquier ruta y fragmento (`#page=…`). `[?]`
- E-32 (R-21) Ese nombre se busca en la carpeta raíz (sin subcarpetas, aunque el toggle esté activo), sin distinguir mayúsculas. `[?]`
- E-33 (R-21) Si existe y es `.pdf`: se abre según E-14 / CU-02, en página 1.
- E-34 (R-22) Si no existe: aviso "File non trovato: «nombre»". Nada más.
- E-35 (R-23) URL web (`http`, `https`, `mailto`, etc.), destino no PDF, o acción de ejecutar/lanzar programa: aviso "Link bloccato". Nada se abre ni se ejecuta.
- E-36 (R-23) Al pasar el mouse sobre un link, tooltip con su destino; los bloqueados se indican como tales. `[?]`

## Impresión

- E-37 (R-18) Botón Imprimir y Ctrl/Cmd+P abren el diálogo del sistema para la pestaña activa. Sin pestaña activa, el botón está deshabilitado.
- E-38 (R-19) Lo impreso refleja la visibilidad de capas actual de la pestaña.
- E-39 (R-18) Si el PDF prohíbe imprimir (permisos del documento), se respeta: aviso "Stampa non consentita da questo PDF". `[?]`

## Errores y solo lectura

- E-40 (R-25) PDF con contraseña: aviso "PDF protetto da password: non supportato". No se abre pestaña.
- E-41 Archivo dañado o ilegible: aviso "Impossibile aprire il file". No se abre pestaña.
- E-43 (R-24) La app no ofrece ninguna acción que escriba: no hay guardar, guardar como, anotar, comentar, rellenar formularios, ni arrastrar y soltar archivos dentro. Los campos de formulario se muestran pero no son editables.
- E-44 (R-24) La app no crea ningún archivo en la carpeta raíz ni en subcarpetas (ni configuración, ni log, ni caché). `[?]`
- E-45 Los avisos son no bloqueantes (barra/mensaje que desaparece solo), no ventanas modales. `[?]`

## Carpeta raíz en macOS (solo macOS; Windows sigue con E-01)

- E-46 (R-26, R-27) Al arrancar: si la carpeta fija existe (en mac, `/Volumes/raccolte/Techoffice/LAVAENDOSCOPI GANDY/Disegni procedure_Lavaendoscopi/NUOVA SB SYSTEM`, con el recurso `smb://192.168.5.10/raccolte` montado), se usa. Si no, la recordada si existe. Si tampoco, se abre el selector de carpetas del sistema con el título "Scegli la cartella dei PDF".
- E-47 (R-27) La carpeta elegida se guarda en la carpeta de datos de la app en la Mac (`~/Library/Application Support`), nunca en la carpeta raíz. E-44 sigue valiendo para la carpeta raíz.
- E-48 (R-28) Botón "Cambia cartella" junto a refrescar. Al elegir otra carpeta: se cierran todas las pestañas, la lista se rearma y se conserva el texto de búsqueda. Cancelar el selector no cambia nada. `[?]` sobre cerrar pestañas
- E-49 (R-29) Si la carpeta fija no existe al arrancar: aviso "Cartella non disponibile: «ruta fija»" y se sigue según E-46.
- E-50 (R-26) Si se cancela el selector sin carpeta previa: la lista muestra "Nessuna cartella selezionata" y el botón "Cambia cartella" sigue disponible.
- E-51 (R-26) El nombre de la carpeta raíz actual se muestra arriba de la barra de búsqueda; la ruta completa en tooltip. `[?]`

## Abiertos

Decisiones marcadas `[?]`. Si no decís nada, quedan como están escritas.

| Regla | Decisión tomada | Alternativa |
|---|---|---|
| E-48 | Cambiar de carpeta cierra todas las pestañas (sus links ya no resolverían contra la carpeta nueva) | Mantenerlas abiertas |
| E-51 | Mostrar el nombre de la carpeta actual en mac | No mostrarlo |
| E-02 | Ignora archivos ocultos | Incluirlos |
| E-03 | Subcarpetas a cualquier profundidad | Solo un nivel |
| E-06 | Orden alfabético, raíz primero | Por fecha de modificación |
| E-09 | Resalta solo la primera aparición | Todas |
| E-12 | Esc borra la barra | Esc no hace nada |
| E-15 | Zoom 10–800 % | Otro rango |
| E-17 | Abre en "ajustar a ancho" | "Ajustar a página" |
| E-18 | Arrastre con mano para desplazar: sí, con herramienta mano conmutable con selección | Solo rueda/barra |
| E-20 | Rotación no afecta impresión | Imprimir rotado |
| E-31/32 | Link a archivo se resuelve solo por nombre en la raíz, ignorando la ruta del link | Exigir que la ruta del link apunte literalmente a la raíz |
| E-36 | Tooltip con destino del link | Sin tooltip |
| E-39 | Respeta prohibición de imprimir del PDF | Ignorarla |
| E-44 | Nada se escribe en la carpeta (ni config) | Permitir un archivo de config junto al exe |
| E-45 | Avisos no modales | Ventana modal con "OK" |
