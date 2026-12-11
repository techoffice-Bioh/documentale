// E-55: separador = el primero de "," o ";" en la primera línea; comillas estándar CSV. Lo usan el visor y la búsqueda (D-15).
function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const sep = (text.split('\n')[0].match(/[,;]/) ?? [','])[0];
  const rows = [[]];
  let field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { rows.at(-1).push(field); field = ''; }
    else if (ch === '\n') { rows.at(-1).push(field.replace(/\r$/, '')); field = ''; rows.push([]); }
    else field += ch;
  }
  rows.at(-1).push(field.replace(/\r$/, ''));
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}
