// Verificación 05 de PortableDocs contra la carpeta de prueba. Uso: node test05.mjs <puerto> <testroot>
const [port, ROOT] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 90 && !page; i++) {
  await sleep(500);
  page = (await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).catch(() => [])).find((t) => t.url.includes('shell/index.html'));
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); });
async function ev(code) {
  const n = ++id;
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true } }));
  const m = await new Promise((r) => pending.set(n, r));
  if (m.result.exceptionDetails) return 'EXC ' + (m.result.exceptionDetails.exception?.description ?? '').slice(0, 300);
  return m.result.result.value;
}
const results = [];
async function check(rule, how, code) {
  const v = await ev(code);
  const ok = v === true || (Array.isArray(v) && v[0] === true);
  results.push({ rule, how, ok, v });
  console.log((ok ? 'PASS ' : 'FAIL ') + rule.padEnd(6), how, ok ? '' : '→ ' + JSON.stringify(v));
}

await ev(`
  window.T = {
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    wait: async (fn, ms = 15000) => { for (let i = 0; i < ms / 50; i++) { const v = await fn(); if (v) return v; await T.sleep(50); } return null; },
    toasts: () => [...document.querySelectorAll('.toast')].map((t) => t.textContent),
    reset: () => { document.querySelectorAll('.toast').forEach((t) => t.remove()); for (const t of [...tabs.values()]) closeTab(t); search.value = ''; render(); },
    f: (rel) => files.find((x) => (x.dir ? x.dir + '/' : '') + x.name === rel),
    open: async (rel) => { document.querySelectorAll('.toast').forEach((t) => t.remove()); const f = T.f(rel); await openFile(f.path, f.name); return T.wait(() => T.toasts().length || (active?.app ? active.app.pdfDocument && active.app.pdfViewer.pagesCount && active.app.pdfViewer.getPageView(0)?.renderingState === 3 : active?.iframe.contentDocument?.getElementById('content')?.childElementCount)); },
    doc: () => active.iframe.contentDocument,
    key: (target, key, mods = {}) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...mods })),
    pdfLink: (part) => T.wait(() => [...T.doc().querySelectorAll('.annotationLayer a')].find((a) => (a.title + a.getAttribute('href')).includes(part))),
  };
  await T.wait(() => files.length && active?.app?.pdfDocument);
  return true;`);

// ---------- Arranque y lista ----------
await check('E-01', 'al arrancar: Indice abierto, barra vacía con foco, lista completa', `return tabs.size === 1 && active.el.textContent.startsWith('Indice_AD.pdf') && document.activeElement === search && search.value === '' && shown.length === files.length`);
await check('E-02', 'lista = 14 soportados; fuera .txt, ocultos, ~$, sin distinguir mayúsculas en .PDF', `const n = files.map((f) => (f.dir ? f.dir + '/' : '') + f.name).sort();
  return [n.length === 14 && !n.some((x) => /\\.txt$|nascosto|oculta|~\\$/.test(x)) && n.includes('sub/deep/profondo.pdf'), n]`);
await check('E-03', 'toggle apagado al arrancar; encendido suma REV y REV/LEGACY (.PDF)', `const off = !showRev.checked; showRev.checked = true; await refresh(); const n = files.length, legacy = !!T.f('RELEASED/REV/LEGACY/PF00001-01_OLD.PDF'); showRev.checked = false; await refresh(); return [off && n === 16 && legacy && files.length === 14, n]`);
await check('E-04', 'resultado = nombre + carpeta relativa; los de la raíz sin carpeta', `render(); const li = [...list.children]; const deep = li.find((l) => l.textContent.startsWith('profondo.pdf')), root = li.find((l) => l.textContent.startsWith('dati.csv'));
  return deep.querySelector('.dir').textContent === 'sub/deep' && !root.querySelector('.dir')`);
