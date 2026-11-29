// Seslendirmeyi düzenler: belirtilen anlara sessizlik ekler ve sona ek ses parçaları ekler (WAV çıktı).
// Kullanım:
//   node video/ses-duzenle.js <seslendirme> <cikis.wav> --sessizlik 11.8:3,15.1:1.6 --ekle cta.mp3@0.6
//   --sessizlik  "an:süre" çiftleri (saniye, ORİJİNAL kaydın zamanıyla); an, cümle arasındaki bir duraklama olmalı
//   --ekle       "dosya@boşluk": kaydın sonuna, önce `boşluk` saniye sessizlik bırakarak eklenir (birden çok olabilir)
// Gerekenler: Node.js, puppeteer-core ve kurulu Google Chrome (ses çözme Chrome'da yapılır).
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const [giris, cikis, ...arg] = process.argv.slice(2);
const deger = ad => { const i = arg.indexOf(ad); return i >= 0 ? arg[i + 1] : ''; };
const sessizlik = deger('--sessizlik').split(',').filter(Boolean).map(s => s.split(':').map(Number));
const ekler = arg.flatMap((a, i) => (a === '--ekle' ? [arg[i + 1]] : [])).map(s => { const [d, b] = s.split('@'); return { dosya: d, bosluk: Number(b || 0) }; });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const s = await b.newPage(); await s.goto('about:blank');
  const sonuc = await s.evaluate(async (ana64, ekler64, sessizlik, eklerBosluk) => {
    const sr = 44100;
    const coz = async b64 => new OfflineAudioContext(2, sr, sr).decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
    const kanal = (buf, k) => buf.getChannelData(Math.min(k, buf.numberOfChannels - 1));
    const ana = await coz(ana64), ekBuf = [];
    for (const e of ekler64) ekBuf.push(await coz(e));
    // Parçaları sırayla birleştir: [kaynak, başlangıç örneği, bitiş örneği] ya da sessizlik
    const parcalar = []; let onceki = 0;
    for (const [an, sure] of [...sessizlik].sort((a, b) => a[0] - b[0])) {
      const n = Math.round(an * sr); parcalar.push({ buf: ana, a: onceki, z: n }, { sessiz: Math.round(sure * sr) }); onceki = n;
    }
    parcalar.push({ buf: ana, a: onceki, z: ana.length });
    ekBuf.forEach((buf, i) => parcalar.push({ sessiz: Math.round(eklerBosluk[i] * sr) }, { buf, a: 0, z: buf.length }));
    const uzunluk = parcalar.reduce((t, p) => t + (p.sessiz ?? (p.z - p.a)), 0);
    const L = new Float32Array(uzunluk), R = new Float32Array(uzunluk); let o = 0;
    for (const p of parcalar) {
      if (p.sessiz) { o += p.sessiz; continue; }
      L.set(kanal(p.buf, 0).subarray(p.a, p.z), o); R.set(kanal(p.buf, 1).subarray(p.a, p.z), o); o += p.z - p.a;
    }
    // 16 bit PCM WAV
    const v = new DataView(new ArrayBuffer(44 + uzunluk * 4)), yaz = (i, s) => [...s].forEach((c, j) => v.setUint8(i + j, c.charCodeAt(0)));
    yaz(0, 'RIFF'); v.setUint32(4, 36 + uzunluk * 4, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    yaz(36, 'data'); v.setUint32(40, uzunluk * 4, true);
    for (let i = 0; i < uzunluk; i++) {
      v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true);
      v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    }
    const u = new Uint8Array(v.buffer); let str = '';
    for (let i = 0; i < u.length; i += 0x8000) str += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return { b64: btoa(str), sure: uzunluk / sr, anaSure: ana.duration, ekSure: ekBuf.map(x => x.duration) };
  }, fs.readFileSync(giris).toString('base64'), ekler.map(e => fs.readFileSync(e.dosya).toString('base64')), sessizlik, ekler.map(e => e.bosluk));
  fs.writeFileSync(cikis, Buffer.from(sonuc.b64, 'base64'));
  console.log(`${cikis}: ${sonuc.sure.toFixed(2)} sn (seslendirme ${sonuc.anaSure.toFixed(2)} sn, ekler ${sonuc.ekSure.map(x => x.toFixed(2)).join(', ') || '-'})`);
  await b.close();
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
