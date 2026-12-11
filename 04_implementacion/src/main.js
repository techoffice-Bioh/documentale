const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

// D-12: raíz elegida y recordada, en Windows y macOS.
const CONFIG = path.join(app.getPath('userData'), 'config.json');
const SUPPORTED = /\.(pdf|docx|xlsx|csv|md)$/i;

// E-46, E-49: la recordada si existe; si no existe, se avisa con su ruta.
const saved = fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')).root : null;
let ROOT = saved && fs.existsSync(saved) ? saved : null;
const missing = saved && !ROOT ? saved : null;

// E-46, E-47, E-48
async function chooseRoot(win) {
  const r = await dialog.showOpenDialog(win, {
    title: 'Scegli la cartella', message: 'Scegli la cartella', properties: ['openDirectory'],
  });
  if (r.canceled) return null;
  ROOT = r.filePaths[0];
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify({ root: ROOT }));
  return ROOT;
}

const isHidden = (rel) => rel.split(/[\\/]/).some((s) => s.startsWith('.') || s.endsWith('.app'));

// E-02..E-05: recursivo; rev = está dentro de una carpeta REV (E-03). El orden lo pone el shell (E-06).
function listFiles(includeRev) {
  if (!ROOT) return [];
  return fs.readdirSync(ROOT, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && SUPPORTED.test(e.name) && !e.name.startsWith('~$'))
    .map((e) => {
      const dir = path.relative(ROOT, e.parentPath).split(path.sep).join('/');
      return { name: e.name, dir, path: path.join(e.parentPath, e.name), rev: dir.split('/').some((s) => s.toLowerCase() === 'rev') };
    })
    .filter((f) => !isHidden(path.join(f.dir, f.name)) && (includeRev || !f.rev));
}

// E-31..E-35: ruta relativa a la carpeta del archivo de origen; debe quedar dentro de la raíz.
function resolveLink(from, target) {
  const file = path.resolve(path.dirname(from), decodeURIComponent(target.split('#')[0]));
  const rel = path.relative(ROOT, file);
  if (rel.startsWith('..') || path.isAbsolute(rel) || !SUPPORTED.test(file)) return { blocked: true };
  return fs.existsSync(file) ? { path: file } : { missing: path.basename(file) };
}

// E-14: misma clave = mismo archivo. E-40, D-16: docx/xlsx con contraseña = contenedor OLE.
function readFile(file) {
  if (!fs.existsSync(file)) return null;
  const data = fs.readFileSync(file);
  return { key: fs.realpathSync(file).toLowerCase(), data, locked: data.length > 3 && data.readUInt32BE(0) === 0xd0cf11e0 };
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

  ipcMain.handle('info', () => ({ root: ROOT, missing }));
  ipcMain.handle('chooseRoot', (e) => chooseRoot(BrowserWindow.fromWebContents(e.sender)));
  ipcMain.handle('list', (_, includeRev) => listFiles(includeRev));
  ipcMain.handle('read', (_, file) => readFile(file));
  ipcMain.handle('resolveLink', (_, from, target) => resolveLink(from, target));

  // Sin menú en Windows (Ctrl+W, F5, Ctrl+R son de la app); en mac hace falta para copiar.
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);

  const win = new BrowserWindow({
    width: 1400, height: 900, title: 'PortableDocs',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-frame-navigate', (e) => { if (!e.url.startsWith('app://')) e.preventDefault(); });
  win.loadURL('app://app/shell/index.html');
});

app.on('window-all-closed', () => app.quit());
