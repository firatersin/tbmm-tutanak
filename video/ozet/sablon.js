// Meclis Ne Yapıyor · genel özet videosu şablonu.
// Girdi: video/bolumler/<anahtar>/bolum.json (senaryo ve sahne verisi) + zaman.json (video/hazirla.js üretir:
// her seslendirme parçasının başlangıcı ve süresi). Sahne ve öğe zamanları bu ölçümlerden hesaplanır;
// "tetik" alanları, seslendirmede geçen bir ifadeyi gösterir ve öğe o ifade söylendiğinde belirir.
import { W, H, M, CW, R, SERIF, E, ar, gorun, lerp, sinir, rastgele,
  yazi, olc, sar, yukselenYazi, kutu, ikon, saat, saatAci } from './motor.js';

const RENK = {
  'AK Parti': '#F39200', 'Yeni Parti': '#C8102E', 'DEM Parti': '#7B2D8E', 'MHP': '#A3161A', 'CHP': '#E30A17',
  'İYİ Parti': '#1FA3DC', 'Yeni Yol': '#1F5FA8', 'YRP': '#2E7D5B', 'HÜDA PAR': '#4C8C2B', 'Saadet': '#B5123E',
  'TİP': '#D81F26', 'EMEP': '#D9B600', 'DBP': '#5E3A8C', 'DSP': '#2D6DB5', 'DP': '#6B7C8F', 'Bağımsız': '#8A8578', 'Diğer': '#8A8578',
};
const TARALI = new Set(['Yeni Parti']);   // CHP ile aynı renk ailesi: yalnızca renkle ayrılmasın
const renk = p => RENK[p] || RENK['Diğer'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const TAKIP = { metin: 'Meclis’te olup biteni kaçırmamak için bizi takip etmeyi unutmayın.', ses: '/video/ses/takip-cagrisi.mp3' };

/** En çok `n` partiyi ayrı, kalanları "Diğer" olarak toplar */
function grupla(dagilim, n = 7) {
  const s = [...dagilim].sort((a, b) => b[1] - a[1]);
  if (s.length <= n + 1) return s;
  const diger = s.slice(n).reduce((a, p) => a + p[1], 0);
  return [...s.slice(0, n), ['Diğer', diger]];
}

// ---------- Çizim parçaları ----------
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
  if (TARALI.has(parti)) { kutu(c, x, y, boyut, boyut, 6, R.kagit, renk(parti), 4); return; }
  kutu(c, x, y, boyut, boyut, 6, renk(parti));
}
function tarali(c, x, y, w, h, rk) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#F6E3E3'; c.fillRect(x, y, w, h);
  c.strokeStyle = rk; c.lineWidth = 5;
  for (let i = -h; i < w + h; i += 12) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.stroke(); }
  c.restore();
}
function dagilimCubugu(c, k, dagilim, ilerle, alfa = 1) {
  if (alfa <= 0) return;
  const toplam = dagilim.reduce((a, p) => a + p[1], 0) || 1, bosluk = k.h > 30 ? 4 : 2;
  c.save(); c.globalAlpha *= alfa;
  c.beginPath(); c.roundRect(k.x, k.y, k.w, k.h, Math.min(14, k.h / 2)); c.clip();
  c.fillStyle = R.kagit2; c.fillRect(k.x, k.y, k.w, k.h);
  let x = k.x, birikim = 0;
  for (const [p, n] of dagilim) {
    const bas = birikim / toplam; birikim += n;
    const g = sinir((ilerle - bas) / (n / toplam)) * (k.w * n / toplam);
    if (g > 0) {
      const w = Math.max(0, g - bosluk);
      if (TARALI.has(p)) tarali(c, x, k.y, w, k.h, renk(p)); else { c.fillStyle = renk(p); c.fillRect(x, k.y, w, k.h); }
    }
    x += k.w * n / toplam;
  }
  c.restore();
}
function lejant(c, dagilim, y, alfa, o = { boyut: 30, agirlik: 500 }) {
  if (alfa <= 0) return;
  const satirlar = [dagilim.slice(0, 4), dagilim.slice(4, 8)].filter(s => s.length);
  satirlar.forEach((satir, si) => {
    const g = satir.map(([p, n]) => olc(c, `${p} ${n}`, o) + 40);
    let x = M;
    const aralik = satir.length > 1 ? (CW - g.reduce((a, b) => a + b, 0)) / (satir.length - 1) : 0;
    satir.forEach(([p, n], j) => {
      const yy = y + si * 54;
      c.save(); c.globalAlpha *= alfa; partiKare(c, p, x, yy - 24, 26); c.restore();
      const g1 = yazi(c, p + ' ', x + 38, yy, { ...o, alfa });
      yazi(c, String(n), x + 38 + g1, yy, { ...o, agirlik: 700, renk: R.murekkep3, alfa });
      x += g[j] + Math.min(aralik, 60);
    });
  });
}
function sigdir(c, s, x, y, genislik, o) {
  let boyut = o.boyut;
  while (boyut > 20 && olc(c, s, { ...o, boyut }) > genislik) boyut -= 1;
  return yazi(c, s, x, y, { ...o, boyut });
}
function muhur(c, x, y, k, metin, rk, ikonAd, alfa = 1) {
  if (k <= 0 || alfa <= 0) return;
  const olcek = lerp(2.1, 1, E.geriCikis(k)), g = olc(c, metin, { boyut: 30, agirlik: 700, aralik: 2 }) + (ikonAd ? 74 : 44);
  c.save(); c.globalAlpha = Math.min(1, k * 2) * alfa; c.translate(x, y); c.rotate(-8 * Math.PI / 180); c.scale(olcek, olcek);
  kutu(c, -g / 2, -34, g, 68, 12, 'rgba(250,248,244,0.92)', rk, 4);
  let x0 = -g / 2 + 22;
  if (ikonAd) { ikon(c, ikonAd, x0, -15, 30, rk, 3); x0 += 40; }
  yazi(c, metin, x0, 11, { boyut: 30, agirlik: 700, aralik: 2, renk: rk });
  c.restore();
}
const lerpKutu = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });
const saatDk = s => { const [h, m] = String(s).split(/[.:]/).map(Number); return h * 60 + (m || 0); };

