import '@fontsource-variable/archivo/wdth.css'
import './stil.css'
import { aramaKur } from './arama'
import { cubuklar, donemler, hocalar, icSaha, rakipler } from './grafikler'
import { seritKur, seritYenile, vurgula } from './serit'
import { ayAdi, ayYil, bul, isaretli, oge, paragraflar, sayi, veri } from './veri'

import sqlIc from '../../sql/01_ic_saha.sql?raw'
import sqlIcDegisim from '../../sql/01_ic_saha_degisim.sql?raw'
import sqlHoca from '../../sql/02_hocalar.sql?raw'
import sqlRakip from '../../sql/03_rakipler.sql?raw'
import sqlDonem from '../../sql/04_donemler.sql?raw'
import sqlEnUc from '../../sql/04_en_uc_donemler.sql?raw'
import sqlIlkAy from '../../sql/05_ilk_calisma_aylar.sql?raw'
import sqlIlkRakip from '../../sql/06_ilk_calisma_rakipler.sql?raw'
import sqlIlkHoca from '../../sql/07_ilk_calisma_hocalar.sql?raw'

function sqlDugmesi(kap: HTMLElement, ...sorgular: string[]) {
  const d = oge('details'), kod = oge('pre', sorgular.map(q => q.trim()).join('\n\n\n'))
  kod.tabIndex = 0
  d.append(oge('summary', 'SQL’i gör'), kod)
  kap.replaceChildren(d)
}
const sqlYeri = (ad: string) => document.querySelector<HTMLElement>(`[data-sql="${ad}"]`)!
sqlDugmesi(sqlYeri('ic'), sqlIc, sqlIcDegisim)
sqlDugmesi(sqlYeri('hoca'), sqlHoca)
sqlDugmesi(sqlYeri('rakip'), sqlRakip)
sqlDugmesi(sqlYeri('donem'), sqlEnUc, sqlDonem)

seritKur()

// 1. soru: iç saha. Grafik, okur tahminini yapınca açılır.
const d = veri.icSahaDegisim[0]
const kaydir = bul<HTMLInputElement>('kaydir')
bul('ic-soru').textContent = `1950-1989 arasında içerideki galibiyet yüzdemiz dışarıdakinden ${sayi(d.eski_avantaj)} puan yüksekti. Sence 1990’dan sonra bu fark kaç puan?`
const tahminYaz = () => { bul('tahmin-sayi').textContent = `${kaydir.value} puan` }
kaydir.oninput = tahminYaz
tahminYaz()
paragraflar(bul('ic-cevap'),
  `Azalmış görünüyor ama kesin değil. Fark ${sayi(d.eski_avantaj)} puandan ${sayi(d.yeni_avantaj)} puana inmiş. Bu ${sayi(-d.degisim)} puanlık düşüşün hata payı ±${sayi(d.hata_payi)}, yani düşüşün kendisinden büyük.`,
  'İçeride kötüleşmedik; dışarıda daha çok kazanmaya başladık.')
bul<HTMLFormElement>('tahmin').onsubmit = e => {
  e.preventDefault()
  const fark = +kaydir.value - d.yeni_avantaj
  bul('ic-karsilastirma').textContent = Math.abs(fark) < 2
    ? `Neredeyse bildin: tahminin ${kaydir.value}, gerçek değer ${sayi(d.yeni_avantaj)} puan.`
    : `Tahminin ${kaydir.value} puandı, gerçek değer ${sayi(d.yeni_avantaj)} puan.`
  bul('tahmin').hidden = true
  bul('ic-soru').hidden = true
  bul('ic-cevap').hidden = false
  bul('ic-sonuc').hidden = false
  icSaha(bul('g-ic'))
  bul('ic-karsilastirma').focus({ preventScroll: true })
}

// 2. soru: hocalar
const lider = veri.hocalar[0]
const hamLider = veri.hocalar.find(h => h.ham_sira === 1)!
const farkiKesin = veri.hocalar.filter(h => Math.abs(h.fark) > h.hata_payi).length
paragraflar(bul('hoca-cevap'),
  `Ham puanda ${hamLider.hoca} ilk sırada. Rakiplerin gücünü hesaba katınca ${lider.hoca} ${lider.ham_sira}. sıradan 1. sıraya çıkıyor, çünkü daha zor rakiplerle oynadı.`,
  farkiKesin === 0
    ? 'Ama hiçbir hocanın farkı hata payını aşmıyor. Açık ara önde diyebileceğimiz kimse yok.'
    : `Farkı hata payını aşan hoca sayısı: ${farkiKesin}.`,
  'Bir hocaya dokun, maçları üstteki şeritte yansın.')

// 3. soru: rakipler
const enKotu = veri.rakipler[veri.rakipler.length - 1], enIyi = veri.rakipler[0]
paragraflar(bul('rakip-cevap'),
  `Güvenle söyleyebileceğimiz bir rakip yok. En kötü görünen ${enKotu.rakip} (${isaretli(enKotu.fark)}) ile yalnızca ${enKotu.mac}, en iyi görünen ${enIyi.rakip} (${isaretli(enIyi.fark)}) ile ${enIyi.mac} maç var.`,
  `Gerçekte hiçbir rakibin özel bir yanı olmasaydı bile bu büyüklükte farkları %${sayi(100 * veri.sansOlasiligi.rakip, 0)} olasılıkla görürdük.`,
  'Sayılar, maç başına beklenen puandan farkı gösteriyor.')
