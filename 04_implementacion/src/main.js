const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

// D-04: Windows, raíz = donde está el .exe. D-12: macOS, raíz fija del servidor; si no está montado, la elegida y recordada.
const PICK_ROOT = process.platform === 'darwin';
const MAC_ROOT = '/Volumes/raccolte/Techoffice/LAVAENDOSCOPI GANDY/Disegni procedure_Lavaendoscopi/NUOVA SB SYSTEM';
const CONFIG = path.join(app.getPath('userData'), 'config.json');

function exeDir() {
  if (!app.isPackaged) return process.cwd();
  return process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(app.getPath('exe'));
}

// E-46, E-49: la fija si existe; si no, aviso con la fija y la recordada si existe.
function macRoot() {
  if (fs.existsSync(MAC_ROOT)) return { root: MAC_ROOT, missing: null };
  const saved = fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')).root : null;
  return { root: saved && fs.existsSync(saved) ? saved : null, missing: MAC_ROOT };
}

const start = PICK_ROOT ? macRoot() : { root: exeDir(), missing: null };
let ROOT = start.root;

// E-46, E-47, E-48
async function chooseRoot(win) {
  const r = await dialog.showOpenDialog(win, {
    title: 'Scegli la cartella dei PDF', message: 'Scegli la cartella dei PDF', properties: ['openDirectory'],
  });
  if (r.canceled) return null;
  ROOT = r.filePaths[0];
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify({ root: ROOT }));
  return ROOT;
}

const isHidden = (rel) => rel.split(/[\\/]/).some((s) => s.startsWith('.') || s.endsWith('.app'));

// E-02..E-06
function listPdfs(includeSub) {
  if (!ROOT) return [];
  return fs.readdirSync(ROOT, { recursive: includeSub, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.pdf'))
    .map((e) => {
      const dir = path.relative(ROOT, e.parentPath);
      return { name: e.name, dir: dir.split(path.sep).join('/'), path: path.join(e.parentPath, e.name) };
    })
    .filter((f) => !isHidden(path.join(f.dir, f.name)))
    .sort((a, b) => (a.dir === '') !== (b.dir === '') ? (a.dir === '' ? -1 : 1)
      : a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) || a.dir.localeCompare(b.dir));
}

// E-31..E-34: solo por nombre, solo en la raíz, sin distinguir mayúsculas.
function resolveLink(name) {
  const lower = name.toLowerCase();
  const hit = fs.readdirSync(ROOT, { withFileTypes: true }).find((e) => e.isFile() && e.name.toLowerCase() === lower);
  return hit ? path.join(ROOT, hit.name) : null;
}

// E-14: misma clave = mismo archivo (Windows y macOS no distinguen mayúsculas por defecto).
function readPdf(file) {
  if (!fs.existsSync(file)) return null;
  return { key: fs.realpathSync(file).toLowerCase(), data: fs.readFileSync(file) };
}

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

app.whenReady().then(async () => {
  await session.defaultSession.clearCache(); // sin esto, tras actualizar la app se servía el shell viejo cacheado
  protocol.handle('app', (req) => net.fetch(pathToFileURL(path.join(__dirname, new URL(req.url).pathname)).href));

  // D-05 defensa extra: nada sale a la red, nada se descarga.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_, cb) => cb({ cancel: true }));
  session.defaultSession.on('will-download', (e) => e.preventDefault());

  ipcMain.handle('info', () => ({ root: ROOT, pickRoot: PICK_ROOT, missing: start.missing }));
  ipcMain.handle('chooseRoot', (e) => chooseRoot(BrowserWindow.fromWebContents(e.sender)));
  ipcMain.handle('list', (_, includeSub) => listPdfs(includeSub));
  ipcMain.handle('read', (_, file) => readPdf(file));
  ipcMain.handle('resolveLink', (_, name) => resolveLink(name));

  // Sin menú en Windows (Ctrl+W, F5, Ctrl+R son de la app); en mac hace falta para copiar.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);

  const win = new BrowserWindow({
    width: 1400, height: 900, title: 'PortablePDF',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-frame-navigate', (e) => { if (!e.url.startsWith('app://')) e.preventDefault(); });
  win.loadURL('app://app/shell/index.html');
});

app.on('window-all-closed', () => app.quit());
