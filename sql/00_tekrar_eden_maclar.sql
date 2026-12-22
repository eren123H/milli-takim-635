-- Aynı gün birden fazla maç var mı? Boş sonuç = tekrar yok.
-- GROUP BY aynı tarihleri bir araya toplar, HAVING toplanmış grupları süzer.
-- (WHERE satırları gruplamadan önce, HAVING grupları sonradan eler.)
SELECT tarih, COUNT(*) AS kayit
FROM maclar
GROUP BY tarih
HAVING COUNT(*) > 1;