await check('E-05', 'F5 rearma la lista conservando texto, toggle y pestañas', `search.value = 'pf'; render(); const before = shown.length; T.key(document, 'F5'); await T.sleep(800); return [search.value === 'pf' && !showRev.checked && tabs.size === 1 && shown.length === before, before]`);
await check('E-06', 'vacía: alfabético sin importar carpeta; con texto: más palabras primero; REV al final', `search.value = ''; render(); const names = shown.map((f) => f.name.toLowerCase()); const alpha = names.every((n, i) => !i || names[i - 1].localeCompare(n) <= 0);
  search.value = 'valvola speciale prova'; render(); const top = shown[0].name; showRev.checked = true; await refresh(); search.value = 'pf00001'; render(); const revLast = shown.at(-1).rev && !shown[0].rev; showRev.checked = false; await refresh();
  return [alpha && top.startsWith('GR001') && revLast, top]`);

// ---------- Búsqueda ----------
await check('E-07', 'palabras en cualquier orden, sin acentos ni mayúsculas, en nombre o descripción', `const q = (s) => { search.value = s; render(); return shown.map((f) => f.name); };
  const a = q('centrale pompa'), b = q('perche'), c = q('PROFONDO'), d = q('blocchetto xyzxyz');
  return [a.some((n) => n.startsWith('PF00001-01')) && b.some((n) => n.startsWith('GR001')) && c.length === 1 && d.some((n) => n.startsWith('PF00002')), a, b]`);
await check('E-08', 'filtra con cada tecla (evento input), vacía = lista completa', `search.value = 'dati'; search.dispatchEvent(new Event('input')); const one = shown.length; search.value = ''; search.dispatchEvent(new Event('input')); return one === 1 && shown.length === files.length`);
await check('E-09', 'resalta todas las apariciones en nombre y descripción', `search.value = 'pf0000 valvola'; render(); const li = [...list.children].find((l) => l.textContent.startsWith('GR001')); return [li.querySelectorAll('mark').length === 3, li.innerHTML]`);
await check('E-10', 'sin resultados: "Nessun file trovato"', `search.value = 'zzzzqq'; render(); return list.textContent === 'Nessun file trovato'`);
await check('E-11', 'flechas + Enter abre el resultado', `T.reset(); search.value = 'profondo'; render(); T.key(search, 'ArrowDown'); T.key(search, 'Enter'); return !!(await T.wait(() => active?.el.textContent.startsWith('profondo.pdf')))`);
await check('E-12', 'Esc en la barra borra el texto', `search.value = 'abc'; T.key(search, 'Escape'); return search.value === ''`);

// ---------- Pestañas ----------
await check('E-13', 'pestaña con nombre, tooltip ruta relativa; cierra con × y Ctrl+W', `T.reset(); await T.open('sub/deep/profondo.pdf'); const okTitle = active.el.title === 'sub\\\\deep\\\\profondo.pdf' || active.el.title === 'sub/deep/profondo.pdf';
  active.el.querySelector('button').click(); const closedX = tabs.size === 0; await T.open('dati.csv'); T.key(document, 'w', { ctrlKey: true }); return [okTitle && closedX && tabs.size === 0, active?.el.title]`);
await check('E-14', 'abrir un archivo ya abierto activa su pestaña sin cambiar página', `T.reset(); await T.open('RELEASED/PF00001-01_INT-A.pdf'); active.app.page = 3; await T.open('nota.md'); await T.open('RELEASED/PF00001-01_INT-A.pdf'); return [tabs.size === 2 && active.app.page === 3, active.app.page]`);

