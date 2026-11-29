#!/usr/bin/env python3
"""Bölüm senaryosunun tutanağa dayandığını denetler (PLAYBOOK bölüm 8a).

Her iddia (seslendirme cümlesi, ekrandaki kart, madde, özet) video/bolumler/<anahtar>/kaynaklar.json'da
tutanaktan birebir alıntıya ya da kodla çıkarılmış bir olguya (olgular.json yolu) bağlanır.

  python video/dogrula.py 28-5-22 --iskelet   # kaynaklar.json iskeletini yazar/günceller (mevcut alıntılar korunur)
  python video/dogrula.py 28-5-22             # Kapı 1 ve 2; okuyucu-girdi.json'u yazar
  python video/dogrula.py 28-5-22 --rapor     # Kapı 1-2 + okuyucu.json (Kapı 3) → dogrulama.md / dogrulama.json

Kapı 1 (olgu): iddiadaki her sayı, saat, parti, il, kişi adı, gün/ay ve özel ad, o iddianın kanıtında geçmeli.
Kapı 2 (alıntı): her iddianın kanıtı olmalı; her alıntı tutanak ya da tutanak özetinde birebir geçmeli.
  "sayilan": sayı içeren iddialar için ("üç parti") ayrı ayrı alıntılar; sayıları kanıta eklenir.
Kapı 3 (okuyucu): senaryoyu yazmamış ayrı bir Claude, okuyucu-girdi.json'daki her iddia için alıntının iddiayı
  destekleyip desteklemediğine karar verir ve okuyucu.json'a yazar (PLAYBOOK'taki komutla).
Sosyal metinler ve kapak: içlerindeki sayı/ad/parti, bölümün kanıt havuzunda geçmeli (Kapı 1).
Çıkış kodu: 0 geçti, 1 sorun var, 2 kullanım/dosya hatası.
"""
from __future__ import annotations

import json
import re
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import olgular as O  # noqa: E402

BOLUMLER = O.BOLUMLER
ATLA = {"tip", "ses", "tetik", "ikon", "sonra", "gorsel", "renk"}
YASAK_OLGU = {"ozet_metni", "aciklamalar", "kaynak"}      # kanıt olarak tamamı gösterilemez; alıntı kullanılır
EN_KISA_ALINTI = 12
GENEL = set(O.katla(
    "meclis meclis'te meclisi genel kurul kurulu tbmm türkiye büyük millet kaynak birleşim birleşimi dönem yasama yılı "
    "milletvekili milletvekilleri ham tutanak tutanağı tutanakları ardından ilk sıra sıradaki gündemde gündem "
    "yeter sayı yoklama kısaca öne çıkan başlıklar oylama açık meclis'in "
    "kabul ret reddedildi edildi edilmedi önerisi önerileri araştırma ne yapıyor yapıyor").split())
# Kısaltma ↔ açık ad: kanıtta hangisi geçerse geçsin kabul
KISALTMA = {"tsk": "türk silahlı kuvvetleri", "dsi": "devlet su işleri", "akp": "adalet ve kalkınma partisi",
            "bddk": "bankacılık düzenleme ve denetleme kurumu", "mgk": "millî güvenlik kurulu",
            "tbmm": "türkiye büyük millet meclisi", "kit": "kamu iktisadi teşebbüs"}
GUNLER = "pazartesi salı çarşamba perşembe cuma cumartesi pazar"
AYLAR = "ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık"
PARTI_ADLARI = {
    "AK Parti": ["ak parti", "adalet ve kalkınma partisi"], "CHP": ["chp", "cumhuriyet halk partisi"],
    "MHP": ["mhp", "milliyetçi hareket partisi"], "DEM Parti": ["dem parti", "halkların eşitlik ve demokrasi partisi"],
    "İYİ Parti": ["iyi parti"], "Yeni Yol": ["yeni yol"], "Yeni Parti": ["yeni parti"],
    "YRP": ["yrp", "yeniden refah partisi"], "DSP": ["dsp", "demokratik sol parti"],
    "HÜDA PAR": ["hüda par", "hür dava partisi"], "TİP": ["tip", "türkiye işçi partisi"],
    "EMEP": ["emep", "emek partisi"], "Saadet": ["saadet"], "DEVA": ["deva"], "Gelecek": ["gelecek partisi"],
    "Demokrat Parti": ["demokrat parti"], "Bağımsız": ["bağımsız"],
}

