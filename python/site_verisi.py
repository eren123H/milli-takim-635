"""Sorgu sonuçlarını sitenin okuduğu tek JSON dosyasına yazar."""
import json

from analiz import KOK, baglan, calistir
from sans_testi import hesapla

CIKTI = KOK / "site/src/veri.json"

SORGULAR = {
    "toplam": "00_dogrulama.sql",
    "icSaha": "01_ic_saha.sql",
    "icSahaDegisim": "01_ic_saha_degisim.sql",
    "hocalar": "02_hocalar.sql",
    "rakipler": "03_rakipler.sql",
    "donemler": "04_donemler.sql",
    "enUcDonemler": "04_en_uc_donemler.sql",
    "ilkAylar": "05_ilk_calisma_aylar.sql",
    "ilkRakipler": "06_ilk_calisma_rakipler.sql",
    "ilkHocalar": "07_ilk_calisma_hocalar.sql",
}


def topla() -> dict:
    db = baglan()
    veri = {ad: calistir(db, dosya) for ad, dosya in SORGULAR.items()}
    veri["sansOlasiligi"] = hesapla()
    veri["maclar"] = [
        dict(zip(("tarih", "rakip", "gol", "yenen", "sonuc", "saha", "hoca", "turnuva", "fifa"), satir))
        for satir in db.sql(
            "SELECT tarih, rakip, turkiye_gol, rakip_gol, sonuc, saha, hoca, turnuva,"
            " rakip_fifa IS NOT NULL FROM maclar ORDER BY tarih"
        ).fetchall()
    ]
    return json.loads(json.dumps(veri, default=str))


if __name__ == "__main__":
    CIKTI.write_text(json.dumps(topla(), ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"Yazıldı: {CIKTI.relative_to(KOK)} ({CIKTI.stat().st_size // 1024} KB)")
