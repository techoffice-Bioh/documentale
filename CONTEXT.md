# Pipeline PortablePDF

Unidad de trabajo que se repite: *requisito → especificación → diseño → código → verificación*, con aprobación humana entre etapas.

## Etapas

| # | Etapa | Entrada | Salida | Gate humano |
|---|---|---|---|---|
| 01 | Requisitos | Conversación con el usuario | `01_requisitos/output/requisitos.md` | Usuario aprueba el qué/por qué |
| 02 | Especificación | 01 aprobado | `02_especificacion/output/casos-de-uso.md`, `reglas.md` | Usuario aprueba cada regla |
| 03 | Diseño técnico | 02 aprobado | `03_diseno-tecnico/output/decisiones.md` | Usuario aprueba stack y empaquetado |
| 04 | Implementación | 02 + 03 aprobados | `04_implementacion/src/` | Usuario revisa el código |
| 05 | Verificación | 02 reglas + 04 src | `05_verificacion/output/checklist.md` | Usuario confirma que pasa |

## Estado de un output

Frontmatter YAML en cada output:

```yaml
estado: borrador | en-revision | aprobado
fecha: AAAA-MM-DD
```

## Factory vs producto

- Factory (estable): `CLAUDE.md`, este archivo, cada `CONTEXT.md`, `_shared/`.
- Producto (por corrida): todo lo que hay en `output/` y `src/`.

## Cambios de alcance

Un requisito nuevo entra por 01: se edita `requisitos.md`, vuelve a `en-revision`, y las etapas posteriores afectadas vuelven a `borrador`.
