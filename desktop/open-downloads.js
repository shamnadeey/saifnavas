// Saif Navas Transport - desktop app add-on.
// 1) Opens a downloaded document as soon as it has been saved.
// 2) Restores keyboard focus after a message box (Windows "can't type" problem).
// Usage: put this file next to main.js and add ONE line at the top of main.js:
//     require('./open-downloads');
const { app, shell, dialog } = require('electron');
const path = require('path');

// Only documents are opened automatically; programs and scripts never are.
const OPEN = new Set(['.pdf', '.xlsx', '.xls', '.csv', '.docx', '.doc', '.pptx', '.txt', '.json', '.png', '.jpg', '.jpeg', '.webp', '.gif']);
const wired = new WeakSet();

function wireSession(ses) {
  if (!ses || wired.has(ses)) return;
  wired.add(ses);
  ses.on('will-download', (_event, item) => {
    item.once('done', async (_e, state) => {
      if (state !== 'completed') return;
      const file = item.getSavePath();
      if (!file || !OPEN.has(path.extname(file).toLowerCase())) return;
      const err = await shell.openPath(file);
      if (err) dialog.showErrorBox('Could not open the file', file + '\n\n' + err);
    });
  });
}

app.on('web-contents-created', (_event, contents) => {
  wireSession(contents.session);
  contents.on('console-message', (event, _level, message) => {
    const text = typeof message === 'string' ? message : event && event.message;
    if (text !== '__sn_refocus') return;
    const { BrowserWindow } = require('electron');
    const win = BrowserWindow.fromWebContents(contents);
    if (win && !win.isDestroyed() && process.platform === 'win32') { win.blur(); win.focus(); contents.focus(); }
  });
});
