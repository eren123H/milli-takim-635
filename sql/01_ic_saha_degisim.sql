-- SORU 1'in cevabı: 1950-1989 ile 1990-2024 arasındaki değişim gerçek mi, şans mı?
WITH oranlar AS (
    SELECT
        CASE WHEN year(tarih) < 1990 THEN 'eski' ELSE 'yeni' END AS donem,
        saha,
        COUNT(*)                                       AS n,
        AVG(CASE WHEN sonuc = 'G' THEN 1.0 ELSE 0 END) AS p
    FROM maclar
    WHERE year(tarih) >= 1950 AND saha IN ('İç Saha', 'Dış Saha')
    GROUP BY donem, saha
),
avantajlar AS (
    -- İç sahayı artı, dış sahayı eksi toplayınca avantaj çıkar.
    -- p*(1-p)/n bir oranın belirsizliğidir; belirsizlikler hep toplanır.
    SELECT
        donem,
        SUM(CASE WHEN saha = 'İç Saha' THEN p ELSE -p END) AS avantaj,
        SUM(p * (1 - p) / n)                               AS varyans
    FROM oranlar
    GROUP BY donem
)
SELECT
    round(100 * eski.avantaj, 1)                                AS eski_avantaj,
    round(100 * yeni.avantaj, 1)                                AS yeni_avantaj,
    round(100 * (yeni.avantaj - eski.avantaj), 1)               AS degisim,
    round(100 * 1.96 * sqrt(eski.varyans + yeni.varyans), 1)    AS hata_payi
FROM avantajlar AS eski
JOIN avantajlar AS yeni ON eski.donem = 'eski' AND yeni.donem = 'yeni';
