#!/usr/bin/env python3
"""Bir Genel Kurul birleşiminin özet videosu için olguları çıkarır (video/bolumler/<anahtar>/olgular.json).

Senaryoyu yazan (Claude) bu dosyadaki olgularla çalışır; olgu uydurmaz. Kaynaklar:
  data/.../ozet.txt (TBMM tutanak özeti), tutanak.txt (tutanak metni), site/veri/akis.json (üye listesi),
  arayuz.collect() (açık oylamalar ve parti tabloları).

Kullanım:
  python video/olgular.py                 # videosu henüz yapılmamış en yeni birleşim
  python video/olgular.py 28-5-22         # belirli birleşim (dönem-yıl-birleşim)
  python video/olgular.py --bekleyen      # videosu yapılmamış birleşimlerin anahtarlarını yazar (yoksa boş)
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK))
import arayuz as A  # noqa: E402

BOLUMLER = KOK / "video" / "bolumler"
SAYILAR = {"bir": 1, "iki": 2, "üç": 3, "dört": 4, "beş": 5, "altı": 6, "yedi": 7, "sekiz": 8, "dokuz": 9, "on": 10}
# Videoların başladığı birleşim: daha eskiler için video üretilmez
ILK = (28, 5, 22)


def kucuk(s: str) -> str:
    return re.sub(r"\s+", " ", s.replace("İ", "i").replace("I", "ı").lower()).strip()


def katla(s: str) -> str:
    return kucuk(s).translate(str.maketrans("âîûçğıöşü", "aiucgiosu"))


def uye_listesi() -> dict:
    """(ad, il) → parti; ad tek başına da aranabilsin diye ikinci bir sözlük."""
    d = json.loads((KOK / "site" / "veri" / "akis.json").read_text(encoding="utf-8"))
    tam, ada_gore = {}, {}
    for m in d["mv"]:
        tam[(katla(m[1]), katla(m[2]))] = m[3]
        ada_gore.setdefault(katla(m[1]), set()).add(m[3])
    return {"tam": tam, "ad": ada_gore, "koltuk": d["koltuk"], "partiler": d["partiler"]}


def parti_bul(uyeler: dict, ad: str, il: str) -> str | None:
    p = uyeler["tam"].get((katla(ad), katla(il)))
    if p:
        return p
    # Özetteki ad kısaltılmış olabilir (ör. "Sümeyye Boz" → "Sümeyye Boz Çakı"): aynı ildeki önek eşleşmesi
    adaylar = {pp for (a, i), pp in uyeler["tam"].items() if i == katla(il) and a.startswith(katla(ad))}
    if len(adaylar) == 1:
        return adaylar.pop()
    tekil = uyeler["ad"].get(katla(ad), set())
    return next(iter(tekil)) if len(tekil) == 1 else None


KISI_RE = re.compile(r"^(\S+(?: \S+)?) Milletvekili ([^,;’'\n]+?)(?=[,;’']|$)(.*)$")


def kisiler(blok: str) -> list[dict]:
    out, bekleyen = [], []
    for satir in blok.splitlines():
        m = KISI_RE.match(satir.strip())
        if not m:
            continue
        il, ad, kalan = m.group(1), m.group(2).strip(), m.group(3).strip(" ,;")
        bekleyen.append({"il": il, "ad": ad})
        if kalan:                    # konu bu satırda: bekleyen (konusu ortak) kişilere de uygula
            for k in bekleyen:
                k["konu"] = kalan.rstrip(",")
            out += bekleyen
            bekleyen = []
    return out + bekleyen


def konusma(metin: str, ad: str, il: str, sinir: int) -> str:
    """Tutanakta konuşmacının ilk sözü (BÜYÜK HARFLİ AD (İl) - ...) ve devamı, BAŞKAN araya girene kadar."""
    bas = A.tr_title(ad).upper().replace("i", "İ")
    ust = ad.replace("i", "İ").replace("ı", "I").upper()
    for aday in (ust, bas):
        i = metin.find(f"{aday} ({il}")
        if i < 0:
            i = metin.find(f"{aday} (")
        if i >= 0:
            parca = metin[i:i + sinir * 3]
            son = re.search(r"\n(BAŞKAN|BAŞKAN VEKİLİ) [-–]", parca)
            parca = parca[: son.start()] if son else parca
            return re.sub(r"\n{2,}", "\n", parca)[:sinir].strip()
    return ""


def birlesim(anahtar: str | None):
    sessions, _ = A.collect()
    sessions = sorted(sessions, key=lambda s: (s["donem"], s["yil"], s["birlesim"]))
    if anahtar:
        d, y, b = (int(x) for x in anahtar.split("-"))
        return next(s for s in sessions if (s["donem"], s["yil"], s["birlesim"]) == (d, y, b))
    return sessions[-1]


def bekleyenler() -> list[str]:
    sessions, _ = A.collect()
    out = []
    for s in sorted(sessions, key=lambda s: (s["donem"], s["yil"], s["birlesim"])):
        if (s["donem"], s["yil"], s["birlesim"]) < ILK or not s.get("ozet"):
            continue
        anahtar = f"{s['donem']}-{s['yil']}-{s['birlesim']}"
        if not (BOLUMLER / anahtar / "durum.json").exists():
            out.append(anahtar)
    return out


def cikar(s: dict) -> dict:
    ozet = s["ozet"]
    metin = s["txt"].read_text(encoding="utf-8") if s.get("has_text") else ""
    uyeler = uye_listesi()

    m = re.search(r"saat (\d{1,2}[.:]\d{2})[’']?d[ae] açılarak (\w+) oturum", ozet)
    acilis = {"saat": m.group(1).replace(":", ".") if m else None, "oturum": SAYILAR.get(m.group(2)) if m else None}

    # Gündem dışı konuşmalar: açılış satırı ile "gündem dışı birer konuşma yaptılar" arası
    gd = []
    i = ozet.find("gündem dışı")
    if i > 0:
        bas = ozet.rfind("oturum yaptı", 0, i)
        for k in kisiler(ozet[bas:i]):
            k["parti"] = parti_bul(uyeler, k["ad"], k["il"])
            k["konusma"] = konusma(metin, k["ad"], k["il"], 3500)
            gd.append(k)

    # Kısa açıklamalar: "İlişkin birer açıklamada bulundular." ile biten her blok
    # Gündem dışı bölümünden sonra; yalnızca "İl Milletvekili Ad, konu" ile başlayan satırlar sayılır
    aciklamalar = []
    gd_son = ozet.find("gündem dışı birer konuşma yaptılar")
    bas = gd_son if gd_son > 0 else 0
    for m in re.finditer(r"İlişkin birer açıklamada bulundular", ozet[bas:]):
        blok = ozet[bas:bas + m.start()]
        bas = bas + m.end()
        for k in kisiler(blok):
            k["parti"] = parti_bul(uyeler, k["ad"], k["il"])
            k["konusma"] = konusma(metin, k["ad"], k["il"], 700)
            aciklamalar.append(k)
    tekil = {}
    for k in aciklamalar:
        tekil.setdefault((katla(k["ad"]), katla(k["il"])), k)
    dagilim = Counter(k["parti"] or "?" for k in tekil.values())

    # Kapanış ve sıradaki birleşim
    m = re.search(r"([^.\n]*?)(\d{1,2} \w+ \d{4} \w+) günü saat (\d{1,2}[.:]\d{2})[’']?[td][ea] toplanmak üzere (\d{1,2}[.:]\d{2})[’']?[td][ea] birleşime son verildi", ozet)
    kapanis = {
        "saat": m.group(4).replace(":", ".") if m else None,
        "neden_cumlesi": (m.group(0).strip() if m else None),
        "yeter_sayi_yok": bool(m and "yeter sayısı bulunamadığından" in m.group(0)),
        "siradaki": {"tarih": m.group(2), "saat": m.group(3).replace(":", ".")} if m else None,
    }

    oylamalar = []
    for v in s["votes"]:
        c = A.vote_counts(v)
        oylamalar.append({
            "baslik": A.temiz_baslik(v["baslik"]), "sonuc": v["sonuc"], "saat": (v.get("baslangic") or "")[11:16],
            "kabul": c.get("KABUL", 0), "ret": c.get("RET", 0), "cekimser": c.get("ÇEKİMSER", 0), "katilmadi": c.get("KATILMADI", 0),
            "partiler": [{"parti": p, "kabul": cc.get("KABUL", 0), "ret": cc.get("RET", 0), "cekimser": cc.get("ÇEKİMSER", 0),
                          "katilmadi": cc.get("KATILMADI", 0)} for p, cc in A.party_table(v, uyeler["partiler"])],
        })

    return {
        "anahtar": f"{s['donem']}-{s['yil']}-{s['birlesim']}",
        "donem": s["donem"], "yil": s["yil"], "birlesim": s["birlesim"],
        "tarih": s["tarih"], "tarih_iso": s["date"].strftime("%Y-%m-%d"), "durum": s["durum"],
        "kaynak": {"tbmm": s.get("tbmm_url"), "ozet": s.get("kaynaklar", {}).get("ozet"),
                   "site": f"https://firatersin.github.io/tbmm-tutanak/{s['page']}"},
        "acilis": acilis,
        "gundem_disi": gd,
        "aciklama_sayisi": len(aciklamalar),
        "aciklama_yapan_sayisi": len(tekil),
        "aciklama_parti_dagilimi": dagilim.most_common(),
        "eslesmeyen_kisiler": [f"{k['ad']} ({k['il']})" for k in tekil.values() if not k["parti"]],
        "aciklamalar": list(tekil.values()),
        "kararlar": A.decisions(ozet),
        "oylamalar": oylamalar,
        "kapanis": kapanis,
        "sandalye_dagilimi": sorted(uyeler["koltuk"].items(), key=lambda kv: -kv[1]),
        "ozet_metni": ozet,
    }


def main():
    arg = sys.argv[1:]
    if arg[:1] == ["--bekleyen"]:
        print("\n".join(bekleyenler()))
        return
    s = birlesim(arg[0] if arg else (bekleyenler() or [None])[-1])
    o = cikar(s)
    hedef = BOLUMLER / o["anahtar"]
    hedef.mkdir(parents=True, exist_ok=True)
    (hedef / "olgular.json").write_text(json.dumps(o, ensure_ascii=False, indent=1, default=str), encoding="utf-8")
    print(f"{hedef / 'olgular.json'}: gündem dışı {len(o['gundem_disi'])}, açıklama {o['aciklama_sayisi']} "
          f"({o['aciklama_yapan_sayisi']} kişi), oylama {len(o['oylamalar'])}, kapanış {o['kapanis']['saat']}"
          f"{' (yeter sayı yok)' if o['kapanis']['yeter_sayi_yok'] else ''}; eşleşmeyen: {o['eslesmeyen_kisiler'] or '-'}")


if __name__ == "__main__":
    main()
