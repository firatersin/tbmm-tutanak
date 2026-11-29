// YouTube kapağı ve logo dosyalarını PNG olarak üretir (video/ozet/gorsel.html ile çizilir).
//   node video/gorseller.js 28-5-22    → video/bolumler/28-5-22/kapak.png (1280×720)
//   node video/gorseller.js --logo     → video/marka/logo-yatay.png, logo-kare.png (+ saydam sürümleri)
//   node video/gorseller.js --kanal    → video/marka/youtube-kanal-kapagi.png (2560×1440)
// Önce depo kökünden yerel sunucu: python -m http.server 8765 --bind 127.0.0.1
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const KOK = process.env.KOK || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const arg = process.argv[2];
if (!arg) { console.error('Kullanım: node video/gorseller.js <anahtar> | --logo'); process.exit(1); }

const isler = arg === '--logo'
  ? ['logo-yatay', 'logo-kare'].flatMap(t => [[`tur=${t}`, `marka/${t}.png`], [`tur=${t}&saydam=1`, `marka/${t}-saydam.png`]])
  : arg === '--kanal' ? [['tur=kanal-kapagi', 'marka/youtube-kanal-kapagi.png']]
  : [[`tur=kapak&anahtar=${arg}`, `bolumler/${arg}/kapak.png`]];

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const s = await b.newPage();
  const hatalar = []; s.on('pageerror', e => hatalar.push(e.message));
  for (const [sorgu, hedef] of isler) {
    await s.goto(`${KOK}/video/ozet/gorsel.html?${sorgu}`, { waitUntil: 'networkidle0' });
    await s.waitForFunction('window.gorselHazir', { timeout: 30000 });
    if (hatalar.length) throw new Error(hatalar.join(' | '));
    const url = await s.evaluate(() => window.gorselHazir);
    const dosya = path.join(__dirname, hedef);
    fs.mkdirSync(path.dirname(dosya), { recursive: true });
    fs.writeFileSync(dosya, Buffer.from(url.split(',')[1], 'base64'));
    console.log(dosya);
  }
  await b.close();
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