// ---------- Ölçüler ----------
const SAAT = { x: M + 44, y: 412, r: 44 };
const CUBUK = { x: M, y: 742, w: CW, h: 56 }, CUBUK_INCE = { x: M, y: 458, w: CW, h: 12 };
const KONU = i => ({ x: M, y: 560 + i * 140, w: CW, h: 128 });
const YUVA = i => ({ x: M, y: 620 + i * 210, w: CW, h: 190 });
const BASLIK = { x: M, y: 330, w: CW, h: 120 };
const TAKVIM = { x: M, y: 520, w: 340, h: 380 };

// ---------- Zaman çizelgesi ----------
function zamanla(bolum, zaman) {
  const sahneler = bolum.sahneler.map((s, i) => ({ ...s, ...zaman.sahneler[i] }));
  sahneler.forEach((s, i) => { s.onceki = sahneler[i - 1]?.tip; s.sonraki = sahneler[i + 1]?.tip; });
  const parcalar = zaman.parcalar;
  /** Seslendirmede `ifade` söylendiği an (ifadenin başı; son=true ise sonu) */
  const tetik = (ifade, son = false, yedek = 0) => {
    if (!ifade) return yedek;
    const k = s => s.toLocaleLowerCase('tr');
    for (const p of parcalar) {
      const i = k(p.metin).indexOf(k(ifade));
      if (i >= 0) return p.bas + p.sure * ((i + (son ? ifade.length : 0)) / p.metin.length);
    }
    return yedek;
  };
  return { sahneler, tetik };
}

