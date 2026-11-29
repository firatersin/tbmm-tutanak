// 26 Kasım 2026 Perşembe · 28. Dönem 5. Yasama Yılı 22. Birleşim özeti (ham tutanak).
// Kaynak: TBMM Genel Kurul tutanak özeti ve tutanak metni. Seslendirme: ElevenLabs, Pınar;
// müzik: video/muzik/alt-muzik-a.mp3. Ses: video/ses/2026-11-26-karisim.mp4 (video/ses-duzenle.js + karistir.js).
// Zamanlar düzenlenmiş seslendirmedeki cümle başlangıçlarına göredir (saniye); geçişler duraklamalara oturur.
import { W, H, M, CW, R, SERIF, SANS, E, ar, gorun, lerp, sinir, rastgele,
  yazi, olc, sar, yukselenYazi, kutu, ikon, saat, saatAci } from './motor.js';

const SURE = 58.5;
const S = [0, 4.55, 15.35, 29.2, 37.2, 46.2, SURE];   // üst bantta altı bölüm

const ALTYAZI = [
  [0.00, 2.36, 'Perşembe günü Meclis’te neler oldu?'],
  [2.36, 4.50, 'Kısaca anlatalım.'],
  [4.50, 7.50, 'Genel Kurul, saat ikiyi bir geçe (14.01) açıldı.'],
  [7.50, 15.20, 'İlk sözler; Yozgat, İstanbul ve Erzurum içindi.'],
  [15.20, 19.55, 'Ardından, 46 milletvekili söz aldı:'],
  [19.55, 29.00, 'fon mağdurları, Eskişehir’deki helikopter kazası, elektrik kesintileri, esnaf ve emekliler.'],
  [29.00, 31.80, 'Üç parti, Meclis araştırması istedi.'],
  [31.80, 34.05, 'Yeni Yol’un önerisi reddedildi.'],
  [34.05, 37.00, 'İYİ Parti’nin önerisi de reddedildi.'],
  [37.00, 40.95, 'Sıra CHP’nin önerisine geldiğinde, yoklama istendi.'],
  [40.95, 46.00, 'Yeter sayı bulunamadı; Genel Kurul yediye on bir kala (18.49) kapandı.'],
  [46.00, 48.60, 'Meclis, salı günü yeniden toplanıyor.'],
  [48.60, 51.50, 'Gündemde, 2027 bütçesi var.'],
  [51.85, 56.20, 'Meclis’te olup biteni kaçırmamak için bizi takip etmeyi unutmayın.'],
];

const RENK = {
  'AK Parti': '#F39200', 'Yeni Parti': '#C8102E', 'DEM Parti': '#7B2D8E', 'MHP': '#A3161A', 'CHP': '#E30A17',
  'İYİ Parti': '#1FA3DC', 'Yeni Yol': '#1F5FA8', 'Diğer': '#8A8578',
};
const TARALI = new Set(['Yeni Parti']);   // CHP ile aynı renk ailesi: yalnızca renkle ayrılmasın

// Genel Kurul sandalye dağılımı (uygulamanın üye listesi; küçük partiler ve bağımsızlar "Diğer")
const SANDALYE_DAGILIMI = [['AK Parti', 283], ['Yeni Parti', 90], ['DEM Parti', 56], ['MHP', 46], ['CHP', 45], ['İYİ Parti', 26], ['Yeni Yol', 20], ['Diğer', 29]];
// Kısa açıklama yapan 46 milletvekili (tutanak özeti × üye listesi; Diğer: DSP, YRP, HÜDA PAR birer)
const SOZ_ALANLAR = [['Yeni Parti', 15], ['CHP', 7], ['DEM Parti', 7], ['AK Parti', 4], ['MHP', 4], ['Yeni Yol', 4], ['İYİ Parti', 2], ['Diğer', 3]];

