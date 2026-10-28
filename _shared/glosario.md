# Glosario

| Término | Significado |
|---|---|
| **App** | El ejecutable del visor. Windows: portable, vive dentro de la carpeta raíz; hay una copia por carpeta y no se conocen entre sí. macOS: instalada en el disco local de la Mac (no puede ejecutarse desde el servidor). |
| **Carpeta raíz** | La carpeta de PDFs con la que trabaja la app. Windows: donde está el ejecutable. macOS: la fija del servidor; si no está montado, la que el usuario elige con el selector. Único origen válido de los links a otros PDF. |
| **Subcarpetas** | Carpetas que cuelgan de la raíz. Participan en la búsqueda solo si el toggle está activo. Nunca son destino válido de un link. |
| **Lista de archivos** | Todos los `.pdf` de la carpeta raíz (y subcarpetas si el toggle está activo). Se construye al arrancar y al refrescar. |
| **Barra de búsqueda** | Campo de texto que filtra la lista de archivos por substring del nombre, sin distinguir mayúsculas, en vivo. |
| **Toggle subcarpetas** | Control de UI "incluir subcarpetas". Afecta solo a la lista de archivos / búsqueda. |
| **Pestaña** | Un documento abierto. Un archivo abierto ocupa como máximo una pestaña. |
| **Link interno** | Link del PDF que apunta a una página del mismo documento. Se queda en la pestaña. |
| **Link a archivo** | Link del PDF que apunta a otro archivo. Válido solo si resuelve a un `.pdf` existente en la carpeta raíz. |
| **Link externo** | Cualquier otro link (URL web, ruta fuera de la raíz, archivo no PDF). Siempre bloqueado. |
| **Capa** | Grupo de contenido opcional (OCG) del PDF, activable/desactivable por pestaña. |
| **Solo lectura** | La app nunca escribe en un PDF ni crea archivos junto a él: sin anotar, guardar, guardar como, rellenar formularios. |
