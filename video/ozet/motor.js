// Meclis Ne Yapıyor özet videoları: kare kare çizen motion motoru (1080×1920, 30 kare/sn).
// Her kare yalnızca zamanın (t, saniye) fonksiyonudur; bu yüzden önizleme ile dışa aktarılan
// MP4 birebir aynıdır. Dışa aktarma Chrome'un WebCodecs kodlayıcılarıyla (H.264 + AAC) yapılır.

export const W = 1080, H = 1920, FPS = 30;
export const M = 96;                    // kenar boşluğu
export const CW = W - 2 * M;            // içerik genişliği

export const R = {
  kagit: '#FAF8F4', kagit2: '#F2EEE7', yuzey: '#FFFFFF', cizgi: '#E6E0D5', cizgiG: '#C9C0B0',
  murekkep: '#1C1A17', murekkep2: '#4A453E', murekkep3: '#736C61',
  vurgu: '#1E5260', vurguAcik: '#E1ECEB', kabul: '#32669D', ret: '#B35B37',
};
export const SERIF = 'Newsreader', SANS = 'IBM Plex Sans';

// ---------- Zamanlama ve yumuşatma ----------
export const sinir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const E = {
  dogrusal: x => x,
  cikis: x => 1 - Math.pow(1 - x, 3),
  cikis5: x => 1 - Math.pow(1 - x, 5),
  giris: x => x * x * x,
  icDis: x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  geriCikis: x => { const c1 = 1.55, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
/** t'nin [a, b] aralığındaki ilerleyişi, yumuşatılmış (0..1) */
export const ar = (t, a, b, e = E.cikis) => {
  const x = (t - a) / (b - a);
  return x <= 0 ? 0 : x >= 1 ? 1 : e(x);       // uçlar kesin: kayan nokta artığı "görünmez" öğeleri çizdirmesin
};
/** a'da girip z'de çıkan bir öğenin görünürlüğü */
export const gorun = (t, a, z = Infinity, gir = .5, cik = .4) =>
  Math.min(ar(t, a, a + gir), 1 - ar(t, z, z + cik, E.giris));
export const rastgele = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------- Çizim yardımcıları ----------
export function yazi(c, s, x, y, o = {}) {
  const { boyut = 40, agirlik = 400, italik = false, aile = SANS, renk = R.murekkep, hiza = 'left', alfa = 1, aralik = 0, taban = 'alphabetic' } = o;
  if (alfa <= 0.001 || !s) return 0;
  c.save();
  c.globalAlpha *= sinir(alfa);
  c.font = `${italik ? 'italic ' : ''}${agirlik} ${boyut}px "${aile}"`;
  c.fillStyle = renk; c.textAlign = hiza; c.textBaseline = taban; c.letterSpacing = `${aralik}px`;
  c.fillText(s, x, y);
  const g = c.measureText(s).width;
  c.restore();
  return g;
}
export function olc(c, s, o = {}) {
  const { boyut = 40, agirlik = 400, italik = false, aile = SANS, aralik = 0 } = o;
  c.save(); c.font = `${italik ? 'italic ' : ''}${agirlik} ${boyut}px "${aile}"`; c.letterSpacing = `${aralik}px`;
  const g = c.measureText(s).width; c.restore(); return g;
}
/** Metni en çok `genislik` piksellik satırlara böler */
export function sar(c, s, genislik, o = {}) {
  const satirlar = []; let satir = '';
  for (const k of s.split(' ')) {
    const aday = satir ? satir + ' ' + k : k;
    if (satir && olc(c, aday, o) > genislik) { satirlar.push(satir); satir = k; } else satir = aday;
  }
  if (satir) satirlar.push(satir);
  return satirlar;
}
/** Maskenin içinden yükselerek beliren yazı (büyük rakamlar ve başlıklar için) */
export function yukselenYazi(c, s, x, y, k, o = {}) {
  if (k <= 0) return;
  const boyut = o.boyut || 40;
  c.save();
  c.beginPath(); c.rect(0, y - boyut * 1.02, W, boyut * 1.3); c.clip();
  yazi(c, s, x, y + (1 - k) * boyut * 1.1, { ...o, alfa: (o.alfa ?? 1) * Math.min(1, k * 1.6) });
  c.restore();
}
export function kutu(c, x, y, w, h, r, dolgu, cizgi, kalinlik = 2) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (dolgu) { c.fillStyle = dolgu; c.fill(); }
  if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = kalinlik; c.stroke(); }
}
/** 24×24'lük SVG yolu olarak tanımlı çizgi ikonu */
const IKON = {
  fon: 'M5 4h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M15.5 11.5a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0 M12 8v1.2M12 13.8V15M5 19v2M19 19v2',
  heli: 'M3 5h16M11 5v3 M11 8h2a5 5 0 0 1 0 10h-2a5 5 0 0 1 0-10z M6 13H2M2 11v4M9 21h8M11 18v3M15 18v3',
  ampul: 'M9 18h6M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z M4 4l16 16',
  esnaf: 'M3 9l1.5-5h15L21 9 M4 9v11h16V9 M7 12h10M7 15h10M7 18h10',
  emekli: 'M9 21V8a4 4 0 0 1 8 0 M5 21h8',
  belge: 'M6 3h9l4 4v14H6z M14 3v5h5M9 13h7M9 17h5',
  carpi: 'M6 6l12 12M18 6L6 18',
  takip: 'M6 3h12v18l-6-4.5L6 21z',
  arti: 'M12 5v14M5 12h14',
};
const ikonYol = {};
export function ikon(c, ad, x, y, boyut, renk, kalinlik = 1.8, alfa = 1) {
  if (alfa <= 0) return;
  ikonYol[ad] ||= new Path2D(IKON[ad]);
  c.save(); c.globalAlpha *= alfa; c.translate(x, y); c.scale(boyut / 24, boyut / 24);
  c.strokeStyle = renk; c.lineWidth = kalinlik; c.lineCap = 'round'; c.lineJoin = 'round';
  c.stroke(ikonYol[ad]); c.restore();
}
/** Analog saat; açılar derece cinsinden, saat 12 yönünden saat yönünde */
export function saat(c, cx, cy, r, akrep, yelkovan, o = {}) {
  const { alfa = 1, isaretAlfa = 1, yelkovanRenk = R.vurgu, olcekY = 1 } = o;
  if (alfa <= 0 || olcekY <= 0.001) return;
  c.save(); c.globalAlpha *= alfa; c.translate(cx, cy); c.scale(1, olcekY);
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = R.yuzey; c.fill();
  c.lineWidth = Math.max(3, r * 0.035); c.strokeStyle = R.murekkep; c.stroke();
  c.save(); c.globalAlpha *= isaretAlfa; c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, buyuk = i % 3 === 0;
    c.lineWidth = buyuk ? r * 0.03 : r * 0.018; c.strokeStyle = buyuk ? R.murekkep : R.murekkep3;
    c.beginPath(); c.moveTo(Math.sin(a) * r * 0.86, -Math.cos(a) * r * 0.86);
    c.lineTo(Math.sin(a) * r * (buyuk ? 0.72 : 0.78), -Math.cos(a) * r * (buyuk ? 0.72 : 0.78)); c.stroke();
  }
  const el = (aci, boy, kal, renk) => {
    const a = aci * Math.PI / 180; c.lineWidth = kal; c.strokeStyle = renk;
    c.beginPath(); c.moveTo(-Math.sin(a) * r * 0.1, Math.cos(a) * r * 0.1); c.lineTo(Math.sin(a) * r * boy, -Math.cos(a) * r * boy); c.stroke();
  };
  el(akrep, 0.5, r * 0.075, R.murekkep);
  el(yelkovan, 0.76, r * 0.042, yelkovanRenk);
  c.beginPath(); c.arc(0, 0, r * 0.055, 0, Math.PI * 2); c.fillStyle = R.murekkep; c.fill();
  c.restore(); c.restore();
}
/** Saatin akrep/yelkovan açıları (dakika cinsinden günün saati → derece) */
export const saatAci = dk => ({ akrep: (dk / 60 % 12) * 30, yelkovan: (dk % 60) * 6 });