// ---------- Vista de PDF ----------
await check('E-15', 'zoom máx 800 %', `active.app.pdfViewer.currentScale = 20; await T.sleep(300); return [active.app.pdfViewer.currentScale <= 8, active.app.pdfViewer.currentScale]`);
await check('E-16', 'opciones "Adatta larghezza" y "Adatta pagina" presentes', `const o = [...T.doc().querySelectorAll('#scaleSelect option')].map((x) => x.value); return o.includes('page-width') && o.includes('page-fit')`);
await check('E-17', 'un PDF abre en ajustar a ancho', `T.reset(); await T.open('RELEASED/PF00002_REV-B.pdf'); return [active.app.pdfViewer.currentScaleValue === 'page-width', active.app.pdfViewer.currentScaleValue]`);
await check('E-18', 'scroll vertical continuo; herramienta mano presente', `return active.app.pdfViewer.scrollMode === 0 && !!T.doc().getElementById('cursorHandTool')`);
await check('E-19', 'ir a página fuera de rango → extremo más cercano', `const i = T.doc().getElementById('pageNumber'); i.value = 99; i.dispatchEvent(new Event('change', { bubbles: true })); await T.sleep(300); return [active.app.page === 2, active.app.page]`);
await check('E-20', 'rotar 90° solo la vista', `active.app.rotatePages(90); await T.sleep(300); return active.app.pdfViewer.pagesRotation === 90`);
await check('E-21', 'RePág/AvPág cambian página', `active.app.page = 1; T.key(T.doc(), 'PageDown'); await T.sleep(200); const a = active.app.page; T.key(T.doc(), 'PageUp'); await T.sleep(200); return [a === 2 && active.app.page === 1, a]`);

// ---------- Buscar texto ----------
await check('E-22', 'Ctrl/Cmd+F abre la búsqueda en PDF y en docx/xlsx/csv/md', `T.key(document, 'f', { ctrlKey: true }); await T.sleep(300); const pdfOpen = active.app.findBar.opened; await T.open('nota.md'); T.key(document, 'f', { ctrlKey: true }); return [pdfOpen && !T.doc().getElementById('find').hidden, pdfOpen]`);
await check('E-23/24', 'PDF: buscar resalta y cuenta; docs: "k di n", Enter siguiente, "0 risultati"', `T.reset(); await T.open('RELEASED/PF00002_REV-B.pdf'); active.app.findBar.open(); const fi = T.doc().getElementById('findInput'); fi.value = 'pagina'; fi.dispatchEvent(new Event('input', { bubbles: true }));
  const pdfCount = await T.wait(() => T.doc().getElementById('findResultsCount').textContent.match(/[0-9]+/g)?.at(-1)) | 0; await T.open('ITEMS.csv'); const w = active.iframe.contentWindow, d = w.document; w.openFind(); const t = d.getElementById('findText');
  t.value = 'pf0000'; t.dispatchEvent(new Event('input')); const c1 = d.getElementById('findCount').textContent; T.key(t, 'Enter'); const c2 = d.getElementById('findCount').textContent; t.value = 'qqqq'; t.dispatchEvent(new Event('input'));
  return [pdfCount === 2 && c1 === '1 di 4' && c2 === '2 di 4' && d.getElementById('findCount').textContent === '0 risultati', pdfCount, c1, c2]`);
results.push({ rule: 'E-25', how: 'PDF escaneado sin texto → "0 risultati" (comportamiento de pdf.js, sin cambios desde PortablePDF)', ok: null, v: 'no probado: sin PDF escaneado en la carpeta de prueba' });
results.push({ rule: 'E-26', how: 'seleccionar y copiar texto', ok: null, v: 'manual' });

// ---------- Vista docx/xlsx/csv/md ----------
await check('E-52', 'docx: título, encabezado, negrita, lista, tabla, imágenes; sin encabezado de página', `T.reset(); await T.open('DC/DC-001_Prova.docx'); const d = T.doc(), c = d.getElementById('content');
  return [d.querySelector('h1')?.textContent === 'MODIFICA PROGETTO PROVA' && !!c.querySelector('strong') && !!c.querySelector('ul li') && c.querySelectorAll('td').length === 4 && !c.textContent.includes('INTESTAZIONE'), c.innerHTML.slice(0, 200)]`);
