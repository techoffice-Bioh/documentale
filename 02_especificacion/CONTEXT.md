# 02 Especificación

**Trabajo:** convertir cada `R-nn` en comportamiento observable: flujos de usuario, estados de la interfaz, mensajes y reglas verificables. Todavía sin decidir tecnología.

**Entrada:** `../01_requisitos/output/requisitos.md` en `estado: aprobado`; `../_shared/glosario.md`.

**Salida:**
- `output/casos-de-uso.md` — un caso por flujo (abrir app, buscar, abrir desde lista, seguir link, imprimir, capas…), con pasos, resultado esperado y variantes de error.
- `output/reglas.md` — lista `E-nn`, cada regla cita el `R-nn` que cubre. Toda regla debe poder convertirse en un check de 05.

**Gate humano:** el usuario aprueba cada regla. Hasta `estado: aprobado`, 03 no empieza.