// ---------- Sahneler (her biri: c, t, s=sahne verisi+zaman, z=yardımcılar) ----------
const SAHNE = {
  acilis(c, t, s, z, b) {
    const T1 = s.son;
    if (t > T1 + .2) return;
    const morf = s.sonraki === 'gundem_disi', k = ar(t, T1 - .85, T1, E.icDis);
    const merkez = { x: 540, y: 1340 }, yaricaplar = [340, 270, 200, 130];
    c.save(); c.lineCap = 'round';
    yaricaplar.forEach((r, i) => {
      const ciz = ar(t, 0.05 + i * 0.16, 1.5 + i * 0.16, E.icDis);
      if (ciz <= 0) return;
      const x = morf ? lerp(merkez.x, SAAT.x, k) : merkez.x, y = morf ? lerp(merkez.y, SAAT.y, k) : merkez.y;
      if (i === 0 && morf) {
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
    const kursu = gorun(t, 1.2, T1 - 1.15, .5, .35);
    if (kursu > 0) { c.save(); c.globalAlpha = kursu; kutu(c, 514, 1304, 52, 36, 4, R.vurgu); c.restore(); }
    const cik = i => ar(t, T1 - 1.25 + i * .06, T1 - .75 + i * .06, E.giris), dy = i => -90 * cik(i);
    yazi(c, b.ust_etiket, M + 56, 470 + dy(0), { boyut: 32, agirlik: 600, aralik: 4, renk: R.vurgu, alfa: ar(t, .25, .8) * (1 - cik(0)) });
    c.save(); c.globalAlpha = ar(t, .25, .8) * (1 - cik(0)); kutu(c, M, 458 + dy(0), 40, 4, 2, R.vurgu); c.restore();
    const kelime = (str, x, y, a, o) => yukselenYazi(c, str, x, y + dy(1), ar(t, a, a + .7), { aile: SERIF, boyut: 168, agirlik: 500, aralik: -3, ...o, alfa: 1 - cik(1) });
    kelime('Meclis’te', M, 680, .35);
    const g = olc(c, 'bir ', { aile: SERIF, boyut: 168, agirlik: 500, aralik: -3 });
    kelime('bir', M, 860, .55);
    kelime(b.gun_adi, M + g, 860, .72, { italik: true, renk: R.vurgu, agirlik: 400 });
    yazi(c, 'Genel Kurul’da neler oldu?', M, 960 + dy(2), { boyut: 48, renk: R.murekkep2, alfa: ar(t, 1.35, 1.9) * (1 - cik(2)) });
  },

  gundem_disi(c, t, s, z) {
    const T0 = s.bas, T1 = s.son;
    if (t < T0 - 1 || t > T1 + .3) return;
    const morf = s.sonraki === 'soz_alanlar';
    const cik = ar(t, T1 - .8, T1, E.icDis), ust = 1 - ar(t, T1 - .8, T1 - .4);
    if (t >= T0 && s.acilis_saati) {
      const k = ar(t, T0 + .05, T0 + 1.35, E.icDis), a = saatAci(saatDk(s.acilis_saati));
      saat(c, SAAT.x, SAAT.y - 40 * cik, SAAT.r, a.akrep * k, (a.yelkovan + 360) * k, { alfa: ust, isaretAlfa: ar(t, T0 - .25, T0 + .25) });
      const g = olc(c, s.acilis_saati, { aile: SERIF, boyut: 76, agirlik: 500, aralik: -2 });
      yukselenYazi(c, s.acilis_saati, M + 112, 438 - 40 * cik, ar(t, T0 + .4, T0 + .95), { aile: SERIF, boyut: 76, agirlik: 500, aralik: -2, alfa: ust });
      yazi(c, `Genel Kurul açıldı${s.oturum ? ` · ${s.oturum} oturum` : ''}`, M + 136 + g, 430 - 40 * cik, { boyut: 34, agirlik: 500, renk: R.murekkep2, alfa: ar(t, T0 + .95, T0 + 1.45) * ust });
    }
    const kisiler = s.konusmacilar || [];
    if (!kisiler.length) return;
    const t0 = z.tetik(kisiler[0].tetik, false, T0 + 2.5);
    yazi(c, 'İLK SÖZ · GÜNDEM DIŞI KONUŞMALAR', M, 560 - 40 * cik, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, t0 - 1.4, t0 - .95) * ust });
    kisiler.forEach((p, i) => {
      const ta = z.tetik(p.tetik, false, T0 + 2.5 + i * .6), gir = ar(t, ta, ta + .6);
      if (gir <= 0) return;
      const k0 = { x: M, y: 600 + i * 246 + (1 - gir) * 60, w: CW, h: 230 };
      const k = morf ? lerpKutu(k0, CUBUK, ar(t, T1 - .7 + i * .08, T1 - .05 + i * .08, E.icDis)) : { ...k0, y: k0.y - 60 * cik };
      kartGovde(c, k, gir * (morf ? 1 - ar(t, T1 - .3, T1 + .1) : ust));
      const ic = gir * ust;
      if (ic <= 0) return;
      yazi(c, p.il.toLocaleUpperCase('tr'), k.x + 32, k.y + 50, { boyut: 26, agirlik: 700, aralik: 3, renk: R.vurgu, alfa: ic });
      sigdir(c, p.ad, k.x + 32, k.y + 102, k.w - 300, { aile: SERIF, boyut: 44, agirlik: 500, alfa: ic });
      if (p.parti) {
        const pg = olc(c, p.parti, { boyut: 28, agirlik: 600 });
        c.save(); c.globalAlpha = ic; partiKare(c, p.parti, k.x + k.w - 32 - pg - 38, k.y + 78, 26); c.restore();
        yazi(c, p.parti, k.x + k.w - 32, k.y + 100, { boyut: 28, agirlik: 600, renk: R.murekkep2, hiza: 'right', alfa: ic });
      }
      (p.madde || []).slice(0, 2).forEach((m, j) => {
        const ma = ic * ar(t, ta + .3 + j * .2, ta + .8 + j * .2);
        c.save(); c.globalAlpha = ma; c.beginPath(); c.arc(k.x + 40, k.y + 148 + j * 44, 5, 0, Math.PI * 2); c.fillStyle = R.vurgu; c.fill(); c.restore();
        sigdir(c, m, k.x + 60, k.y + 158 + j * 44, k.w - 92, { boyut: 30, renk: R.murekkep2, alfa: ma });
      });
    });
  },

  soz_alanlar(c, t, s, z) {
    const T0 = s.bas, T1 = s.son;
    if (t < T0 - 1 || t > T1 + .3) return;
    const konular = s.konular || [], dag = grupla(s.dagilim || []);
    const tk0 = konular.length ? z.tetik(konular[0].tetik, false, T0 + 4.2) : T1;
    const kucul = konular.length ? ar(t, tk0 - .6, tk0 + .2, E.icDis) : 0;
    const morf = s.sonraki === 'oneriler', cik = ar(t, T1 - .9, T1 - .05, E.icDis), cikAlfa = 1 - ar(t, T1 - .9, T1 - .5, E.dogrusal);
    const cubuk = lerpKutu(CUBUK, CUBUK_INCE, kucul);
    dagilimCubugu(c, { ...cubuk, y: cubuk.y - 60 * cik }, dag, ar(t, T0 + .55, T0 + 2.25, E.icDis), ar(t, T0 - .15, T0 + .15) * cikAlfa);
    const buyuk = 1 - ar(t, tk0 - .6, tk0 - .15);
    const say = (hedef, a, bb) => Math.round(hedef * ar(t, a, bb, E.cikis5));
    yukselenYazi(c, String(say(s.kisi, T0 + .15, T0 + 1.85)), M - 8, 680 - 120 * kucul, ar(t, T0 + .05, T0 + .65), { aile: SERIF, boyut: 230, agirlik: 500, aralik: -8, alfa: buyuk });
    const gx = M + olc(c, String(s.kisi), { aile: SERIF, boyut: 230, agirlik: 500, aralik: -8 }) + 24;
    yazi(c, 'milletvekili söz aldı', gx, 600, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, T0 + .55, T0 + 1.05) * buyuk });
    if (s.aciklama) yazi(c, `kısa açıklama yaptı: ${s.aciklama}`, gx, 660, { boyut: 34, renk: R.murekkep3, alfa: ar(t, T0 + 1.05, T0 + 1.55) * buyuk });
    lejant(c, dag, 870, ar(t, T0 + 1.65, T0 + 2.25) * (1 - ar(t, tk0 - .7, tk0 - .3)));
    if (!konular.length) return;
    const baslik = ar(t, tk0 - .25, tk0 + .2) * cikAlfa;
    const g1 = yazi(c, `${s.kisi} milletvekili`, M, 430 - 60 * cik, { boyut: 36, agirlik: 700, alfa: baslik });
    if (s.aciklama) yazi(c, ` · ${s.aciklama} kısa açıklama`, M + g1, 430 - 60 * cik, { boyut: 36, agirlik: 500, renk: R.murekkep3, alfa: baslik });
    yazi(c, 'ÖNE ÇIKAN BAŞLIKLAR', M, 528 - 60 * cik, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, tk0 - .2, tk0 + .3) * cikAlfa });
    konular.slice(0, 5).forEach((k, i) => {
      const ta = z.tetik(k.tetik, false, tk0 + i * 1.2), gir = ar(t, ta, ta + .55);
      if (gir <= 0) return;
      let kk = { ...KONU(i), x: KONU(i).x + (1 - gir) * 70 }, alfa = gir;
      const icerik = 1 - ar(t, T1 - .9, T1 - .55, E.dogrusal);
      if (morf && i < 3) kk = lerpKutu(kk, YUVA(i), cik);
      else { kk = { ...kk, x: kk.x + 420 * ar(t, T1 - .9, T1 - .3, E.giris) }; alfa *= 1 - ar(t, T1 - .9, T1 - .4); }
      if (t > T1 && morf && i < 3) return;
      kartGovde(c, kk, alfa);
      const ia = alfa * icerik;
      if (ia <= 0) return;
      c.save(); c.globalAlpha = ia; kutu(c, kk.x + 24, kk.y + 32, 64, 64, 16, R.vurguAcik); c.restore();
      ikon(c, k.ikon || 'belge', kk.x + 36, kk.y + 44, 40, R.vurgu, 1.8, ia);
      sigdir(c, k.ad, kk.x + 112, kk.y + 56, kk.w - 140, { boyut: 34, agirlik: 600, alfa: ia });
      sigdir(c, k.ozet, kk.x + 112, kk.y + 98, kk.w - 140, { boyut: 28, renk: R.murekkep2, alfa: ia * ar(t, ta + .35, ta + .8) });
    });
  },

  oneriler(c, t, s, z) {
    const T0 = s.bas, T1 = s.son;
    if (t < T0 - 1 || t > T1 + .3) return;
    const morf = s.sonraki === 'kapanis' && s.oneriler.some(o => o.sonuc === 'sirada');
    const cik = ar(t, T1 - 1.0, T1 - .1, E.icDis);
    yukselenYazi(c, s.baslik, M, 560 - 120 * cik, ar(t, T0 - .1, T0 + .5), { aile: SERIF, boyut: 76, agirlik: 500, aralik: -1.5, alfa: 1 - cik });
    s.oneriler.slice(0, 3).forEach((o, i) => {
      let k = YUVA(i), alfa = 1;
      const tasinan = morf && o.sonuc === 'sirada';
      if (!tasinan) { k = { ...k, x: k.x - 1100 * ar(t, T1 - 1.0 + i * .08, T1 - .3 + i * .08, E.giris) }; alfa = 1 - ar(t, T1 - .9, T1 - .3); }
      else k = lerpKutu(k, BASLIK, cik);
      if (t >= T0 && !(tasinan && t > T1)) kartGovde(c, k, alfa);
      const ta = z.tetik(o.tetik, true, T0 + 2 + i * 2.4) - .3;   // mühür "…reddedildi" söylenirken basılır
      const damga = o.sonuc === 'sirada' ? 0 : ar(t, ta, ta + .45);
      const soluk = o.sonuc === 'ret' ? 1 - .42 * ar(t, ta + .35, ta + .8) : 1;
      const ia = ar(t, T0 - .25 + i * .15, T0 + .25 + i * .15) * (tasinan ? 1 - ar(t, T1 - 1.0, T1 - .65, E.dogrusal) : alfa);
      if (ia > 0) {
        c.save(); c.globalAlpha = ia * soluk;
        partiKare(c, o.parti, k.x + 32, k.y + 34, 26);
        yazi(c, (o.etiket || o.parti).toLocaleUpperCase('tr'), k.x + 72, k.y + 57, { boyut: 28, agirlik: 700, aralik: 3, renk: R.murekkep3 });
        sar(c, o.konu, 470, { boyut: 40, agirlik: 500 }).slice(0, 2).forEach((str, j) => yazi(c, str, k.x + 32, k.y + 116 + j * 50, { boyut: 40, agirlik: 500 }));
        c.restore();
      }
      if (o.sonuc === 'ret') muhur(c, k.x + k.w - 180, k.y + k.h / 2, damga, 'KABUL EDİLMEDİ', R.ret, 'carpi', alfa);
      else if (o.sonuc === 'kabul') muhur(c, k.x + k.w - 170, k.y + k.h / 2, damga, 'KABUL EDİLDİ', R.kabul, null, alfa);
      else {
        const g = ar(t, T0 + 1.8, T0 + 2.3) * (1 - ar(t, T1 - 1.0, T1 - .7));
        if (g > 0) {
          const nabiz = .5 + .5 * Math.sin((t - T0) * Math.PI * 1.6);
          c.save(); c.globalAlpha = g;
          kutu(c, k.x + k.w - 220 - nabiz * 6, k.y + k.h / 2 - 34 - nabiz * 6, 188 + nabiz * 12, 68 + nabiz * 12, 16, null, `rgba(30,82,96,${.35 * (1 - nabiz)})`, 3);
          kutu(c, k.x + k.w - 220, k.y + k.h / 2 - 34, 188, 68, 12, R.vurguAcik, R.vurgu, 3);
          yazi(c, 'SIRADA', k.x + k.w - 126, k.y + k.h / 2 + 11, { boyut: 30, agirlik: 700, aralik: 3, renk: R.vurgu, hiza: 'center' });
          c.restore();
        }
      }
    });
  },

  // Açık oylama: sonuç ve partilerin nasıl oy verdiği
  oylama(c, t, s, z) {
    const T0 = s.bas, T1 = s.son;
    if (t < T0 - 1 || t > T1 + .3) return;
    const cik = ar(t, T1 - .8, T1, E.icDis), al = 1 - cik, yk = -80 * cik;
    yazi(c, 'AÇIK OYLAMA', M, 400 + yk, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, T0 - .2, T0 + .3) * al });
    sar(c, s.baslik, CW, { aile: SERIF, boyut: 60, agirlik: 500 }).slice(0, 3)
      .forEach((str, j) => yukselenYazi(c, str, M, 480 + j * 70 + yk, ar(t, T0 + j * .1, T0 + .6 + j * .1), { aile: SERIF, boyut: 60, agirlik: 500, alfa: al }));
    const ts = z.tetik(s.tetik, true, T0 + 2);
    const kabulMu = s.sonuc === 'kabul';
    muhur(c, W - M - 200, 720 + yk, ar(t, ts, ts + .45), kabulMu ? 'KABUL EDİLDİ' : 'KABUL EDİLMEDİ', kabulMu ? R.kabul : R.ret, kabulMu ? null : 'carpi', al);
    const ty = 820 + yk, sayK = Math.round(s.kabul * ar(t, T0 + .8, T0 + 2.2, E.cikis5)), sayR = Math.round(s.ret * ar(t, T0 + .8, T0 + 2.2, E.cikis5));
    const g1 = yazi(c, `✓ ${sayK} kabul`, M, ty, { boyut: 44, agirlik: 600, renk: R.kabul, alfa: ar(t, T0 + .6, T0 + 1.1) * al });
    yazi(c, `✕ ${sayR} ret`, M + g1 + 40, ty, { boyut: 44, agirlik: 600, renk: R.ret, alfa: ar(t, T0 + .7, T0 + 1.2) * al });
    (s.partiler || []).slice(0, 7).forEach((p, i) => {
      const y = 880 + i * 62 + yk, gir = ar(t, T0 + 1.2 + i * .15, T0 + 1.7 + i * .15);
      if (gir <= 0) return;
      yazi(c, p.parti, M, y + 30, { boyut: 30, agirlik: 500, alfa: gir * al });
      const top = p.kabul + p.ret + (p.cekimser || 0) + (p.katilmadi || 0) || 1, x0 = M + 230, w = CW - 230;
      c.save(); c.globalAlpha = gir * al; c.beginPath(); c.roundRect(x0, y + 8, w, 30, 8); c.clip();
      c.fillStyle = R.kagit2; c.fillRect(x0, y + 8, w, 30);
      c.fillStyle = R.kabul; c.fillRect(x0, y + 8, w * p.kabul / top * gir, 30);
      c.fillStyle = R.ret; c.fillRect(x0 + w * p.kabul / top, y + 8, w * p.ret / top * gir, 30);
      c.restore();
    });
  },

  kapanis(c, t, s, z, b, sahneler) {
    const T0 = s.bas, T1 = s.son;
    if (t < T0 - 1 || t > T1 + .3) return;
    const sonrakiTakvim = s.sonraki === 'siradaki';
    const cik = ar(t, T1 - .9, T1 - .2, E.icDis), bantAlfa = 1 - cik;
    const tk = z.tetik(s.saat_tetik, false, T0 + 5.5);              // saatin söylendiği cümle
    if (s.yeter_sayi_yok) {
      const kucul = ar(t, tk - .6, tk + .3, E.icDis);
      if (s.bant) {
        if (t >= T0) kartGovde(c, { ...BASLIK, y: BASLIK.y - 60 * cik }, bantAlfa);
        const ic = ar(t, T0 - .3, T0 + .15) * bantAlfa;
        if (ic > 0) {
          c.save(); c.globalAlpha = ic;
          partiKare(c, s.bant.parti, M + 32, BASLIK.y + 30 - 60 * cik, 26);
          yazi(c, s.bant.ust, M + 72, BASLIK.y + 53 - 60 * cik, { boyut: 28, agirlik: 700, aralik: 3, renk: R.murekkep3 });
          sigdir(c, s.bant.konu, M + 32, BASLIK.y + 98 - 60 * cik, CW - 300, { boyut: 36, agirlik: 500 });
          c.restore();
          const ty = z.tetik('yoklama', false, T0 + 2), y = ar(t, ty, ty + .5, E.geriCikis);
          if (y > 0) {
            c.save(); c.globalAlpha = ic * Math.min(1, y * 2);
            const x = M + CW - 230, yy = BASLIK.y + 30 - 60 * cik, olcek = lerp(1.6, 1, y);
            c.translate(x + 100, yy + 30); c.scale(olcek, olcek);
            kutu(c, -100, -30, 200, 60, 30, R.vurgu);
            yazi(c, 'YOKLAMA', 0, 11, { boyut: 28, agirlik: 700, aralik: 3, renk: R.kagit, hiza: 'center' });
            c.restore();
          }
        }
      }
      // Sandalyeler: parti renkleriyle dolar, yoklamada boşalır
      const tb = z.tetik('yeter sayı', false, tk - 1.5);
      const mx = 540, my = lerp(1010, 760, kucul) - 120 * cik, olcek = lerp(1, .72, kucul);
      c.save(); c.globalAlpha = 1 - cik;
      for (const st of b._sandalye) {
        const g = ar(t, T0 - .05 + st.sira * 1.3, T0 + .3 + st.sira * 1.3, E.geriCikis);
        if (g <= 0) continue;
        const x = mx + Math.cos(st.aci) * st.r * olcek, y = my - Math.sin(st.aci) * st.r * olcek, r = 9.5 * olcek * g;
        const bz = tb - 1.0 + st.rs * 1.4, bos = st.bos ? ar(t, bz, bz + .45) : 0;
        c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, Math.PI * 2);
        if (bos > 0) {
          c.fillStyle = R.kagit; c.fill(); c.strokeStyle = R.cizgiG; c.lineWidth = 2 * olcek; c.stroke();
          if (bos < 1) { c.globalAlpha = (1 - cik) * (1 - bos); c.fillStyle = st.renk; c.fill(); c.globalAlpha = 1 - cik; }
        } else if (st.halka) { c.lineWidth = 4 * olcek; c.strokeStyle = st.renk; c.stroke(); }
        else { c.fillStyle = st.renk; c.fill(); }
      }
      c.restore();
      lejant(c, b._sandalyeGrup, 1085, ar(t, T0 + .8, T0 + 1.5) * (1 - ar(t, tb - .3, tb + .1)), { boyut: 28, agirlik: 500 });
      const ys = 1 - ar(t, tk - .6, tk - .2);
      yukselenYazi(c, 'Toplantı yeter sayısı', 540, 1120, ar(t, tb, tb + .5), { aile: SERIF, boyut: 64, agirlik: 500, hiza: 'center', alfa: ys });
      yukselenYazi(c, 'bulunamadı', 540, 1196, ar(t, tb + .25, tb + .75), { aile: SERIF, boyut: 64, italik: true, renk: R.ret, hiza: 'center', alfa: ys });
      yazi(c, 'Gerekli: 200 milletvekili (üye tam sayısının üçte biri)', 540, 1256, { boyut: 28, renk: R.murekkep3, hiza: 'center', alfa: ar(t, tb + .5, tb + .9) * ys });
    } else {
      yazi(c, 'GENEL KURUL', M, 560 - 60 * cik, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, T0 - .2, T0 + .3) * bantAlfa });
      sar(c, s.aciklama || 'Gündemdeki konular tamamlandı.', CW, { aile: SERIF, boyut: 64, agirlik: 500 }).slice(0, 3)
        .forEach((str, j) => yukselenYazi(c, str, M, 650 + j * 76 - 60 * cik, ar(t, T0 + j * .1, T0 + .6 + j * .1), { aile: SERIF, boyut: 64, agirlik: 500, alfa: bantAlfa }));
    }
    // Saat: açılış saatinden kapanış saatine döner; sonra takvim yaprağına çevrilir
    const saatG = ar(t, tk - .4, tk + .2, E.geriCikis);
    if (saatG > 0 && t < T1 - .05) {
      const don = ar(t, tk - .15, tk + 1.95, E.icDis), a0 = saatAci(saatDk(b.acilis_saati || '14.00')), a1 = saatAci(saatDk(s.saat));
      const turlar = Math.max(0, Math.floor((saatDk(s.saat) - saatDk(b.acilis_saati || '14.00')) / 60));
      const akrep = lerp(a0.akrep, a1.akrep + (a1.akrep < a0.akrep ? 360 : 0), don), yelkovan = lerp(a0.yelkovan, a1.yelkovan + turlar * 360, don);
      const tasi = sonrakiTakvim ? ar(t, T1 - .9, T1 - .35, E.icDis) : 0, cevir = sonrakiTakvim ? ar(t, T1 - .65, T1 - .35, E.giris) : 0;
      const x = lerp(240, TAKVIM.x + TAKVIM.w / 2, tasi), y = lerp(1200, TAKVIM.y + TAKVIM.h / 2, tasi), r = lerp(118, 160, tasi) * lerp(.6, 1, saatG);
      saat(c, x, y, r, akrep, yelkovan, { yelkovanRenk: R.ret, alfa: Math.min(1, saatG * 1.5) * (sonrakiTakvim ? 1 : 1 - cik), olcekY: 1 - cevir });
    }
    const yazilar = 1 - ar(t, T1 - 1.0, T1 - .6);
    yukselenYazi(c, s.saat, 400, 1250, ar(t, tk + 1.0, tk + 1.65), { aile: SERIF, boyut: 170, agirlik: 500, aralik: -6, alfa: yazilar });
    yazi(c, 'Birleşime son verildi', 406, 1318, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, tk + 1.45, tk + 1.95) * yazilar });
  },

  siradaki(c, t, s, z, b) {
    const T0 = s.bas;
    if (t < T0 - .5) return;
    const sonT = b._cta.son + .45, son = 1 - ar(t, sonT, sonT + .5, E.giris);
    const ac = ar(t, T0 - .38, T0 + .1, E.cikis);
    if (ac > 0 && son > 0) {
      c.save(); c.globalAlpha = son; c.translate(TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + TAKVIM.h / 2); c.scale(1, ac);
      c.translate(-(TAKVIM.x + TAKVIM.w / 2), -(TAKVIM.y + TAKVIM.h / 2));
      kartGovde(c, TAKVIM);
      c.save(); c.beginPath(); c.roundRect(TAKVIM.x, TAKVIM.y, TAKVIM.w, 80, [22, 22, 0, 0]); c.fillStyle = R.vurgu; c.fill(); c.restore();
      yazi(c, s.ay.toLocaleUpperCase('tr'), TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 54, { boyut: 34, agirlik: 600, aralik: 6, renk: R.kagit, hiza: 'center' });
      yazi(c, String(s.gun), TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 280, { aile: SERIF, boyut: 200, agirlik: 500, hiza: 'center' });
      yazi(c, s.gun_adi, TAKVIM.x + TAKVIM.w / 2, TAKVIM.y + 348, { boyut: 40, agirlik: 500, renk: R.murekkep2, hiza: 'center' });
      c.restore();
    }
    yazi(c, 'SIRADAKİ BİRLEŞİM', M, 470, { boyut: 30, agirlik: 600, aralik: 4, renk: R.murekkep3, alfa: ar(t, T0 - .1, T0 + .3) * son });
    yukselenYazi(c, s.saat, 500, 730, ar(t, T0 + .25, T0 + .85), { aile: SERIF, boyut: 150, agirlik: 500, aralik: -5, alfa: son });
    yazi(c, 'Genel Kurul toplanıyor', 506, 800, { boyut: 40, agirlik: 500, renk: R.murekkep2, alfa: ar(t, T0 + .6, T0 + 1.1) * son });
    if (s.gundem) {
      const tg = z.tetik(s.gundem_tetik || 'Gündemde', false, T0 + 2.5), bb = ar(t, tg, tg + .6);
      if (bb > 0 && son > 0) {
        c.save(); c.globalAlpha = bb * son; c.translate(0, (1 - bb) * 60);
        kutu(c, M, 950, CW, 150, 28, R.murekkep);
        ikon(c, 'belge', M + 40, 1001, 48, R.kagit, 1.8);
        const g = yazi(c, 'Gündemde:', M + 120, 1042, { boyut: 44, agirlik: 500, renk: R.kagit });
        sigdir(c, s.gundem, M + 136 + g, 1044, CW - 180 - g, { aile: SERIF, boyut: 60, italik: true, renk: R.kagit });
        c.restore();
      }
    }
    // Her videoda sabit takip çağrısı
    const tc = b._cta.bas, ta = ar(t, tc - .2, tc + .4) * son;
    if (ta > 0) {
      const y = 1124;
      c.save(); c.globalAlpha *= ta; c.translate(0, (1 - ar(t, tc - .2, tc + .4)) * 50);
      kutu(c, M, y, CW, 180, 28, R.vurgu);
      c.beginPath(); c.arc(M + 70, y + 90, 38, 0, Math.PI * 2); c.fillStyle = 'rgba(250,248,244,0.16)'; c.fill();
      ikon(c, 'takip', M + 52, y + 72, 36, R.kagit, 2);
      yazi(c, 'Meclis’te olup biteni kaçırmamak için', M + 132, y + 78, { boyut: 34, agirlik: 500, renk: 'rgba(250,248,244,0.85)' });
      yazi(c, 'Meclis Ne Yapıyor kanalını takip edin', M + 132, y + 132, { aile: SERIF, boyut: 46, italik: true, renk: R.kagit });
      c.restore();
    }
    // Kapanış: açılıştaki yaylar geri gelir, logo
    const tl = sonT + .2;
    if (t < tl) return;
    c.save(); c.lineCap = 'round';
    [300, 230, 160, 90].forEach((r, i) => {
      const ciz = ar(t, tl + .05 + i * .1, tl + 1.0 + i * .1, E.icDis);
      if (ciz <= 0) return;
      c.beginPath(); c.arc(540, 1260, r, Math.PI, Math.PI + Math.PI * ciz);
      c.strokeStyle = i === 3 ? R.vurgu : (i === 2 ? R.cizgiG : R.cizgi); c.lineWidth = i === 3 ? 6 : 4; c.stroke();
    });
    c.restore();
    let lb = 104;
    while (lb > 60 && olc(c, 'Meclis ', { aile: SERIF, boyut: lb, agirlik: 600 }) + olc(c, 'Ne Yapıyor', { aile: SERIF, boyut: lb, italik: true }) > CW) lb -= 2;
    const g1 = olc(c, 'Meclis ', { aile: SERIF, boyut: lb, agirlik: 600 }), g2 = olc(c, 'Ne Yapıyor', { aile: SERIF, boyut: lb, italik: true });
    const x0 = 540 - (g1 + g2) / 2;
    yukselenYazi(c, 'Meclis', x0, 800, ar(t, tl + .1, tl + .65), { aile: SERIF, boyut: lb, agirlik: 600 });
    yukselenYazi(c, 'Ne Yapıyor', x0 + g1, 800, ar(t, tl + .2, tl + .75), { aile: SERIF, boyut: lb, italik: true, renk: R.murekkep3 });
    yazi(c, 'Taraf tutmadan, kaynağıyla, sade bir dille.', 540, 880, { boyut: 38, renk: R.murekkep2, hiza: 'center', alfa: ar(t, tl + .4, tl + .9) });
    yazi(c, b.kaynak_notu, 540, 1340, { boyut: 26, renk: R.murekkep3, hiza: 'center', alfa: ar(t, tl + .5, tl + 1.0) });
  },
};