# ---------------------------------------------------------------- metin işleme

def katla(s: str) -> str:
    s = re.sub(r"[’‘`´]", "'", s).replace("“", '"').replace("”", '"').replace("­", "")
    s = re.sub(r"(\w)-\s*\n\s*(\w)", r"\1\2", s)           # satır sonu tirelemesi
    return O.katla(s)


SAYI_KELIME = {"bir": 1, "iki": 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6, "yedi": 7, "sekiz": 8, "dokuz": 9,
               "on": 10, "yirmi": 20, "otuz": 30, "kırk": 40, "elli": 50, "altmış": 60, "yetmiş": 70, "seksen": 80,
               "doksan": 90}
SAYI_KATLI = {katla(k): v for k, v in SAYI_KELIME.items()}
# Saat sözcükleri: "ikiyi bir geçe", "yediye on bir kala"
SAAT_EKLI = {}
for ad, n in [("bir", 1), ("iki", 2), ("üç", 3), ("dört", 4), ("beş", 5), ("altı", 6), ("yedi", 7), ("sekiz", 8),
              ("dokuz", 9), ("on", 10), ("on bir", 11), ("on iki", 12)]:
    for ek in ("i", "ı", "u", "ü", "yi", "yı", "yu", "yü", "e", "a", "ye", "ya"):
        SAAT_EKLI[katla(ad + ek)] = n
SAAT_EKLI.update({katla("dördü"): 4, katla("dörde"): 4})


def _kelime_sayi(kelimeler: list[str]) -> int | None:
    t, var = 0, False
    for k in kelimeler:
        if k not in SAYI_KATLI:
            return None
        t += SAYI_KATLI[k]; var = True
    return t if var else None


def sayilar(metin: str, kelime_bir: bool = False) -> set[str]:
    """Metindeki sayılar (rakam, yazıyla sayı, sözlü saat) normalize edilmiş dizgeler olarak."""
    k = katla(metin)
    out = set()
    for m in re.finditer(r"\d+(?:[.:]\d{2})?(?:[.,]\d+)*", k):
        x = m.group().replace(":", ".")
        out.add(x)
        if re.fullmatch(r"\d{1,3}(?:\.\d{3})+", x):
            out.add(x.replace(".", ""))
    # sözlü saat: "<saat-ekli> [dakika] geçe|kala" (ör. "yediye on bir kala" → 6.49 / 18.49)
    kel = k.split()
    sil = []
    for n, w in enumerate(kel):
        anahtar = re.sub(r"[^a-z]", "", w)
        if anahtar not in ("gece", "kala"):
            continue
        onceki = [re.sub(r"[^a-z]", "", x) for x in kel[max(0, n - 4):n]]
        for a in range(len(onceki)):
            for b in range(a + 1, min(a + 3, len(onceki))):
                saat = SAAT_EKLI.get(" ".join(onceki[a:b]))
                dk_k = onceki[b:]
                dk = 15 if dk_k == ["ceyrek"] else _kelime_sayi(dk_k)
                if saat and dk:
                    h, mm = (saat, dk) if anahtar == "gece" else (saat - 1, 60 - dk)
                    out.update({f"{h}.{mm:02d}", f"{h + 12}.{mm:02d}"})
                    sil.append((n - len(onceki) + a, n + 1))
                    break
            else:
                continue
            break
    for a, b in sil:
        for x in range(a, b):
            kel[x] = "_"
    k = " ".join(kel)
    # yazıyla sayılar (tek başına "bir" belirsiz: yalnız kanıt tarafında sayılır)
    kel = re.findall(r"[a-z]+", k)
    i = 0
    while i < len(kel):
        j = i
        while j < len(kel) and kel[j] in SAYI_KATLI:
            j += 1
        if j > i:
            n = _kelime_sayi(kel[i:j])
            if n is not None and (n != 1 or kelime_bir):
                out.add(str(n))
            i = j
        else:
            i += 1
    return out


