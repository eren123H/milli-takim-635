-- SORU 4'ün cevabı: en iyi ve en kötü 20 maçlık seriler.
-- RANK eşit değerlere aynı sırayı verir, bu yüzden eşitlikte ikisi de listelenir.
WITH pencere AS (
    SELECT
        tarih AS bitis,
        ROW_NUMBER() OVER (ORDER BY tarih) AS mac_no,
        MIN(tarih) OVER son20              AS baslangic,
        AVG(puan)  OVER son20              AS form,
        COUNT(*) FILTER (WHERE sonuc = 'G') OVER son20 AS galibiyet,
        COUNT(*) FILTER (WHERE sonuc = 'B') OVER son20 AS beraberlik,
        COUNT(*) FILTER (WHERE sonuc = 'M') OVER son20 AS maglubiyet
    FROM maclar
    WINDOW son20 AS (ORDER BY tarih ROWS BETWEEN 19 PRECEDING AND CURRENT ROW)
),
sirali AS (
    SELECT *,
        RANK() OVER (ORDER BY form DESC) AS en_iyi,
        RANK() OVER (ORDER BY form)      AS en_kotu
    FROM pencere
    WHERE mac_no >= 20
)
SELECT
    CASE WHEN en_iyi = 1 THEN 'en iyi' ELSE 'en kötü' END AS tur,
    baslangic, bitis, round(form, 2) AS mac_basi_puan, galibiyet, beraberlik, maglubiyet
FROM sirali
WHERE en_iyi = 1 OR en_kotu = 1
ORDER BY tur, bitis;