// Gündem dışı konuşmalar (tutanak metninden)
const GUNDEM_DISI = [
  { il: 'YOZGAT', ad: 'İbrahim Ethem Sedef', parti: 'MHP', t: 8.85,
    madde: ['Göçü durdurmak için sanayi ve istihdam yatırımı', 'Çevre yolu ve şehir merkezindeki otopark sorunu'] },
  { il: 'İSTANBUL', ad: 'Cengiz Çiçek', parti: 'DEM Parti', t: 9.45,
    madde: ['İşaret dili tercümanı yalnızca 2 hastanede var', 'İşaret dilinin ana dil olarak tanınması talebi'] },
  { il: 'ERZURUM', ad: 'Mehmet Emin Öz', parti: 'AK Parti', t: 10.1,
    madde: ['2003’ten bu yana DSİ yatırımı yaklaşık 103 milyar TL', 'Söylemez Barajı ile 350 bin dekar sulama hedefi'] },
];
// Öne çıkan başlıklar (kısa açıklamalardan)
const KONULAR = [
  { ad: 'Fon mağdurları', ozet: 'Anaparaların ödenip ödenmeyeceği hükûmete soruldu', ikon: 'fon', t: 19.6 },
  { ad: 'Eskişehir’de düşen askerî helikopter', ozet: 'Eğitim uçuşunda 5 asker şehit oldu; araştırma istendi', ikon: 'heli', t: 21.2 },
  { ad: 'Elektrik kesintileri', ozet: 'Hatay ve Artvin’de uzun süren kesintiler anlatıldı', ikon: 'ampul', t: 22.9 },
  { ad: 'Esnafın sorunları', ozet: 'Kapanan dükkânlar; zincir marketlere düzenleme talebi', ikon: 'esnaf', t: 24.95 },
  { ad: 'Emekliler', ozet: 'Maaşların yetersizliği; kademeli emeklilik çağrısı', ikon: 'emekli', t: 25.55 },
];
const ONERI = [
  { parti: 'Yeni Yol', konu: 'Tera Portföy fon tasfiyelerindeki kayıplar', ret: 32.95 },
  { parti: 'İYİ Parti', konu: 'TSK’ya ait kara ve hava araçlarındaki kazalar', ret: 35.35 },
  { parti: 'CHP', konu: 'Askerî hava aracı kazaları (Eskişehir)', ret: null },
];

// ---------- Ortak ölçüler ----------
const SAAT = { x: M + 44, y: 412, r: 44 };
const KONUSMACI = GUNDEM_DISI.map((_, i) => ({ x: M, y: 600 + i * 246, w: CW, h: 230 }));
const CUBUK = { x: M, y: 742, w: CW, h: 56 };          // 46 milletvekilinin parti dağılımı
const CUBUK_INCE = { x: M, y: 458, w: CW, h: 12 };     // konu kartlarının üstünde
const KONU = KONULAR.map((_, i) => ({ x: M, y: 560 + i * 140, w: CW, h: 128 }));
const YUVA = [620, 830, 1040].map(y => ({ x: M, y, w: CW, h: 190 }));
const BASLIK = { x: M, y: 330, w: CW, h: 120 };
const TAKVIM = { x: M, y: 520, w: 340, h: 380 };
const lerpKutu = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });

const SANDALYE = (() => {
  const toplam = SANDALYE_DAGILIMI.reduce((a, p) => a + p[1], 0), siraSayisi = 11, ic = 170, dis = 430;
  const yaricap = [...Array(siraSayisi)].map((_, i) => ic + i * (dis - ic) / (siraSayisi - 1));
  const tY = yaricap.reduce((a, b) => a + b, 0);
  const adet = yaricap.map(r => Math.round(toplam * r / tY));
  adet[siraSayisi - 1] += toplam - adet.reduce((a, b) => a + b, 0);
  const s = [];
  yaricap.forEach((r, i) => { for (let j = 0; j < adet[i]; j++) s.push({ r, aci: Math.PI - Math.PI * j / (adet[i] - 1) }); });
  s.sort((a, b) => b.aci - a.aci || a.r - b.r);
  let k = 0;
  for (const [p, n] of SANDALYE_DAGILIMI) for (let j = 0; j < n; j++, k++) Object.assign(s[k], { p, renk: RENK[p], halka: TARALI.has(p), sira: k / toplam });
  s.forEach((x, i) => { x.bos = rastgele(i) < 0.74; x.bosZaman = 40.1 + rastgele(i + 999) * 1.4; });
  return s;
})();

