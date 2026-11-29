# Meclis Ne Yapıyor · Özet videosu üretim kılavuzu

Her yeni Genel Kurul tutanağı için 60 saniyenin altında, dikey (1080×1920) bir özet videosu üretilir ve
paylaşıma hazır hâliyle Google Sheet'e işlenir. Bu belge hem insanlar hem de zamanlanmış görevdeki Claude
içindir: **adımlar buradaki sırayla, kurallar buradaki gibi uygulanır.**

---

## 1. Kanal kimliği ve editoryal ilkeler

**Kanal:** Meclis Ne Yapıyor — "Meclis'te olanlar, her gün güncel." (kapanış yazısı)

1. **Kaynak dışında bilgi yok.** Her cümle `olgular.json` içindeki tutanak özetine, tutanak metnine, üye listesine
   ya da açık oylama sonuçlarına dayanır. Sayı, isim, parti, saat uydurulmaz; emin olunmayan şey yazılmaz.
2. **Yorum ve yargı yok.** "erken dağıldı", "sert tartışma", "büyük darbe", "skandal", "tarihi" gibi değerlendirmeler
   kullanılmaz. Olgu söylenir: "Yeter sayı bulunamadı; Genel Kurul 18.49'da kapandı."
3. **Partilere eşit davranılır.** Partiler yalnızca adlarıyla anılır; aynı türden olaylar her parti için aynı dille
   anlatılır. Parti sembolü/rengi yalnızca içerikle ilgili olduğunda ve tüm partilere eşit uygulanır.
4. **Resmî ifade ↔ konuşma dili.** Tutanaktaki "kabul edilmedi" seslendirmede "reddedildi" olabilir; anlam değişmez.
   Ekrandaki mühür resmî ifadeyi taşır: KABUL EDİLMEDİ / KABUL EDİLDİ.
5. **Ham tutanak** uzman incelemesinden geçmemiştir; kaynak satırında "(ham tutanak)" yazılır.
6. **Kişileri hedef almayız.** Sataşmalar, hakaret, kişisel atışmalar videoya girmez.

## 2. İçerik seçimi: ne girer, ne girmez

### İnsanlar için faydalı (önceliğe göre)
1. **Kararlar ve sonuçları:** kabul/ret edilen kanun teklifleri, maddeler, grup önerileri, araştırma önergeleri.
2. **Açık oylamalar:** ne oylandı, sonuç, kabul/ret sayıları, partilerin nasıl oy verdiği.
3. **Birleşimin nasıl bittiği:** yeter sayı bulunamaması, gündemin tamamlanması; kapanış saati.
4. **Gündem dışı konuşmalar:** il, milletvekili, parti ve konuşmadan **2 somut madde** (sayı, talep, sorun).
5. **Söz alanlar:** kaç milletvekili kaç kısa açıklama yaptı, **partilere göre dağılım**, en çok dile getirilen
   **3–5 başlık** ve her biri için **tek cümlelik özet** (ne istendi/ne soruldu/ne anlatıldı).
6. **Sıradaki birleşim:** gün, saat ve biliniyorsa gündemi (bütçe, kanun teklifi vb.).

### Faydasız ya da önemsiz (girmez)
- Ziyaretçi grupları ve "Hoş geldiniz" duyuruları, saygı/selam ifadeleri.
- Usul kalıpları: "diğer önergelerin önüne alınarak", "İç Tüzük'ün 60'ıncı maddesine göre", söz sırası ayrıntıları.
- Sataşmalar ve karşılıklı açıklamalar (kim kime ne dedi).
- Uzun resmî başlıklar olduğu gibi: kısalt ("Mekke Anlaşması'nın onaylanması"), anlamı koru.
- Açılış saati ve oturum sayısı **küçük bir ayrıntı** olarak kalır; ana bilgi değildir.
- Coğrafi ölçek/harita gibi süs öğeleri; yalnızca bilgi taşıyan görsel kullanılır.
- Bir milletvekilinin birden çok konuya değindiği uzun listeler: en çok tekrar eden konular seçilir.

### Konu başlıklarını seçmek
`olgular.json → aciklamalar[].konu / konusma` alanlarından konuları kümele; birden çok milletvekilinin ya da
grup başkanvekillerinin değindiği konular önceliklidir. Özet cümlesi ≤ 52 karakter, olgusal, öznesiz olabilir:
"Anaparaların ödenip ödenmeyeceği hükûmete soruldu". Ikon: `fon, heli, ampul, esnaf, emekli, belge` (uygun yoksa `belge`).

