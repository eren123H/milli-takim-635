"""sql/ klasöründeki sorguları temiz veri üzerinde çalıştırır."""
from pathlib import Path

import duckdb

KOK = Path(__file__).resolve().parent.parent


def baglan() -> duckdb.DuckDBPyConnection:
    db = duckdb.connect()
    yol = KOK / "veri/temiz/maclar.csv"
    db.sql(f"CREATE TABLE maclar AS SELECT * FROM read_csv('{yol}')")
    return db


def calistir(db: duckdb.DuckDBPyConnection, dosya: str) -> list[dict]:
    """Sorgunun sonucunu {sütun: değer} satırları olarak döndürür."""
    sonuc = db.sql((KOK / "sql" / dosya).read_text())
    return [dict(zip(sonuc.columns, satir)) for satir in sonuc.fetchall()]


if __name__ == "__main__":
    db = baglan()
    for yol in sorted((KOK / "sql").glob("*.sql")):
        print(f"\n=== {yol.name}")
        db.sql(yol.read_text()).show(max_rows=60, max_width=160)
