// Bir bölümün seslendirme parçalarından MP4'e kadar her şeyini üretir.
//   node video/hazirla.js 28-5-22
// Girdi : video/bolumler/<anahtar>/bolum.json ve ses/01.mp3, 02.mp3 … (her seslendirme parçası için bir dosya,
//         bolum.json'daki sırayla)
// Çıktı : zaman.json, seslendirme.wav, karisim.mp4 (ses), <anahtar>.mp4 (video) ve video/cikti/<anahtar>.mp4
// Önce depo kökünden yerel sunucu açın: python -m http.server 8765 --bind 127.0.0.1
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const anahtar = process.argv[2];
if (!anahtar) { console.error('Kullanım: node video/hazirla.js <dönem-yıl-birleşim>'); process.exit(1); }
const KOK = path.resolve(__dirname, '..');
const DIZIN = path.join(__dirname, 'bolumler', anahtar);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TAKIP = path.join(__dirname, 'ses', 'takip-cagrisi.mp3');
// Boşluk kuralları (saniye): parça sonrası `sonra` verilmemişse
const ARA = { sahne_ici: 0.25, sahne_sonu: 0.5, takip_oncesi: 0.5, kapanis_sonrasi: 2.3 };

(async () => {
  const bolum = JSON.parse(fs.readFileSync(path.join(DIZIN, 'bolum.json'), 'utf8'));
  const parcalar = bolum.sahneler.flatMap((s, si) => s.ses.map((p, pi) => ({ ...p, sahne: si, sahneSonu: pi === s.ses.length - 1 })));
  const dosyalar = parcalar.map((_, i) => {
    const ad = path.join(DIZIN, 'ses', String(i + 1).padStart(2, '0'));
    return fs.existsSync(ad + '.wav') ? ad + '.wav' : ad + '.mp3';
  });
  const eksik = dosyalar.filter(f => !fs.existsSync(f));
  if (eksik.length) throw new Error('Eksik seslendirme parçaları: ' + eksik.map(f => path.basename(f)).join(', '));

  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const s = await b.newPage(); await s.goto('about:blank');
  const sonuc = await s.evaluate(async (klipler64, takip64, parcalar, ARA) => {
    const sr = 44100;
    const coz = async b64 => new OfflineAudioContext(2, sr, sr).decodeAudioData(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
    const klipler = []; for (const k of klipler64) klipler.push(await coz(k));
    const takip = await coz(takip64);
    // Zaman çizelgesi
    let imlec = 0; const zp = [];
    parcalar.forEach((p, i) => {
      const sure = klipler[i].duration;
      zp.push({ bas: +imlec.toFixed(3), sure: +sure.toFixed(3), metin: p.metin, sahne: p.sahne });
      imlec += sure + (p.sonra ?? (p.sahneSonu ? ARA.sahne_sonu : ARA.sahne_ici));
    });
    const sonParca = parcalar.length - 1;
    imlec += ARA.takip_oncesi - (parcalar[sonParca].sonra ?? ARA.sahne_sonu);
    const cta = { bas: +imlec.toFixed(3), sure: +takip.duration.toFixed(3) }; cta.son = +(cta.bas + cta.sure).toFixed(3);
    const toplam = +(cta.son + ARA.kapanis_sonrasi).toFixed(2);
    // Sahne sınırları: ilk sahne 0'da; diğerleri ilk parçalarının başında
    const sahneSayisi = Math.max(...parcalar.map(p => p.sahne)) + 1, sahneler = [];
    for (let i = 0; i < sahneSayisi; i++) {
      const ilk = zp.find(p => p.sahne === i);
      sahneler.push({ bas: i === 0 ? 0 : ilk.bas });
    }
    sahneler.forEach((x, i) => { x.son = sahneler[i + 1]?.bas ?? toplam; });
    // Seslendirme: parçalar yerlerine, sonra takip çağrısı
    const uzunluk = Math.round(cta.son * sr) + sr, L = new Float32Array(uzunluk), R = new Float32Array(uzunluk);
    const yerlestir = (buf, t) => {
      const o = Math.round(t * sr), a = buf.getChannelData(0), bb = buf.getChannelData(Math.min(1, buf.numberOfChannels - 1));
      L.set(a.subarray(0, Math.min(a.length, uzunluk - o)), o); R.set(bb.subarray(0, Math.min(bb.length, uzunluk - o)), o);
    };
    klipler.forEach((k, i) => yerlestir(k, zp[i].bas)); yerlestir(takip, cta.bas);
    const v = new DataView(new ArrayBuffer(44 + uzunluk * 4)), yaz = (i, str) => [...str].forEach((c, j) => v.setUint8(i + j, c.charCodeAt(0)));
    yaz(0, 'RIFF'); v.setUint32(4, 36 + uzunluk * 4, true); yaz(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
    yaz(36, 'data'); v.setUint32(40, uzunluk * 4, true);
    for (let i = 0; i < uzunluk; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    const u = new Uint8Array(v.buffer); let str = '';
    for (let i = 0; i < u.length; i += 0x8000) str += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return { wav: btoa(str), zaman: { parcalar: zp, sahneler, cta, toplam } };
  }, dosyalar.map(f => fs.readFileSync(f).toString('base64')), fs.readFileSync(TAKIP).toString('base64'), parcalar, ARA);
  await b.close();

  if (sonuc.zaman.toplam > 59.9) console.warn(`UYARI: video ${sonuc.zaman.toplam} sn; Shorts için 60 sn altında kalmalı. Senaryoyu kısaltın.`);
  const zaman = { ...sonuc.zaman, ses: `/video/bolumler/${anahtar}/karisim.mp4` };
  fs.writeFileSync(path.join(DIZIN, 'zaman.json'), JSON.stringify(zaman, null, 1));
  fs.writeFileSync(path.join(DIZIN, 'seslendirme.wav'), Buffer.from(sonuc.wav, 'base64'));
  console.log(`zaman.json: ${zaman.parcalar.length} parça, ${zaman.sahneler.length} sahne, toplam ${zaman.toplam} sn`);

  // Müzik: çift numaralı birleşimde A, tekte B (video/muzik/README.md)
  const muzik = path.join(__dirname, 'muzik', `alt-muzik-${bolum.birlesim % 2 === 0 ? 'a' : 'b'}.mp3`);
  const calistir = (betik, ...arg) => execFileSync(process.execPath, [path.join(__dirname, betik), ...arg], { stdio: 'inherit', cwd: KOK, env: process.env });
  calistir('karistir.js', path.join(DIZIN, 'seslendirme.wav'), muzik, path.join(DIZIN, 'karisim'), String(zaman.toplam));
  calistir('disa-aktar.js', anahtar);
  const mp4 = path.join(__dirname, 'cikti', `${anahtar}.mp4`);
  fs.copyFileSync(mp4, path.join(DIZIN, `${anahtar}.mp4`));
  // Video küçük resmi (isteğe bağlı) ve Sheet'e yazılacak açıklamaların yerel kopyası
  if (bolum.kapak) calistir('gorseller.js', anahtar);
  const so = bolum.sosyal || {};
  fs.writeFileSync(path.join(DIZIN, 'aciklamalar.txt'), [
    'MANŞET', so.manset || '', '', 'YOUTUBE BAŞLIĞI', so.youtube_baslik || '', '', 'YOUTUBE AÇIKLAMASI', so.youtube_aciklama || '', '',
    'YOUTUBE ETİKETLERİ', so.etiketler || '', '', 'INSTAGRAM AÇIKLAMASI', so.instagram_aciklama || '', '',
    'TIKTOK AÇIKLAMASI', so.tiktok_aciklama || '', ''].join('\n'));
  console.log(`Hazır: ${path.join(DIZIN, `${anahtar}.mp4`)} (müzik: ${path.basename(muzik)})`);
})().catch(e => { console.error('HATA:', e.message); process.exit(1); });
