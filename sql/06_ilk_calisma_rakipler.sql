-- İLK ÇALIŞMA: Excel'deki "En Fazla Maç" pivotunun SQL karşılığı.
SELECT
    rakip,
    COUNT(*)                            AS mac,
    COUNT(*) FILTER (WHERE sonuc = 'G') AS galibiyet,
    COUNT(*) FILTER (WHERE sonuc = 'B') AS beraberlik,
    COUNT(*) FILTER (WHERE sonuc = 'M') AS maglubiyet
FROM maclar
GROUP BY rakip
-- LIMIT 10 eşitlikteki ülkeleri rastgele keserdi. QUALIFY pencere fonksiyonunun
-- sonucunu süzer; 10. sıradaki eşitlerin hepsi kalır, Excel'deki gibi 12 ülke çıkar.
QUALIFY RANK() OVER (ORDER BY COUNT(*) DESC) <= 10
ORDER BY mac DESC, rakip;
