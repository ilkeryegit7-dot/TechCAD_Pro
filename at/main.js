const { app, BrowserWindow, ipcMain, dialog, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

let win;

function createWindow(query) {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    icon: path.join(__dirname, 'TechCAD_Pro.ico'),
    title: 'TechCAD Pro',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  let filePath = query;
  if (filePath && fs.existsSync(filePath)) {
    win.loadFile('TechCAD_Pro.html', { query: { file: filePath } });
  } else {
    win.loadFile('TechCAD_Pro.html');
  }

  win.setMenu(null);
}

app.whenReady().then(() => {
  const fileArg = process.argv.find(a => a.endsWith('.tcp'));
  createWindow(fileArg || '');

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow('');
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('open-file', (event, filePath) => {
  event.preventDefault();
  if (win) {
    win.loadFile('TechCAD_Pro.html', { query: { file: filePath } });
  }
});

ipcMain.handle('get-version', () => {
  return app.getVersion();
});

ipcMain.handle('check-for-update', async () => {
  try {
    let adresPath = path.join(__dirname, 'guncelleme-adresi.txt');
    let adres = fs.readFileSync(adresPath, 'utf8').trim();
    if (!adres) return null;

    const https = require('https');
    const http = require('http');
    const mod = adres.startsWith('https') ? https : http;

    return new Promise((resolve) => {
      mod.get(adres, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            // Göreli installerUrl'yi version.json'un yayınlandığı dizine göre tam URL yap
            if (parsed && parsed.installerUrl && !/^https?:/i.test(parsed.installerUrl)) {
              const base = adres.replace(/\/version\.json(\?.*)?$/i, '');
              parsed.installerUrl = base + '/' + parsed.installerUrl.replace(/^\.?\//, '');
            }
            resolve(parsed);
          } catch (e) {
            resolve(null);
          }
        });
      }).on('error', () => resolve(null));
    });
  } catch (e) {
    return null;
  }
});

ipcMain.handle('download-and-install', async (event, installerUrl) => {
  const https = require('https');
  const http = require('http');
  const mod = installerUrl.startsWith('https') ? https : http;

  return new Promise((resolve) => {
    const tmpPath = path.join(app.getPath('temp'), 'TechCAD_Pro_Update.exe');
    const file = fs.createWriteStream(tmpPath);

    mod.get(installerUrl, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        mod.get(res.headers.location, (res2) => {
          res2.pipe(file);
          file.on('finish', () => {
            file.close();
            execSync('"' + tmpPath + '" /S');
            app.quit();
            resolve(true);
          });
        }).on('error', () => resolve(false));
      } else {
        res.pipe(file);
        file.on('finish', () => {
          file.close();
          execSync('"' + tmpPath + '" /S');
          app.quit();
          resolve(true);
        });
      }
    }).on('error', () => resolve(false));
  });
});