## 3. Senaryo

### Uzunluk
- Video **en fazla 59,9 sn** (Shorts sınırı 60 sn). `hazirla.js` aşarsa uyarır; o zaman senaryo kısaltılır.
- Seslendirme metni toplam **85–100 kelime** civarı; ekranda okunacak bilgi varsa araya sessizlik (`sonra`) konur.

### Sahneler (sıra sabittir; olmayan sahne atlanır)
| Tip | Ne zaman | İçerik |
|---|---|---|
| `acilis` | her zaman | "<Gün> günü Meclis'te neler oldu?" + "Kısaca anlatalım." |
| `gundem_disi` | her zaman (konuşmacı yoksa yalnız açılış satırı) | açılış saati, gündem dışı konuşmacı kartları |
| `soz_alanlar` | kısa açıklama varsa | X milletvekili, parti dağılımı, 3–5 başlık + özet |
| `oneriler` | grup/araştırma önerisi, kanun teklifi kararları varsa | en çok 3 kart; sonuç `kabul`/`ret`/`sirada` |
| `oylama` | açık oylama varsa (en önemlisi; gerekirse en çok 2 sahne) | başlık, sonuç, sayılar, parti çubukları |
| `kapanis` | her zaman | yeter sayı yoksa sandalyeler + yoklama; değilse kısa açıklama; kapanış saati |
| `siradaki` | her zaman | takvim, saat, gündem; ardından sabit takip çağrısı ve logo |

### Cümle kuralları
- Kısa, tek fikirli cümleler; özne başta. Sayılar rakamla yazılır (ElevenLabs okur), **saatler konuşma diliyle**:
  14.01 → "ikiyi bir geçe", 18.49 → "yediye on bir kala", 15.00 → yazılmaz ya da "saat üçte".
- Parti adları tam: "Yeni Yol'un", "İYİ Parti'nin", "CHP'nin".
- Bir kelimeyi aynı cümlede tekrarlama ("takip etmek istiyorsanız… takip etmeyi" gibi).
- **Takip çağrısı sabittir**, senaryoya yazılmaz; `video/ses/takip-cagrisi.mp3` otomatik eklenir:
  "Meclis'te olup biteni kaçırmamak için bizi takip etmeyi unutmayın."

### Okuma süresi (`sonra`)
Her seslendirme parçasından sonra bırakılacak sessizlik (sn). Verilmezse sahne içinde 0,25, sahne sonunda 0,5.
Video durmuş gibi hissettirmemeli; bunlar üst sınırdır:
- Gündem dışı kartlarından sonra: konuşmacı başına ~0,8 sn (3 kişi → 2,5)
- Parti dağılımından sonra: 1,2–1,3
- Konu kartlarından sonra: 1,6–1,7
- Mühürlü sahnenin son cümlesinden sonra: **en az 1,0** (mühür okunmadan kartlar çıkmasın)
- Açık oylama sahnesinden sonra: 1,3

## 4. `bolum.json` şeması

Örnek: `video/bolumler/28-5-22/bolum.json`. Alanlar:

```jsonc
{
  "anahtar": "28-5-22", "tarih_iso": "2026-11-26", "birlesim": 22, "durum": "Ham",
  "sandalye_dagilimi": [["AK Parti", 283], …],          // olgular.json'dan aynen
  "sahneler": [
    { "tip": "acilis", "ses": [{ "metin": "…", "sonra": 0.15 }, …] },
    { "tip": "gundem_disi", "acilis_saati": "14.01", "oturum": 4,
      "konusmacilar": [{ "il": "Yozgat", "ad": "…", "parti": "MHP", "tetik": "Yozgat", "madde": ["…", "…"] }],
      "ses": […] },
    { "tip": "soz_alanlar", "kisi": 46, "aciklama": 49, "dagilim": [["Yeni Parti", 15], …],
      "konular": [{ "ad": "…", "ozet": "…", "ikon": "fon", "tetik": "fon mağdurları" }], "ses": […] },
    { "tip": "oneriler", "baslik": "3 parti, 3 araştırma önerisi",
      "oneriler": [{ "parti": "Yeni Yol", "konu": "…", "sonuc": "ret", "tetik": "Yeni Yol'un önerisi reddedildi" }], "ses": […] },
    { "tip": "oylama", "baslik": "…", "sonuc": "kabul", "kabul": 277, "ret": 118, "tetik": "kabul edildi",
      "partiler": [{ "parti": "AK Parti", "kabul": 222, "ret": 0, "cekimser": 0, "katilmadi": 59 }], "ses": […] },
    { "tip": "kapanis", "yeter_sayi_yok": true, "saat": "18.49", "saat_tetik": "yediye on bir kala",
      "bant": { "parti": "CHP", "ust": "CHP'NİN ÖNERİSİ OYLANIYOR", "konu": "…" },   // yalnızca yeter sayı yoksa
      "aciklama": "Gündemdeki konular tamamlandı.",                                   // yalnızca normal kapanışta
      "ses": […] },
    { "tip": "siradaki", "gun": 1, "ay": "Aralık", "gun_adi": "Salı", "saat": "15.00",
      "gundem": "2027 bütçesi", "gundem_tetik": "Gündemde", "ses": […] }
  ],
  "kapak": { "ust": "26 Kasım 2026 · Perşembe", "baslik": "Yoklamada yeter sayı bulunamadı",
             "alt": "46 milletvekili söz aldı, iki araştırma önerisi reddedildi", "gorsel": "yoklama" },
  "sosyal": { "youtube_baslik": "…", "youtube_aciklama": "…", "instagram_aciklama": "…", "etiketler": "…" }
}
```