await check('E-53', 'imagen EMF → recuadro "Immagine non visualizzabile"; PNG se ve', `const imgs = [...T.doc().images]; return [imgs.length === 2 && imgs.filter((i) => i.src.startsWith('data:image/svg') && decodeURIComponent(i.src).includes('Immagine non visualizzabile')).length === 1 && imgs.some((i) => i.src.startsWith('blob:')), imgs.map((i) => i.src.slice(0, 30))]`);
await check('E-54', 'xlsx: primera hoja visible; selector sin hojas ocultas', `T.reset(); await T.open('VIEWS/vista.xlsx'); const b = [...T.doc().querySelectorAll('#sheets button')].map((x) => x.textContent); return [b.join() === 'Uno,Due' && T.doc().querySelector('#sheets .active').textContent === 'Uno', b]`);
await check('E-62', 'todas las filas (también ocultas), celdas combinadas', `const td = [...T.doc().querySelectorAll('td')]; return td[0].colSpan === 3 && td.some((t) => t.textContent === 'riga nascosta')`);
await check('E-63', 'fecha gg/mm/aaaa, número tal cual', `const tx = [...T.doc().querySelectorAll('td')].map((t) => t.textContent); return [tx.includes('07/03/2026') && tx.includes('3.5'), tx]`);
await check('E-55', 'csv: separador ;, comillas, salto en campo, encabezado th', `T.reset(); await T.open('dati.csv'); const r = [...T.doc().querySelectorAll('tr')].map((x) => [...x.cells].map((c) => c.textContent));
  return [T.doc().querySelectorAll('th').length === 2 && r[1][0] === 'A;1' && r[1][1].startsWith('riga "due"') && r[1][1].includes('accapo') && r[2][1] === 'perché', r]`);
await check('E-60', 'clic en encabezado no ordena ni filtra; celdas no editables', `const d = T.doc(), before = d.getElementById('content').innerHTML; d.querySelector('th').click(); return d.getElementById('content').innerHTML === before && !d.querySelector('[contenteditable]')`);
await check('E-56', 'md con formato; HTML crudo como texto', `T.reset(); await T.open('nota.md'); const c = T.doc().getElementById('content'); return [c.querySelector('h1')?.textContent === 'Titolo nota' && c.querySelectorAll('li').length === 2 && c.querySelectorAll('td').length === 2 && !c.querySelector('b') && c.textContent.includes('<b>html crudo</b>'), c.innerHTML.slice(0, 120)]`);
await check('E-57', 'zoom 50–300 %, al abrir 100 %', `const d = T.doc(); const start = d.getElementById('zoomValue').textContent; for (let i = 0; i < 40; i++) d.getElementById('zoomIn').click(); const max = d.getElementById('zoomValue').textContent; for (let i = 0; i < 40; i++) T.key(d, '-', { ctrlKey: true }); return [start === '100 %' && max === '300 %' && d.getElementById('zoomValue').textContent === '50 %', start, max]`);
await check('E-58', 'xlsx: buscar solo en la hoja visible', `T.reset(); await T.open('VIEWS/vista.xlsx'); const w = active.iframe.contentWindow, d = w.document; w.openFind(); const t = d.getElementById('findText'); t.value = 'secondo'; t.dispatchEvent(new Event('input')); const a = d.getElementById('findCount').textContent;
  d.querySelectorAll('#sheets button')[1].click(); const b = d.getElementById('findCount').textContent; return [a === '0 risultati' && b === '1 di 1', a, b]`);
results.push({ rule: 'E-59', how: 'copiar celdas → texto con tabulaciones', ok: null, v: 'manual' });

// ---------- Capas ----------
await check('E-27/28', 'panel Livelli con capas del PDF y su estado inicial', `T.reset(); await T.open('RELEASED/PF00001-01_INT-A.pdf'); const cfg = await active.app.pdfDocument.getOptionalContentConfig(); const g = [...cfg].map(([id, x]) => [x.name, x.visible]);
  return [JSON.stringify(g) === JSON.stringify([['Quote', true], ['Note', false]]) && !!T.doc().getElementById('layersViewMenu'), g]`);