def varliklar(metin: str, sozluk: dict) -> set[str]:
    """Kanıtta aranacak adlar: partiler, iller, milletvekilleri, gün/ay ve cümle içindeki özel adlar."""
    k = " " + katla(metin) + " "
    out = set()
    for p, adlar in PARTI_ADLARI.items():
        if any(re.search(rf"(?<![a-z]){re.escape(katla(a))}(?![a-z])", k) for a in adlar):
            out.add("parti:" + p)
    for ad in sozluk["kisiler"]:
        if f" {ad}" in k:
            out.add("kişi:" + ad)
    for il in sozluk["iller"]:
        if re.search(rf"(?<![a-z]){re.escape(il)}", k):
            out.add("il:" + il)
    for g in (GUNLER + " " + AYLAR).split():
        if re.search(rf"(?<![a-z]){katla(g)}", k):
            out.add("tarih:" + katla(g))
    # cümle başı olmayan büyük harfli sözcükler (özel adlar)
    for cumle in re.split(r"(?<=[.!?:;])\s+|\n+", metin):
        sozcukler = re.findall(r"[\wÇĞİÖŞÜçğıöşüâîû’']+", cumle)
        for i, s in enumerate(sozcukler):
            kok = re.split(r"[’']", s)[0]
            if not kok or not (kok[0].isupper()) or kok.isdigit():
                continue
            kk = katla(kok)
            if i == 0 or kk in GENEL or len(kk) < 3 or kk in SAYI_KATLI:
                continue
            if kok.isupper() and len(kok) > 5:      # BÜYÜK HARFLİ başlık metni; kısaltma değil
                continue
            if any(kk in katla(a).split() for adlar in PARTI_ADLARI.values() for a in adlar):
                continue
            out.add("ad:" + kk)
    return out


def kanitta_var(varlik: str, kanit_k: str) -> bool:
    tur, deger = varlik.split(":", 1)
    if tur == "parti":
        return any(re.search(rf"(?<![a-z]){re.escape(katla(a))}(?![a-z])", kanit_k) for a in PARTI_ADLARI[deger])
    if tur == "kişi":
        # Tutanakta ad kısaltılabilir: ilk ve son sözcük yeter
        p = deger.split()
        return deger in kanit_k or (p[0] in kanit_k and p[-1] in kanit_k)
    if re.search(rf"(?<![a-z]){re.escape(deger)}", kanit_k):
        return True
    acik = KISALTMA.get(deger)
    return bool(acik) and katla(acik) in kanit_k

# ---------------------------------------------------------------- iddialar


def _yaprak(v) -> str:
    if isinstance(v, list):
        return ", ".join(_yaprak(x) for x in v)
    return str(v)


def iddialar(bolum: dict) -> list[dict]:
    """bolum.json'daki her bilgi birimi: {id, metin, ust (kanıtı miras alınan iddia), tur}."""
    out = []
    goruldu: dict[str, int] = {}
    for sahne in bolum["sahneler"]:
        tip = sahne["tip"]
        goruldu[tip] = goruldu.get(tip, 0) + 1
        t = tip if goruldu[tip] == 1 else f"{tip}{goruldu[tip]}"
        for j, p in enumerate(sahne.get("ses", []), 1):
            out.append({"id": f"{t}.ses{j}", "metin": p["metin"], "tur": "seslendirme"})
        alanlar = [f"{k}: {_yaprak(v)}" for k, v in sahne.items()
                   if k not in ATLA and not k.endswith("_tetik") and not isinstance(v, (list, dict))]
        if alanlar:
            out.append({"id": f"{t}.alanlar", "metin": " · ".join(alanlar), "tur": "ekran"})
        for k, v in sahne.items():
            if k in ATLA or k.endswith("_tetik"):
                continue
            if isinstance(v, dict):
                out.append({"id": f"{t}.{k}", "tur": "ekran", "metin": " · ".join(
                    f"{kk}: {_yaprak(vv)}" for kk, vv in v.items() if kk not in ATLA and not kk.endswith("_tetik"))})
            elif isinstance(v, list):
                for i, x in enumerate(v):
                    iid = f"{t}.{k}[{i}]"
                    if isinstance(x, dict):
                        out.append({"id": iid, "tur": "ekran", "metin": " · ".join(
                            f"{kk}: {_yaprak(vv)}" for kk, vv in x.items()
                            if kk not in ATLA and not kk.endswith("_tetik") and not isinstance(vv, list))})
                        for kk, vv in x.items():
                            if isinstance(vv, list) and kk not in ATLA:
                                for m, y in enumerate(vv):
                                    out.append({"id": f"{iid}.{kk}[{m}]", "metin": _yaprak(y), "ust": iid, "tur": "ekran"})
                    else:
                        out.append({"id": iid, "metin": _yaprak(x), "tur": "ekran"})
    if bolum.get("sandalye_dagilimi"):
        out.append({"id": "sandalye_dagilimi", "metin": _yaprak(bolum["sandalye_dagilimi"]), "tur": "ekran"})
    if (bolum.get("sosyal") or {}).get("manset"):
        out.append({"id": "manset", "metin": bolum["sosyal"]["manset"], "tur": "manşet"})
    if bolum.get("kapak"):
        out.append({"id": "kapak", "tur": "kapak", "metin": " · ".join(
            f"{k}: {v}" for k, v in bolum["kapak"].items() if k not in ATLA)})
    return out


