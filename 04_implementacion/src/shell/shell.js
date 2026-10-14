const $ = (id) => document.getElementById(id);
const search = $('search'), includeSub = $('includeSub'), list = $('list'), tabsBar = $('tabs'), viewers = $('viewers');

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

// ---------- Lista y búsqueda (E-02..E-12) ----------
async function refresh() {
  files = await disk.list(includeSub.checked);
  render();
}

function highlighted(name, q) {
  const i = q ? name.toLowerCase().indexOf(q) : -1;
  if (i < 0) return [name];
  const mark = document.createElement('mark');
  mark.textContent = name.slice(i, i + q.length);
  return [name.slice(0, i), mark, name.slice(i + q.length)];
}

function render() {
  const q = search.value.toLowerCase();
  shown = files.filter((f) => f.name.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(shown.length - 1, 0));
  list.replaceChildren(...shown.map((f, i) => {
    const li = document.createElement('li');
    li.append(...highlighted(f.name, q));
    if (f.dir) {
      const dir = document.createElement('span');
      dir.className = 'dir';
      dir.textContent = f.dir;
      li.append(dir);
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
includeSub.addEventListener('change', refresh);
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
  const pdf = await disk.read(path);
  if (!pdf) return toast(`File non trovato: «${name}»`);
  if (tabs.has(pdf.key)) return activate(tabs.get(pdf.key));

  const tab = { key: pdf.key, printAllowed: true };
  tab.el = document.createElement('div');
  tab.el.className = 'tab';
  tab.el.title = name;
  tab.el.innerHTML = '<span></span><button title="Chiudi">×</button>';
  tab.el.firstChild.textContent = name;
  tab.el.onclick = () => activate(tab);
  tab.el.lastChild.onclick = (e) => { e.stopPropagation(); closeTab(tab); };
  tab.iframe = document.createElement('iframe');
  tabs.set(tab.key, tab);
  tabsBar.append(tab.el);
  viewers.append(tab.iframe);
  activate(tab);

  const w = await loadViewer(tab.iframe);
  const app = tab.app = w.PDFViewerApplication;
  await app.initializedPromise;
  hookViewer(tab, w, app);
  app.passwordPrompt.open = () => { closeTab(tab); toast('PDF protetto da password: non supportato'); };
  app.open({ data: new w.Uint8Array(pdf.data), filename: name })
    .catch(() => { closeTab(tab); toast('Impossibile aprire il file'); });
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
  app.eventBus.on('annotationlayerrendered', ({ pageNumber }) => wireLinks(app, doc, pageNumber));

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

// ---------- Links (E-30..E-36) ----------
// Devuelve el nombre del PDF al que apunta el link, o null si está bloqueado.
function linkTarget(url) {
  if (/^[a-z][a-z0-9+.-]+:/i.test(url) && !/^file:/i.test(url)) return null; // http, mailto, …
  let name = url.split('#')[0].split(/[\\/]/).pop();
  if (/^file:/i.test(url)) name = decodeURIComponent(name);
  return name.toLowerCase().endsWith('.pdf') ? name : null;
}

async function followLink(name) {
  const path = await disk.resolveLink(name);
  if (path) openFile(path, path.split(/[\\/]/).pop());
  else toast(`File non trovato: «${name}»`);
}

// Los links internos los maneja pdf.js; todo link que salga del documento pasa por aquí.
async function wireLinks(app, doc, pageNumber) {
  const view = app.pdfViewer.getPageView(pageNumber - 1);
  for (const a of await view.pdfPage.getAnnotations()) {
    if (a.annotationType !== LINK || !(a.unsafeUrl || a.attachment)) continue;
    const section = view.div.querySelector(`[data-annotation-id="${a.id}"]`);
    if (!section) continue;
    const target = a.unsafeUrl && linkTarget(a.unsafeUrl);
    const link = doc.createElement('a');
    link.href = '#';
    link.title = target ? `→ ${target}` : `Link bloccato: ${a.unsafeUrl ?? a.attachment.filename}`;
    link.onclick = () => { if (target) followLink(target); else toast('Link bloccato'); return false; };
    section.replaceChildren(link);
  }
}

// ---------- Atajos (E-05, E-13, E-22, E-37, E-39) ----------
function print() {
  if (!active) return;
  if (active.printAllowed) active.app.triggerPrinting();
  else toast('Stampa non consentita da questo PDF');
}

function onShortcut(e) {
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (e.key === 'F5') refresh();
  else if (mod && k === 'w') closeTab(active);
  else if (mod && k === 'p') print();
  else if (mod && k === 'f' && active?.app) active.app.findBar.open();
  else return false;
  return true;
}
document.addEventListener('keydown', (e) => { if (onShortcut(e)) e.preventDefault(); });
for (const type of ['dragover', 'drop']) document.addEventListener(type, (e) => e.preventDefault());

// ---------- Carpeta raíz en macOS (E-46..E-51) ----------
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
  refresh();
});

// ---------- Arranque (E-01, E-46, E-49) ----------
disk.info().then(async (info) => {
  showRoot(info.root);
  if (info.pickRoot) {
    $('rootName').hidden = $('changeRoot').hidden = false;
    if (info.missing) toast(`Cartella non disponibile: «${info.missing}»`);
    if (!root) showRoot(await disk.chooseRoot());
  }
  refresh();
  search.focus();
});
