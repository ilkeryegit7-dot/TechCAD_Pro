const { createCanvas, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

const sizes = [16, 32, 48, 64, 128, 256];
const outDir = path.join(__dirname, 'build');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

function drawLogo(ctx, size) {
  const w = size, h = size;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#c0392b');
  grad.addColorStop(0.5, '#e74c3c');
  grad.addColorStop(1, '#922b21');

  const r = Math.round(w * 0.05);
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.2);
  ctx.lineTo(w * 0.85, h * 0.2);
  ctx.lineTo(w * 0.5, h * 0.8);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(2, Math.round(w * 0.025));
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = Math.round(w * 0.02);
  ctx.shadowOffsetX = Math.round(w * 0.01);
  ctx.shadowOffsetY = Math.round(w * 0.01);

  const fontSize = Math.round(w * 0.42);
  ctx.font = 'bold italic ' + fontSize + 'px Algerian, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = Math.max(1, Math.round(w * 0.015));
  ctx.strokeText('T.C.', w / 2, h / 2);

  ctx.fillStyle = '#ffffff';
  ctx.fillText('T.C.', w / 2, h / 2);
  ctx.restore();

  const lineY = h * 0.88;
  ctx.beginPath();
  ctx.moveTo(w * 0.2, lineY);
  ctx.lineTo(w * 0.8, lineY);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = Math.max(1, Math.round(w * 0.012));
  ctx.stroke();
}

const biggest = 256;
const c = createCanvas(biggest, biggest);
const ctx = c.getContext('2d');
drawLogo(ctx, biggest);

const buf = c.toBuffer('image/png');
fs.writeFileSync(path.join(outDir, 'icon.png'), buf);
console.log('icon.png uretildi: ' + buf.length + ' bytes');

const icoSizes = [16, 32, 48, 64, 128, 256];
const icoImages = icoSizes.map(s => {
  const sc = createCanvas(s, s);
  const sctx = sc.getContext('2d');
  sctx.drawImage(c, 0, 0, s, s);
  return sc.toBuffer('image/png');
});

const ICOHeader = Buffer.alloc(6);
ICOHeader.writeUInt16LE(0, 0);
ICOHeader.writeUInt16LE(1, 2);
ICOHeader.writeUInt16LE(icoSizes.length, 4);

const dirEntries = [];
const imageDataBuffers = [];
let offset = 6 + (icoSizes.length * 16);

for (let i = 0; i < icoSizes.length; i++) {
  const img = icoImages[i];
  const s = icoSizes[i];
  const entry = Buffer.alloc(16);
  entry.writeUInt8(s < 256 ? s : 0, 0);
  entry.writeUInt8(s < 256 ? s : 0, 1);
  entry.writeUInt16LE(0, 2);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(img.length, 8);
  entry.writeUInt32LE(offset, 12);
  dirEntries.push(entry);
  imageDataBuffers.push(img);
  offset += img.length;
}

const ico = Buffer.concat([ICOHeader, ...dirEntries, ...imageDataBuffers]);
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);
console.log('icon.ico uretildi: ' + ico.length + ' bytes');
