# Özet videoları için alt müzik

Her günlük özet videosunda seslendirmenin altında bu iki müzikten biri çalar.
İkisi de ElevenLabs Music (eleven_music_v2_5) ile 29 Kasım 2026'da üretildi,
60 saniye ve sözsüzdür.

| Dosya | Karakter | Ne zaman |
|---|---|---|
| `alt-muzik-a.mp3` | İlk 10 sn yumuşak giriş, sonra çok sabit seviye (±2,5 dB) | **Çift** numaralı birleşimler |
| `alt-muzik-b.mp3` | Sessiz başlar, yavaşça yükselir, daha dalgalı (±4,6 dB) | **Tek** numaralı birleşimler |

Böylece art arda iki günün videosunda aynı müzik çalmaz.

## Karıştırma

```bash
node video/karistir.js <seslendirme.mp3> video/muzik/alt-muzik-a.mp3 <çıktı-kökü> <toplam-sn>
```

- Müzik, seslendirmenin ortalama seviyesinin 18 dB altına ayarlanır (5. argümanla değiştirilebilir, ör. `-15`).
- 1 sn'de girer, videonun son 2,5 sn'sinde kısılarak biter. Toplam süreyi seslendirmeden ~1,5 sn uzun verin.
- Gerekenler: Node.js, `puppeteer-core` ve kurulu Google Chrome.

Üretim istemi (aynı tarzda yeni müzik gerekirse):

> Minimal, neutral news-explainer underscore, instrumental with no vocals, about 60 seconds long: soft felt piano playing gentle repeating eighth-note pulses, a warm analog synth pad, light clock-like ticking percussion and a subtle round sub bass, steady 92 BPM. Calm, focused and quietly serious, like a modern public-affairs news bed; sparse mid-range with no lead melody or hook, so a spoken voiceover sits clearly on top. Even energy from start to finish with a soft fade-in and a clean, resolved ending, crisp modern production.
