const $ = (id) => document.getElementById(id);
const search = $('search'), showRev = $('showRev'), list = $('list'), tabsBar = $('tabs'), viewers = $('viewers');

let files = [], shown = [], sel = 0, root = null;
const tabs = new Map(); // clave (ruta real en minúsculas) -> pestaña
let active = null;

// Opciones del visor pdf.js (D-02).
const VIEWER_OPTIONS = {
  defaultUrl: '', disablePreferences: true, disableHistory: true, localeProperties: { lang: 'it' },
  annotationEditorMode: -1, annotationMode: 1, enableScripting: false, enablePermissions: true,
  enableAutoLinking: false, printResolution: 300, defaultZoomValue: 'page-width', sidebarViewOnLoad: 0,
  viewOnLoad: 1, // INITIAL: no restaurar página/zoom/rotación de sesiones anteriores (R-10)
};
const MAX_SCALE = 8, LINK = 2;

// ---------- Avisos (E-45) ----------
function toast(msg, ms = 4000) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('toasts').append(el);
  if (ms) setTimeout(() => el.remove(), ms);
}

// ---------- Lista y búsqueda (E-02..E-12, E-64..E-66) ----------
const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); // E-07: sin mayúsculas ni acentos

// E-65: registro de códigos = ITEMS.csv de la raíz (code, description).
async function readItems() {
  const file = root && await disk.read(`${root}/ITEMS.csv`);
  const rows = file ? parseCsv(new TextDecoder().decode(file.data)) : [];
  const code = rows[0]?.indexOf('code'), desc = rows[0]?.indexOf('description');
  if (!rows.length || code < 0 || desc < 0) return [];
  return rows.slice(1).filter((r) => r[desc]?.trim())
    .map((r) => ({ desc: r[desc], re: new RegExp(`(?<![A-Za-z0-9-])${r[code].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9-])`, 'i') }));
}

async function refresh() {
  const [found, items] = await Promise.all([disk.list(showRev.checked), readItems()]);
  for (const f of found) { // E-64: códigos del archivo = códigos del registro presentes en su nombre
    const stem = f.name.replace(/\.[^.]+$/, '');
    f.desc = [...new Set(items.filter((it) => it.re.test(stem)).map((it) => it.desc))].join(' · ');
    f.hay = fold(`${f.name}\n${f.desc}`);
  }
  files = found;
  render();
}

// E-09: resalta todas las apariciones de cada palabra, sin mayúsculas ni acentos.
function highlighted(text, words) {
  let folded = '';
  const at = [], on = new Array(text.length).fill(false);
  for (let i = 0; i < text.length; i++) for (const ch of fold(text[i])) { folded += ch; at.push(i); }
  for (const w of words) {
    for (let i = folded.indexOf(w); i >= 0; i = folded.indexOf(w, i + 1)) on.fill(true, at[i], at[i + w.length - 1] + 1);
  }
  const out = [];
  for (let i = 0; i < text.length;) {
    let j = i;
    while (j < text.length && on[j] === on[i]) j++;
    if (on[i]) {
      const mark = document.createElement('mark');
      mark.textContent = text.slice(i, j);
      out.push(mark);
    } else out.push(text.slice(i, j));
    i = j;
  }
  return out;
}

function render() {
  const words = [...new Set(fold(search.value).split(/\s+/).filter(Boolean))];
  const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  shown = files.map((f) => ({ f, n: words.filter((w) => f.hay.includes(w)).length })) // E-06, E-07
    .filter((x) => !words.length || x.n)
    .sort((a, b) => a.f.rev - b.f.rev || b.n - a.n || byName(a.f, b.f))
    .map((x) => x.f);
  sel = Math.min(sel, Math.max(shown.length - 1, 0));
  list.replaceChildren(...shown.map((f, i) => {
    const li = document.createElement('li');
    li.append(...highlighted(f.name, words));
    if (f.dir) {
      const dir = document.createElement('span');
      dir.className = 'dir';
      dir.textContent = f.dir;
      li.append(dir);
    }
    if (f.desc) { // E-66
      const desc = document.createElement('span');
      desc.className = 'desc';
      desc.title = f.desc;
      desc.append(...highlighted(f.desc, words));
      li.append(desc);
    }
    li.classList.toggle('sel', i === sel);
    li.onclick = () => openFile(f.path, f.name);
    return li;
  }));
  if (!shown.length) list.innerHTML = `<li class="empty">${root ? 'Nessun file trovato' : 'Nessuna cartella selezionata'}</li>`;
}