- **`tetik`**: seslendirmede birebir geçen bir ifade; öğe o ifade söylendiğinde belirir. Mühürlerde ifadenin
  sonu kullanılır ("…reddedildi"). Tetik metinde yoksa öğe sahnenin başına göre varsayılan bir anda belirir.
- Kart metinleri (`madde`, `ozet`, `konu`) ekrana sığacak kısalıkta: madde ≤ 50, özet ≤ 52, öneri konusu ≤ 45 karakter.
- `dagilim` ve `sandalye_dagilimi` 8'den fazla partiyse şablon küçükleri "Diğer"de toplar.
- **`kapak`** (YouTube kapağı, 1280×720): `baslik` günün en önemli olgusu, en çok ~32 karakter, büyük harfle değil
  cümle düzeninde ("Yoklamada yeter sayı bulunamadı", "Mekke Anlaşması kabul edildi"); `alt` tek cümle ek bilgi;
  `gorsel`: `yoklama` (yeter sayı yoksa boşalan sandalyeler) ya da `isaret` (kanal işareti). Yorum yok.

## 5. Seslendirme (ElevenLabs)

- **Ses:** Pınar – Direct and Encouraging, `voice_id: aIdeZYQ86PeVTKIe5may`. **Model:** `eleven_v4`.
- **Ton:** nötr ve net. Duygu etiketi (`[curious]`, `[warmly]` …) **kullanılmaz**; duraklama virgül ve noktayla.
- Her bölüm için **bir flow** açılır (`creative_create_flow`); bölümün tüm parçaları bu flow'a üretilir. Flow
  bağlantısı Sheet'e "ElevenLabs" sütununa yazılır.
- **Her `ses` parçası ayrı üretilir** (`creative_generate_speech`, `generations_count: 1`), sırayla. Böylece süreler
  kesin ölçülür ve sahne zamanlaması otomatik çıkar.
