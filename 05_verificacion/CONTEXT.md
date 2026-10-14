# 05 Verificación

**Trabajo:** comprobar que el ejecutable cumple cada regla `E-nn` de 02.

**Entrada:** `../02_especificacion/output/reglas.md`; ejecutable construido desde `../04_implementacion/src/`; una carpeta de prueba con PDFs que tengan capas, links internos, links a archivos de la raíz, links rotos, links externos y un PDF con contraseña.

**Salida:** `output/checklist.md` — una fila por regla: `E-nn | cómo se probó | resultado | fecha`. Pruebas automatizadas donde la regla lo permita, manuales donde no (impresión, diálogo del sistema).

**Gate humano:** el usuario confirma que pasa en Windows. La versión macOS se entrega sin verificar (ver contexto de uso en `requisitos.md`); el checklist lo indica. Un fallo vuelve a 04 (bug) o a 02 (regla mal escrita), nunca se parchea aquí.
