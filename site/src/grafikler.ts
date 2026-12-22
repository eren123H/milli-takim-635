import { ayYil, isaretli, maclar, oge, sayi, veri } from './veri'
import { vurgula } from './serit'

type Nitelikler = Record<string, string | number>
function s(ad: string, n: Nitelikler = {}, metin?: string) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', ad)
  for (const k in n) e.setAttribute(k, String(n[k]))
  if (metin !== undefined) e.textContent = metin
  return e
}
/** Grafik kabın gerçek genişliğinde çizilir; böylece yazılar telefonda küçülmez. */
function tuval(kap: HTMLElement, boy: number, etiket: string) {
  const en = kap.clientWidth
  const svg = s('svg', { viewBox: `0 0 ${en} ${boy}`, width: en, height: boy, role: 'group', 'aria-label': etiket })
  kap.replaceChildren(svg)
  return { svg, en }
}
/** Bir grafik satırını tıklanabilir ve klavyeyle erişilebilir yapar. */
function dugme(icerik: SVGElement[], etiket: string, is: () => void) {
  const g = s('g', { class: 'satir', tabindex: 0, role: 'button', 'aria-label': etiket })
  g.append(...icerik)
  g.addEventListener('click', is)
  g.addEventListener('keydown', e => {
    const tus = (e as KeyboardEvent).key
    if (tus === 'Enter' || tus === ' ') { e.preventDefault(); is() }
  })
  return g
}

export function icSaha(kap: HTMLElement) {
  const ADIM = 66
  const { svg, en } = tuval(kap, 40 + veri.icSaha.length * ADIM, 'İç ve dış saha galibiyet yüzdeleri')
  const sol = en < 480 ? 84 : 110
  const x = (p: number) => sol + 50 + (p / 60) * (en - sol - 110)
  veri.icSaha.forEach((r, i) => {
    const y = 50 + i * ADIM
    const a = x(r.dis_galibiyet_yuzde), b = x(r.ic_galibiyet_yuzde)
    if (i === 0) svg.append(
      s('text', { x: a + 8, y: 18, 'text-anchor': 'end', class: 'ikincil' }, 'dış saha'),
      s('text', { x: b - 8, y: 18 }, 'iç saha'))
    const [bas, son] = r.donem.split('-')
    svg.append(dugme([
      s('rect', { x: 0, y: y - 26, width: en, height: ADIM - 4, class: 'alan' }),
      s('text', { x: 0, y: y + 5 }, r.donem),
      s('text', { x: 0, y: y + 24, class: 'ikincil kucuk' }, `${r.ic_mac + r.dis_mac} maç`),
      s('line', { x1: a, x2: b, y1: y, y2: y, stroke: '#dfe5ea', 'stroke-width': 10 }),
      s('circle', { cx: a, cy: y, r: 8, fill: '#5b7083' }),
      s('circle', { cx: b, cy: y, r: 8, fill: '#d4202a' }),
      s('text', { x: a - 13, y: y + 5, 'text-anchor': 'end', class: 'ikincil' }, '%' + sayi(r.dis_galibiyet_yuzde)),
      s('text', { x: b + 13, y: y + 5 }, '%' + sayi(r.ic_galibiyet_yuzde)),
    ], `${r.donem}: iç saha yüzde ${sayi(r.ic_galibiyet_yuzde)} (${r.ic_mac} maç), dış saha yüzde ${sayi(r.dis_galibiyet_yuzde)} (${r.dis_mac} maç)`,
    () => vurgula(m => m.tarih.slice(0, 4) >= bas && m.tarih.slice(0, 4) <= son && (m.saha === 'İç Saha' || m.saha === 'Dış Saha'), `${r.donem} iç ve dış saha`)))
  })
}

