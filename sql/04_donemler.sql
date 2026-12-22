-- SORU 4: En iyi ve en kötü dönemlerimiz hangileri?
-- Her maç için "son 20 maçta maç başı kaç puan aldık?" sorusunu sorar.
-- ROWS BETWEEN 19 PRECEDING AND CURRENT ROW = bu maç ve ondan önceki 19 maç.
WITH pencere AS (
    SELECT
        tarih,
        rakip,
        hoca,
        ROW_NUMBER() OVER (ORDER BY tarih) AS mac_no,
        MIN(tarih)  OVER son20             AS baslangic,
        AVG(puan)   OVER son20             AS form,
        COUNT(*) FILTER (WHERE sonuc = 'G') OVER son20 AS galibiyet
    FROM maclar
    WINDOW son20 AS (ORDER BY tarih ROWS BETWEEN 19 PRECEDING AND CURRENT ROW)
)
SELECT mac_no, baslangic, tarih AS bitis, hoca, round(form, 2) AS mac_basi_puan, galibiyet
FROM pencere
WHERE mac_no >= 20   -- ilk 19 maçta pencere henüz dolmadı
ORDER BY tarih;
