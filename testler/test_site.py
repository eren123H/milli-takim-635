import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "python"))
import site_verisi


def test_sitedeki_veri_sorgularla_ayni():
    """SQL ya da veri değişip site verisi yenilenmezse bu test kırılır."""
    assert json.loads(site_verisi.CIKTI.read_text()) == site_verisi.topla()
