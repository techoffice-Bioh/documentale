---
estado: aprobado
fecha: 2026-12-11
---

# Requisitos — PortableDocs

## Por qué

La documentación liberada de Gandy (NUOVA SB SYSTEM) no son solo PDFs: planos en `RELEASED/`, design changes en `.docx` (`DC/`), vistas en `.xlsx` (`VIEWS/`: where-used, composición por máquina, comparación, estado), fichas en `.csv` (`PARTS-LISTS/`, `ITEMS.csv`) e historial en `.md` (`LEDGER.md`, `PUBLICATIONS.md`). La clave de casi toda consulta es un **código** (ej. `PF11849-01`), escondido en nombres largos como `GR012-01_INT-C(PF11849-02,PF11865-02).pdf`, y las vistas enlazan a los PDFs con hipervínculos. La app resuelve un único problema: **encontrar y abrir rápido cualquiera de esos archivos por un fragmento de su nombre o por palabras de la descripción de sus códigos (ej. "pompa centrale"), y seguir los links entre ellos**, con un visor básico y de solo lectura. Las respuestas ya vienen calculadas en las vistas: la app no calcula nada.

## Contexto de uso

- Una sola carpeta raíz por usuario, elegida por él (en la práctica NUOVA SB SYSTEM). La app no vive dentro de ella.
- La carpeta raíz se sobrescribe en cada emisión: la app nunca escribe en ella.
- Debe funcionar en Windows y macOS. En Windows es portable: no se instala ni se registra. En macOS se instala en el disco local (no puede ejecutarse desde el servidor).
- No hay Mac disponible: la versión macOS se genera pero no se verifica en una Mac. Solo la versión Windows pasa por la verificación completa.
- La Mac conocida tiene macOS 10.15.7 (Catalina, Intel). La versión macOS debe abrir en Catalina, aunque eso implique usar software que ya no recibe parches de seguridad.
- Idioma de la interfaz: italiano, único.

## Requisitos

### Arranque y lista de archivos

- R-01 Al abrir la app sin argumentos muestra la lista de archivos y la barra de búsqueda, y abre el índice de máquinas de la carpeta raíz (`RELEASED/Indice_AD.pdf`) si existe, para ver las máquinas de inmediato. Si no existe, ningún documento abierto.
- R-02 La lista contiene todos los `.pdf`, `.docx`, `.xlsx`, `.csv` y `.md` de la carpeta raíz y de todas sus subcarpetas, cada uno con su ruta relativa. Otros tipos de archivo, y archivos o carpetas ocultos (nombre que empieza con punto), se ignoran.
- R-03 Un toggle "mostrar revisioni superate" agrega a la lista los archivos que están dentro de una carpeta llamada `REV` (y de sus subcarpetas, como `REV/LEGACY`). Por defecto desactivado.
- R-04 La lista se construye al arrancar y se vuelve a construir con un botón de refrescar o F5. No hay vigilancia automática de la carpeta.

### Búsqueda de archivos

- R-05 La barra filtra la lista en vivo al tipear. El texto se toma como palabras sueltas, en cualquier orden: un archivo coincide si al menos una palabra aparece, como fragmento y sin distinguir mayúsculas, en su nombre o en la descripción de un código que su nombre contiene.
- R-06 Cada resultado resalta las partes del nombre y de la descripción que coinciden con lo tipeado.
- R-39 Las descripciones vienen del registro de códigos de la carpeta raíz (`ITEMS.csv`: código → descripción). Sin registro, la búsqueda es solo por nombre.
- R-40 Los resultados con más palabras coincidentes van primero.
- R-41 Cada resultado muestra, debajo del nombre, la descripción de los códigos que contiene.
- R-07 Elegir un resultado abre ese archivo en una pestaña.

### Pestañas

- R-08 Puede haber varios documentos abiertos a la vez, cada uno en su pestaña.
- R-09 Un archivo ocupa como máximo una pestaña: si ya está abierto, la app salta a esa pestaña en vez de abrir otra.
- R-10 Las pestañas no se recuerdan entre sesiones.

### Visualización de PDF

- R-11 Zoom (acercar/alejar), ajustar a ancho, ajustar a página.
- R-12 Desplazamiento continuo por el documento e ir a página N.
- R-13 Rotar la vista (no el archivo).
- R-14 Buscar texto dentro del documento abierto, con resaltado de coincidencias y navegación entre ellas.
- R-15 Seleccionar y copiar texto al portapapeles.

