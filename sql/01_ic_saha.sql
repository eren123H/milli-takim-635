-- SORU 1: İç saha avantajı yıllar içinde azaldı mı?
-- Avantaj = iç sahadaki galibiyet yüzdesi - dış sahadaki galibiyet yüzdesi.
-- 1950 öncesinde yalnızca 12 iç saha maçı olduğu için o dönem alınmadı.
WITH donemli AS (
    -- Her maça 20 yıllık bir dönem etiketi ver. 2010 sonrası 15 yıl sürüyor.
    SELECT
        CASE
            WHEN year(tarih) < 1970 THEN '1950-1969'
            WHEN year(tarih) < 1990 THEN '1970-1989'
            WHEN year(tarih) < 2010 THEN '1990-2009'
            ELSE '2010-2024'
        END AS donem,
        saha,
        CASE WHEN sonuc = 'G' THEN 1.0 ELSE 0 END AS galibiyet
    FROM maclar
    WHERE year(tarih) >= 1950 AND saha IN ('İç Saha', 'Dış Saha')
),
oranlar AS (
    -- 1 ve 0'ların ortalaması doğrudan galibiyet oranını verir.
    SELECT
        donem,
        COUNT(*) FILTER (WHERE saha = 'İç Saha')        AS ic_mac,
        AVG(galibiyet) FILTER (WHERE saha = 'İç Saha')  AS ic_oran,
        COUNT(*) FILTER (WHERE saha = 'Dış Saha')       AS dis_mac,
        AVG(galibiyet) FILTER (WHERE saha = 'Dış Saha') AS dis_oran
    FROM donemli
    GROUP BY donem
)
SELECT
    donem,
    ic_mac,
    round(100 * ic_oran, 1)              AS ic_galibiyet_yuzde,
    dis_mac,
    round(100 * dis_oran, 1)             AS dis_galibiyet_yuzde,
    round(100 * (ic_oran - dis_oran), 1) AS avantaj,
    -- Hata payı (%95): az maçta büyür. İki dönemin aralığı epey çakışıyorsa kesin konuşamayız.
    round(100 * 1.96 * sqrt(ic_oran * (1 - ic_oran) / ic_mac
                          + dis_oran * (1 - dis_oran) / dis_mac), 1) AS hata_payi
FROM oranlar
ORDER BY donem;
