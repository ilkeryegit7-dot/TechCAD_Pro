const { execSync } = require('child_process');
const rcedit = require('rcedit');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const unpackedDir = path.join(root, 'Kurulumlar', 'win-unpacked');
const exePath = path.join(unpackedDir, 'TechCAD Pro.exe');
const iconPath = path.join(root, 'build', 'icon.ico');

console.log('1) ikon hazir (create-logo.js ile uretildi)');

console.log('\n2) electron-builder ile win-unpacked olusturuluyor...');
execSync('npx electron-builder --win --dir', { cwd: root, stdio: 'inherit' });

console.log('\n3) ikon uygulanıyor...');
rcedit(exePath, { icon: iconPath }).then(() => {
  console.log('   ikon uygulandı');

  console.log('\n4) NSIS kurulumu olusturuluyor...');
  execSync('npx electron-builder --win --prepackaged "' + unpackedDir + '"', { cwd: root, stdio: 'inherit' });

  console.log('\n5) eski kurulum dosyaları temizleniyor...');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const newName = 'TechCAD_Pro_Windows_Kurulum_' + pkg.version + '.exe';
  // electron-builder zaten doğru isimle üretir; eski sürümleri yenisiyle değiştirmeyiz
  const oldFiles = fs.readdirSync(path.join(root, 'Kurulumlar'))
    .filter(f => f.endsWith('.exe') && f.includes('TechCAD') && f !== newName);
  oldFiles.forEach(f => fs.unlinkSync(path.join(root, 'Kurulumlar', f)));

  console.log('\nTAMAM! -> Kurulumlar/' + newName);
}).catch(e => {
  console.error('HATA: ' + e.message);
  process.exit(1);
});