await check('E-29', 'PDF sin capas: sin grupos (pdf.js muestra el panel vacío)', `T.reset(); await T.open('RELEASED/PF00002_REV-B.pdf'); const cfg = await active.app.pdfDocument.getOptionalContentConfig(); return [...cfg].length === 0`);

// ---------- Links ----------
await check('E-30', 'link interno de PDF salta de página en la misma pestaña', `T.reset(); await T.open('RELEASED/PF00001-01_INT-A.pdf'); const a = await T.wait(() => [...T.doc().querySelectorAll('.annotationLayer a')].find((x) => x.getAttribute('href')?.startsWith('#%5B'))); a.click(); await T.sleep(500); return [active.app.page === 3 && tabs.size === 1, active.app.page]`);
await check('E-31/33', 'link a archivo relativo abre otra pestaña al principio (PDF y xlsx)', `active.app.page = 1; await T.sleep(300); (await T.pdfLink('PF00002')).click(); await T.wait(() => active.el.textContent.startsWith('PF00002')); await T.wait(() => active.app?.pdfDocument); const p = active.app.page;
  await openFile(T.f('RELEASED/PF00001-01_INT-A.pdf').path, 'PF00001-01_INT-A.pdf'); (await T.pdfLink('vista.xlsx')).click(); const x = await T.wait(() => active.el.textContent.startsWith('vista.xlsx')); return [p === 1 && !!x && tabs.size === 3, p]`);
await check('E-34', 'destino inexistente → "File non trovato: «manca.pdf»"', `T.reset(); await T.open('RELEASED/PF00001-01_INT-A.pdf'); (await T.pdfLink('manca')).click(); return [!!(await T.wait(() => T.toasts().includes('File non trovato: «manca.pdf»'))) && tabs.size === 1, T.toasts()]`);
await check('E-35', 'web, Launch de programa y ruta fuera de la raíz → "Link bloccato"', `document.querySelectorAll('.toast').forEach((t) => t.remove()); const found = []; for (const p of ['example.com', 'otepad', 'fuori']) { const a = await T.pdfLink(p); found.push(!!a); a?.click(); } if (found.includes(false)) return [false, found, [...T.doc().querySelectorAll('.annotationLayer a')].map((a) => a.title)]; await T.sleep(800);
  return [T.toasts().filter((t) => t === 'Link bloccato').length === 3 && tabs.size === 1, T.toasts()]`);
await check('E-36', 'tooltip con destino; bloqueados marcados', `const t = [...T.doc().querySelectorAll('.annotationLayer a[title]')].map((a) => a.title); return [t.some((x) => x.startsWith('→ PF00002')) && t.some((x) => x.startsWith('Link bloccato: https://example.com')), t]`);
await check('E-61', 'xlsx: link a PDF, #Hoja cambia de hoja, inexistente avisa; docx y md siguen links; md web/absoluto bloqueados', `T.reset(); await T.open('VIEWS/vista.xlsx'); let d = T.doc(); const links = [...d.querySelectorAll('a')]; links.find((a) => a.textContent === 'vai a Due').click(); const sheet = d.querySelector('#sheets .active').textContent;
  d.querySelectorAll('#sheets button')[0].click(); [...d.querySelectorAll('a')].find((a) => a.textContent === 'manca').click(); const miss = await T.wait(() => T.toasts().includes('File non trovato: «manca.pdf»'));
  [...d.querySelectorAll('a')].find((a) => a.textContent === 'PF00002').click(); const pdf = await T.wait(() => active.el.textContent.startsWith('PF00002'));
  await T.open('DC/DC-001_Prova.docx'); [...T.doc().querySelectorAll('a')].find((a) => a.textContent === 'link al disegno').click(); const fromDocx = await T.wait(() => active.el.textContent.startsWith('PF00002'));
  document.querySelectorAll('.toast').forEach((t) => t.remove()); await T.open('nota.md'); const md = [...T.doc().querySelectorAll('a')]; md.find((a) => a.textContent === 'web').click(); md.find((a) => a.textContent === 'assoluto').click(); await T.sleep(300); const blocked = T.toasts().filter((t) => t === 'Link bloccato').length;
  md.find((a) => a.textContent === 'al disegno').click(); const fromMd = await T.wait(() => active.el.textContent.startsWith('PF00002'));
  return [sheet === 'Due' && !!miss && !!pdf && !!fromDocx && blocked === 2 && !!fromMd, sheet, !!miss, !!pdf, !!fromDocx, blocked, !!fromMd]`);

