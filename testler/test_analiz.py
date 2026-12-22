import sys
from pathlib import Path

import openpyxl
import pytest

KOK = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(KOK / "python"))
import analiz
import temizle


@pytest.fixture(scope="module")
def db():
    return analiz.baglan()


@pytest.fixture(scope="module")
def pivot():
    return openpyxl.load_workbook(temizle.HAM, data_only=True)


# Penaltı düzeltmesi bir galibiyeti beraberliğe çevirdi: Haziran ve Terim'de 1 eksik.
def test_aylar_excel_pivotu_ile_ayni(db, pivot):
    excel = [(s[2], s[4]) for s in pivot["Başarı Oranı"]["A5:F16"] for s in [[h.value for h in s]]]
    beklenen = [(g - (ay == 6), n) for ay, (g, n) in enumerate(excel, start=1)]
    assert [(r["galibiyet"], r["mac"]) for r in analiz.calistir(db, "05_ilk_calisma_aylar.sql")] == beklenen


def test_rakipler_excel_pivotu_ile_ayni(db, pivot):
    excel = {a.value: b.value for a, b in pivot["En Fazla Maç"]["A4:B15"]}
    assert {r["rakip"]: r["mac"] for r in analiz.calistir(db, "06_ilk_calisma_rakipler.sql")} == excel


def test_hocalar_excel_pivotu_ile_ayni(db, pivot):
    excel = {}
    for satir in pivot["Direktör kac maç yendi yenildi"]["A5:G22"]:
        ad, galibiyet, mac = satir[0].value, satir[1].value, satir[4].value
        excel[ad] = (galibiyet - (ad == "Fatih Terim"), mac)
    sql = {r["hoca"]: (r["galibiyet"], r["mac"]) for r in analiz.calistir(db, "07_ilk_calisma_hocalar.sql")}
    assert sql == excel


def test_beklenen_puan_dengeli(db):
    """Ortalamalar maçların kendisinden geldiği için farkların toplamı sıfır olmalı."""
    sorgu = (KOK / "sql/02_hocalar.sql").read_text().split("SELECT\n    hoca")[0]
    mac, toplam = db.sql(sorgu + "SELECT COUNT(*), SUM(puan - beklenen_puan) FROM beklentili").fetchall()[0]
    assert mac == 368
    assert toplam == pytest.approx(0, abs=1e-9)


def test_ana_bulgular(db):
    degisim = analiz.calistir(db, "01_ic_saha_degisim.sql")[0]
    assert abs(degisim["degisim"]) < degisim["hata_payi"]
    hocalar = analiz.calistir(db, "02_hocalar.sql")
    assert len(hocalar) == 11 and all(abs(h["fark"]) < h["hata_payi"] for h in hocalar)
    assert len(analiz.calistir(db, "03_rakipler.sql")) == 37
    assert [d["tur"] for d in analiz.calistir(db, "04_en_uc_donemler.sql")] == ["en iyi"] * 2 + ["en kötü"] * 2
