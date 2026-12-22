-- İLK ÇALIŞMA: Excel'deki teknik direktör pivotunun SQL karşılığı (en az 10 maç).
SELECT
    hoca,
    COUNT(*)                                                         AS mac,
    COUNT(*) FILTER (WHERE sonuc = 'G')                              AS galibiyet,
    round(100.0 * COUNT(*) FILTER (WHERE sonuc = 'G') / COUNT(*), 2) AS galibiyet_yuzde
FROM maclar
GROUP BY hoca
HAVING COUNT(*) >= 10
ORDER BY galibiyet_yuzde DESC, hoca;
