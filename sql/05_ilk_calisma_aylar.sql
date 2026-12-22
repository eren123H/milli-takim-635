-- İLK ÇALIŞMA: Excel'deki "Başarı Oranı" pivotunun SQL karşılığı.
SELECT
    month(tarih)                                                     AS ay,
    COUNT(*)                                                         AS mac,
    COUNT(*) FILTER (WHERE sonuc = 'G')                              AS galibiyet,
    round(100.0 * COUNT(*) FILTER (WHERE sonuc = 'G') / COUNT(*), 2) AS galibiyet_yuzde
FROM maclar
GROUP BY ay
ORDER BY ay;
