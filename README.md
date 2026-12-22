# Milli takımın 635 maçı

Türkiye A Milli Takımı'nın 26 Ekim 1923 – 14 Ekim 2024 arasındaki 635 maçını Python ve SQL ile inceleyen, tıklanabilir bir veri analizi sitesi.

**Site:** https://eren123h.github.io/milli-takim-635/

Bu projenin ilk hâli, Excel pivot tablolarıyla yapılmış bir **ekip çalışmasıydı**: [Veri-Analizi](https://github.com/eren123H/Veri-Analizi). Burada aynı veriyi SQL'e taşıdım, eski tabloları yeniden ürettim ve dört yeni soru sordum.

## Bulgular

**1. İç saha avantajı azaldı mı?** Azalmış görünüyor ama kesin değil. İç ve dış saha galibiyet yüzdeleri arasındaki fark 1950-1989'da 24,3 puan, 1990-2024'te 12,9 puan. Düşüş 11,3 puan, %95 hata payı ±16,0.

**2. Rakip gücünü hesaba katınca hoca sıralaması değişiyor mu?** Evet. Ham puanda Stefan Kuntz birinci (20 maç); düzeltince Vincenzo Montella (17 maç) dördüncülükten birinciliğe çıkıyor. Ama 11 hocanın hiçbirinde fark hata payını aşmıyor.

**3. Hangi rakiplere karşı beklenenden iyi veya kötüyüz?** Güvenle söylenebilecek bir rakip yok. En kötü görünen İngiltere (maç başına −0,97 puan) ile yalnızca 5 maç var. Rakiplerin hiçbir özel yanı olmasaydı bile bu büyüklükte farklar %87 olasılıkla görülürdü.

**4. En iyi ve en kötü dönemler hangileri?** 20 maçlık serilere göre:

| | Dönem | G-B-M | Maç başı puan |
|---|---|---|---|
| En iyi | Mart 1995 – Haziran 1996 | 13-6-1 | 2,25 |
| En iyi | Kasım 2014 – Ağustos 2016 | 14-3-3 | 2,25 |
| En kötü | Aralık 1979 – Nisan 1983 | 3-1-16 | 0,50 |
| En kötü | Mayıs 1989 – Şubat 1992 | 1-7-12 | 0,50 |

## Nasıl çalışıyor

```
Excel ──> Python (pandas) ──> CSV ──> SQL (DuckDB) ──> JSON ──> Site (Vite + TypeScript)
          temizlik                    analiz
```

Site sabit dosyalardan oluşur, sunucu veya veritabanı bağlantısı yoktur. "SQL'i gör" düğmeleri `sql/` klasöründeki dosyaların kendisini gösterir.

| Klasör | İçerik |
|---|---|
| `veri/` | Ham Excel, düzeltme listesi, temiz CSV |
| `python/` | Temizlik, sorgu çalıştırma, şans testi, site verisi |
| `sql/` | Bütün analiz sorguları |
| `testler/` | Veri, analiz ve site verisi testleri |
| `site/` | Web sitesi |

## Yöntem

- **Puan:** Bütün dönemlerde galibiyet 3, beraberlik 1 puan. Excel'deki puan sütunu 1994 sonuna kadar galibiyete 2 puan verdiği için dönemler arası karşılaştırmaya uygun değildi.
- **Rakip gücü:** İki takımın FIFA sırası arasındaki fark. Maçlar beş güç grubuna, sonra iç saha olup olmamasına göre ikiye ayrıldı. Türkiye'nin o gruptaki ortalama puanı "beklenen puan" sayıldı.
- **En az maç şartı:** Hocalarda 10, rakiplerde 5 maç.
- **Hata payı:** %95 güven düzeyinde.
- **Şans testi:** Puanlar aynı güç grubu içinde 5.000 kez karıştırıldı, gerçekteki kadar büyük farkların ne sıklıkta çıktığı sayıldı.

## Veri ve düzeltme

Veri, ilk çalışmanın Excel dosyasından alındı. O çalışmanın sunumu kaynak olarak TFF'nin web sitesini gösteriyor.

Ham dosyada 249 galibiyet, 148 beraberlik ve 238 mağlubiyet var. Tek düzeltme 20 Haziran 2008 Hırvatistan maçı: Excel'de penaltılar skora eklenip 4-2 yazılmıştı, [UEFA'ya göre](https://www.uefa.com/uefaeuro/history/news/025c-0f49935c75ba-3cad23eda31a-1000--euro-classics-croatia-1-1-turkey-1-3-pens) maç 1-1 bitti. Bu yüzden projedeki sayılar **248, 149 ve 238**.

## Sınırlar

- Veri 14 Ekim 2024'te bitiyor.
- FIFA sırası yalnızca 1992'den sonraki 368 maçta var. 2. ve 3. soru bu maçlarla cevaplandı.
- "Beklenen puan" Türkiye'nin kendi maçlarından hesaplandığı için çok maçı olan hocalar ortalamayı kendilerine doğru çeker.
- Hoca kayıtları ilk çalışmadaki gibi bırakıldı. [RSSSF listesine](https://rsssf.org/miscellaneous/tur-coach.html) göre 1996'daki 9 maç Mustafa Denizli'nin değil Fatih Terim'in, 2003'teki 11 maç Ünal Karaman'ın değil Şenol Güneş'in. 1980 ve öncesinde 20 maçta daha fark var.
- İç/dış saha bilgisi Excel'deki gibi kullanıldı. Birkaç kayıtta maçın oynandığı şehirle uyuşmuyor.
- Farklar neden-sonuç ilişkisi göstermez.

## Çalıştırma

Python 3.14 ve Node.js 20.20 ile denendi.

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python python/temizle.py       # temiz CSV
.venv/bin/python python/analiz.py        # sorgu sonuçlarını ekrana yazar
.venv/bin/python python/site_verisi.py   # sitenin okuduğu JSON
.venv/bin/python -m pytest testler

cd site
npm install
npm run dev
```

Bu proje TFF ile bağlantılı değildir.
