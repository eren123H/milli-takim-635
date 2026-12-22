import { bul, gun, maclar, skor, type Suzgec } from './veri'

const RENK = { G: '#d4202a', M: '#5b7083', B: '#9fb0bd', sonuk: '#dfe5ea', secili: '#16202b' }
const buyuk = bul<HTMLCanvasElement>('serit')
const mini = document.querySelector<HTMLCanvasElement>('#mini canvas')!
let secili = maclar.length - 1
let suzgec: Suzgec | null = null

const satirSayisi = () => (window.innerWidth < 760 ? 4 : 1) // telefonda şerit 4 satıra bölünür

function ciz(tuval: HTMLCanvasElement, satir: number, parlak: Suzgec | null, isaret = -1) {
  const oran = window.devicePixelRatio || 1
  const { clientWidth: en, clientHeight: boy } = tuval
  tuval.width = en * oran
  tuval.height = boy * oran
  const k = tuval.getContext('2d')!
  k.scale(oran, oran)
  const tam = (v: number) => Math.round(v * oran) / oran // çizgiler tam piksele otursun
  const satirdaki = Math.ceil(maclar.length / satir)
  const satirBoy = boy / satir
  const adim = en / satirdaki
  const kalin = Math.max(1 / oran, tam(adim) - (adim > 1.6 ? 1 / oran : 0))

  maclar.forEach((m, i) => {
    const x = tam((i % satirdaki) * adim)
    const orta = (Math.floor(i / satirdaki) + 0.5) * satirBoy
    const fark = m.gol - m.yenen
    const uzunluk = (Math.abs(fark) / 8) * satirBoy * 0.46
    k.fillStyle = i === isaret ? RENK.secili : !parlak || parlak(m, i) ? RENK[m.sonuc] : RENK.sonuk
    if (fark === 0) k.fillRect(x, orta - 1.5, kalin, 3)
    else k.fillRect(x, fark > 0 ? orta - uzunluk : orta, kalin, uzunluk)
    if (i === isaret) {
      k.beginPath()
      k.arc(x + kalin / 2, orta + (fark >= 0 ? 9 : -9), 3.5, 0, 7)
      k.fill()
    }
  })
}

function sec(i: number) {
  secili = Math.max(0, Math.min(maclar.length - 1, i))
  const m = maclar[secili]
  const metin = `${gun(m.tarih)}: Türkiye ${skor(m)} ${m.rakip}. ${m.turnuva}, teknik direktör ${m.hoca}.`
  bul('okuma').textContent = metin
  buyuk.setAttribute('aria-valuenow', String(secili + 1))
  buyuk.setAttribute('aria-valuetext', metin)
  ciz(buyuk, satirSayisi(), null, secili)
}

/** Üstte sabit duran küçük şeritte yalnızca seçilen maçları renkli bırakır. */
export function vurgula(yeni: Suzgec | null, aciklama = '') {
  suzgec = yeni
  bul('vurgu').textContent = yeni
    ? `${aciklama}: ${maclar.filter(yeni).length} maç`
    : `Bütün maçlar: ${maclar.length}`
  bul('temizle').hidden = !yeni
  ciz(mini, 1, suzgec)
}

export function seritKur() {
  buyuk.setAttribute('aria-valuemin', '1')
  buyuk.setAttribute('aria-valuemax', String(maclar.length))
  const isaretciyle = (e: PointerEvent) => {
    const r = buyuk.getBoundingClientRect()
    const satir = satirSayisi()
    const satirdaki = Math.ceil(maclar.length / satir)
    const s = Math.min(satir - 1, Math.floor(((e.clientY - r.top) / r.height) * satir))
    const x = Math.min(satirdaki - 1, Math.floor(((e.clientX - r.left) / r.width) * satirdaki))
    sec(s * satirdaki + x)
  }
  buyuk.addEventListener('pointermove', isaretciyle)
  buyuk.addEventListener('pointerdown', isaretciyle)
  buyuk.addEventListener('keydown', e => {
    const adim: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 20, PageDown: -20, Home: -1e4, End: 1e4 }
    if (!(e.key in adim)) return
    e.preventDefault()
    sec(secili + adim[e.key])
  })
  bul('temizle').onclick = () => vurgula(null)
  bul('yillar').replaceChildren(...[maclar[0], maclar[maclar.length - 1]].map(m => {
    const s = document.createElement('span')
    s.textContent = m.tarih.slice(0, 4)
    return s
  }))
  sec(secili)
  vurgula(null)
}

export function seritYenile() {
  ciz(buyuk, satirSayisi(), null, secili)
  ciz(mini, 1, suzgec)
}
