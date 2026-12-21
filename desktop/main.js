const { app, BrowserWindow, Tray, Menu, dialog, shell, protocol, session, nativeImage, ipcMain } = require('electron');
const path = require('path'), fs = require('fs');
const { autoUpdater } = require('electron-updater');

const APP = path.join(__dirname, 'app');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.json': 'application/json' };
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
app.setAppUserModelId('app.saifnavas.accounts');

let closeAfterLogout = null, win = null, tray = null, quitting = false, cfg = {}, cfgFile = null;
const loadCfg = () => { try { cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8')) } catch (e) { cfg = {} } };
const saveCfg = () => { try { fs.writeFileSync(cfgFile, JSON.stringify(cfg)) } catch (e) {} };
// Graphics modes (tray menu > Graphics): stable = no GPU (never flickers, default), balanced = GPU drawing but software compositing, fast = full GPU.
cfgFile = path.join(app.getPath('userData'), 'desktop.json'); loadCfg();
const GFX = cfg.gfx || 'stable';
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
if (GFX === 'stable') app.disableHardwareAcceleration();
else if (GFX === 'balanced') app.commandLine.appendSwitch('disable-gpu-compositing');
let st; const saveBounds = () => { clearTimeout(st); st = setTimeout(() => { if (!win || win.isDestroyed()) return; cfg.max = win.isMaximized(); if (!cfg.max && !win.isMinimized() && win.isVisible()) cfg.bounds = win.getBounds(); saveCfg() }, 400) };

// true when every change made on this PC has reached the cloud (waits up to 3 s)
async function pendingOk() {
  if (!win || win.isDestroyed()) return true;
  try {
    return await win.webContents.executeJavaScript("(async()=>{try{if(typeof db==='undefined'||!db)return true;return await Promise.race([db.waitForPendingWrites().then(()=>true),new Promise(r=>setTimeout(()=>r(false),3000))])}catch(e){return true}})()");
  } catch (e) { return true }
}
// true while a user is signed in to the app (the rule: log out first, then close)
async function signedIn() {
  if (!win || win.isDestroyed()) return false;
  try { return await win.webContents.executeJavaScript("(typeof fbAuth!=='undefined'&&!!(fbAuth&&fbAuth.currentUser))||!!(document.getElementById('app')&&!document.getElementById('app').classList.contains('hide'))") } catch (e) { return false }
}
function warnLogout(thenQuit) {
  const w = win && !win.isDestroyed() ? win : undefined;
  const r = dialog.showMessageBoxSync(w, { type: 'warning', buttons: ['Log out and close', 'Stay in the app'], defaultId: 0, cancelId: 1, title: 'Please log out first', message: 'You are still signed in.', detail: 'The app can be closed only after logging out.' });
  if (r === 0 && win && !win.isDestroyed()) { closeAfterLogout = thenQuit ? 'quit' : 'hide'; win.webContents.executeJavaScript("window.__snLogoutClose?window.__snLogoutClose():(typeof logout=='function'&&logout())").catch(() => {}) }
}
async function safeQuit() {
  if (await signedIn()) { showWin(); warnLogout(true); return }
  if (!(await pendingOk())) {
    const r = dialog.showMessageBoxSync(win && !win.isDestroyed() ? win : undefined, { type: 'warning', buttons: ['Keep the app open', 'Quit anyway'], defaultId: 0, cancelId: 0, title: 'Changes not synced yet', message: 'Some changes are saved on this PC but have not reached the cloud yet.', detail: 'Connect to the internet and wait a moment, or quit anyway. They stay saved here and will sync the next time the app opens with internet.' });
    if (r === 0) return;
  }
  quitting = true; app.quit();
}

function createWindow(hidden) {
  const b = cfg.bounds || { width: 1366, height: 850 };
  win = new BrowserWindow(Object.assign({}, b, {
    minWidth: 1000, minHeight: 640, show: false, backgroundColor: '#ffffff', title: 'Saif Navas Accounts',
    icon: path.join(APP, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false }
  }));
  if (cfg.max) win.maximize();
  win.loadURL('app://local/index.html');
  win.webContents.on('did-finish-load', () => { if (!closeAfterLogout) return; const a = closeAfterLogout; closeAfterLogout = null; setTimeout(async () => { if (await signedIn()) return; if (a === 'quit') { quitting = true; app.quit() } else if (win && !win.isDestroyed()) win.hide() }, 1200) });
  win.webContents.on('did-finish-load', injectBadge);
  win.once('ready-to-show', () => { if (!hidden) win.show() });
  win.on('resize', saveBounds); win.on('move', saveBounds);
  win.on('close', e => { // X: blocked with a warning while signed in; after logout it hides to the tray
    if (quitting) return;
    e.preventDefault();
    signedIn().then(si => { if (si) warnLogout(); else if (win && !win.isDestroyed()) win.hide() });
  });
  win.on('session-end', () => { quitting = true }); // Windows shutdown / restart must never be blocked
  win.webContents.on('will-prevent-unload', e => e.preventDefault()); // page-level close prompts never block reload, update or quit
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!url || url === 'about:blank') return { action: 'allow' };
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url) } });
}
const showWin = () => { if (!win || win.isDestroyed()) createWindow(false); if (win.isMinimized()) win.restore(); win.show(); win.focus() };