export function hocalar(kap: HTMLElement) {
  const ADIM = 38
  const { svg, en } = tuval(kap, 40 + veri.hocalar.length * ADIM, 'Hocaların ham ve rakip gücüne göre düzeltilmiş sırası')
  const dar = en < 560
  const ad = (h: string) => (dar ? h.split(' ').pop()! : h)
  const y = (n: number) => 48 + (n - 1) * ADIM
  const x1 = dar ? 108 : 200, x2 = en - (dar ? 148 : 240)
  svg.append(
    s('text', { x: x1 - 10, y: 16, 'text-anchor': 'end', class: 'ikincil' }, 'maç başı puan'),
    s('text', { x: x2 + 10, y: 16, class: 'ikincil' }, dar ? 'beklenene göre' : 'beklenen puana göre fark'))
  for (const h of veri.hocalar) {
    const cikti = h.duzeltilmis_sira < h.ham_sira
    svg.append(dugme([
      s('rect', { x: 0, y: y(h.duzeltilmis_sira) - ADIM / 2, width: en, height: ADIM, class: 'alan' }),
      s('line', { x1, y1: y(h.ham_sira), x2, y2: y(h.duzeltilmis_sira), stroke: cikti ? '#d4202a' : '#a9b7c2', 'stroke-width': cikti ? 3 : 2 }),
      s('text', { x: x1 - 10, y: y(h.ham_sira) + 5, 'text-anchor': 'end' }, `${ad(h.hoca)} ${sayi(h.mac_basi_puan, 2)}`),
      s('text', { x: x2 + 10, y: y(h.duzeltilmis_sira) + 5 }, `${isaretli(h.fark)} ${ad(h.hoca)} (${h.mac}${dar ? '' : ' maç'})`),
    ], `${h.hoca}, ${h.mac} maç: ham sıra ${h.ham_sira}, düzeltilmiş sıra ${h.duzeltilmis_sira}, fark ${isaretli(h.fark)}, hata payı ${sayi(h.hata_payi, 2)}`,
    () => vurgula(m => m.hoca === h.hoca && m.fifa, h.hoca)))
  }
}

export function rakipler(kap: HTMLElement, hepsi: boolean) {
  const liste = hepsi ? veri.rakipler : [...veri.rakipler.slice(0, 5), ...veri.rakipler.slice(-5)]
  const ADIM = 34, ARA = hepsi ? 0 : 26
  const { svg, en } = tuval(kap, 40 + liste.length * ADIM + ARA, 'Rakiplere göre beklenen puandan fark')
  const dar = en < 480
  const sol = dar ? 138 : 210
  const x = (f: number) => sol + 56 + ((f + 1) / 1.6) * (en - sol - 104)
  svg.append(
    s('text', { x: x(0), y: 16, 'text-anchor': 'middle', class: 'ikincil' }, 'beklenen'),
    s('line', { x1: x(0), x2: x(0), y1: 24, y2: 40 + liste.length * ADIM + ARA, stroke: '#a9b7c2' }))
  if (dar) svg.append(s('text', { x: sol, y: 16, 'text-anchor': 'end', class: 'ikincil' }, 'maç'))
  liste.forEach((r, i) => {
    const y = 44 + i * ADIM + (i >= 5 ? ARA : 0)
    const arti = r.fark > 0
    svg.append(dugme([
      s('rect', { x: 0, y: y - ADIM / 2, width: en, height: ADIM, class: 'alan' }),
      s('text', { x: 0, y: y + 5 }, r.rakip),
      s('text', { x: sol, y: y + 5, 'text-anchor': 'end', class: 'ikincil kucuk' }, dar ? String(r.mac) : `${r.mac} maç`),
      s('line', { x1: x(0), x2: x(r.fark), y1: y, y2: y, stroke: arti ? '#d4202a' : '#5b7083', 'stroke-width': 3 }),
      s('circle', { cx: x(r.fark), cy: y, r: 6, fill: arti ? '#d4202a' : '#5b7083' }),
      s('text', { x: x(r.fark) + (arti ? 11 : -11), y: y + 5, 'text-anchor': arti ? 'start' : 'end' }, isaretli(r.fark)),
    ], `${r.rakip}, ${r.mac} maç, ${r.galibiyet} galibiyet ${r.beraberlik} beraberlik ${r.maglubiyet} mağlubiyet, fark ${isaretli(r.fark)}`,
    () => vurgula(m => m.rakip === r.rakip && m.fifa, r.rakip)))
  })
}