/** bolum.json + zaman.json → motorun beklediği bölüm nesnesi */
export function bolumKur(bolum, zaman) {
  const z = zamanla(bolum, zaman);
  const tarih = new Date(bolum.tarih_iso + 'T12:00:00');
  const b = {
    ust_etiket: `${tarih.getDate()} ${AYLAR[tarih.getMonth()].toLocaleUpperCase('tr')} ${tarih.getFullYear()} · ${bolum.birlesim}. BİRLEŞİM`,
    gun_adi: GUNLER[tarih.getDay()],
    acilis_saati: bolum.sahneler.find(s => s.tip === 'gundem_disi')?.acilis_saati,
    kaynak_notu: `Kaynak: TBMM Genel Kurul tutanağı · ${bolum.birlesim}. Birleşim${bolum.durum === 'Ham' ? ' (ham tutanak)' : ''}`,
    _cta: zaman.cta,
  };
  // Sandalyeler (yoklama sahnesi için)
  const sandalye = grupla(bolum.sandalye_dagilimi || [], 7);
  b._sandalyeGrup = sandalye;
  b._sandalye = (() => {
    const toplam = sandalye.reduce((a, p) => a + p[1], 0) || 1, siraSayisi = 11, ic = 170, dis = 430;
    const yr = [...Array(siraSayisi)].map((_, i) => ic + i * (dis - ic) / (siraSayisi - 1)), tY = yr.reduce((a, c) => a + c, 0);
    const adet = yr.map(r => Math.round(toplam * r / tY)); adet[siraSayisi - 1] += toplam - adet.reduce((a, c) => a + c, 0);
    const s = []; yr.forEach((r, i) => { for (let j = 0; j < adet[i]; j++) s.push({ r, aci: Math.PI - Math.PI * j / Math.max(1, adet[i] - 1) }); });
    s.sort((a, c) => c.aci - a.aci || a.r - c.r);
    let k = 0; for (const [p, n] of sandalye) for (let j = 0; j < n && k < s.length; j++, k++) Object.assign(s[k], { renk: renk(p), halka: TARALI.has(p), sira: k / toplam });
    s.forEach((x, i) => { x.bos = rastgele(i) < 0.74; x.rs = rastgele(i + 999); });
    return s;
  })();
  const sinirlar = [...z.sahneler.map(s => s.bas), zaman.toplam];
  const altyazi = zaman.parcalar.map((p, i) => {
    const sonraki = zaman.parcalar[i + 1]?.bas ?? (zaman.cta.bas);
    return [Math.max(0, p.bas - .15), Math.min(p.bas + p.sure + .45, sonraki - .2), p.metin];
  });
  altyazi.push([zaman.cta.bas - .1, zaman.cta.son + .3, TAKIP.metin]);
  return {
    ad: `${bolum.tarih_iso} · ${bolum.birlesim}. Birleşim`,
    sure: zaman.toplam, ses: zaman.ses, sinirlar,
    sagEtiket: `${tarih.getDate()} ${AYLAR[tarih.getMonth()]} ${tarih.getFullYear()}`,
    altyazi,
    ciz(c, t) { for (const s of z.sahneler) SAHNE[s.tip]?.(c, t, s, z, b, z.sahneler); },
  };
}