// ---------- Altyazı ve üst bant ----------
export function altyazi(c, liste, t) {
  for (const [a, z, metin] of liste) {
    const al = Math.min(ar(t, a, a + .2), 1 - ar(t, z - .18, z, E.dogrusal));
    if (al <= 0) continue;
    const o = { boyut: 44, agirlik: 500 };
    const satirlar = sar(c, metin, CW - 72, o);
    const h = satirlar.length * 60 + 44, alt = 1540, ust = alt - h;
    c.save(); c.globalAlpha = al; c.translate(0, (1 - ar(t, a, a + .25)) * 14);
    kutu(c, M, ust, CW, h, 24, 'rgba(28,26,23,0.9)');
    satirlar.forEach((s, i) => yazi(c, s, M + 36, ust + 22 + 46 + i * 60, { ...o, renk: R.kagit }));
    c.restore();
  }
}
export function ustBant(c, t, sinirlar, sag) {
  const n = sinirlar.length - 1, bosluk = 10, g = (CW - bosluk * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const x = M + i * (g + bosluk), k = sinir((t - sinirlar[i]) / (sinirlar[i + 1] - sinirlar[i]));
    kutu(c, x, 132, g, 6, 3, R.cizgi);
    if (k > 0) kutu(c, x, 132, g * k, 6, 3, R.murekkep);
  }
  const g1 = yazi(c, 'Meclis', M, 232, { aile: SERIF, boyut: 44, agirlik: 600 });
  yazi(c, 'Ne Yapıyor', M + g1 + 12, 232, { aile: SERIF, boyut: 44, italik: true, renk: R.murekkep3 });
  yazi(c, sag, W - M, 230, { boyut: 30, agirlik: 500, renk: R.murekkep3, hiza: 'right' });
}