export function donemler(kap: HTMLElement, okuma: HTMLElement) {
  const BOY = 320, ALT = 280, UST = 20
  const { svg, en } = tuval(kap, BOY, 'Son 20 maçın maç başı puan ortalaması')
  const seri = veri.donemler
  const x = (no: number) => 34 + ((no - 20) / (maclar.length - 20)) * (en - 44)
  const y = (p: number) => ALT - (p / 2.5) * (ALT - UST)
  for (const p of [0, 1, 2]) svg.append(
    s('line', { x1: 34, x2: en, y1: y(p), y2: y(p), stroke: '#dfe5ea' }),
    s('text', { x: 0, y: y(p) + 5, class: 'ikincil' }, String(p)))
  // Yatay eksen maç sırasıdır; yıl etiketi o yılın ilk serisine konur.
  for (const yil of en < 480 ? [1950, 1980, 2000, 2020] : [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]) {
    const ilk = seri.find(d => +d.bitis.slice(0, 4) >= yil)!
    svg.append(s('text', { x: x(ilk.mac_no), y: BOY - 12, 'text-anchor': 'middle', class: 'ikincil' }, String(yil)))
  }
  const uclar = veri.enUcDonemler.map(u => ({ ...u, no: seri.find(d => d.bitis === u.bitis)!.mac_no }))
  svg.append(s('path', { d: 'M' + seri.map(d => `${x(d.mac_no).toFixed(1)},${y(d.mac_basi_puan).toFixed(1)}`).join('L'), fill: 'none', stroke: '#16202b', 'stroke-width': 1.75, 'stroke-linejoin': 'round' }))
  uclar.forEach((u, i) => {
    const iyi = u.tur === 'en iyi'
    // İki kötü dönem birbirine yakın; etiketleri iki yana aç.
    const yasla = iyi ? 'middle' : i % 2 === 0 ? 'end' : 'start'
    svg.append(
      s('circle', { cx: x(u.no), cy: y(u.mac_basi_puan), r: 7, fill: iyi ? '#d4202a' : '#5b7083', stroke: '#fff', 'stroke-width': 2 }),
      s('text', { x: x(u.no), y: y(u.mac_basi_puan) + (iyi ? -13 : 25), 'text-anchor': yasla, class: 'kalin' }, sayi(u.mac_basi_puan, 2)))
  })
  const imlec = s('line', { y1: UST, y2: ALT, stroke: '#d4202a', visibility: 'hidden' })
  const yakala = s('rect', { x: 0, y: 0, width: en, height: BOY, fill: 'transparent' })
  svg.append(imlec, yakala)
  const goster = (e: Event) => {
    const px = (e as PointerEvent).clientX - svg.getBoundingClientRect().left
    const no = Math.max(20, Math.min(maclar.length, Math.round(20 + ((px - 34) / (en - 44)) * (maclar.length - 20))))
    const d = seri[no - 20]
    imlec.setAttribute('x1', String(x(no)))
    imlec.setAttribute('x2', String(x(no)))
    imlec.setAttribute('visibility', 'visible')
    okuma.textContent = `${ayYil(d.baslangic)} – ${ayYil(d.bitis)}: 20 maçta ${d.galibiyet} galibiyet, maç başı ${sayi(d.mac_basi_puan, 2)} puan.`
  }
  yakala.addEventListener('pointermove', goster)
  yakala.addEventListener('pointerdown', goster)
}

/** Etiket + çubuk + değer satırlarından oluşan basit çubuk grafik. */
export function cubuklar(kap: HTMLElement, satirlar: { ad: string; not: string; deger: number; yazi: string }[]) {
  const enBuyuk = Math.max(...satirlar.map(r => r.deger))
  const liste = oge('ul', '', 'cubuklar')
  for (const r of satirlar) {
    const li = oge('li'), yol = oge('span', '', 'yol'), dolu = oge('i')
    dolu.style.width = `${(r.deger / enBuyuk) * 100}%`
    yol.append(dolu)
    li.append(oge('span', r.ad), oge('small', r.not), yol, oge('b', r.yazi))
    liste.append(li)
  }
  kap.replaceChildren(liste)
}
