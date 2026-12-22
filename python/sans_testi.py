"""Hocalar ve rakipler arasındaki farklar şansla açıklanabilir mi?

Permütasyon testi: aynı güç grubu ve saha durumundaki maçların puanlarını binlerce kez
karıştırırız. Karışık veride de gerçekteki kadar büyük farklar sık çıkıyorsa,
gördüğümüz sıralama şansla açıklanabilir demektir.
"""
import numpy as np
import pandas as pd

from analiz import baglan

TEKRAR = 5000


def sans_olasiligi(maclar: pd.DataFrame, sutun: str, en_az_mac: int) -> float:
    """Gerçekte hiç fark olmasaydı, en az bu kadar büyük farkları görme olasılığı (p değeri)."""
    rng = np.random.default_rng(2024)
    kod, _ = pd.factorize(maclar[sutun])
    sayi = np.bincount(kod)
    secili = sayi >= en_az_mac
    hucreler = [np.array(i) for i in maclar.groupby(["guc_grubu", "evde"]).indices.values()]

    def buyukluk(artik):
        ortalama = np.bincount(kod, artik) / sayi
        return (sayi * ortalama**2)[secili].sum()

    gercek = maclar["artik"].to_numpy(dtype=float)
    olculen = buyukluk(gercek)
    asan = 0
    for _ in range(TEKRAR):
        karisik = gercek.copy()
        for h in hucreler:
            karisik[h] = gercek[rng.permutation(h)]
        asan += buyukluk(karisik) >= olculen
    return asan / TEKRAR


def hesapla() -> dict[str, float]:
    maclar = baglan().sql("SELECT * FROM maclar WHERE rakip_fifa IS NOT NULL ORDER BY tarih").df()
    fark = maclar["rakip_fifa"] - maclar["turkiye_fifa"]
    # Gruplar 02_hocalar.sql ile aynı: < -20, < 0, <= 20, <= 60, üstü.
    maclar["guc_grubu"] = pd.cut(fark, [-999, -21, -1, 20, 60, 999], labels=False)
    maclar["evde"] = maclar["saha"] == "İç Saha"
    maclar["artik"] = maclar["puan"] - maclar.groupby(["guc_grubu", "evde"])["puan"].transform("mean")
    return {
        "hoca": sans_olasiligi(maclar, "hoca", 10),
        "rakip": sans_olasiligi(maclar, "rakip", 5),
    }


if __name__ == "__main__":
    for ad, p in hesapla().items():
        print(f"{ad}: gerçekte hiç fark olmasaydı bile bu büyüklükte farkları görme olasılığı %{100 * p:.0f}")
