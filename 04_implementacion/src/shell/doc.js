// D-14: visor de docx, xlsx, csv y md. Recibe bytes del shell; los links los resuelve el shell (host).
const $ = (id) => document.getElementById(id);
const content = $('content'), sheets = $('sheets'), findText = $('findText');
let host = null, zoom = 1, book = null, hits = [], cur = 0;

// E-53: recuadro en lugar de las imágenes EMF/WMF.
const NO_IMAGE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="60">'
  + '<rect width="420" height="60" fill="#e4e4e7" stroke="#a1a1aa"/><text x="210" y="35" font-family="sans-serif" font-size="14" '
  + 'text-anchor="middle" fill="#3f3f46">Immagine non visualizzabile — aprire in Word</text></svg>');

window.show = async (ext, data, h) => {
  host = h;
  if (ext === 'docx') await showDocx(data);
  else if (ext === 'xlsx') showXlsx(data);
  else if (ext === 'csv') content.replaceChildren(table(parseCsv(new TextDecoder().decode(data)).map((r) => r.map((v) => ({ v }))), true));
  else showMd(new TextDecoder().decode(data));
};

// E-52, E-53
async function showDocx(data) {
  // Bytes como blob, no base64: una imagen de 15 MB en base64 tardaba minutos (DC-038).
  const image = mammoth.images.imgElement(async (img) => /emf|wmf/i.test(img.contentType) ? { src: NO_IMAGE }
    : { src: URL.createObjectURL(new Blob([await img.read()], { type: img.contentType })) });
  content.className = 'text';
  const styleMap = ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => h2:fresh"]; // los DC usan "Title"
  content.innerHTML = (await mammoth.convertToHtml({ arrayBuffer: data.buffer }, { convertImage: image, styleMap })).value;
}

// E-56: el HTML dentro del md se muestra como texto.
function showMd(text) {
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  content.className = 'text';
  content.innerHTML = new marked.Marked({ renderer: { html: ({ text }) => esc(text) } }).parse(text.replace(/^﻿/, ''));
}

// E-54: solo hojas visibles, selector abajo.
function showXlsx(data) {
  book = XLSX.read(data, { type: 'array', cellDates: true });
  const names = book.SheetNames.filter((_, i) => !book.Workbook?.Sheets?.[i]?.Hidden);
  sheets.hidden = false;
  sheets.replaceChildren(...names.map((name) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => showSheet(name);
    return b;
  }));
  showSheet(names[0]);
}

// E-62, E-63: valores guardados, combinadas, fechas gg/mm/aaaa, links de celda.
function showSheet(name) {
  for (const b of sheets.children) b.classList.toggle('active', b.textContent === name);
  const ws = book.Sheets[name], rows = [];
  if (ws['!ref']) {
    const r = XLSX.utils.decode_range(ws['!ref']);
    for (let y = r.s.r; y <= r.e.r; y++) {
      const row = [];
      for (let x = r.s.c; x <= r.e.c; x++) row.push(cell(ws[XLSX.utils.encode_cell({ r: y, c: x })]));
      rows.push(row);
    }
    for (const m of ws['!merges'] ?? []) {
      const top = rows[m.s.r - r.s.r][m.s.c - r.s.c];
      top.rows = m.e.r - m.s.r + 1;
      top.cols = m.e.c - m.s.c + 1;
      for (let y = m.s.r; y <= m.e.r; y++) for (let x = m.s.c; x <= m.e.c; x++) {
        if (y !== m.s.r || x !== m.s.c) rows[y - r.s.r][x - r.s.c].skip = true;
      }
    }
  }
  content.replaceChildren(table(rows, false));
  $('page').scrollTo(0, 0);
  if (!$('find').hidden) find(0);
}

function cell(c) {
  if (!c) return { v: '' };
  const d = c.v instanceof Date ? c.v : null;
  const v = d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
    : c.t === 'e' ? c.w : String(c.v ?? '');
  return { v, link: c.l?.Target };
}

function table(rows, header) {
  const t = document.createElement('table');
  rows.forEach((row, i) => {
    const tr = t.insertRow();
    for (const c of row) {
      if (c.skip) continue;
      const td = document.createElement(header && i === 0 ? 'th' : 'td');
      if (c.rows > 1) td.rowSpan = c.rows;
      if (c.cols > 1) td.colSpan = c.cols;
      if (c.link) {
        const a = document.createElement('a');
        a.setAttribute('href', c.link);
        a.textContent = c.v || c.link;
        td.append(a);
      } else td.textContent = c.v;
      tr.append(td);
    }
  });
  return t;
}

// E-61: todo link pasa por el shell; "#Hoja!A1" cambia de hoja; marcadores de docx no hacen nada.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  e.preventDefault();
  const href = a.getAttribute('href');
  if (!href.startsWith('#')) return host.follow(href);
  const sheet = href.slice(1).split('!')[0].replace(/^'|'$/g, '');
  if (book?.Sheets[sheet]) showSheet(sheet);
});
document.addEventListener('mouseover', (e) => { // E-36
  const a = e.target.closest('a[href]');
  if (a && !a.title) a.title = host.external(a.getAttribute('href')) ? `Link bloccato: ${a.getAttribute('href')}` : `→ ${a.getAttribute('href')}`;
});

// E-57: zoom 50–300 %.
function setZoom(z) {
  zoom = Math.min(3, Math.max(0.5, Math.round(z * 10) / 10));
  content.style.zoom = zoom;
  $('zoomValue').textContent = `${Math.round(zoom * 100)} %`;
}
$('zoomIn').onclick = () => setZoom(zoom + 0.1);
$('zoomOut').onclick = () => setZoom(zoom - 0.1);
document.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(zoom + (e.deltaY < 0 ? 0.1 : -0.1)); } }, { passive: false });

// E-22..E-24: buscar en lo dibujado (en xlsx, la hoja visible: E-58).
window.openFind = () => {
  $('find').hidden = false;
  findText.focus();
  findText.select();
};

function find(step) {
  const q = findText.value.toLowerCase();
  hits = [];
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); q && n; n = walker.nextNode()) {
    const t = n.data.toLowerCase();
    for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + q.length)) {
      const r = new Range();
      r.setStart(n, i);
      r.setEnd(n, i + q.length);
      hits.push(r);
    }
  }
  cur = hits.length ? (cur + step + hits.length) % hits.length : 0;
  CSS.highlights.set('find', new Highlight(...hits));
  CSS.highlights.set('find-current', new Highlight(...hits.slice(cur, cur + 1)));
  $('findCount').textContent = hits.length ? `${cur + 1} di ${hits.length}` : (q ? '0 risultati' : '');
  hits[cur]?.startContainer.parentElement.scrollIntoView({ block: 'center', inline: 'nearest' });
}
findText.addEventListener('input', () => { cur = 0; find(0); });
findText.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') find(e.shiftKey ? -1 : 1);
  else if (e.key === 'Escape') { $('find').hidden = true; findText.value = ''; find(0); }
  else return;
  e.preventDefault();
  e.stopPropagation();
});
$('findNext').onclick = () => find(1);
$('findPrev').onclick = () => find(-1);

document.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'f') openFind();
  else if (mod && (e.key === '+' || e.key === '=')) setZoom(zoom + 0.1);
  else if (mod && e.key === '-') setZoom(zoom - 0.1);
  else if (!host?.shortcut(e)) return;
  e.preventDefault();
});
for (const type of ['dragover', 'drop']) document.addEventListener(type, (e) => e.preventDefault()); // E-43
