---
estado: aprobado
fecha: 2026-10-14
---

# Requisitos — PortablePDF

## Por qué

Un lector de PDF común abre, muestra, imprime y sigue links. Pero para pasar a *otro* archivo hay que ir al explorador, donde el nombre buscado (ej. `PF15465`) está escondido dentro de un nombre largo y truncado como `GR958_REV-E(PF19764, PF11435, PF47866, PF15465).pdf`, y la búsqueda del explorador mezcla resultados de subcarpetas y otros tipos de archivo. La app resuelve ese único problema: **encontrar y abrir rápido un PDF de la carpeta por cualquier fragmento de su nombre**, con un visor básico y de solo lectura.

## Contexto de uso

- Hay varias carpetas distintas (una por proyecto/cliente), cada una con su propia copia de la app.
- La app es portable: vive dentro de la carpeta de PDFs y no se instala ni se registra en el sistema.
- Debe funcionar en Windows y macOS.
- No hay Mac disponible: la versión macOS se genera pero no se verifica en una Mac. Solo la versión Windows pasa por la verificación completa.
- La Mac conocida tiene macOS 10.15.7 (Catalina, Intel). La versión macOS debe abrir en Catalina, aunque eso implique usar software que ya no recibe parches de seguridad.
- En macOS la app no puede ejecutarse desde la carpeta del servidor (se cierra al arrancar): se instala en el disco local de la Mac y la carpeta de PDFs es fija (R-26…R-29).
- Idioma de la interfaz: italiano, único.

## Requisitos

### Arranque y lista de archivos

- R-01 Al abrir la app sin argumentos muestra la lista de archivos y la barra de búsqueda, sin ningún documento abierto.
- R-02 La lista contiene todos los `.pdf` de la carpeta raíz. Otros tipos de archivo se ignoran.
- R-03 Un toggle "incluir subcarpetas" agrega a la lista los `.pdf` de las subcarpetas, mostrando la ruta relativa para distinguirlos. Por defecto desactivado.
- R-04 La lista se construye al arrancar y se vuelve a construir con un botón de refrescar o F5. No hay vigilancia automática de la carpeta.

### Búsqueda de archivos

- R-05 La barra filtra la lista en vivo al tipear, por substring del nombre de archivo, sin distinguir mayúsculas.
- R-06 Cada resultado resalta la parte del nombre que coincide con lo tipeado.
- R-07 Elegir un resultado abre ese archivo en una pestaña.

### Pestañas

- R-08 Puede haber varios documentos abiertos a la vez, cada uno en su pestaña.
- R-09 Un archivo ocupa como máximo una pestaña: si ya está abierto, la app salta a esa pestaña en vez de abrir otra.
- R-10 Las pestañas no se recuerdan entre sesiones.

### Visualización

- R-11 Zoom (acercar/alejar), ajustar a ancho, ajustar a página.
- R-12 Desplazamiento continuo por el documento e ir a página N.
- R-13 Rotar la vista (no el archivo).
- R-14 Buscar texto dentro del documento abierto, con resaltado de coincidencias y navegación entre ellas.
- R-15 Seleccionar y copiar texto al portapapeles.

### Capas

- R-16 Panel lateral por pestaña que lista las capas del PDF y permite mostrar/ocultar cada una.
- R-17 El estado de las capas no se guarda: al cerrar la pestaña se pierde.

### Impresión

- R-18 Imprimir usa el diálogo de impresión del sistema (impresora, rango, copias). Sin diálogo propio.
- R-19 Lo impreso respeta las capas visibles en pantalla en ese momento.

### Links

- R-20 Un link interno (a una página del mismo PDF) navega dentro de la misma pestaña.
- R-21 Un link a archivo se sigue solo si resuelve a un `.pdf` que existe en la carpeta raíz. Se abre según R-07/R-09, siempre en la página 1 aunque el link indique otra.
- R-22 Si el destino no existe en la carpeta raíz, la app muestra el aviso "archivo no encontrado" y no hace nada más.
- R-23 Cualquier otro link (URL web, ruta fuera de la raíz, subcarpeta, archivo no PDF) está bloqueado: aviso y no se abre nada. No hay diálogo de confirmación ni excepciones.

### Solo lectura

- R-24 La app no modifica ningún PDF ni crea archivos junto a ellos: sin anotaciones, comentarios, guardar, guardar como, ni relleno de formularios.
- R-25 Un PDF con contraseña no se abre: aviso y nada más.

### Carpeta raíz en macOS

- R-26 En macOS la carpeta raíz es fija: `\\192.168.5.10\raccolte\Techoffice\LAVAENDOSCOPI GANDY\Disegni procedure_Lavaendoscopi\NUOVA SB SYSTEM`, igual en todas las Mac. Si no está disponible (servidor no montado), la app pide una con el selector de carpetas del sistema como respaldo.
- R-27 La app recuerda la carpeta de respaldo para los próximos arranques. Se guarda en la Mac del usuario, nunca en la carpeta raíz.
- R-28 Un botón permite cambiar a otra carpeta raíz en cualquier momento.
- R-29 Si la carpeta fija no está disponible, la app lo avisa.

## No-objetivos

- Búsqueda dentro del contenido de los PDFs desde la barra de archivos (solo nombre).
- Asociación con la extensión `.pdf` del sistema o apertura desde línea de comandos.
- Vigilancia automática de cambios en la carpeta.
- Recordar estado (pestañas, capas, zoom) entre sesiones. Única excepción: la carpeta raíz en macOS (R-27).
- Abrir URLs web o archivos fuera de la carpeta raíz.
- Varios idiomas de interfaz.
- Sincronización o actualización entre las distintas copias de la app.

## Abiertos

Ninguno.
