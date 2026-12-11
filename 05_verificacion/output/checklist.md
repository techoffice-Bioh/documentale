---
estado: borrador
fecha: 2026-12-11
---

# Checklist de verificación — PortableDocs (Windows)

Ejecutable: `04_implementacion/src/dist/PortableDocs.exe` (commit 5b9a923). Reglas: `../../02_especificacion/output/reglas.md`.

Cómo se probó:
- **auto-prueba**: `pruebas/test05.mjs` controla el `.exe` (vía CDP) sobre la carpeta de prueba que genera `pruebas/mkroot.py`. Uso: `py -I mkroot.py <carpeta>`; `PortableDocs.exe --remote-debugging-port=9250` con esa carpeta como raíz; `node test05.mjs 9250 <carpeta>`.
- **auto-real**: misma técnica sobre la carpeta real NUOVA SB SYSTEM, solo lectura, con Electron 44 (Windows) y 32.3.3 (el de macOS).
- **manual**: lo debe confirmar el usuario (diálogos del sistema, impresión, portapapeles).

**macOS: sin verificar** (no hay Mac). Solo se comprobó que el código corre igual con Electron 32.3.3 en Windows.

| Regla | Cómo se probó | Resultado | Fecha |
|---|---|---|---|
| E-01 | auto-prueba y auto-real: al arrancar se abre `Indice_AD.pdf`, barra vacía con foco, lista completa | pasa | 2026-12-11 |
| E-02 | auto-prueba: 14 archivos; fuera `.txt`, ocultos (`.x`), `~$`; `.PDF` en mayúsculas entra | pasa | 2026-12-11 |
| E-03 | auto-prueba: toggle apagado al arrancar; encendido suma `REV/` y `REV/LEGACY/` (16). auto-real: 546 → 1289 | pasa | 2026-12-11 |
| E-04 | auto-prueba: `profondo.pdf — sub/deep`; los de la raíz sin carpeta | pasa | 2026-12-11 |
| E-05 | auto-prueba: F5 conserva texto, toggle y pestañas | pasa | 2026-12-11 |
| E-06 | auto-prueba: vacía alfabética; con texto, más palabras primero; revisiones superadas al final | pasa | 2026-12-11 |
| E-07 | auto-prueba: orden de palabras indiferente, `perche` = `PERCHÉ`, mayúsculas, nombre o descripción. auto-real: `pompa centrale` 21, `centrale pompa` 21, `blocchetto` 19 | pasa | 2026-12-11 |
| E-08 | auto-prueba: filtra con cada evento de tecla; vacía = lista completa | pasa | 2026-12-11 |
| E-09 | auto-prueba: todas las apariciones resaltadas en nombre y descripción | pasa | 2026-12-11 |
| E-10 | auto-prueba: "Nessun file trovato" | pasa | 2026-12-11 |
| E-11 | auto-prueba: flecha abajo + Enter abre | pasa | 2026-12-11 |
| E-12 | auto-prueba: Esc borra la barra | pasa | 2026-12-11 |
| E-13 | auto-prueba: nombre en la pestaña, ruta relativa en tooltip, cierre con × y Ctrl+W | pasa | 2026-12-11 |
| E-14 | auto-prueba: reabrir un PDF en página 3 activa su pestaña y sigue en página 3 | pasa | 2026-12-11 |
| E-42 | inspección: sin diálogo al cerrar; solo `config.json` persiste | pasa | 2026-12-11 |
| E-15 | auto-prueba: zoom forzado a 2000 % queda en 800 % | pasa | 2026-12-11 |
| E-16 | auto-prueba: opciones "Adatta larghezza/pagina" presentes | pasa | 2026-12-11 |
| E-17 | auto-prueba: abre en ajustar a ancho | pasa | 2026-12-11 |
| E-18 | auto-prueba: desplazamiento vertical continuo; herramienta mano presente | pasa | 2026-12-11 |
| E-19 | auto-prueba: página 99 de 2 → 2 | pasa | 2026-12-11 |
| E-20 | auto-prueba: rotación 90° en la vista. Que no afecte a la impresión: **manual** | pasa (vista) / manual (impresión) | 2026-12-11 |
| E-21 | auto-prueba: AvPág/RePág | pasa | 2026-12-11 |
| E-22 | auto-prueba: Ctrl+F abre la búsqueda en PDF y en md | pasa | 2026-12-11 |
| E-23 | auto-prueba: PDF 2 coincidencias resaltadas; docs resaltado propio | pasa | 2026-12-11 |
| E-24 | auto-prueba: docs "1 di 4" → Enter "2 di 4", "0 risultati". Observación: en PDF el contador y el "no encontrado" son los textos de pdf.js, como en PortablePDF | pasa | 2026-12-11 |
| E-25 | auto-prueba: PDF solo imagen → sin texto, búsqueda "no encontrado" (texto de pdf.js) | pasa | 2026-12-11 |
| E-26 | seleccionar texto de un PDF y pegarlo en el Bloc de notas | **manual** | |
| E-52 | auto-prueba: título (estilo Title) como h1, encabezado, negrita, lista, tabla, imágenes; encabezado de página oculto. auto-real: 99/99 DC con título y texto, 75 imágenes, ninguna rota; mediana 0,17 s, máx. 5,1 s (DC-038) | pasa | 2026-12-11 |
| E-53 | auto-prueba: EMF → recuadro "Immagine non visualizzabile — aprire in Word"; PNG visible. auto-real: las EMF de los DC están solo en el encabezado | pasa | 2026-12-11 |
| E-54 | auto-prueba: hojas `Uno, Due`, oculta fuera, abre en la primera. auto-real: las 10 vistas | pasa | 2026-12-11 |
| E-62 | auto-prueba: celda combinada colspan 3; fila oculta visible | pasa | 2026-12-11 |
| E-63 | auto-prueba: `07/03/2026`, `3.5` | pasa | 2026-12-11 |
| E-55 | auto-prueba: `;`, comillas dobles, salto dentro de campo, encabezado en negrita. auto-real: `ITEMS.csv` 433 filas | pasa | 2026-12-11 |
| E-60 | auto-prueba: clic en encabezado no cambia nada; nada editable | pasa | 2026-12-11 |
| E-56 | auto-prueba: título, lista, tabla; `<b>` mostrado como texto. auto-real: `LEDGER.md` tabla de 239 filas | pasa | 2026-12-11 |
| E-57 | auto-prueba: 100 % al abrir, tope 300 %, mínimo 50 % (botones y Ctrl+−) | pasa | 2026-12-11 |
| E-58 | auto-prueba: "secondo" 0 en la hoja Uno, 1 en la hoja Due | pasa | 2026-12-11 |
| E-59 | copiar celdas de una vista y pegarlas en Excel | **manual** | |
| E-27 | auto-prueba: capas `Quote` (visible) y `Note` (oculta); botón del panel presente | pasa | 2026-12-11 |
| E-28 | auto-prueba: estado inicial = el del PDF. Redibujar al cambiar una casilla: comportamiento de pdf.js | pasa | 2026-12-11 |
| E-29 | auto-prueba: PDF sin capas sin grupos | pasa | 2026-12-11 |
| E-30 | auto-prueba: link interno → página 3 en la misma pestaña | pasa | 2026-12-11 |
| E-31 | auto-prueba: rutas relativas (`PF00002…`, `../VIEWS/vista.xlsx`), fragmento ignorado. auto-real: `../RELEASED/…` desde where-used | pasa | 2026-12-11 |
| E-32 | auto-prueba: `../../fuori.pdf` → bloqueado (fuera de la raíz) | pasa | 2026-12-11 |
| E-33 | auto-prueba: abre en pestaña nueva en página 1 (PDF) / primera hoja (xlsx) | pasa | 2026-12-11 |
| E-34 | auto-prueba: "File non trovato: «manca.pdf»" desde PDF y xlsx | pasa | 2026-12-11 |
| E-35 | auto-prueba: web, Launch de programa y fuera de la raíz → "Link bloccato"; md web y ruta absoluta → "Link bloccato" | pasa | 2026-12-11 |
| E-36 | auto-prueba: tooltip "→ destino" y "Link bloccato: …" | pasa | 2026-12-11 |
| E-61 | auto-prueba: xlsx `#Due!A1` cambia de hoja, link a PDF abre; docx y md siguen su link relativo | pasa | 2026-12-11 |
| E-37 | auto-prueba: en md, imprimir/Ctrl+P no hace nada. En PDF abre el diálogo del sistema: **manual** | pasa (no PDF) / manual (PDF) | 2026-12-11 |
| E-38 | imprimir a PDF un plano con una capa oculta y comprobar que no sale | **manual** | |
| E-39 | auto-prueba: PDF sin permiso de imprimir → "Stampa non consentita da questo PDF" | pasa | 2026-12-11 |
| E-40 | auto-prueba: PDF y xlsx con contraseña → "File protetto da password: non supportato", sin pestaña | pasa | 2026-12-11 |
| E-41 | auto-prueba: PDF dañado → "Impossibile aprire il file", sin pestaña | pasa | 2026-12-11 |
| E-43 | auto-prueba: sin botones de abrir/descargar/anotar/presentación | pasa | 2026-12-11 |
| E-44 | auto-prueba: carpeta de prueba idéntica antes y después (tamaño y fecha de cada archivo). auto-real: 0 archivos nuevos o modificados en NUOVA SB SYSTEM | pasa | 2026-12-11 |
| E-45 | auto-prueba: aviso desaparece a los 4 s; sin diálogos | pasa | 2026-12-11 |
| E-46 | auto-prueba: arranca en la carpeta recordada | pasa | 2026-12-11 |
| E-47 | inspección: `%APPDATA%\PortableDocs\config.json`; nada en la raíz (E-44) | pasa | 2026-12-11 |
| E-48 | "Cambia cartella" → elegir otra carpeta: pestañas cerradas, lista nueva, índice de la nueva abierto | **manual** | |
| E-49 | auto-prueba: carpeta recordada inexistente → "Cartella non disponibile: «…»" y se abre el selector | pasa | 2026-12-11 |
| E-50 | borrar `config.json`, abrir, cancelar el selector → "Nessuna cartella selezionata" | **manual** | |
| E-51 | auto-prueba: nombre de la carpeta arriba, ruta completa en tooltip | pasa | 2026-12-11 |
| E-64 | auto-prueba: `GR001-XX…(PF00003-01,PF00003-02)` toma la descripción de PF00003-02; `PF00001` no casa dentro de `PF00001-01` | pasa | 2026-12-11 |
| E-65 | auto-prueba: sin `ITEMS.csv`, sin descripciones y sin aviso | pasa | 2026-12-11 |
| E-66 | auto-prueba: segunda línea cortada con "…", texto completo en tooltip | pasa | 2026-12-11 |

## Pendiente del usuario (manual)

E-20 (rotación no se imprime), E-26, E-37 (diálogo de impresión en PDF), E-38, E-48, E-50, E-59.

## Riesgos de 03

| Riesgo | Resultado |
|---|---|
| Librerías en Chromium 128 (macOS) | auto-real con Electron 32.3.3: mismos resultados que con 44 |
| Los 99 DC | 99/99 abren con título y texto; una imagen de 15 MB tardaba minutos → corregido (blob en vez de base64), ahora 5 s |
| Vistas xlsx | 10/10 abren; links `../RELEASED/…` resuelven |
| Lista lenta por red | ~1 s para listar (546 o 1289 archivos); Indice visible a los ~2 s del arranque |
| Búsqueda por descripción | consultas de la simulación iguales: 21 y 19 |
| macOS en general | no verificable sin Mac |
