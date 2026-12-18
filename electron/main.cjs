const { app, BrowserWindow, net, protocol, dialog, ipcMain } = require('electron');
const fs = require('node:fs/promises');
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
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.cjs') }
  });
  if (!app.isPackaged) win.loadURL('http://127.0.0.1:5173');
  else win.loadURL('app://localhost/index.html');
}

ipcMain.handle('save-parts', async (event, files) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  const choice = await dialog.showOpenDialog(window, { properties: ['openDirectory', 'createDirectory'] });
  if (choice.canceled || !choice.filePaths.length) return { canceled: true };
  const folder = choice.filePaths[0];
  const written = [];
  try {
    for (const file of files) {
      if (typeof file.name !== 'string' || path.basename(file.name) !== file.name || !file.name || !(file.bytes instanceof Uint8Array)) throw new Error('نام یا محتوای فایل نامعتبر است.');
      const target = path.join(folder, file.name);
      await fs.writeFile(target, file.bytes, { flag: 'wx' });
      written.push(target);
    }
  } catch (error) {
    await Promise.allSettled(written.map(file => fs.unlink(file)));
    if (error.code === 'EEXIST') throw new Error('فایلی با همین نام در پوشه وجود دارد. پوشهٔ دیگری انتخاب کنید.');
    throw error;
  }
  return { canceled: false, count: written.length };
});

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