function moveSel(d) {
  if (!shown.length) return;
  sel = (sel + d + shown.length) % shown.length;
  render();
  list.children[sel].scrollIntoView({ block: 'nearest' });
}

search.addEventListener('input', () => { sel = 0; render(); });
search.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') moveSel(1);
  else if (e.key === 'ArrowUp') moveSel(-1);
  else if (e.key === 'Enter' && shown[sel]) openFile(shown[sel].path, shown[sel].name);
  else if (e.key === 'Escape') { search.value = ''; render(); }
  else return;
  e.preventDefault();
});
showRev.addEventListener('change', refresh);
$('refresh').addEventListener('click', refresh);

// ---------- Pestañas (E-13, E-14) ----------
function activate(tab) {
  active = tab;
  for (const t of tabs.values()) {
    t.el.classList.toggle('active', t === tab);
    t.iframe.classList.toggle('active', t === tab);
  }
}

function closeTab(tab) {
  if (!tab) return;
  tab.el.remove();
  tab.iframe.remove();
  tabs.delete(tab.key);
  activate([...tabs.values()].at(-1) ?? null);
}

async function openFile(path, name) {
  const file = await disk.read(path);
  if (!file) return toast(`File non trovato: «${name}»`);
  if (file.locked) return toast('File protetto da password: non supportato'); // E-40
  if (tabs.has(file.key)) return activate(tabs.get(file.key));

  const tab = { key: file.key, path, printAllowed: true };
  tab.el = document.createElement('div');
  tab.el.className = 'tab';
  tab.el.title = path.slice(root.length + 1); // E-13: ruta relativa a la raíz
  tab.el.innerHTML = '<span></span><button title="Chiudi">×</button>';
  tab.el.firstChild.textContent = name;
  tab.el.onclick = () => activate(tab);
  tab.el.lastChild.onclick = (e) => { e.stopPropagation(); closeTab(tab); };
  tab.iframe = document.createElement('iframe');
  tabs.set(tab.key, tab);
  tabsBar.append(tab.el);
  viewers.append(tab.iframe);
  activate(tab);

  const ext = name.split('.').pop().toLowerCase();
  if (ext !== 'pdf') return openDoc(tab, ext, file.data);
  const w = await loadViewer(tab.iframe);
  const app = tab.app = w.PDFViewerApplication;
  await app.initializedPromise;
  tab.find = () => app.findBar.open();
  hookViewer(tab, w, app);
  app.passwordPrompt.open = () => { closeTab(tab); toast('File protetto da password: non supportato'); };
  app.open({ data: new w.Uint8Array(file.data), filename: name })
    .catch(() => { closeTab(tab); toast('Impossibile aprire il file'); });
}

// D-14: docx, xlsx, csv, md en doc.html. Bytes creados en el marco (otro "realm") para que las librerías los reconozcan.
async function openDoc(tab, ext, data) {
  await new Promise((resolve) => { tab.iframe.onload = resolve; tab.iframe.src = 'app://app/shell/doc.html'; });
  const w = tab.iframe.contentWindow;
  tab.find = () => w.openFind();
  const host = { follow: (href) => followLink(tab.path, href), external: isExternal, shortcut: onShortcut };
  w.show(ext, new w.Uint8Array(data), host).catch(() => { closeTab(tab); toast('Impossibile aprire il file'); });
}

function loadViewer(iframe) {
  return new Promise((resolve) => {
    const onLoaded = (e) => {
      if (e.detail.source !== iframe.contentWindow) return;
      document.removeEventListener('webviewerloaded', onLoaded);
      e.detail.source.PDFViewerApplicationOptions.setAll(VIEWER_OPTIONS);
      resolve(e.detail.source);
    };
    document.addEventListener('webviewerloaded', onLoaded);
    iframe.src = 'app://app/pdfjs/web/viewer.html';
  });
}