// ---- Microsoft Defender: a REAL scan of this app's files, done by the Defender already on the PC ----
const { execFile } = require('child_process');
let def = { state: 'idle' }, live = { first: true, n: 0 }, defBusy = false, badgeSrc = null, lastDefTry = 0;
function mpCmd() {
  const base = path.join(process.env.ProgramData || 'C:\\ProgramData', 'Microsoft', 'Windows Defender', 'Platform');
  try { const v = fs.readdirSync(base).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).pop(); const p = path.join(base, v, 'MpCmdRun.exe'); if (fs.existsSync(p)) return p } catch (e) {}
  const p2 = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Windows Defender', 'MpCmdRun.exe');
  return fs.existsSync(p2) ? p2 : null;
}
const defStatus = () => new Promise(res => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', "Get-MpComputerStatus | Select-Object AMServiceEnabled,RealTimeProtectionEnabled,AMProductVersion,@{n='sig';e={$_.AntivirusSignatureLastUpdated.ToString('o')}} | ConvertTo-Json -Compress"], { windowsHide: true, timeout: 20000 }, (e, out) => { try { res(JSON.parse(out)) } catch (x) { res(null) } }));
const pushDef = () => { if (win && !win.isDestroyed()) win.webContents.executeJavaScript('window.__snDef&&window.__snDef(' + JSON.stringify(Object.assign({}, def, live)) + ')').catch(() => {}) };
function injectBadge() {
  if (!win || win.isDestroyed() || process.platform !== 'win32') return;
  try { if (!badgeSrc) badgeSrc = fs.readFileSync(path.join(__dirname, 'defender-badge.js'), 'utf8').replace('__DEF_LOGO__', 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'defender.svg')).toString('base64')) } catch (e) { return }
  win.webContents.executeJavaScript(badgeSrc).then(pushDef).catch(() => {});
}
async function defScan() {
  if (defBusy || process.platform !== 'win32') return;
  const exe = mpCmd();
  if (!exe) { def = { state: 'unavailable', at: Date.now() }; live.first = false; pushDef(); return }
  defBusy = true; const t0 = Date.now(); lastDefTry = t0;
  def = { state: 'scanning', start: t0 }; pushDef();
  const stat = await defStatus(), target = app.isPackaged ? process.resourcesPath : APP;
  execFile(exe, ['-Scan', '-ScanType', '3', '-File', target, '-DisableRemediation'], { windowsHide: true, timeout: 10 * 60 * 1000 }, err => {
    defBusy = false;
    const code = err ? (typeof err.code === 'number' ? err.code : -1) : 0;
    const state = code === 0 ? 'clean' : code === 2 ? 'threat' : (!stat || stat.AMServiceEnabled === false) ? 'unavailable' : 'error';
    def = { state, at: Date.now(), ms: Date.now() - t0, target: app.isPackaged ? 'Installed app files' : 'App files (test)', ver: stat && stat.AMProductVersion, sig: stat && stat.sig, rtp: stat ? !!stat.RealTimeProtectionEnabled : null };
    live.first = false; live.n++; live.next = Date.now() + 6 * 3600 * 1000; if (stat) { live.rtp = !!stat.RealTimeProtectionEnabled; live.sig = stat.sig; live.ver = stat.AMProductVersion }
    pushDef();
  });
}
async function defPoll() { const s = await defStatus(); if (s) { live.rtp = !!s.RealTimeProtectionEnabled; live.sig = s.sig; live.ver = s.AMProductVersion } live.chk = Date.now(); pushDef(); return s }
ipcMain.handle('def:scan', () => defScan());
ipcMain.handle('def:recheck', async () => { const s = await defPoll(); if ((def.state === 'unavailable' || def.state === 'error') && s && s.AMServiceEnabled !== false) defScan() });