// ---------- Ortak çizim parçaları ----------
function kartGovde(c, k, alfa = 1, dolgu = R.yuzey) {
  if (alfa <= 0) return;
  c.save(); c.globalAlpha *= alfa;
  c.shadowColor = 'rgba(28,26,23,0.06)'; c.shadowBlur = 24; c.shadowOffsetY = 6;
  kutu(c, k.x, k.y, k.w, k.h, 22, dolgu);
  c.shadowColor = 'transparent';
  if (dolgu === R.yuzey) kutu(c, k.x, k.y, k.w, k.h, 22, null, R.cizgi, 2);
  c.restore();
}
function partiKare(c, parti, x, y, boyut = 26) {
  if (TARALI.has(parti)) { kutu(c, x, y, boyut, boyut, 6, R.kagit, RENK[parti], 4); return; }
  kutu(c, x, y, boyut, boyut, 6, RENK[parti] || RENK['Diğer']);
}
/** Taralı (çizgili) dolgu: aynı renk ailesindeki partiler yalnızca renkle ayrılmasın */
function tarali(c, x, y, w, h, renk) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#F6E3E3'; c.fillRect(x, y, w, h);
  c.strokeStyle = renk; c.lineWidth = 5;
  for (let i = -h; i < w + h; i += 12) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.stroke(); }
  c.restore();
}
/** Partilere göre yığılmış yatay çubuk; ilerle: 0..1 soldan sağa dolma */
function dagilimCubugu(c, k, dagilim, ilerle, alfa = 1) {
  if (alfa <= 0) return;
  const toplam = dagilim.reduce((a, p) => a + p[1], 0), bosluk = k.h > 30 ? 4 : 2;
  c.save(); c.globalAlpha *= alfa;
  c.beginPath(); c.roundRect(k.x, k.y, k.w, k.h, Math.min(14, k.h / 2)); c.clip();
  c.fillStyle = R.kagit2; c.fillRect(k.x, k.y, k.w, k.h);
  let x = k.x, birikim = 0;
  for (const [p, n] of dagilim) {
    const bas = birikim / toplam; birikim += n;
    const g = sinir((ilerle - bas) / (n / toplam)) * (k.w * n / toplam);
    if (g > 0) {
      const w = Math.max(0, g - bosluk);
      if (TARALI.has(p)) tarali(c, x, k.y, w, k.h, RENK[p]); else { c.fillStyle = RENK[p]; c.fillRect(x, k.y, w, k.h); }
    }
    x += k.w * n / toplam;
  }
  c.restore();
}
function lejant(c, dagilim, y, alfa, o = { boyut: 30, agirlik: 500 }) {
  if (alfa <= 0) return;
  const satirlar = [dagilim.slice(0, 4), dagilim.slice(4)];
  satirlar.forEach((satir, si) => {
    const g = satir.map(([p, n]) => olc(c, `${p} ${n}`, o) + 40);
    let x = M;
    const aralik = (CW - g.reduce((a, b) => a + b, 0)) / Math.max(1, satir.length - 1);
    satir.forEach(([p, n], j) => {
      const yy = y + si * 54;
      c.save(); c.globalAlpha *= alfa; partiKare(c, p, x, yy - 24, 26); c.restore();
      const g1 = yazi(c, p + ' ', x + 38, yy, { ...o, alfa });
      yazi(c, String(n), x + 38 + g1, yy, { ...o, agirlik: 700, renk: R.murekkep3, alfa });
      x += g[j] + aralik;
    });
  });
}
/** Metni tek satıra sığacak en büyük boyutta yazar */
function sigdir(c, s, x, y, genislik, o) {
  let boyut = o.boyut;
  while (boyut > 20 && olc(c, s, { ...o, boyut }) > genislik) boyut -= 1;
  return yazi(c, s, x, y, { ...o, boyut });
}

// ---------- 1 · Açılış: Genel Kurul yayları → küçük saat ----------
function sahne1(c, t) {
  if (t > 4.7) return;
  const k = ar(t, 3.7, 4.55, E.icDis);
  const merkez = { x: 540, y: 1340 }, yaricaplar = [340, 270, 200, 130];
  c.save(); c.lineCap = 'round';
  yaricaplar.forEach((r, i) => {
    const ciz = ar(t, 0.05 + i * 0.16, 1.5 + i * 0.16, E.icDis);
    if (ciz <= 0) return;
    const x = lerp(merkez.x, SAAT.x, k), y = lerp(merkez.y, SAAT.y, k);
    if (i === 0) {
      const rr = lerp(r, SAAT.r, k), dolgu = sinir((k - .65) / .35);
      if (dolgu > 0) { c.save(); c.globalAlpha = dolgu; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fillStyle = R.yuzey; c.fill(); c.restore(); }
      c.beginPath(); c.arc(x, y, rr, Math.PI, Math.PI + Math.PI * ciz * (1 + k));
      c.strokeStyle = k > 0 ? R.murekkep : R.cizgiG; c.lineWidth = lerp(4, 3.5, k); c.stroke();
      return;
    }
    c.globalAlpha = 1 - k;
    c.beginPath(); c.arc(x, y, r * (1 - k * .8), Math.PI, Math.PI + Math.PI * ciz);
    c.strokeStyle = i === 3 ? R.vurgu : (i === 2 ? R.cizgiG : R.cizgi); c.lineWidth = i === 3 ? 6 : 4; c.stroke();
    c.globalAlpha = 1;
  });
  c.restore();
  const kursu = gorun(t, 1.2, 3.4, .5, .35);
  if (kursu > 0) { c.save(); c.globalAlpha = kursu; kutu(c, 514, 1304, 52, 36, 4, R.vurgu); c.restore(); }

  const cik = i => ar(t, 3.3 + i * .06, 3.8 + i * .06, E.giris);
  const dy = i => -90 * cik(i);
  yazi(c, '26 KASIM 2026 · 22. BİRLEŞİM', M + 56, 470 + dy(0), { boyut: 32, agirlik: 600, aralik: 4, renk: R.vurgu, alfa: ar(t, .25, .8) * (1 - cik(0)) });
  c.save(); c.globalAlpha = ar(t, .25, .8) * (1 - cik(0)); kutu(c, M, 458 + dy(0), 40, 4, 2, R.vurgu); c.restore();
  const kelime = (s, x, y, a, o) => yukselenYazi(c, s, x, y + dy(1), ar(t, a, a + .7), { aile: SERIF, boyut: 168, agirlik: 500, aralik: -3, ...o, alfa: 1 - cik(1) });
  kelime('Meclis’te', M, 680, .35);
  const g = olc(c, 'bir ', { aile: SERIF, boyut: 168, agirlik: 500, aralik: -3 });
  kelime('bir', M, 860, .55);
  kelime('Perşembe', M + g, 860, .72, { italik: true, renk: R.vurgu, agirlik: 400 });
  yazi(c, 'Genel Kurul’da neler oldu?', M, 960 + dy(2), { boyut: 48, renk: R.murekkep2, alfa: ar(t, 1.35, 1.9) * (1 - cik(2)) });
}