### Visualización de docx, xlsx, csv y md

- R-30 Un `.docx` se muestra con su texto, títulos, listas, tablas e imágenes, sin maquetación exacta (sin páginas, encabezados ni pies de página).
- R-31 Una imagen del `.docx` que no se puede mostrar (EMF/WMF) se sustituye por el aviso "immagine non visualizzabile — aprire in Word".
- R-32 Un `.xlsx` muestra cada hoja por separado, con un selector de hoja. Se ven todas las filas y columnas con los valores guardados en el archivo; las filas agrupadas se ven desplegadas.
- R-33 En un `.xlsx` o `.csv` no se puede filtrar, ordenar ni editar: para eso el usuario abre el archivo en Excel fuera de la app.
- R-34 Un `.csv` se muestra como una tabla con todas sus filas.
- R-35 Un `.md` se muestra con formato: títulos, listas y tablas.
- R-36 En docx, xlsx, csv y md: zoom (acercar/alejar), buscar texto con resaltado y navegación entre coincidencias (como R-14), seleccionar y copiar (como R-15).

### Capas

- R-16 Panel lateral por pestaña que lista las capas del PDF y permite mostrar/ocultar cada una.
- R-17 El estado de las capas no se guarda: al cerrar la pestaña se pierde.

### Impresión

- R-18 Imprimir usa el diálogo de impresión del sistema (impresora, rango, copias). Sin diálogo propio.
- R-19 Lo impreso respeta las capas visibles en pantalla en ese momento.
- R-38 Solo se imprimen PDF: en docx, xlsx, csv y md no hay impresión.

### Links

- R-20 Un link interno (a una página del mismo PDF) navega dentro de la misma pestaña.
- R-21 Un link a archivo se sigue solo si, resuelto respecto a la carpeta del archivo que lo contiene, apunta a un archivo de tipo soportado (R-02) que existe dentro de la carpeta raíz, en cualquier subcarpeta. Se abre según R-07/R-09, siempre al principio del documento aunque el link indique otra página.
- R-22 Si el destino no existe, la app muestra el aviso "file non trovato" y no hace nada más.
- R-23 Cualquier otro link (URL web, ruta fuera de la raíz, tipo de archivo no soportado) está bloqueado: aviso y no se abre nada. No hay diálogo de confirmación ni excepciones.
- R-37 Los links de las celdas de un `.xlsx`, y los de un `.docx` o `.md`, se siguen igual que los de un PDF (R-21…R-23).

### Solo lectura

- R-24 La app no modifica ningún archivo ni crea archivos en la carpeta raíz: sin anotaciones, comentarios, guardar, guardar como, ni relleno de formularios.
- R-25 Un archivo protegido con contraseña no se abre: aviso y nada más.

### Carpeta raíz

- R-26 La primera vez que se abre, la app pide la carpeta raíz con el selector de carpetas del sistema, en Windows y en macOS. No hay carpeta fija y no se usa la carpeta donde está la app.
- R-27 La app recuerda la carpeta raíz para los próximos arranques. Se guarda en el equipo del usuario, nunca en la carpeta raíz.
- R-28 Un botón permite cambiar a otra carpeta raíz en cualquier momento.
- R-29 Si al arrancar la carpeta recordada no está disponible (servidor no conectado), la app lo avisa y la pide de nuevo con el selector.

## No-objetivos

- Búsqueda dentro del contenido de los archivos desde la barra de archivos (solo nombre y descripción del registro de códigos).
- Mostrar en la lista códigos que no tienen archivo propio (piezas compradas, tornillería, consumibles): para eso está `where-used.xlsx`.
- Filtrar, ordenar o editar tablas; recalcular fórmulas; maquetación exacta de Word o Excel.
- Abrir archivos en Word o Excel desde la app.
- Otros tipos de archivo (`.pptx`, `.dwg`, `.html`, etc.).
- Chat o preguntas a una IA sobre la carpeta.
- Asociación con extensiones del sistema o apertura desde línea de comandos.
- Vigilancia automática de cambios en la carpeta.
- Recordar estado (pestañas, capas, zoom) entre sesiones. Única excepción: la carpeta raíz (R-27).
- Abrir URLs web o archivos fuera de la carpeta raíz.
- Varios idiomas de interfaz.

## Abiertos

Ninguno.
