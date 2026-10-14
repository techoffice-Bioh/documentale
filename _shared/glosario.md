# Glosario

| Término | Significado |
|---|---|
| **App** | El ejecutable portable del visor. Vive dentro de la carpeta raíz. Hay una copia por carpeta; las copias no se conocen entre sí. |
| **Carpeta raíz** | La carpeta donde está el ejecutable. Único origen válido de los links a otros PDF. |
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