// ---------- 2 · Açılış satırı ve gündem dışı konuşmalar ----------
function sahne2(c, t) {
  if (t < 3.5 || t > 15.6) return;
  const cik = ar(t, 14.55, 15.35, E.icDis), ust = 1 - ar(t, 14.55, 14.95);
  if (t >= 4.55) {
    const k = ar(t, 4.6, 5.9, E.icDis), a = saatAci(14 * 60 + 1);
    saat(c, SAAT.x, SAAT.y - 40 * cik, SAAT.r, a.akrep * k, (a.yelkovan + 360) * k, { alfa: ust, isaretAlfa: ar(t, 4.3, 4.8) });
  }
  const g = olc(c, '14.01', { aile: SERIF, boyut: 76, agirlik: 500, aralik: -2 });
  yukselenYazi(c, '14.01', M + 112, 438 - 40 * cik, ar(t, 4.95, 5.5), { aile: SERIF, boyut: 76, agirlik: 500, aralik: -2, alfa: ust });
  yazi(c, 'Genel Kurul açıldı · 4 oturum', M + 136 + g, 430 - 40 * cik, { boyut: 34, agirlik: 500, renk: R.murekkep2, alfa: ar(t, 5.5, 6.0) * ust });
  yazi(c, 'İLK SÖZ · GÜNDEM DIŞI KONUŞMALAR', M, 560 - 40 * cik, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, 7.45, 7.9) * ust });

  GUNDEM_DISI.forEach((s, i) => {
    const gir = ar(t, s.t, s.t + .6);
    if (gir <= 0) return;
    // Kartlar 3. sahnede parti dağılımı çubuğunda birleşir
    const k0 = { ...KONUSMACI[i], y: KONUSMACI[i].y + (1 - gir) * 60 };
    const k = lerpKutu(k0, CUBUK, ar(t, 14.65 + i * .08, 15.3 + i * .08, E.icDis));
    kartGovde(c, k, gir * (1 - ar(t, 15.05, 15.45)));
    const ic = gir * ust;
    if (ic <= 0) return;
    yazi(c, s.il, k.x + 32, k.y + 50, { boyut: 26, agirlik: 700, aralik: 3, renk: R.vurgu, alfa: ic });
    yazi(c, s.ad, k.x + 32, k.y + 102, { aile: SERIF, boyut: 44, agirlik: 500, alfa: ic });
    const pg = olc(c, s.parti, { boyut: 28, agirlik: 600 });
    c.save(); c.globalAlpha = ic; partiKare(c, s.parti, k.x + k.w - 32 - pg - 38, k.y + 78, 26); c.restore();
    yazi(c, s.parti, k.x + k.w - 32, k.y + 100, { boyut: 28, agirlik: 600, renk: R.murekkep2, hiza: 'right', alfa: ic });
    s.madde.forEach((m, j) => {
      const ma = ic * ar(t, s.t + .3 + j * .2, s.t + .8 + j * .2);
      c.save(); c.globalAlpha = ma; c.beginPath(); c.arc(k.x + 40, k.y + 148 + j * 44, 5, 0, Math.PI * 2); c.fillStyle = R.vurgu; c.fill(); c.restore();
      sigdir(c, m, k.x + 60, k.y + 158 + j * 44, k.w - 92, { boyut: 30, renk: R.murekkep2, alfa: ma });
    });
  });
}