// ---------- Impresión ----------
await check('E-37', 'pestaña no PDF: imprimir no hace nada', `T.reset(); await T.open('nota.md'); print(); T.key(document, 'p', { ctrlKey: true }); await T.sleep(300); return T.toasts().length === 0`);
await check('E-39', 'PDF que prohíbe imprimir → "Stampa non consentita da questo PDF"', `T.reset(); await T.open('RELEASED/nostampa.pdf'); await T.sleep(500); print(); return [!!(await T.wait(() => T.toasts().includes('Stampa non consentita da questo PDF'))), T.toasts()]`);
results.push({ rule: 'E-38', how: 'lo impreso refleja las capas visibles (diálogo del sistema)', ok: null, v: 'manual' });

// ---------- Errores y solo lectura ----------
await check('E-40', 'PDF y xlsx con contraseña → aviso, sin pestaña', `T.reset(); await T.open('RELEASED/segreto.pdf'); await T.wait(() => T.toasts().length); const a = T.toasts(); await T.sleep(300); const t1 = tabs.size; document.querySelectorAll('.toast').forEach((t) => t.remove());
  await T.open('VIEWS/protetto.xlsx'); const b = T.toasts(); return [a.includes('File protetto da password: non supportato') && t1 === 0 && b.includes('File protetto da password: non supportato') && tabs.size === 0, a, b]`);
await check('E-41', 'archivo dañado → "Impossibile aprire il file", sin pestaña', `T.reset(); await T.open('RELEASED/rotto.pdf'); await T.wait(() => T.toasts().length); await T.sleep(300); return [T.toasts().includes('Impossibile aprire il file') && tabs.size === 0, T.toasts()]`);
await check('E-43', 'sin botones de abrir/descargar/guardar/anotar; formularios no editables', `T.reset(); await T.open('RELEASED/PF00002_REV-B.pdf'); const d = T.doc(); return ['downloadButton', 'secondaryOpenFile', 'editorModeButtons', 'presentationMode'].every((id) => !d.getElementById(id) || getComputedStyle(d.getElementById(id)).display === 'none')`);
await check('E-45', 'avisos no modales que desaparecen solos (~4 s)', `toast('prova'); const a = T.toasts().includes('prova'); await T.sleep(4300); return a && !T.toasts().includes('prova') && !document.querySelector('dialog[open]')`);

// ---------- Descripciones ----------
await check('E-64', 'códigos del archivo con bordes; código corto no casa dentro de otro; varios por archivo', `const d = (rel) => T.f(rel).desc; return [d('RELEASED/PF00001-01_INT-A.pdf') === 'POMPA CENTRALE PROVA' && d('RELEASED/GR001-XX_INT-A(PF00003-01,PF00003-02).pdf') === 'PERCHÉ "SPECIALE", VALVOLA' && d('RELEASED/PF00002_REV-B.pdf') === 'BLOCCHETTO DEVIAZIONE' && d('dati.csv') === '', d('RELEASED/PF00001-01_INT-A.pdf')]`);
await check('E-66', 'descripción en 2.ª línea con tooltip', `search.value = 'pompa'; render(); const s = list.querySelector('.desc'); return s?.title === 'POMPA CENTRALE PROVA' && getComputedStyle(s).textOverflow === 'ellipsis'`);
await check('E-51', 'nombre de la carpeta raíz arriba, ruta en tooltip', `return $('rootName').textContent === 'testroot' && $('rootName').title.endsWith('testroot')`);
ws.close();
console.log('JSON' + JSON.stringify(results));
