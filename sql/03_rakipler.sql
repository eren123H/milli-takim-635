-- SORU 3: Hangi rakiplere karşı beklenenden iyi veya kötüyüz?
-- Beklenen puan 2. sorudakiyle aynı yöntemle bulunur. En az 5 maç şartı var.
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
    rakip,
    COUNT(*)                             AS mac,
    COUNT(*) FILTER (WHERE sonuc = 'G')  AS galibiyet,
    COUNT(*) FILTER (WHERE sonuc = 'B')  AS beraberlik,
    COUNT(*) FILTER (WHERE sonuc = 'M')  AS maglubiyet,
    round(AVG(puan), 2)                  AS mac_basi_puan,
    round(AVG(beklenen_puan), 2)         AS beklenen,
    round(AVG(puan - beklenen_puan), 2)  AS fark
FROM beklentili
GROUP BY rakip
HAVING COUNT(*) >= 5
ORDER BY fark DESC, rakip;