// ---------- 3 · 46 milletvekili: parti dağılımı ve öne çıkan başlıklar ----------
function sahne3(c, t) {
  if (t < 14.6 || t > 29.4) return;
  const kucul = ar(t, 19.0, 19.8, E.icDis);                    // sayılar başlık satırına, çubuk inceye
  const cik = ar(t, 28.3, 29.15, E.icDis), cikAlfa = 1 - ar(t, 28.3, 28.7, E.dogrusal);
  // Parti dağılımı çubuğu (konuşmacı kartlarından devralır)
  const cubuk = lerpKutu(CUBUK, CUBUK_INCE, kucul);
  dagilimCubugu(c, { ...cubuk, y: cubuk.y - 60 * cik }, SOZ_ALANLAR, ar(t, 15.9, 17.6, E.icDis), ar(t, 15.2, 15.5) * cikAlfa);
  // Büyük sayılar
  const buyuk = 1 - ar(t, 19.0, 19.45);
  const say = (hedef, a, b) => Math.round(hedef * ar(t, a, b, E.cikis5));
  yukselenYazi(c, String(say(46, 15.5, 17.2)), M - 8, 680 - 120 * kucul, ar(t, 15.4, 16.0), { aile: SERIF, boyut: 230, agirlik: 500, aralik: -8, alfa: buyuk });
  yazi(c, 'milletvekili söz aldı', M + 260, 600 - 120 * kucul, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, 15.9, 16.4) * buyuk });
  yazi(c, 'kısa açıklama yaptı: 49', M + 260, 660 - 120 * kucul, { boyut: 34, renk: R.murekkep3, alfa: ar(t, 16.4, 16.9) * buyuk });
  lejant(c, SOZ_ALANLAR, 870, ar(t, 17.0, 17.6) * (1 - ar(t, 18.9, 19.3)));
  // Başlık satırı (küçülmüş hali)
  const baslik = ar(t, 19.35, 19.8) * cikAlfa;
  const g1 = yazi(c, '46 milletvekili', M, 430 - 60 * cik, { boyut: 36, agirlik: 700, alfa: baslik });
  yazi(c, ' · 49 kısa açıklama', M + g1, 430 - 60 * cik, { boyut: 36, agirlik: 500, renk: R.murekkep3, alfa: baslik });
  yazi(c, 'ÖNE ÇIKAN BAŞLIKLAR', M, 528 - 60 * cik, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, 19.4, 19.9) * cikAlfa });

  KONULAR.forEach((k, i) => {
    const gir = ar(t, k.t, k.t + .55);
    if (gir <= 0) return;
    let kk = { ...KONU[i], x: KONU[i].x + (1 - gir) * 70 }, alfa = gir;
    const icerik = 1 - ar(t, 28.3, 28.65, E.dogrusal);
    if (i < 3) kk = lerpKutu(kk, YUVA[i], cik);                   // önerge kartlarına dönüşür
    else { kk = { ...kk, x: kk.x + 420 * ar(t, 28.3, 28.9, E.giris) }; alfa *= 1 - ar(t, 28.3, 28.8); }
    if (t > 29.2 && i < 3) return;
    kartGovde(c, kk, alfa);
    const ia = alfa * icerik;
    if (ia <= 0) return;
    c.save(); c.globalAlpha = ia; kutu(c, kk.x + 24, kk.y + 32, 64, 64, 16, R.vurguAcik); c.restore();
    ikon(c, k.ikon, kk.x + 36, kk.y + 44, 40, R.vurgu, 1.8, ia);
    sigdir(c, k.ad, kk.x + 112, kk.y + 56, kk.w - 140, { boyut: 34, agirlik: 600, alfa: ia });
    sigdir(c, k.ozet, kk.x + 112, kk.y + 98, kk.w - 140, { boyut: 28, renk: R.murekkep2, alfa: ia * ar(t, k.t + .35, k.t + .8) });
  });
}

