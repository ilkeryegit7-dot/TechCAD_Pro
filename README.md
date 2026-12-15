# TechCAD Pro

TechCAD Pro, Windows için geliştirilmiş **AutoCAD benzeri 2D/3D CAD** tasarım uygulamasıdır. Electron tabanlıdır ve kurulumdan sonra çevrimdışı çalışır.

> Sürüm: **v7.4.0** (Windows x64)

## Öne çıkan özellikler

- **2D çizim araçları:** Çizgi, polyline, dikdörtgen, daire, yay, elips, çokgen, spline, metin, ölçülendirme
- **Düzenleme:** Taşı, kopyala, döndür, ölçekle, ayna, ofset, trim/extend, fillet/chamfer
- **Köşe yumuşatma:** Dikdörtgen/çokgen/polyline köşesine sağ tıkla → *Köşe Yumuşatma* → 1–100 arası oran gir (büyük değer = daha yumuşak geçiş). Ayar proje dosyasına kaydedilir; SVG/DXF dışa aktarmada korunur.
- **Snap sistemi:** Uç, orta, merkez, kesişim, dik, yakın, ızgara, orto/polar
- **Katmanlar:** Renk/çizgi tipi/kalınlık ve görünürlük yönetimi
- **3D:** 3D görünüm ve temel 3D işlemler
- **Dosya biçimleri:** `.tcp` (proje), DXF/SVG/PNG dışa aktarma
- **Otomatik güncelleme:** Uygulama açılışta yeni sürümü kontrol eder; onayladığında installer'ı indirip kendini günceller

## İndirme (Windows)

Hazır kurulum dosyasını [Releases](../../releases) sayfasından indirebilirsiniz:

- `TechCAD_Pro_Windows_Kurulum_7.4.0.exe` (Windows 10/11, x64)

Kurulumdan sonra masaüstü/kısayol üzerinden çalıştırın.

## Kaynak koddan çalıştırma

Gereksinimler: [Node.js](https://nodejs.org/) (önerilen: 20+) ve npm.

```bash
npm install
npm start
```

## Windows installer (exe) oluşturma

```bash
npm install
npm run dist
```

Çıktılar:
- `Kurulumlar/TechCAD_Pro_Windows_Kurulum_<sürüm>.exe` — kurulum dosyası
- `Kurulumlar/win-unpacked/` — paketlenmiş uygulama

Yayın dosyalarını hazırlamak için:

```bash
node yayinla.js
```

Bu komut `Yayin/version.json` ve kurulum exe kopyasını günceller.

## Güncelleme yayınlama (Netlify)

1. `package.json` içindeki `version` değerini artır.
2. `npm run dist`
3. `node yayinla.js`
4. `Yayin/` klasörünü Netlify'a yükle.

Uygulama, `guncelleme-adresi.txt` içindeki `version.json` adresini kontrol eder. Yeni sürüm görürse kullanıcıya sorar ve installer'ı indirip kurar.

## Proje yapısı

```text
.
├── TechCAD_Pro.html      # Ana uygulama (UI + çizim motoru)
├── main.js               # Electron ana süreç
├── preload.js            # Güvenli IPC köprüsü
├── updater.js            # (eski) güncelleme yardımcı modülü
├── guncelleme-adresi.txt # version.json adresi
├── build.js              # Windows build betiği
├── yayinla.js            # Yayin/ klasörü hazırlama betiği
├── build/                # Uygulama ikonları
└── Yayin/                # Web dağıtımı (version.json + index.html)
```

## Lisans

Bu proje [MIT Lisansı](./LICENSE) ile lisanslanmıştır.
