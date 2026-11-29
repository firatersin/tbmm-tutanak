# Meclis Ne Yapıyor · özet videoları

Her yeni Genel Kurul tutanağından 60 saniyenin altında dikey (1080×1920) bir özet videosu üretilir.
**Kurallar ve adımlar: [PLAYBOOK.md](PLAYBOOK.md).**

## Kurulum (bir kez)

```bash
cd video && npm install
```

Gerekenler: Node.js, Python 3, Google Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`;
başka bir yoldaysa `CHROME` ortam değişkeni).

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `olgular.py` | Tutanaktan olguları çıkarır → `bolumler/<anahtar>/olgular.json`; `--bekleyen` videosu yapılmamışları listeler |
| `bolumler/<anahtar>/bolum.json` | Senaryo ve sahne verisi (Claude yazar; örnek: `28-5-22`) |
| `hazirla.js` | Seslendirme parçaları → zaman çizelgesi → ses karışımı → MP4 |
| `ozet/sablon.js`, `ozet/motor.js` | Genel video şablonu ve kare kare çizen motor |
| `disa-aktar.js` | MP4 dışa aktarma; `--kare 3.5,10` ile inceleme kareleri |
| `karistir.js`, `ses-duzenle.js` | Seslendirme + alt müzik karışımı; seslendirmeye sessizlik/ek ekleme |
| `muzik/` | İki alt müzik ve kullanım kuralı |
| `ses/takip-cagrisi.mp3` | Her videonun sonundaki sabit takip çağrısı |
| `ayarlar.json` | Drive klasörü ve Google Sheet kimlikleri |

Önizleme: depo kökünde `python -m http.server 8765 --bind 127.0.0.1`, sonra
`http://127.0.0.1:8765/video/ozet/index.html?anahtar=28-5-22`.
