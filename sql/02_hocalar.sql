-- SORU 2: Teknik direktörleri rakip gücünü hesaba katarak sıralarsak ne değişiyor?
-- Beklenen puan = Türkiye'nin benzer güçte rakiplere karşı, aynı saha durumunda
-- aldığı ortalama puan. Hocanın farkı = aldığı puan - beklenen puan.
WITH fifali AS (
    -- Fark pozitifse rakip listede bizden aşağıda, yani kâğıt üstünde daha zayıf.
    SELECT *, rakip_fifa - turkiye_fifa AS fark, saha = 'İç Saha' AS evde
    FROM maclar
    WHERE rakip_fifa IS NOT NULL
),
gruplu AS (
    SELECT *,
        CASE
            WHEN fark < -20 THEN 1   -- rakip çok daha güçlü
            WHEN fark < 0   THEN 2   -- rakip biraz daha güçlü
            WHEN fark <= 20 THEN 3   -- rakip biraz daha zayıf
            WHEN fark <= 60 THEN 4   -- rakip zayıf
            ELSE 5                   -- rakip çok zayıf
        END AS guc_grubu
    FROM fifali
),
beklentili AS (
    -- Pencere fonksiyonu: satırları birleştirmeden, her maçın yanına
    -- "benzer maçlarda ortalama kaç puan aldık?" bilgisini yazar.
    SELECT *, AVG(puan) OVER (PARTITION BY guc_grubu, evde) AS beklenen_puan
    FROM gruplu
)
SELECT
    hoca,
    COUNT(*)                                            AS mac,
    round(AVG(puan), 2)                                 AS mac_basi_puan,
    round(AVG(beklenen_puan), 2)                        AS beklenen,
    round(AVG(puan - beklenen_puan), 2)                 AS fark,
    round(1.96 * stddev_samp(puan - beklenen_puan) / sqrt(COUNT(*)), 2) AS hata_payi,
    -- Aynı hocaları iki ölçüye göre ayrı ayrı sırala.
    RANK() OVER (ORDER BY AVG(puan) DESC)                 AS ham_sira,
    RANK() OVER (ORDER BY AVG(puan - beklenen_puan) DESC) AS duzeltilmis_sira
FROM beklentili
GROUP BY hoca
HAVING COUNT(*) >= 10
ORDER BY duzeltilmis_sira;