// Update status shared with the page. cfg.need remembers a newer release so login stays blocked even if the PC goes offline.
let upd = { state: 'idle' };
const newer = (a, b) => String(a || '0').localeCompare(String(b || '0'), undefined, { numeric: true }) > 0;
const updInfo = () => Object.assign({}, upd, { required: app.isPackaged && newer(cfg.need, app.getVersion()), latest: cfg.need || '' });
function tell(p) { upd = p; if (win && !win.isDestroyed()) win.webContents.send('upd', updInfo()) }
function checkUpdates(manual) {
  if (!app.isPackaged) { tell({ state: 'latest' }); if (manual) dialog.showMessageBox({ message: 'Updates work in the installed app only.' }); return }
  if (upd.state === 'downloading' || upd.state === 'downloaded') { tell(upd); if (manual) showWin(); return }
  autoUpdater.checkForUpdates().then(r => { if (!manual) return; if (r && r.isUpdateAvailable) showWin(); else dialog.showMessageBox({ type: 'info', title: 'Up to date', message: 'You have the latest version (' + app.getVersion() + ').' }) })
    .catch(e => { tell({ state: 'error' }); if (manual) dialog.showMessageBox({ type: 'warning', title: 'Update check failed', message: 'Could not reach the update server. Check the internet connection.' }) });
}
async function installUpdate() {
  if (upd.state !== 'downloaded') return;
  if (await pendingOk()) { quitting = true; autoUpdater.quitAndInstall() } else dialog.showMessageBox({ type: 'warning', message: 'Some changes have not synced yet. Try again in a minute.' });
}
function setupUpdates() {
  autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('checking-for-update', () => tell({ state: 'checking' }));
  autoUpdater.on('update-available', info => { cfg.need = info.version; saveCfg(); tell({ state: 'available', version: info.version }) });
  autoUpdater.on('update-not-available', () => { delete cfg.need; saveCfg(); tell({ state: 'latest' }) });
  autoUpdater.on('download-progress', p => tell({ state: 'downloading', version: cfg.need, percent: p.percent }));
  autoUpdater.on('update-downloaded', info => tell({ state: 'downloaded', version: info.version }));
  autoUpdater.on('error', e => { console.warn('update:', e && e.message); tell({ state: 'error' }) });
  ipcMain.on('upd:version', e => { e.returnValue = app.getVersion() });
  ipcMain.handle('upd:status', () => updInfo());
  ipcMain.handle('upd:check', () => checkUpdates(false));
  ipcMain.handle('upd:install', () => installUpdate());
  if (app.isPackaged) { setTimeout(() => checkUpdates(false), 1500); setInterval(() => checkUpdates(false), 3600 * 1000) }
}

