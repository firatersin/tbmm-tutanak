// Özet videoları için seslendirme + alt müzik karışımı (tek ses kanalı, senkron kalır).
// Kullanım: node video/karistir.js <seslendirme> <muzik> <cikis-kökü> <toplam-sn> [muzik-db=-18]
//   ör.: node video/karistir.js pinar.mp3 video/muzik/alt-muzik-a.mp3 cikti/22-birlesim 46
// Müzik seviyesi seslendirmenin ortalama seviyesine göre ayarlanır (varsayılan 18 dB altında);
// müzik 1 sn'de girer, son 2,5 sn'de çıkar. Çıktı <cikis-kökü>.mp4 (AAC) olarak yazılır.
// Gerekenler: Node.js, puppeteer-core ve kurulu Google Chrome (ses çözme/kodlama Chrome'da yapılır).
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const [sesYolu, muzikYolu, cikisKoku, toplamArg, dbArg] = process.argv.slice(2);
if (!sesYolu || !muzikYolu || !cikisKoku || !toplamArg) {
  console.error('Kullanım: node video/karistir.js <seslendirme> <muzik> <cikis-kökü> <toplam-sn> [muzik-db=-18]');
  process.exit(1);
}
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  const s = await b.newPage();
  await s.goto('about:blank');
  const sonuc = await s.evaluate(async (ses64, muzik64, toplam, muzikDb) => {
    const coz = async b64 => new OfflineAudioContext(2, 44100, 44100)
      .decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
    const rms = (buf, bas = 0, son = buf.duration) => {
      let t = 0, n = 0;
      for (let k = 0; k < buf.numberOfChannels; k++) {
        const d = buf.getChannelData(k);
        for (let i = Math.floor(bas * buf.sampleRate); i < Math.min(d.length, son * buf.sampleRate); i++) { t += d[i] * d[i]; n++; }
      }
      return Math.sqrt(t / Math.max(1, n));
    };
    const ses = await coz(ses64), muzik = await coz(muzik64);
    const sr = 44100, uzunluk = Math.round(toplam * sr);
    // Seslendirmenin konuşulan kısımlarının seviyesi; müziğin kararlı orta bölümü
    const sesRms = rms(ses), muzikRms = rms(muzik, 10, Math.min(muzik.duration, 50));
    const kazanc = (sesRms / muzikRms) * Math.pow(10, muzikDb / 20);

    const ctx = new OfflineAudioContext(2, uzunluk, sr);
    const sk = ctx.createBufferSource(); sk.buffer = ses; sk.connect(ctx.destination); sk.start(0);
    const mk = ctx.createBufferSource(); mk.buffer = muzik;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.linearRampToValueAtTime(kazanc, 1.0);
    g.gain.setValueAtTime(kazanc, toplam - 2.5);
    g.gain.linearRampToValueAtTime(0, toplam);
    mk.connect(g).connect(ctx.destination); mk.start(0);
    const karisim = await ctx.startRendering();

    // Taşmayı önle
    let tepe = 0;
    for (let k = 0; k < 2; k++) for (const v of karisim.getChannelData(k)) tepe = Math.max(tepe, Math.abs(v));
    if (tepe > 0.98) for (let k = 0; k < 2; k++) { const d = karisim.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= 0.98 / tepe; }

    // Gerçek zamanlı çalıp AAC'ye kodla
    const ac = new AudioContext({ sampleRate: sr });
    const hedef = ac.createMediaStreamDestination();
    const kaynak = ac.createBufferSource(); kaynak.buffer = karisim; kaynak.connect(hedef);
    const tur = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported(t));
    const kayit = new MediaRecorder(hedef.stream, { mimeType: tur, audioBitsPerSecond: 192000 });
    const parcalar = []; kayit.ondataavailable = e => e.data.size && parcalar.push(e.data);
    const bitti = new Promise(r => { kayit.onstop = r; });
    kayit.start(1000);
    await new Promise(r => setTimeout(r, 120));
    kaynak.start();
    await new Promise(r => { kaynak.onended = r; });
    await new Promise(r => setTimeout(r, 300));
    kayit.stop(); await bitti;
    const u = new Uint8Array(await new Blob(parcalar, { type: tur }).arrayBuffer());
    let str = ''; for (let i = 0; i < u.length; i += 0x8000) str += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return { b64: btoa(str), tur, kazancDb: 20 * Math.log10(kazanc), tepe, sesSure: ses.duration, muzikSure: muzik.duration };
  }, fs.readFileSync(sesYolu).toString('base64'), fs.readFileSync(muzikYolu).toString('base64'), Number(toplamArg), Number(dbArg ?? -18));
  const cikis = `${cikisKoku}.mp4`;
  fs.writeFileSync(cikis, Buffer.from(sonuc.b64, 'base64'));
  console.log(`${cikis}: ${sonuc.tur}, seslendirme ${sonuc.sesSure.toFixed(1)} sn, müzik ${sonuc.muzikSure.toFixed(1)} sn, ` +
    `müzik kazancı ${sonuc.kazancDb.toFixed(1)} dB, karışım tepe ${sonuc.tepe.toFixed(2)}`);
  await b.close();
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
