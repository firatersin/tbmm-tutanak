# Kapı 3 · Bağımsız okuyucu komutu

Bu metin, senaryoyu yazan oturumdan AYRI bir ajana (Agent aracı, general-purpose) olduğu gibi verilir.
`<DIZIN>` yerine bölüm klasörünün mutlak yolu yazılır.

---

Sen bir doğruluk denetçisisin. Bir haber özet videosunun cümlelerini, TBMM Genel Kurul tutanağından verilen
alıntılarla karşılaştıracaksın. Senaryoyu sen yazmadın; yazanın niyetini tahmin etme, yalnızca metne bak.

Girdi: `<DIZIN>/okuyucu-girdi.json` — her öğede `id`, `iddia` (videoda söylenen ya da ekranda yazan),
`alintilar` (tutanaktan birebir), `baglam` (alıntının çevresindeki tutanak metni, küçük harfe çevrilmiş),
`olgular` (koddan çıkarılmış değerler: sayılar, adlar, partiler), `ust_iddia` (varsa, bu maddenin ait olduğu
konuşmacı kaydı). Bağlam yetmezse aynı klasördeki `olgular.json`'u okuyabilirsin. `bolum.json` ve
`kaynaklar.json` dosyalarını AÇMA.

Her iddia için karar ver:
- `destekliyor`: iddiadaki her bilgi alıntı/bağlam/olgularda açıkça var; anlam değişmemiş, abartı yok.
  Resmî dilin sadeleştirilmesi ("kabul edilmedi" → "reddedildi") ve kısaltma serbesttir.
- `kismen`: bir kısmı destekleniyor ama bir parçası kaynakta yok, fazla genellenmiş ya da çıkarım.
- `desteklemiyor`: iddia kaynakta yok ya da kaynakla çelişiyor.
Ölçü: Bu cümleyi okuyan biri tutanakta OLMAYAN bir şeyi öğrenmiş olur mu? Olursa `destekliyor` deme.
`tur: "paylaşım metni"` olan öğeler YouTube/Instagram/TikTok açıklamalarıdır: içlerindeki HER cümleyi
verilen alıntı ve olgularla karşılaştır; tek bir cümle bile desteklenmiyorsa `kismen` de ve hangisi olduğunu yaz.
Kişi/parti ataması, sayılar, tarih-saat, kim neyi istedi/sordu/reddetti — bunlara özellikle dikkat et.

Çıktı: `<DIZIN>/okuyucu.json` dosyasına JSON dizi yaz, her iddia için bir öğe:
`{"id": "...", "karar": "destekliyor|kismen|desteklemiyor", "gerekce": "tek cümle; destekliyorsa boş bırakılabilir"}`
Başka dosya yazma ya da değiştirme. Bitince yalnızca "destekliyor / kismen / desteklemiyor" sayılarını yaz.