const gfxMenu = () => [['stable', 'Stable (no flicker, default)'], ['balanced', 'Balanced (smoother)'], ['fast', 'Fast (smoothest, may flicker)']].map(([k, l]) => ({ label: l, type: 'radio', checked: GFX === k, click: () => { if (GFX === k) return; cfg.gfx = k; saveCfg(); dialog.showMessageBoxSync({ type: 'info', message: 'The app will restart to apply this.' }); quitting = true; app.relaunch(); app.exit(0) } }));
const autoStartItem = () => ({ label: 'Start with Windows', type: 'checkbox', checked: !!cfg.autoStart, enabled: app.isPackaged, click: i => { cfg.autoStart = i.checked; saveCfg(); app.setLoginItemSettings({ openAtLogin: i.checked, args: ['--hidden'] }) } });
function setupTray() {
  tray = new Tray(nativeImage.createFromPath(path.join(APP, 'icon.png')).resize({ width: 16, height: 16 }));
  tray.setToolTip('Saif Navas Accounts');
  const build = () => Menu.buildFromTemplate([
    { label: 'Open Saif Navas Accounts', click: showWin },
    { label: 'Start with Windows', type: 'checkbox', checked: !!cfg.autoStart, enabled: app.isPackaged, click: i => { cfg.autoStart = i.checked; saveCfg(); app.setLoginItemSettings({ openAtLogin: i.checked, args: ['--hidden'] }) } },
    { label: 'Check for updates', click: () => checkUpdates(true) },
    { label: 'Graphics', submenu: gfxMenu() },
    { type: 'separator' },
    { label: 'Quit', click: safeQuit }
  ]);
  tray.setContextMenu(build()); tray.on('click', showWin);
}
function setupMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'App', submenu: [{ label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => win && win.reload() }, { label: 'Check for updates', click: () => checkUpdates(true) }, { type: 'separator' }] .concat([{ label: 'Settings', submenu: [{ label: 'Graphics (change if the screen flickers or feels slow)', submenu: gfxMenu() }, autoStartItem()] }, { type: 'separator' }, { label: 'Quit', click: safeQuit }]) },
    { label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { role: 'togglefullscreen' }] },
    { label: 'Help', submenu: [{ label: 'Version ' + app.getVersion(), enabled: false }].concat(!app.isPackaged || process.argv.includes('--devtools') ? [{ label: 'Developer tools', accelerator: 'CmdOrCtrl+Shift+I', click: () => win && win.webContents.toggleDevTools() }] : []) }
  ]));
}

if (!app.requestSingleInstanceLock()) { app.quit() } else {
  app.on('second-instance', showWin);
  app.on('before-quit', () => { quitting = true });
  app.whenReady().then(() => {
    cfgFile = path.join(app.getPath('userData'), 'desktop.json'); loadCfg();
    protocol.handle('app', async req => {
      let p = decodeURIComponent(new URL(req.url).pathname); if (p === '/' || !p) p = '/index.html';
      const f = path.normalize(path.join(APP, p));
      if (f !== APP && !f.startsWith(APP + path.sep)) return new Response('Forbidden', { status: 403 });
      try { return new Response(await fs.promises.readFile(f), { headers: { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' } }) }
      catch (e) { return new Response('Not found', { status: 404 }) }
    });
    // Google API keys are restricted to the website's address; the desktop app has none, so present the same one for Firebase/Google requests
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://*.googleapis.com/*', 'https://*.firebaseio.com/*', 'https://*.firebaseapp.com/*'] }, (d, cb) => { d.requestHeaders['Referer'] = 'https://shamnadeey.github.io/saifnavas/'; cb({ requestHeaders: d.requestHeaders }) });
    session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['clipboard-sanitized-write', 'fullscreen'].includes(perm)));
    if (app.isPackaged && cfg.autoStart === undefined) { cfg.autoStart = true; saveCfg(); app.setLoginItemSettings({ openAtLogin: true, args: ['--hidden'] }) }
    setupMenu(); setupTray(); setupUpdates();
    createWindow(process.argv.includes('--hidden'));
    setTimeout(defScan, 2500); setInterval(defScan, 6 * 3600 * 1000);
    // live status: every minute, or every 8 s while Defender is off / real-time protection is off (so sign-in unlocks soon after it is turned back on)
    const loop = async () => { const s = await defPoll(); const bad = live.rtp === false || def.state === 'unavailable' || def.state === 'error'; if ((def.state === 'unavailable' || def.state === 'error') && s && s.AMServiceEnabled !== false && Date.now() - lastDefTry > 60000) defScan(); setTimeout(loop, bad ? 8000 : 60000) }; loop();
  });
  app.on('window-all-closed', () => {}); // keep running in the tray
}
