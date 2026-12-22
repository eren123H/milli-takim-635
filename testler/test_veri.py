import sys
from pathlib import Path

import duckdb
import pandas as pd
import pytest

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK / "python"))
import temizle


@pytest.fixture(scope="module")
def ham():
    return pd.read_excel(temizle.HAM, sheet_name="qry_AMilliMac_Verileri")


@pytest.fixture(scope="module")
def maclar():
    return temizle.turet(temizle.duzelt(temizle.ham_oku()))


def sorgu(maclar, dosya):
    db = duckdb.connect()
    db.register("maclar", maclar)
    return db.sql((KOK / "sql" / dosya).read_text()).fetchall()


def test_ham_toplamlar(ham):
    assert len(ham) == 635
    assert ham["MacSonucTuru"].value_counts().to_dict() == {"Yendi": 249, "Berabere": 148, "Yenildi": 238}


def test_ham_sonuc_skorla_tutarli(ham):
    fark = ham["TurkiyeMacSonucu"] - ham["RakipMacSonucu"]
    beklenen = fark.map(lambda f: "Yendi" if f > 0 else "Yenildi" if f < 0 else "Berabere")
    assert (beklenen == ham["MacSonucTuru"]).all()


def test_temiz_toplamlar(maclar):
    assert sorgu(maclar, "00_dogrulama.sql") == [(635, 248, 149, 238)]


def test_tekrar_eden_mac_yok(maclar):
    assert sorgu(maclar, "00_tekrar_eden_maclar.sql") == []
    assert maclar["mac_id"].is_unique


def test_sonucu_degisen_tek_mac_hirvatistan(ham, maclar):
    eski = ham.set_index("MacID")["MacSonucTuru"].map({"Yendi": "G", "Berabere": "B", "Yenildi": "M"})
    yeni = maclar.set_index("mac_id")["sonuc"]
    assert list(yeni.index[yeni != eski.reindex(yeni.index)]) == [451]


def test_saha_excel_ile_ayni(ham, maclar):
    assert list(maclar["saha"]) == list(ham["MacSahasi"])


def test_bos_alan_sadece_fifa_sirasinda(maclar):
    bos = maclar.isna().sum()
    assert bos[bos > 0].to_dict() == {"turkiye_fifa": 267, "rakip_fifa": 267}


def test_kayitli_csv_guncel(maclar):
    kayitli = pd.read_csv(temizle.TEMIZ, parse_dates=["tarih"])
    taze = maclar.sort_values("tarih").reset_index(drop=True)
    pd.testing.assert_frame_equal(kayitli, taze, check_dtype=False)
