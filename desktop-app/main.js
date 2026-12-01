'use strict';
/* K.A.D – aplicație desktop: fereastră proprie peste https://kad-system.ro */
const { app, BrowserWindow, Menu, shell, session, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const HOST = 'kad-system.ro';
const START_URL = 'https://' + HOST + '/login.html';
const APP_ID = 'ro.kad-system.kad';
const ICON = path.join(__dirname, 'build', 'icon.png');

app.setAppUserModelId(APP_ID);
if (!app.requestSingleInstanceLock()) { app.quit(); }

let mainWin = null;
const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');

function isKad(u) {
  try { const h = new URL(u).hostname; return h === HOST || h.endsWith('.' + HOST); } catch (_) { return false; }
}
function openOutside(u) {
  try { const p = new URL(u).protocol; if (p === 'https:' || p === 'http:' || p === 'mailto:') shell.openExternal(u); } catch (_) {}
}

function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    const ok = screen.getAllDisplays().some(d => {
      const a = d.workArea;
      return s.x >= a.x - 50 && s.y >= a.y - 50 && s.x < a.x + a.width - 100 && s.y < a.y + a.height - 100;
    });
    return ok ? s : { width: s.width, height: s.height, maximized: s.maximized };
  } catch (_) { return { width: 1400, height: 900, maximized: true }; }
}
function saveState(win) {
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(stateFile(), JSON.stringify({ x: b.x, y: b.y, width: b.width, height: b.height, maximized: win.isMaximized() }));
  } catch (_) {}
}

function contextMenu(win, p) {
  const t = [];
  if (p.misspelledWord && p.dictionarySuggestions.length) {
    p.dictionarySuggestions.slice(0, 5).forEach(s => t.push({ label: s, click: () => win.webContents.replaceMisspelling(s) }));
    t.push({ type: 'separator' });
  }
  if (p.isEditable) {
    t.push({ label: 'Anulează', role: 'undo', enabled: p.editFlags.canUndo });
    t.push({ type: 'separator' });
    t.push({ label: 'Decupează', role: 'cut', enabled: p.editFlags.canCut });
    t.push({ label: 'Copiază', role: 'copy', enabled: p.editFlags.canCopy });
    t.push({ label: 'Lipește', role: 'paste', enabled: p.editFlags.canPaste });
    t.push({ label: 'Selectează tot', role: 'selectAll' });
  } else if (p.selectionText && p.selectionText.trim()) {
    t.push({ label: 'Copiază', role: 'copy' });
  }
  if (p.linkURL) {
    if (t.length) t.push({ type: 'separator' });
    t.push({ label: 'Copiază linkul', click: () => require('electron').clipboard.writeText(p.linkURL) });
    if (!isKad(p.linkURL)) t.push({ label: 'Deschide în browser', click: () => openOutside(p.linkURL) });
  }
  if (t.length) t.push({ type: 'separator' });
  t.push({ label: 'Înapoi', enabled: win.webContents.navigationHistory.canGoBack(), click: () => win.webContents.navigationHistory.goBack() });
  t.push({ label: 'Înainte', enabled: win.webContents.navigationHistory.canGoForward(), click: () => win.webContents.navigationHistory.goForward() });
  t.push({ label: 'Reîncarcă pagina', click: () => win.webContents.reload() });
  t.push({ label: 'Tipărește…', click: () => win.webContents.print() });
  Menu.buildFromTemplate(t).popup({ window: win });
}

function keys(win, e, input) {
  if (input.type !== 'keyDown') return;
  const c = input.control || input.meta, k = input.key;
  const wc = win.webContents;
  if (k === 'F5' || (c && k.toLowerCase() === 'r')) { e.preventDefault(); if ((k === 'F5' && c) || (c && input.shift)) wc.reloadIgnoringCache(); else wc.reload(); }
  else if (k === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  else if (k === 'Escape' && win.isFullScreen()) { win.setFullScreen(false); }
  else if (c && (k === '=' || k === '+')) { e.preventDefault(); wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 5)); }
  else if (c && k === '-') { e.preventDefault(); wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -4)); }
  else if (c && k === '0') { e.preventDefault(); wc.setZoomLevel(0); }
  else if (input.alt && k === 'ArrowLeft') { e.preventDefault(); if (wc.navigationHistory.canGoBack()) wc.navigationHistory.goBack(); }
  else if (input.alt && k === 'ArrowRight') { e.preventDefault(); if (wc.navigationHistory.canGoForward()) wc.navigationHistory.goForward(); }
  else if (c && input.shift && k.toLowerCase() === 'i') { e.preventDefault(); wc.toggleDevTools(); }
}

function wire(win) {
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => {
    if (isKad(url)) {
      return { action: 'allow', overrideBrowserWindowOptions: { icon: ICON, autoHideMenuBar: true, backgroundColor: '#0f2033', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true } } };
    }
    if (url === 'about:blank') return { action: 'allow' };
    openOutside(url);
    return { action: 'deny' };
  });
  wc.on('did-create-window', child => { child.setMenu(null); wire(child); });
  wc.on('will-navigate', (e, url) => {
    if (url.startsWith('file:') && url.includes('offline.html')) return;
    if (!isKad(url)) { e.preventDefault(); openOutside(url); }
  });
  wc.on('did-fail-load', (_e, code, _desc, url, isMain) => {
    if (!isMain || code === -3) return; /* -3 = navigare anulată */
    win.loadFile(path.join(__dirname, 'offline.html'), { query: { u: url && isKad(url) ? url : START_URL } });
  });
  wc.on('context-menu', (_e, p) => contextMenu(win, p));
  wc.on('before-input-event', (e, input) => keys(win, e, input));
  wc.on('page-title-updated', (e, title) => { e.preventDefault(); win.setTitle(!title || /^K\.A\.D/.test(title) ? (title || 'K.A.D') : 'K.A.D – ' + title); });
}

function createWindow() {
  const st = loadState();
  mainWin = new BrowserWindow({
    x: st.x, y: st.y, width: st.width || 1400, height: st.height || 900,
    minWidth: 360, minHeight: 400,
    title: 'K.A.D', icon: ICON, show: false,
    backgroundColor: '#0f2033', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true }
  });
  mainWin.setMenu(null);
  wire(mainWin);
  mainWin.once('ready-to-show', () => { if (st.maximized) mainWin.maximize(); mainWin.show(); });
  ['resize', 'move', 'close'].forEach(ev => mainWin.on(ev, () => saveState(mainWin)));
  mainWin.on('closed', () => { mainWin = null; });
  mainWin.loadURL(START_URL);
}

app.on('second-instance', () => {
  if (!mainWin) return;
  if (mainWin.isMinimized()) mainWin.restore();
  mainWin.focus();
});

app.whenReady().then(() => {
  const ses = session.defaultSession;
  ses.setUserAgent(ses.getUserAgent().replace(/\s*Electron\/\S+/, '').replace(/\s*kad-desktop\/\S+/i, '').replace(/\s*K\.A\.D\/\S+/, '') + ' KAD-Desktop/' + app.getVersion());
  try { ses.setSpellCheckerLanguages(['ro', 'en-US']); } catch (_) {}
  const okPerm = new Set(['notifications', 'clipboard-read', 'clipboard-sanitized-write', 'media', 'fullscreen', 'pointerLock']);
  ses.setPermissionRequestHandler((wc, perm, cb) => cb(isKad(wc.getURL()) && okPerm.has(perm)));
  ses.setPermissionCheckHandler((wc, perm) => !!wc && isKad(wc.getURL()) && okPerm.has(perm));
  createWindow();
});

app.on('window-all-closed', () => app.quit());
