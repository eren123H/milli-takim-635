"""Ham Excel'i okur, duzeltmeler.csv'yi uygular, veri/temiz/maclar.csv üretir."""
from pathlib import Path

import pandas as pd

KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "veri/ham/qry_AMilliMac_Verileri.xlsx"
DUZELTMELER = KOK / "veri/duzeltmeler.csv"
TEMIZ = KOK / "veri/temiz/maclar.csv"

# Excel'deki ad -> bizim kullandığımız ad. Listede olmayan sütunlar alınmaz.
SUTUNLAR = {
    "MacID": "mac_id",
    "MacTarihi": "tarih",
    "RakipUlke": "rakip",
    "RakipKonfederasyon": "konfederasyon",
    "TurnovaIsim": "turnuva",
    "TurkiyeMacSonucu": "turkiye_gol",
    "RakipMacSonucu": "rakip_gol",
    "MacSahasi": "saha",
    "MacinOynandigiUlke": "ulke",
    "MacinOynandigiSehir": "sehir",
    "Direktor": "hoca",
    "TurkiyeFifaSirasi": "turkiye_fifa",
    "RakipFifaSirasi": "rakip_fifa",
}


def ham_oku() -> pd.DataFrame:
    ham = pd.read_excel(HAM, sheet_name="qry_AMilliMac_Verileri")
    return ham[list(SUTUNLAR)].rename(columns=SUTUNLAR)


def duzelt(maclar: pd.DataFrame) -> pd.DataFrame:
    """Her düzeltmeden önce eski değerin gerçekten orada olduğunu kontrol eder."""
    maclar = maclar.set_index("mac_id")
    for d in pd.read_csv(DUZELTMELER, dtype=str).itertuples():
        mac_id = int(d.mac_id)
        simdiki = maclar.at[mac_id, d.alan]
        if str(simdiki) != d.eski:
            raise ValueError(f"Maç {mac_id}, {d.alan}: '{d.eski}' bekleniyordu, '{simdiki}' bulundu")
        maclar.at[mac_id, d.alan] = int(d.yeni) if d.alan.endswith("_gol") else d.yeni
    return maclar.reset_index()


def turet(maclar: pd.DataFrame) -> pd.DataFrame:
    """Sonucu ve puanı skordan hesaplar, FIFA sırasındaki 0'ları boş yapar."""
    fark = maclar["turkiye_gol"] - maclar["rakip_gol"]
    maclar["sonuc"] = fark.map(lambda f: "G" if f > 0 else "M" if f < 0 else "B")
    maclar["puan"] = maclar["sonuc"].map({"G": 3, "B": 1, "M": 0})

    # Excel'de 0, "sıralama yok" demek (FIFA sıralaması 1992 sonunda başladı).
    for sutun in ("turkiye_fifa", "rakip_fifa"):
        maclar[sutun] = maclar[sutun].astype("Int64").replace(0, pd.NA)
    return maclar


def main() -> None:
    maclar = turet(duzelt(ham_oku())).sort_values("tarih")
    TEMIZ.parent.mkdir(parents=True, exist_ok=True)
    maclar.to_csv(TEMIZ, index=False, date_format="%Y-%m-%d")
    print(f"{len(maclar)} maç yazıldı: {TEMIZ.relative_to(KOK)}")


if __name__ == "__main__":
    main()