// ---------- Yazı tipleri ----------
export async function yaziTipleriniYukle(kok = '/web/fonts/') {
  const tipler = [
    new FontFace(SERIF, `url(${kok}newsreader-normal.woff2)`, { weight: '400 600', style: 'normal' }),
    new FontFace(SERIF, `url(${kok}newsreader-italic.woff2)`, { weight: '400', style: 'italic' }),
    new FontFace(SANS, `url(${kok}ibm-plex-sans-normal.woff2)`, { weight: '400 700', style: 'normal' }),
  ];
  for (const f of tipler) { await f.load(); document.fonts.add(f); }
}

// ---------- Kare çizimi ----------
export function kare(c, bolum, t) {
  c.save();
  c.fillStyle = R.kagit; c.fillRect(0, 0, W, H);
  bolum.ciz(c, t);
  ustBant(c, t, bolum.sinirlar, bolum.sagEtiket);
  altyazi(c, bolum.altyazi, t);
  c.restore();
}

// ---------- MP4 olarak dışa aktarma (WebCodecs + mp4-muxer) ----------
export async function disaAktar(c, bolum, ilerleme = () => {}) {
  const { Muxer, ArrayBufferTarget } = window.Mp4Muxer;
  const sesVerisi = await (await fetch(bolum.ses)).arrayBuffer();
  const sr = 44100, kanal = 2;
  const ses = await new AudioContext({ sampleRate: sr }).decodeAudioData(sesVerisi);
  const toplamKare = Math.round(bolum.sure * FPS);

  const muxer = new Muxer({
    target: new ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'offset',
    video: { codec: 'avc', width: W, height: H, frameRate: FPS },
    audio: { codec: 'aac', numberOfChannels: kanal, sampleRate: sr },
  });
  let hata = null;
  const vk = new VideoEncoder({ output: (ch, m) => muxer.addVideoChunk(ch, m), error: e => { hata = e; } });
  // Varsayılan 0,8 Mbps + 5 sn anahtar kare: bu videolar çoğunlukla durağan düz grafik; 60 sn'lik video Drive bağlayıcısının ~7 MB yükleme sınırının altında kalır
  vk.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: (window.VIDEO_BIT_HIZI || 800_000), framerate: FPS, avc: { format: 'avc' } });
  const sk = new AudioEncoder({ output: (ch, m) => muxer.addAudioChunk(ch, m), error: e => { hata = e; } });
  sk.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: kanal, bitrate: 128_000 });

  // Ses: videonun süresine tamamlanır, 1024 örneklik parçalar halinde kodlanır
  const uzunluk = Math.round(bolum.sure * sr), parca = 1024;
  const kanallar = [0, 1].map(k => ses.getChannelData(Math.min(k, ses.numberOfChannels - 1)));
  for (let i = 0; i < uzunluk; i += parca) {
    const n = Math.min(parca, uzunluk - i), veri = new Float32Array(n * kanal);
    for (let k = 0; k < kanal; k++) for (let j = 0; j < n; j++) veri[k * n + j] = kanallar[k][i + j] || 0;
    const ad = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: kanal, timestamp: Math.round(i / sr * 1e6), data: veri });
    sk.encode(ad); ad.close();
  }

  for (let i = 0; i < toplamKare; i++) {
    if (hata) throw hata;
    kare(c, bolum, i / FPS);
    // Kodlayıcıya tuvalin o anki içeriğinin bağımsız bir kopyası verilir (tuval sonraki karede değişirken güvenli)
    const bmp = await createImageBitmap(c.canvas);
    const vf = new VideoFrame(bmp, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    vk.encode(vf, { keyFrame: i % (FPS * 5) === 0 }); vf.close(); bmp.close();
    while (vk.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 2));
    if (i % 15 === 0) ilerleme(i / toplamKare);
  }
  await vk.flush(); await sk.flush();
  if (hata) throw hata;
  muxer.finalize();
  return new Uint8Array(muxer.target.buffer);
}
