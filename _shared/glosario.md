# Glosario

| Término | Significado |
|---|---|
| **App** | El ejecutable del visor. Windows: portable, no se instala, puede estar en cualquier carpeta. macOS: instalada en el disco local de la Mac (no puede ejecutarse desde el servidor). |
| **Archivo soportado** | `.pdf`, `.docx`, `.xlsx`, `.csv` o `.md`. Los demás tipos no existen para la app. |
| **Carpeta raíz** | La carpeta con la que trabaja la app (en la práctica NUOVA SB SYSTEM). La elige el usuario con el selector y la app la recuerda en su equipo. Ningún link sale de ella. |
| **Subcarpetas** | Carpetas que cuelgan de la raíz. Siempre participan en la lista de archivos y pueden ser destino de un link. |
| **Revisiones superadas** | Archivos dentro de una carpeta llamada `REV` (y sus subcarpetas, como `REV/LEGACY`). Solo aparecen en la lista si el toggle está activo. |
| **Lista de archivos** | Todos los archivos soportados de la raíz y sus subcarpetas, con ruta relativa, menos las revisiones superadas si el toggle está apagado. Se construye al arrancar y al refrescar. |
| **Barra de búsqueda** | Campo de texto que filtra la lista de archivos en vivo, por palabras sueltas en cualquier orden, buscadas como fragmento (sin distinguir mayúsculas) en el nombre del archivo y en la descripción de sus códigos. |
| **Registro de códigos** | `ITEMS.csv` en la carpeta raíz: una línea por código con su descripción. Única fuente de las descripciones. |
| **Códigos de un archivo** | Los códigos del registro que aparecen en el nombre del archivo (ej. `GR012-01_INT-C(PF11849-02,PF11865-02).pdf` → GR012-01, PF11849-02, PF11865-02). |
| **Toggle revisiones** | Control de UI "mostrar revisioni superate". Afecta solo a la lista de archivos / búsqueda. |
| **Pestaña** | Un documento abierto. Un archivo abierto ocupa como máximo una pestaña. |
| **Hoja** | Una hoja de un `.xlsx`. Dentro de su pestaña se elige con un selector. |
| **Link interno** | Link del PDF que apunta a una página del mismo documento. Se queda en la pestaña. |
| **Link a archivo** | Link (de PDF, celda de xlsx, docx o md) que apunta a otro archivo. Válido solo si, resuelto respecto a la carpeta del archivo que lo contiene, da un archivo soportado existente dentro de la raíz. |
| **Link externo** | Cualquier otro link (URL web, ruta fuera de la raíz, tipo no soportado). Siempre bloqueado. |
| **Capa** | Grupo de contenido opcional (OCG) del PDF, activable/desactivable por pestaña. |
| **Solo lectura** | La app nunca modifica un archivo ni crea archivos en la carpeta raíz: sin anotar, guardar, guardar como, rellenar formularios. |