// ---------- 4 · Üç araştırma önerisi ----------
function onergeIcerik(c, k, o, alfa, soluk = 1) {
  if (alfa <= 0) return;
  c.save(); c.globalAlpha *= alfa * soluk;
  partiKare(c, o.parti, k.x + 32, k.y + 34, 26);
  yazi(c, o.parti.toLocaleUpperCase('tr'), k.x + 72, k.y + 57, { boyut: 28, agirlik: 700, aralik: 3, renk: R.murekkep3 });
  sar(c, o.konu, 470, { boyut: 40, agirlik: 500 }).slice(0, 2)
    .forEach((s, j) => yazi(c, s, k.x + 32, k.y + 116 + j * 50, { boyut: 40, agirlik: 500 }));
  c.restore();
}
function muhur(c, x, y, k, metin, renk, ikonAd, alfa = 1) {
  if (k <= 0 || alfa <= 0) return;
  const olcek = lerp(2.1, 1, E.geriCikis(k)), g = olc(c, metin, { boyut: 30, agirlik: 700, aralik: 2 }) + (ikonAd ? 74 : 44);
  c.save(); c.globalAlpha = Math.min(1, k * 2) * alfa; c.translate(x, y); c.rotate(-8 * Math.PI / 180); c.scale(olcek, olcek);
  kutu(c, -g / 2, -34, g, 68, 12, 'rgba(250,248,244,0.92)', renk, 4);
  let x0 = -g / 2 + 22;
  if (ikonAd) { ikon(c, ikonAd, x0, -15, 30, renk, 3); x0 += 40; }
  yazi(c, metin, x0, 11, { boyut: 30, agirlik: 700, aralik: 2, renk });
  c.restore();
}
function sahne4(c, t) {
  if (t < 28.9 || t > 37.4) return;
  const cik = ar(t, 36.2, 37.1, E.icDis);
  yukselenYazi(c, '3 parti, 3 araştırma önerisi', M, 560 - 120 * cik, ar(t, 29.1, 29.7), { aile: SERIF, boyut: 76, agirlik: 500, aralik: -1.5, alfa: 1 - cik });
  ONERI.forEach((o, i) => {
    let k = YUVA[i], alfa = 1;
    if (i < 2) { k = { ...k, x: k.x - 1100 * ar(t, 36.2 + i * .08, 36.9 + i * .08, E.giris) }; alfa = 1 - ar(t, 36.3, 36.9); }
    else k = lerpKutu(k, BASLIK, cik);                          // CHP kartı başlık bandına dönüşür
    if (t >= 29.2 && !(i === 2 && t > 37.2)) kartGovde(c, k, alfa);
    const reddedildi = o.ret ? ar(t, o.ret, o.ret + .45) : 0;
    const soluk = o.ret ? 1 - .42 * ar(t, o.ret + .35, o.ret + .8) : 1;
    onergeIcerik(c, k, o, ar(t, 28.95 + i * .15, 29.45 + i * .15) * (i === 2 ? 1 - ar(t, 36.2, 36.55, E.dogrusal) : alfa), soluk);
    if (o.ret) muhur(c, k.x + k.w - 180, k.y + k.h / 2, reddedildi, 'KABUL EDİLMEDİ', R.ret, 'carpi', alfa);
    else {
      const g = ar(t, 31.0, 31.5) * (1 - ar(t, 36.2, 36.5));
      if (g > 0) {
        const nabiz = .5 + .5 * Math.sin((t - 31.0) * Math.PI * 1.6);
        c.save(); c.globalAlpha = g;
        kutu(c, k.x + k.w - 220 - nabiz * 6, k.y + k.h / 2 - 34 - nabiz * 6, 188 + nabiz * 12, 68 + nabiz * 12, 16, null, `rgba(30,82,96,${.35 * (1 - nabiz)})`, 3);
        kutu(c, k.x + k.w - 220, k.y + k.h / 2 - 34, 188, 68, 12, R.vurguAcik, R.vurgu, 3);
        yazi(c, 'SIRADA', k.x + k.w - 126, k.y + k.h / 2 + 11, { boyut: 30, agirlik: 700, aralik: 3, renk: R.vurgu, hiza: 'center' });
        c.restore();
      }
    }
  });
}

