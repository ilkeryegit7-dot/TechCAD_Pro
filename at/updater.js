const { app, dialog, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const { execSync } = require('child_process');

async function checkForUpdates(win) {
  try {
    const version = app.getVersion();
    let adresPath = path.join(app.isPackaged ? process.resourcesPath : __dirname, 'guncelleme-adresi.txt');
    let adres = '';
    try { adres = fs.readFileSync(adresPath, 'utf8').trim(); } catch (e) {}
    if (!adres) return;

    const mod = adres.startsWith('https') ? https : http;
    const data = await new Promise((resolve) => {
      mod.get(adres, (res) => {
        let d = '';
        res.on('data', (c) => d += c);
        res.on('end', () => {
          try { resolve(JSON.parse(d)); } catch (e) { resolve(null); }
        });
      }).on('error', () => resolve(null));
    });

    if (!data || !data.version) return;
    if (data.version <= version) return;

    const result = await dialog.showMessageBox(win, {
      type: 'info',
      title: 'Güncelleme Mevcut',
      message: `Yeni sürüm: ${data.version}\nMevcut: ${version}`,
      buttons: ['Evet, Güncelle', 'Hayır'],
      defaultId: 0
    });

    if (result.response === 0 && data.installerUrl) {
      let installerUrl = data.installerUrl;
      if (!installerUrl.startsWith('http')) {
        installerUrl = adres.replace(/\/version\.json$/, '') + '/' + installerUrl;
      }

      const tmpPath = path.join(app.getPath('temp'), 'TechCAD_Pro_Update.exe');
      const file = fs.createWriteStream(tmpPath);

      await new Promise((resolve) => {
        const urlMod = installerUrl.startsWith('https') ? https : http;
        urlMod.get(installerUrl, (res) => {
          if (res.statusCode === 301 || res.statusCode === 302) {
            urlMod.get(res.headers.location, (res2) => {
              res2.pipe(file);
              file.on('finish', () => { file.close(); resolve(true); });
            }).on('error', () => resolve(false));
          } else {
            res.pipe(file);
            file.on('finish', () => { file.close(); resolve(true); });
          }
        }).on('error', () => resolve(false));
      });

      try {
        execSync('"' + tmpPath + '" /S');
        app.quit();
      } catch (e) {
        dialog.showErrorBox('Hata', 'Kurulum hatası: ' + e.message);
      }
    }
  } catch (e) {}
}

module.exports = { checkForUpdates };
