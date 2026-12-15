const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const src = path.join(__dirname, 'Yayin');
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));

console.log('Yayin klasoru hazirlaniyor...');
if (!fs.existsSync(src)) fs.mkdirSync(src, { recursive: true });

const kurDir = path.join(__dirname, 'Kurulumlar');
const installerName = 'TechCAD_Pro_Windows_Kurulum_' + pkg.version + '.exe';
const installerSrc = path.join(kurDir, installerName);
const installerDst = path.join(src, installerName);

// Eski sürüm kurulum dosyalarını dağıtımdan kaldır
fs.readdirSync(src).filter(f => f.endsWith('.exe') && f.includes('TechCAD') && f !== installerName)
  .forEach(f => fs.unlinkSync(path.join(src, f)));

let sha256 = '', size = 0;
if (fs.existsSync(installerSrc)) {
  fs.copyFileSync(installerSrc, installerDst);
  const buf = fs.readFileSync(installerDst);
  sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  size = buf.length;
  console.log('Kurulum dosyasi kopyalandi: ' + installerName);
} else {
  console.log('UYARI: Kurulum dosyasi bulunamadi: ' + installerSrc);
}

// updater.js installerUrl alanını zorunlu kullanır; sürüm notu sabit, eski sürüme dönülmez.
const notes = 'Köşe yumuşatma eklendi: köşeye sağ tıkla, 1-100 oranı, yumuşak geçiş; SVG/DXF dışa aktarma destekli.';
const verPath = path.join(src, 'version.json');
try {
  const old = JSON.parse(fs.readFileSync(verPath, 'utf8'));
  if (!sha256 && old.sha256) sha256 = old.sha256;
  if (!size && old.size) size = old.size;
} catch (e) {}

const versionJson = JSON.stringify({
  version: pkg.version,
  buildDate: new Date().toISOString(),
  sha256: sha256,
  size: size,
  notes: notes,
  installerUrl: installerName
}, null, 2);
fs.writeFileSync(verPath, versionJson);
console.log('version.json yazildi: ' + pkg.version);

console.log('Netlify icin Yayin klasorunu surukle-birak: https://app.netlify.com/sites/gentle-zuccutto-e9c138/deploys');