// ---------- 5 · Yoklama: sandalyeler boşalır, saat 18.49'a döner ----------
function sahne5(c, t) {
  if (t < 36.6 || t > 46.4) return;
  const cik = ar(t, 45.3, 46.0, E.icDis);
  const kucul = ar(t, 42.4, 43.3, E.icDis);
  const bantAlfa = 1 - cik;
  if (t >= 37.2) kartGovde(c, { ...BASLIK, y: BASLIK.y - 60 * cik }, bantAlfa);
  const ic = ar(t, 36.9, 37.35) * bantAlfa;
  if (ic > 0) {
    c.save(); c.globalAlpha = ic;
    partiKare(c, 'CHP', M + 32, BASLIK.y + 30 - 60 * cik, 26);
    yazi(c, 'CHP’NİN ÖNERİSİ OYLANIYOR', M + 72, BASLIK.y + 53 - 60 * cik, { boyut: 28, agirlik: 700, aralik: 3, renk: R.murekkep3 });
    yazi(c, 'Askerî hava aracı kazaları araştırması', M + 32, BASLIK.y + 98 - 60 * cik, { boyut: 36, agirlik: 500 });
    c.restore();
    const y = ar(t, 39.3, 39.8, E.geriCikis);
    if (y > 0) {
      c.save(); c.globalAlpha = ic * Math.min(1, y * 2);
      const x = M + CW - 230, yy = BASLIK.y + 30 - 60 * cik, olcek = lerp(1.6, 1, y);
      c.translate(x + 100, yy + 30); c.scale(olcek, olcek);
      kutu(c, -100, -30, 200, 60, 30, R.vurgu);
      yazi(c, 'YOKLAMA', 0, 11, { boyut: 28, agirlik: 700, aralik: 3, renk: R.kagit, hiza: 'center' });
      c.restore();
    }
  }
  const mx = 540, my = lerp(1010, 760, kucul) - 120 * cik, olcek = lerp(1, .72, kucul);
  c.save(); c.globalAlpha = 1 - cik;
  for (const s of SANDALYE) {
    const g = ar(t, 37.15 + s.sira * 1.3, 37.5 + s.sira * 1.3, E.geriCikis);
    if (g <= 0) continue;
    const x = mx + Math.cos(s.aci) * s.r * olcek, y = my - Math.sin(s.aci) * s.r * olcek, r = 9.5 * olcek * g;
    const bos = s.bos ? ar(t, s.bosZaman, s.bosZaman + .45) : 0;
    c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, Math.PI * 2);
    if (bos > 0) {
      c.fillStyle = R.kagit; c.fill(); c.strokeStyle = R.cizgiG; c.lineWidth = 2 * olcek; c.stroke();
      if (bos < 1) { c.globalAlpha = (1 - cik) * (1 - bos); c.fillStyle = s.renk; c.fill(); c.globalAlpha = 1 - cik; }
    } else if (s.halka) { c.lineWidth = 4 * olcek; c.strokeStyle = s.renk; c.stroke(); }
    else { c.fillStyle = s.renk; c.fill(); }
  }
  c.restore();
  lejant(c, SANDALYE_DAGILIMI, 1085, ar(t, 38.0, 38.7) * (1 - ar(t, 40.9, 41.3)), { boyut: 28, agirlik: 500 });
  const ys = 1 - ar(t, 42.4, 42.8);
  yukselenYazi(c, 'Toplantı yeter sayısı', 540, 1120, ar(t, 41.1, 41.6), { aile: SERIF, boyut: 64, agirlik: 500, hiza: 'center', alfa: ys });
  yukselenYazi(c, 'bulunamadı', 540, 1196, ar(t, 41.35, 41.85), { aile: SERIF, boyut: 64, italik: true, renk: R.ret, hiza: 'center', alfa: ys });
  yazi(c, 'Gerekli: 200 milletvekili (üye tam sayısının üçte biri)', 540, 1256, { boyut: 28, renk: R.murekkep3, hiza: 'center', alfa: ar(t, 41.6, 42.0) * ys });

  const saatG = ar(t, 42.6, 43.2, E.geriCikis);
  if (saatG > 0 && t < 45.9) {
    const don = ar(t, 42.85, 44.95, E.icDis), a0 = saatAci(14 * 60 + 1), a1 = saatAci(18 * 60 + 49);
    const akrep = lerp(a0.akrep, a1.akrep, don), yelkovan = lerp(a0.yelkovan, a1.yelkovan + 4 * 360, don);
    const tasi = ar(t, 45.3, 45.85, E.icDis), cevir = ar(t, 45.55, 45.85, E.giris);
    const x = lerp(240, TAKVIM.x + TAKVIM.w / 2, tasi), y = lerp(1200, TAKVIM.y + TAKVIM.h / 2, tasi), r = lerp(118, 160, tasi) * lerp(.6, 1, saatG);
    saat(c, x, y, r, akrep, yelkovan, { yelkovanRenk: R.ret, alfa: Math.min(1, saatG * 1.5), olcekY: 1 - cevir });
  }
  const yazilar = 1 - ar(t, 45.2, 45.6);
  yukselenYazi(c, '18.49', 400, 1250, ar(t, 43.75, 44.4), { aile: SERIF, boyut: 170, agirlik: 500, aralik: -6, alfa: yazilar });
  yazi(c, 'Birleşime son verildi', 406, 1318, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, 44.2, 44.7) * yazilar });
}