def sosyal_metinler(bolum: dict) -> list[dict]:
    out = []
    for k, v in (bolum.get("sosyal") or {}).items():
        if k == "manset":
            continue
        v = re.sub(r"https?://\S+", "", re.sub(r"#\S+", "", v))
        out.append({"id": f"sosyal.{k}", "metin": v})
    return out

# ---------------------------------------------------------------- kaynaklar


def olgu_al(olgular: dict, yol: str):
    if yol.split(".")[0].split("[")[0] in YASAK_OLGU:
        raise KeyError(f"{yol}: bu olgu kanıt olarak kullanılamaz, tutanaktan alıntı ver")
    v = olgular
    for parca in re.findall(r"[^.\[\]]+|\[\d+\]", yol):
        v = v[int(parca[1:-1])] if parca.startswith("[") else v[parca]
    return v


def yukle(anahtar: str):
    d = BOLUMLER / anahtar
    bolum = json.loads((d / "bolum.json").read_text(encoding="utf-8"))
    olg = json.loads((d / "olgular.json").read_text(encoding="utf-8"))
    s = O.birlesim(anahtar)
    tutanak = s["txt"].read_text(encoding="utf-8") if s.get("has_text") else ""
    kaynak_metin = {"tutanak": tutanak, "özet": s["ozet"]}
    uy = O.uye_listesi()
    sozluk = {"kisiler": sorted({ad for ad, _ in uy["tam"]}, key=len, reverse=True),
              "iller": sorted({il for _, il in uy["tam"]}, key=len, reverse=True)}
    return d, bolum, olg, kaynak_metin, sozluk