function hookViewer(tab, w, app) {
  const doc = w.document;
  const css = doc.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'app://app/shell/viewer.css';
  doc.head.append(css);
  doc.getElementById('findHighlightAll').checked = true; // E-23

  app.eventBus.on('scalechanging', ({ scale }) => { if (scale > MAX_SCALE) app.pdfViewer.currentScale = MAX_SCALE; }); // E-15
  app.eventBus.on('printingallowed', ({ isAllowed }) => { tab.printAllowed = isAllowed; }); // E-39
  app.eventBus.on('annotationlayerrendered', ({ pageNumber }) => wireLinks(tab, app, doc, pageNumber));

  const pageInput = doc.getElementById('pageNumber'); // E-19: fuera de rango -> extremo más cercano
  pageInput.addEventListener('change', () => {
    const n = Number(pageInput.value);
    if (n > app.pagesCount) pageInput.value = app.pagesCount;
    else if (n < 1) pageInput.value = 1;
  }, true);

  w.addEventListener('keydown', (e) => {
    const inInput = e.target.matches?.('input, textarea');
    if (!inInput && e.key === 'PageDown') app.pdfViewer.nextPage(); // E-21
    else if (!inInput && e.key === 'PageUp') app.pdfViewer.previousPage();
    else if (!onShortcut(e)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  for (const type of ['dragover', 'drop']) {
    w.addEventListener(type, (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, true); // E-43
  }
}

// ---------- Links (E-30..E-36, E-61) ----------
// E-31, E-35: esquema (http:, mailto:, file:, C:) o ruta absoluta (\\servidor, /Volumes) = externo.
function isExternal(url) {
  return /^([a-z][a-z0-9+.-]*:|[\\/])/i.test(url);
}

async function followLink(from, url) {
  if (isExternal(url)) return toast('Link bloccato');
  const r = await disk.resolveLink(from, url);
  if (r.blocked) toast('Link bloccato');
  else if (r.missing) toast(`File non trovato: «${r.missing}»`);
  else openFile(r.path, r.path.split(/[\\/]/).pop());
}

// Los links internos los maneja pdf.js; todo link que salga del documento pasa por aquí.
async function wireLinks(tab, app, doc, pageNumber) {
  const view = app.pdfViewer.getPageView(pageNumber - 1);
  for (const a of await view.pdfPage.getAnnotations()) {
    if (a.annotationType !== LINK || !(a.unsafeUrl || a.attachment)) continue;
    const section = view.div.querySelector(`[data-annotation-id="${a.id}"]`);
    if (!section) continue;
    const target = a.unsafeUrl && !isExternal(a.unsafeUrl) ? a.unsafeUrl : null;
    const link = doc.createElement('a');
    link.href = '#';
    link.title = target ? `→ ${target}` : `Link bloccato: ${a.unsafeUrl ?? a.attachment.filename}`;
    link.onclick = () => { if (target) followLink(tab.path, target); else toast('Link bloccato'); return false; };
    section.replaceChildren(link);
  }
}

// ---------- Atajos (E-05, E-13, E-22, E-37, E-39) ----------
function print() {
  if (!active?.app) return; // E-37: solo PDF
  if (active.printAllowed) active.app.triggerPrinting();
  else toast('Stampa non consentita da questo PDF');
}

function onShortcut(e) {
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (e.key === 'F5') refresh();
  else if (mod && k === 'w') closeTab(active);
  else if (mod && k === 'p') print();
  else if (mod && k === 'f' && active?.find) active.find();
  else return false;
  return true;
}
document.addEventListener('keydown', (e) => { if (onShortcut(e)) e.preventDefault(); });
for (const type of ['dragover', 'drop']) document.addEventListener(type, (e) => e.preventDefault());

// E-01: índice de máquinas (Indice….pdf, fuera de REV) abierto al arrancar o al cambiar de carpeta.
async function openIndex() {
  const index = files.filter((f) => !f.rev && /^indice.*\.pdf$/i.test(f.name)).sort((a, b) => a.name.localeCompare(b.name))[0];
  if (index) await openFile(index.path, index.name);
  search.focus();
}

// ---------- Carpeta raíz (E-46..E-51) ----------
function showRoot(r) {
  root = r;
  $('rootName').textContent = r ? r.split(/[\\/]/).pop() : '';
  $('rootName').title = r ?? '';
}

$('changeRoot').addEventListener('click', async () => {
  const r = await disk.chooseRoot();
  if (!r) return;
  for (const t of [...tabs.values()]) closeTab(t);
  showRoot(r);
  await refresh();
  openIndex();
});

// ---------- Arranque (E-01, E-46, E-49) ----------
disk.info().then(async (info) => {
  showRoot(info.root);
  if (info.missing) toast(`Cartella non disponibile: «${info.missing}»`);
  if (!root) showRoot(await disk.chooseRoot());
  await refresh();
  openIndex();
});
