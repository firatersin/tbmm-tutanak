// Özet videosunu MP4 olarak dışa aktarır ya da seçilen anların karelerini PNG olarak kaydeder.
// Önce depo kökünden yerel sunucu açın:  python -m http.server 8765 --bind 127.0.0.1
//   node video/disa-aktar.js 2026-11-26                 → video/cikti/2026-11-26.mp4
//   node video/disa-aktar.js 2026-11-26 --kare 3.9,8.8  → video/cikti/kareler/2026-11-26-3.9.png …
// Gerekenler: Node.js, puppeteer-core, mp4-muxer ve kurulu Google Chrome.
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const [bolum = '2026-11-26', ...arg] = process.argv.slice(2);
const kareler = arg[0] === '--kare' ? arg[1].split(',').map(Number) : null;
const KOK = process.env.KOK || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const CIKTI = path.join(__dirname, 'cikti');

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  const s = await b.newPage();
  const hatalar = [];
  s.on('pageerror', e => hatalar.push(e.message));
  s.on('console', m => { if (m.type() === 'error') hatalar.push(m.text()); });
  await s.setViewport({ width: 1200, height: 1000 });
  // 28-5-22 gibi bir anahtar → genel şablon (video/bolumler/<anahtar>/); 2026-11-26 gibi → elle yazılmış bölüm dosyası
  const sorgu = /^\d+-\d+-\d+$/.test(bolum) ? `anahtar=${bolum}` : `bolum=${bolum}`;
  await s.goto(`${KOK}/video/ozet/index.html?${sorgu}`, { waitUntil: 'networkidle0' });
  await s.waitForFunction('window.ozet && window.ozet.hazir', { timeout: 30000 }).catch(() => {});
  if (hatalar.length) throw new Error(hatalar.join(' | '));

  if (kareler) {
    fs.mkdirSync(path.join(CIKTI, 'kareler'), { recursive: true });
    for (const t of kareler) {
      const url = await s.evaluate(t => window.ozet.kare(t), t);
      const dosya = path.join(CIKTI, 'kareler', `${bolum}-${t}.png`);
      fs.writeFileSync(dosya, Buffer.from(url.split(',')[1], 'base64'));
      console.log(dosya);
    }
  } else {
    await s.addScriptTag({ path: require.resolve('mp4-muxer') });   // tarayıcı (UMD) derlemesi: window.Mp4Muxer
    const basla = Date.now();
    const izle = setInterval(async () => {
      const k = await s.evaluate(() => window.ozet.ilerleme || 0).catch(() => 0);
      process.stdout.write(`\r  kodlanıyor… %${Math.round(k * 100)}   `);
    }, 2000);
    const boyut = await s.evaluate(() => window.ozet.disaAktar());
    clearInterval(izle);
    fs.mkdirSync(CIKTI, { recursive: true });
    const dosya = path.join(CIKTI, `${bolum}.mp4`), fd = fs.openSync(dosya, 'w'), parca = 4 * 1024 * 1024;
    for (let i = 0; i < boyut; i += parca) fs.writeSync(fd, Buffer.from(await s.evaluate((a, n) => window.ozet.parca(a, n), i, parca), 'base64'));
    fs.closeSync(fd);
    console.log(`\n${dosya} · ${(boyut / 1048576).toFixed(1)} MB · ${((Date.now() - basla) / 1000).toFixed(0)} sn`);
  }
  if (hatalar.length) console.error('Sayfa hataları:', hatalar.join(' | '));
  await b.close();
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