def iskelet(anahtar: str) -> None:
    d, bolum, *_ = yukle(anahtar)
    yol = d / "kaynaklar.json"
    eski = json.loads(yol.read_text(encoding="utf-8")) if yol.exists() else {}
    yeni = {}
    for i in iddialar(bolum):
        e = eski.get(i["id"], {})
        yeni[i["id"]] = {"metin": i["metin"], "alinti": e.get("alinti", []), "olgu": e.get("olgu", [])}
        if e.get("sayilan"):
            yeni[i["id"]]["sayilan"] = e["sayilan"]
        if e.get("cerceve"):
            yeni[i["id"]]["cerceve"] = True
        if e and e.get("metin") != i["metin"]:
            yeni[i["id"]]["eski_metin"] = e.get("metin")
    yol.write_text(json.dumps(yeni, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    bos = sum(1 for v in yeni.values() if not v["alinti"] and not v["olgu"] and not v.get("cerceve"))
    print(f"{yol}: {len(yeni)} iddia, {bos} tanesinin kanıtı boş")


def bul(alinti: str, kaynaklar_k: dict) -> tuple[str, int] | None:
    a = katla(alinti)
    for ad, k in kaynaklar_k.items():
        i = k.find(a)
        if i >= 0:
            return ad, i
    return None


def denetle(anahtar: str, rapor: bool) -> int:
    d, bolum, olg, kaynak_metin, sozluk = yukle(anahtar)
    yol = d / "kaynaklar.json"
    if not yol.exists():
        print("kaynaklar.json yok: önce --iskelet ile oluşturup alıntıları doldurun"); return 2
    kay = json.loads(yol.read_text(encoding="utf-8"))
    kaynaklar_k = {ad: katla(m) for ad, m in kaynak_metin.items()}
    sonuc, okuyucu_girdi, havuz = [], [], []
    liste = iddialar(bolum)
    kanit_metni: dict[str, str] = {}
    for i in liste:
        e = kay.get(i["id"])
        sorun = []
        kanit_parca, baglam = [], []
        if not e:
            sorun.append("Kapı 2: kaynaklar.json'da kaydı yok (--iskelet çalıştırın)")
            e = {"alinti": [], "olgu": []}
        elif e.get("metin") != i["metin"]:
            sorun.append("Kapı 2: iddia değişmiş, kaynağı yeniden kontrol edilmeli")
        sayilan = e.get("sayilan", [])
        for a in list(e.get("alinti", [])) + [x for x in sayilan if x not in e.get("alinti", [])]:
            if len(a.strip()) < EN_KISA_ALINTI:
                sorun.append(f"Kapı 2: alıntı çok kısa: “{a}”"); continue
            yer = bul(a, kaynaklar_k)
            if not yer:
                sorun.append(f"Kapı 2: alıntı kaynakta birebir yok: “{a[:90]}”"); continue
            kanit_parca.append(a)
            ad, idx = yer
            km = kaynaklar_k[ad]
            baglam.append({"kaynak": ad, "metin": km[max(0, idx - 350): idx + len(katla(a)) + 350]})
        olgu_degerleri = {}
        for o in e.get("olgu", []):
            try:
                v = olgu_al(olg, o)
                olgu_degerleri[o] = v
                kanit_parca.append(json.dumps(v, ensure_ascii=False))
            except (KeyError, IndexError, TypeError) as hata:
                sorun.append(f"Kapı 2: olgu yolu geçersiz: {o} ({hata})")
        if i.get("ust") and i["ust"] in kanit_metni:
            kanit_parca.append(kanit_metni[i["ust"]])
        kanit = "\n".join(kanit_parca)
        if sayilan:
            kanit += f"\n[sayım: {len(set(sayilan))}]"
        kanit_metni[i["id"]] = kanit
        havuz.append(kanit)
        idd_say = sayilar(i["metin"])
        idd_var = varliklar(i["metin"], sozluk)
        if e.get("cerceve"):
            if idd_say or idd_var:
                sorun.append("Kapı 1: çerçeve cümlesi bilgi içeriyor (sayı/ad), kanıt gerekli: "
                             + ", ".join(sorted(idd_say | idd_var)))
        elif not kanit_parca:
            sorun.append("Kapı 2: kanıt yok (alıntı ya da olgu verilmeli)")
        else:
            kanit_say, kanit_k = sayilar(kanit, kelime_bir=True), katla(kanit)
            eksik_say = sorted(idd_say - kanit_say)
            # sözlü saat iki aday üretir (2.01/14.01): biri bulunduysa diğeri eksik sayılmaz
            eksik_say = [x for x in eksik_say if not (
                re.fullmatch(r"\d{1,2}\.\d{2}", x) and any(
                    y in kanit_say for y in (f"{(int(x.split('.')[0]) + 12) % 24}.{x.split('.')[1]}",
                                             f"{(int(x.split('.')[0]) - 12) % 24}.{x.split('.')[1]}")))]
            eksik_var = sorted(v for v in idd_var if not kanitta_var(v, kanit_k))
            if eksik_say:
                sorun.append("Kapı 1: kanıtta olmayan sayı/saat: " + ", ".join(eksik_say))
            if eksik_var:
                sorun.append("Kapı 1: kanıtta olmayan ad: " + ", ".join(x.split(":", 1)[1] for x in eksik_var))
        sonuc.append({"id": i["id"], "tur": i["tur"], "metin": i["metin"], "sorunlar": sorun,
                      "alinti": e.get("alinti", []), "olgu": list(e.get("olgu", [])),
                      "sayilan": e.get("sayilan", [])})
        if not e.get("cerceve"):
            okuyucu_girdi.append({"id": i["id"], "iddia": i["metin"],
                                  "alintilar": list(dict.fromkeys(e.get("alinti", []) + e.get("sayilan", []))),
                                  "baglam": baglam, "olgular": olgu_degerleri,
                                  "ust_iddia": next((x["metin"] for x in liste if x["id"] == i.get("ust")), None)})
    # Sosyal metinler: bölümün tüm kanıt havuzuna karşı
    havuz_metni = "\n".join(havuz) + "\n" + json.dumps(
        {k: olg[k] for k in olg if k not in YASAK_OLGU}, ensure_ascii=False)
    hk, hs = katla(havuz_metni), sayilar(havuz_metni, kelime_bir=True)
    havuz_alinti = list(dict.fromkeys(a for r in sonuc for a in r["alinti"] + r.get("sayilan", [])))
    havuz_olgu = {o: olgu_al(olg, o) for r in sonuc for o in r["olgu"]}
    havuz_olgu.update({"tarih": olg.get("tarih"), "birlesim": olg.get("birlesim"), "kapanis": olg.get("kapanis")})
    hs |= {str(olg.get("birlesim")), str(olg.get("donem")), str(olg.get("yil"))}
    for t in re.findall(r"\d{4}", olg.get("tarih_iso", "")) + olg.get("tarih_iso", "").split("-"):
        hs.add(t.lstrip("0") or t)
    for s in sosyal_metinler(bolum):
        eks = sorted(x for x in sayilar(s["metin"]) if x not in hs)
        eksv = sorted(v.split(":", 1)[1] for v in varliklar(s["metin"], sozluk) if not kanitta_var(v, hk))
        sorun = []
        if eks:
            sorun.append("Kapı 1: kanıt havuzunda olmayan sayı: " + ", ".join(eks))
        if eksv:
            sorun.append("Kapı 1: kanıt havuzunda olmayan ad: " + ", ".join(eksv))
        sonuc.append({"id": s["id"], "tur": "sosyal", "metin": s["metin"].strip(), "sorunlar": sorun,
                      "alinti": [], "olgu": []})
        # Kapı 3 sosyal metinleri de okur: kanıt = bölümün tüm alıntıları ve olguları
        okuyucu_girdi.append({"id": s["id"], "iddia": s["metin"].strip(), "tur": "paylaşım metni",
                              "alintilar": havuz_alinti, "baglam": [], "olgular": havuz_olgu, "ust_iddia": None})

    (d / "okuyucu-girdi.json").write_text(json.dumps(okuyucu_girdi, ensure_ascii=False, indent=1) + "\n",
                                          encoding="utf-8")
    okuyucu = {}
    if rapor:
        oy = d / "okuyucu.json"
        if not oy.exists():
            print("okuyucu.json yok: Kapı 3 yapılmadı"); okuyucu = None
        else:
            okuyucu = {x["id"]: x for x in json.loads(oy.read_text(encoding="utf-8"))}
            for r in sonuc:
                if kay.get(r["id"], {}).get("cerceve"):
                    continue
                k = okuyucu.get(r["id"])
                if not k:
                    r["sorunlar"].append("Kapı 3: okuyucu bu iddiayı değerlendirmedi")
                elif k.get("karar") != "destekliyor":
                    r["sorunlar"].append(f"Kapı 3: okuyucu “{k.get('karar')}” dedi: {k.get('gerekce', '')}")
    sorunlu = [r for r in sonuc if r["sorunlar"]]
    gecti = not sorunlu and okuyucu is not None
    ozet = {"anahtar": anahtar, "zaman": datetime.now().astimezone().isoformat(timespec="seconds"),
            "iddia": len(sonuc), "sorunlu": len(sorunlu), "kapi3": bool(rapor and okuyucu is not None),
            "sonuc": "GEÇTİ" if gecti else ("SORUN VAR" if sorunlu else "KAPI 3 BEKLİYOR")}
    print(f"{ozet['sonuc']}: {len(sonuc)} iddia, {len(sorunlu)} sorunlu")
    for r in sorunlu:
        print(f"  {r['id']}: {r['metin'][:70]}")
        for s in r["sorunlar"]:
            print(f"     - {s}")
    if rapor:
        (d / "dogrulama.json").write_text(json.dumps({**ozet, "iddialar": sonuc}, ensure_ascii=False, indent=1) + "\n",
                                          encoding="utf-8")
        md = rapor_md(ozet, sonuc, okuyucu or {}, olg)
        (d / "dogrulama.md").write_text(md, encoding="utf-8")
        (d / "dogrulama.html").write_text(md_html(md), encoding="utf-8")   # Drive'a bu yüklenir (Doc'a dönüşür)
        print(f"Rapor: {d / 'dogrulama.md'}")
    return 0 if gecti or (not rapor and not sorunlu) else 1


def rapor_md(ozet: dict, sonuc: list, okuyucu: dict, olg: dict) -> str:
    s = [f"# Doğrulama · {olg.get('tarih', '')} · {olg.get('birlesim')}. Birleşim", "",
         f"**Sonuç: {ozet['sonuc']}** — {ozet['iddia']} iddia, {ozet['sorunlu']} sorunlu. "
         f"Kapı 3 (bağımsız okuyucu): {'yapıldı' if ozet['kapi3'] else 'YAPILMADI'}. {ozet['zaman']}", "",
         "Kapı 1: sayı, saat, parti, il, kişi ve özel adlar kanıtta geçiyor mu · Kapı 2: alıntı tutanakta birebir "
         "var mı · Kapı 3: senaryoyu yazmamış ayrı bir okuyucu alıntının iddiayı desteklediğini onaylıyor mu.", ""]
    if ozet["sorunlu"]:
        s += ["## Bakılması gerekenler", ""]
        for r in sonuc:
            if r["sorunlar"]:
                s += [f"**{r['id']}** — {r['metin']}", *[f"- {x}" for x in r["sorunlar"]], ""]
    s += ["## Tüm iddialar ve kaynakları", ""]
    for r in sonuc:
        isaret = "SORUN" if r["sorunlar"] else "tamam"
        s.append(f"**[{isaret}] {r['id']}** — {r['metin']}")
        for a in r["alinti"]:
            s.append(f"- Alıntı: “{a}”")
        for a in r.get("sayilan", []):
            s.append(f"- Sayılan alıntı: “{a}”")
        for o in r["olgu"]:
            s.append(f"- Olgu (kodla çıkarıldı): `{o}`")
        k = okuyucu.get(r["id"])
        if k:
            s.append(f"- Okuyucu: {k.get('karar')}" + (f" — {k['gerekce']}" if k.get("gerekce") else ""))
        s.append("")
    s += [f"Kaynak: {olg.get('kaynak', {}).get('tbmm', '')}", ""]
    return "\n".join(s)


def md_html(md: str) -> str:
    import html
    def satir_ici(s):
        s = html.escape(s)
        s = re.sub(r"\*\*(.+?)\*\*", lambda m: "<b>" + m.group(1) + "</b>", s)
        return re.sub(r"`(.+?)`", lambda m: "<code>" + m.group(1) + "</code>", s)
    out, liste = [], False
    for l in md.splitlines():
        if l.startswith("- "):
            if not liste:
                out.append("<ul>"); liste = True
            out.append(f"<li>{satir_ici(l[2:])}</li>"); continue
        if liste:
            out.append("</ul>"); liste = False
        if l.startswith("## "):
            out.append(f"<h2>{satir_ici(l[3:])}</h2>")
        elif l.startswith("# "):
            out.append(f"<h1>{satir_ici(l[2:])}</h1>")
        elif l.strip():
            out.append(f"<p>{satir_ici(l)}</p>")
    if liste:
        out.append("</ul>")
    return "<html><body>" + "\n".join(out) + "</body></html>"


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(2)
    anahtar = sys.argv[1]
    if "--iskelet" in sys.argv:
        iskelet(anahtar); return
    sys.exit(denetle(anahtar, "--rapor" in sys.argv))


if __name__ == "__main__":
    main()