// ---------- 6 · Sıradaki birleşim, bütçe, takip çağrısı ve kapanış ----------
function takipKarti(c, t, y, alfa) {
  if (alfa <= 0) return;
  c.save(); c.globalAlpha *= alfa; c.translate(0, (1 - ar(t, 51.7, 52.3)) * 50);
  kutu(c, M, y, CW, 180, 28, R.vurgu);
  c.beginPath(); c.arc(M + 70, y + 90, 38, 0, Math.PI * 2); c.fillStyle = 'rgba(250,248,244,0.16)'; c.fill();
  ikon(c, 'takip', M + 52, y + 72, 36, R.kagit, 2);
  yazi(c, 'Meclis’te olup biteni kaçırmamak için', M + 132, y + 78, { boyut: 34, agirlik: 500, renk: 'rgba(250,248,244,0.85)' });
  yazi(c, 'Meclis Ne Yapıyor kanalını takip edin', M + 132, y + 132, { aile: SERIF, boyut: 46, italik: true, renk: R.kagit });
  c.restore();
}
function sahne6(c, t) {
  if (t < 45.7) return;
  const son = 1 - ar(t, 56.65, 57.15, E.giris);
  const ac = ar(t, 45.82, 46.3, E.cikis);
  if (ac > 0 && son > 0) {
    c.save(); c.globalAlpha = son; c.translate(TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + TAKVIM.h / 2); c.scale(1, ac);
    c.translate(-(TAKVIM.x + TAKVIM.w / 2), -(TAKVIM.y + TAKVIM.h / 2));
    kartGovde(c, TAKVIM);
    c.save(); c.beginPath(); c.roundRect(TAKVIM.x, TAKVIM.y, TAKVIM.w, 80, [22, 22, 0, 0]); c.fillStyle = R.vurgu; c.fill(); c.restore();
    yazi(c, 'ARALIK', TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 54, { boyut: 34, agirlik: 600, aralik: 6, renk: R.kagit, hiza: 'center' });
    yazi(c, '1', TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 280, { aile: SERIF, boyut: 200, agirlik: 500, hiza: 'center' });
    yazi(c, 'Salı', TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 348, { boyut: 40, agirlik: 500, renk: R.murekkep2, hiza: 'center' });
    c.restore();
  }
  yazi(c, 'SIRADAKİ BİRLEŞİM', M, 470, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, 46.1, 46.5) * son });
  yukselenYazi(c, '15.00', 500, 730, ar(t, 46.45, 47.05), { aile: SERIF, boyut: 150, agirlik: 500, aralik: -5, alfa: son });
  yazi(c, 'Genel Kurul toplanıyor', 506, 800, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, 46.8, 47.3) * son });
  const b = ar(t, 48.7, 49.3);
  if (b > 0 && son > 0) {
    c.save(); c.globalAlpha = b * son; c.translate(0, (1 - b) * 60);
    kutu(c, M, 950, CW, 150, 28, R.murekkep);
    ikon(c, 'belge', M + 40, 1001, 48, R.kagit, 1.8);
    const g = yazi(c, 'Gündemde:', M + 120, 1042, { boyut: 44, agirlik: 500, renk: R.kagit });
    yazi(c, '2027 bütçesi', M + 136 + g, 1044, { aile: SERIF, boyut: 60, italik: true, renk: R.kagit });
    c.restore();
  }
  // Her videoda sabit takip çağrısı
  takipKarti(c, t, 1124, ar(t, 51.7, 52.3) * son);

  // Kapanış: açılıştaki yaylar geri gelir, logo
  if (t < 56.85) return;
  c.save(); c.lineCap = 'round';
  [300, 230, 160, 90].forEach((r, i) => {
    const ciz = ar(t, 56.9 + i * .1, 57.85 + i * .1, E.icDis);
    if (ciz <= 0) return;
    c.beginPath(); c.arc(540, 1260, r, Math.PI, Math.PI + Math.PI * ciz);
    c.strokeStyle = i === 3 ? R.vurgu : (i === 2 ? R.cizgiG : R.cizgi); c.lineWidth = i === 3 ? 6 : 4; c.stroke();
  });
  c.restore();
  // Logo: "Meclis" + italik "Ne Yapıyor", içerik genişliğine sığacak en büyük boyutta
  let lb = 104;
  while (lb > 60 && olc(c, 'Meclis ', { aile: SERIF, boyut: lb, agirlik: 600 }) + olc(c, 'Ne Yapıyor', { aile: SERIF, boyut: lb, italik: true }) > CW) lb -= 2;
  const g1 = olc(c, 'Meclis ', { aile: SERIF, boyut: lb, agirlik: 600 }), g2 = olc(c, 'Ne Yapıyor', { aile: SERIF, boyut: lb, italik: true });
  const x0 = 540 - (g1 + g2) / 2;
  yukselenYazi(c, 'Meclis', x0, 800, ar(t, 56.95, 57.5), { aile: SERIF, boyut: lb, agirlik: 600 });
  yukselenYazi(c, 'Ne Yapıyor', x0 + g1, 800, ar(t, 57.05, 57.6), { aile: SERIF, boyut: lb, italik: true, renk: R.murekkep3 });
  yazi(c, 'Taraf tutmadan, kaynağıyla, sade bir dille.', 540, 880, { boyut: 38, renk: R.murekkep2, hiza: 'center', alfa: ar(t, 57.25, 57.75) });
  yazi(c, 'Kaynak: TBMM Genel Kurul tutanağı · 22. Birleşim (ham tutanak)', 540, 1340, { boyut: 26, renk: R.murekkep3, hiza: 'center', alfa: ar(t, 57.35, 57.85) });
}

export default {
  ad: '2026-11-26 · 22. Birleşim',
  sure: SURE,
  ses: '/video/ses/2026-11-26-karisim.mp4',
  sinirlar: S,
  sagEtiket: '26 Kasım 2026',
  altyazi: ALTYAZI,
  ciz(c, t) { sahne1(c, t); sahne2(c, t); sahne3(c, t); sahne4(c, t); sahne5(c, t); sahne6(c, t); },
};