let hepsi = false
const hepsiDugme = bul<HTMLButtonElement>('rakip-hepsi')
const rakipCiz = () => {
  rakipler(bul('g-rakip'), hepsi)
  hepsiDugme.textContent = hepsi ? 'Yalnızca iki ucu göster' : `${veri.rakipler.length} rakibin hepsini göster`
}
hepsiDugme.onclick = () => { hepsi = !hepsi; rakipCiz() }

// 4. soru: dönemler
const donemKap = bul('donem-cevap')
paragraflar(donemKap, 'Çizgi, her maçta geriye dönüp son 20 maçın puan ortalamasına bakıyor. En iyi ve en kötü yerde ikişer dönem eşit:')
const donemListe = oge('ul', '', 'donem-liste')
for (const u of veri.enUcDonemler) {
  const li = oge('li'), b = oge('button', `${ayYil(u.baslangic)} – ${ayYil(u.bitis)}`, 'yazi-dugme')
  b.type = 'button'
  b.onclick = () => vurgula(m => m.tarih >= u.baslangic && m.tarih <= u.bitis, `${ayYil(u.baslangic)} – ${ayYil(u.bitis)}`)
  li.append(b, oge('span', `${u.tur}: ${u.galibiyet} galibiyet, ${u.beraberlik} beraberlik, ${u.maglubiyet} mağlubiyet`))
  donemListe.append(li)
}
donemKap.append(donemListe)
bul('donem-okuma').textContent = 'Çizginin üstünde gez, o anki 20 maçlık seriyi gör.'

// İlk çalışma: üç Excel pivotunun SQL karşılığı
bul('ilk-not').textContent = 'Sonuçlar Excel’dekiyle aynı. Tek fark, penaltılara kalan 2008 Hırvatistan maçını galibiyet yerine 1-1 beraberlik saymam.'
const tablolar = [
  { ad: 'Aylar', sql: sqlIlkAy, satirlar: veri.ilkAylar.map(a => ({ ad: ayAdi(a.ay), not: `${a.mac} maç`, deger: a.galibiyet_yuzde, yazi: `%${sayi(a.galibiyet_yuzde)}` })) },
  { ad: 'En sık rakipler', sql: sqlIlkRakip, satirlar: veri.ilkRakipler.map(r => ({ ad: r.rakip, not: `${r.galibiyet}G ${r.beraberlik}B ${r.maglubiyet}M`, deger: r.mac, yazi: `${r.mac} maç` })) },
  { ad: 'Hocalar', sql: sqlIlkHoca, satirlar: veri.ilkHocalar.map(h => ({ ad: h.hoca, not: `${h.mac} maç`, deger: h.galibiyet_yuzde, yazi: `%${sayi(h.galibiyet_yuzde)}` })) },
]
const secenekler = tablolar.map(t => {
  const b = oge('button', t.ad)
  b.type = 'button'
  b.onclick = () => ilkGoster(t, b)
  return b
})
function ilkGoster(t: (typeof tablolar)[number], secilen: HTMLButtonElement) {
  secenekler.forEach(b => b.setAttribute('aria-pressed', String(b === secilen)))
  cubuklar(bul('g-ilk'), t.satirlar)
  sqlDugmesi(bul('ilk-sql'), t.sql)
}
bul('ilk-secim').append(...secenekler)
ilkGoster(tablolar[0], secenekler[0])

aramaKur(bul('arama'))

const fifali = veri.maclar.filter(m => m.fifa).length
const yontem: [string, string][] = [
  ['Araçlar', 'Veri temizliği Python (pandas), analizler SQL (DuckDB), site TypeScript. Rakiplerdeki şans olasılığını 5.000 karıştırmalı bir Python testi hesaplıyor; diğer sonuçlar SQL sorgularından geliyor.'],
  ['Puan', 'Bütün dönemlerde galibiyet 3, beraberlik 1 puan sayıldı. Gerçekte galibiyet eskiden 2 puandı.'],
  ['Beklenen puan', `Maçlar FIFA sırası farkına göre beş gruba, sonra iç saha olup olmamasına göre ikiye ayrıldı. Türkiye’nin o gruptaki ortalaması “beklenen” sayıldı. FIFA sırası yalnızca 1992 sonrasındaki ${fifali} maçta var.`],
  ['En az maç şartı', 'Hocalarda 10, rakiplerde 5 maç. Bu sayılar yine de az, o yüzden farkları kesin gibi okuma.'],
  ['Hoca kayıtları', 'İlk çalışmadaki gibi bırakıldı. RSSSF’nin listesine göre 1996’daki 9 maç Mustafa Denizli’nin değil Fatih Terim’in, 2003’teki 11 maç Ünal Karaman’ın değil Şenol Güneş’in.'],
  ['Kapsam', 'Veri 14 Ekim 2024’te bitiyor, sonraki maçlar yok.'],
]
bul('yontem-liste').append(...yontem.flatMap(([b, m]) => [oge('dt', b), oge('dd', m)]))

function grafikleriCiz() {
  if (!bul('ic-sonuc').hidden) icSaha(bul('g-ic'))
  hocalar(bul('g-hoca'))
  rakipCiz()
  donemler(bul('g-donem'), bul('donem-okuma'))
}
grafikleriCiz()

let sonEn = window.innerWidth
window.addEventListener('resize', () => {
  if (window.innerWidth === sonEn) return // telefonda adres çubuğu gizlenince de resize gelir
  sonEn = window.innerWidth
  seritYenile()
  grafikleriCiz()
})
