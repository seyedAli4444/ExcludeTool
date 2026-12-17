const { app, BrowserWindow, net, protocol } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

protocol.registerSchemesAsPrivileged([{
  scheme: 'app',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true }
}]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 900,
    minHeight: 650,
    title: 'Exclude Tool',
    backgroundColor: '#f7f8fa',
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  if (!app.isPackaged) win.loadURL('http://127.0.0.1:5173');
  else win.loadURL('app://localhost/index.html');
}

app.whenReady().then(() => {
  const distPath = path.join(app.getAppPath(), 'dist');
  protocol.handle('app', request => {
    const url = new URL(request.url);
    const filePath = path.resolve(distPath, `.${decodeURIComponent(url.pathname)}`);
    if (!filePath.startsWith(`${distPath}${path.sep}`) && filePath !== path.join(distPath, 'index.html')) {
      return new Response('Not found', { status: 404 });
    }
    return net.fetch(pathToFileURL(filePath).toString());
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