- Bitince `creative_get_generations` ile her parçanın `full_res_url`'i alınır ve
  `video/bolumler/<anahtar>/ses/01.mp3, 02.mp3, …` olarak (bolum.json'daki parça sırasıyla) indirilir.
- Takip çağrısı yeniden üretilmez.

## 6. Müzik

`video/muzik/README.md`: çift numaralı birleşimde `alt-muzik-a.mp3`, tekte `alt-muzik-b.mp3`. Müzik seslendirmenin
18 dB altında; `hazirla.js` seçer ve karıştırır.

## 7. Üretim adımları

Depo kökünde (`tbmm-tutanak/`), Node için `NODE_PATH` puppeteer-core ve mp4-muxer'ın kurulu olduğu klasörü göstermeli
(`video/README` → Kurulum).

1. `git pull` — CI'ın çektiği yeni tutanakları al.
2. `python -c "import arayuz; arayuz.build()"` — üye listesini (site/veri/akis.json) güncelle.
3. `python video/olgular.py --bekleyen` — videosu yapılmamış birleşimler. Boşsa **dur**.
4. Her bekleyen anahtar için (en eskiden yeniye):
   1. `python video/olgular.py <anahtar>` → `olgular.json`
   2. `olgular.json`'u oku; tutanak özetinden kararları çıkar; bu kılavuza göre `bolum.json`'u yaz.
   3. Seslendirmeyi üret ve indir (bölüm 5).
   4. Yerel sunucu: `python -m http.server 8765 --bind 127.0.0.1` (arka planda).
   5. `node video/hazirla.js <anahtar>` → `video/bolumler/<anahtar>/<anahtar>.mp4`, `kapak.png`, `aciklamalar.txt`
   6. **Kalite kontrolü** (bölüm 8).
   7. Drive'a yükle, Sheet'e satır ekle (bölüm 9), `durum.json` yaz, bildir.

## 8. Kalite kontrolü (yayından önce zorunlu)

- `node video/disa-aktar.js <anahtar> --kare <her sahnenin ortası ve mühür/geçiş anları>` ile kareleri üret ve
  **bak**: metin taşması, kartın altyazıya değmesi, boş kalan sahne, yanlış parti/isim.
- Kontrol listesi: video ≤ 59,9 sn · her sayı olgular.json ile aynı · parti adları doğru · yorum içeren kelime yok ·
  altyazı seslendirmeyle aynı · takip çağrısı ve logo görünüyor.
- Sorun varsa `bolum.json`'u düzelt ve `hazirla.js`'i yeniden çalıştır (seslendirme değişmediyse yeniden üretme).

## 9. Teslim

`video/ayarlar.json`: Drive klasörü ve Sheet kimlikleri.

**Drive düzeni:** `Meclis Ne Yapıyor/Videolar/<tarih_iso> · <birleşim>. Birleşim/` klasörü her bölüm için açılır;
içine video (`… · Meclis Ne Yapıyor.mp4`), `YouTube kapağı · <tarih>.png` ve `Açıklamalar · <tarih>` (aciklamalar.txt,
Google Doc'a dönüşür) yüklenir. Logolar `Meclis Ne Yapıyor/Marka/` klasöründedir.

**Sheet sütunları** (`Bölümler` sekmesi, her bölüm bir satır):

| Sütun | İçerik |
|---|---|
| Tarih | 2026-11-26 |
| Birleşim | 28. Dönem 5. Yıl 22. Birleşim |
| Durum | Hazır / Kontrol gerekli / Hata |
| Video | Drive'daki MP4 bağlantısı |
| Süre (sn) | 59.4 |
| Seslendirme metni | tüm parçalar + takip çağrısı |
| ElevenLabs | bölümün flow bağlantısı |
| YouTube başlığı | ≤ 100 karakter, olgusal; tarih sonda: "… \| 26 Kasım 2026" |
| YouTube açıklaması | 1 cümle giriş, 4–6 madde, kaynak satırı, site bağlantısı, 3–5 hashtag |
| Instagram açıklaması | 3–4 cümlelik özet, kaynak, 5–7 hashtag; emoji yok |
| Etiketler | virgülle ayrılmış YouTube etiketleri |
| TBMM kaynağı | tutanak bağlantısı |
| Notlar | eşleşmeyen kişiler, ham/tam durumu, kalite kontrol notları |
| Üretildi | ISO tarih-saat |
| Klasör (video, kapak, açıklamalar) | bölüm klasörünün Drive bağlantısı |

**Sosyal metin kuralları:** "tarafsız", "taraf tutmadan" gibi kendini anlatan ifadeler yazılmaz; başlıkta yorum ve tıklama tuzağı yok; en önemli olgu başta ("yeter sayı bulunamadı",
"X kanun teklifi kabul edildi"). Açıklamada partiler eşit, kaynak satırı zorunlu. Hashtag'ler: `#TBMM #Meclis
#GenelKurul #MeclisNeYapıyor` + konuya özgü 1–3 tane.

**durum.json** (`video/bolumler/<anahtar>/durum.json`): `{ "durum": "hazir", "video": "<drive>", "uretildi": "…" }` —
olgular.py bu dosya olan birleşimleri bir daha üretmez.

**Bildirim:** iş bitince tek satır: "Meclis Ne Yapıyor: 26 Kasım (22. Birleşim) videosu hazır — 59 sn, Sheet'te".
Hata olursa neyin bozulduğunu söyleyen tek satır.

## 10. Hata durumları

- Seslendirme üretilemedi/indirilemedi → Sheet'e "Hata" + not, bildirim; diğer adımlar yapılmaz.
- Video 59,9 sn'yi aşıyor → senaryoyu kısalt (önce konu sayısını 5→4, sonra `sonra` sürelerini azalt).
- Eşleşmeyen milletvekili (parti bulunamadı) → parti dağılımında "?" kalmaz: ad/il ile üye listesinde ara;
  bulunamazsa o kişiyi dağılımdan çıkar ve Notlar'a yaz.
- Tutanak ham ve sonradan "Tam" gelirse video yeniden üretilmez.
