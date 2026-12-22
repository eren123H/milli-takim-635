-- Genel toplam: her sonuçtan kaç maç var?
-- COUNT(*) bütün satırları, FILTER ise yalnızca koşula uyanları sayar.
SELECT
    COUNT(*)                              AS mac,
    COUNT(*) FILTER (WHERE sonuc = 'G')   AS galibiyet,
    COUNT(*) FILTER (WHERE sonuc = 'B')   AS beraberlik,
    COUNT(*) FILTER (WHERE sonuc = 'M')   AS maglubiyet
FROM maclar;
