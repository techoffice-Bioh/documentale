# PortableDocs — entrada

Visor portable (Win + macOS) de PDF, docx, xlsx, csv y md, con barra de búsqueda de archivos de una carpeta raíz elegida por el usuario.
Workspace ICM, forma Pipeline. Este archivo solo rutea; no contiene requisitos ni decisiones.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Definición del pipeline y gates | `CONTEXT.md` |
| Vocabulario común | `_shared/glosario.md` |
| 01 Requisitos (qué y por qué) | `01_requisitos/CONTEXT.md` → `01_requisitos/output/requisitos.md` |
| 02 Especificación (comportamiento verificable) | `02_especificacion/CONTEXT.md` |
| 03 Diseño técnico (stack, empaquetado) | `03_diseno-tecnico/CONTEXT.md` |
| 04 Implementación | `04_implementacion/CONTEXT.md` |
| 05 Verificación | `05_verificacion/CONTEXT.md` |

## Cómo saber en qué etapa estamos

Mirar qué `output/` existe y el `estado:` del frontmatter de cada output. La etapa activa es la primera cuyo output falta o está `estado: borrador`.

## Reglas de trabajo

- Ninguna etapa empieza sin el output de la anterior en `estado: aprobado`.
- Cada etapa lee solo su `CONTEXT.md`, el glosario y los inputs que ese contrato nombra.
- Un hecho vive en un solo lugar; las demás etapas enlazan, no copian.
- Código solo en `04_implementacion/`, y solo cuando 03 esté aprobado.
