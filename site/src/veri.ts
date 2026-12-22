import ham from './veri.json'

export type Sonuc = 'G' | 'B' | 'M'
export interface Mac {
  tarih: string; rakip: string; gol: number; yenen: number; sonuc: Sonuc
  saha: string; hoca: string; turnuva: string; fifa: boolean
}
export type Suzgec = (mac: Mac, sira: number) => boolean

export const veri = ham
export const maclar = ham.maclar as Mac[]

const bicimler = [0, 1, 2].map(b =>
  new Intl.NumberFormat('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b }))
export const sayi = (n: number, basamak: 0 | 1 | 2 = 1) => bicimler[basamak].format(n)
export const isaretli = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + sayi(Math.abs(n), 2)
export const gun = (tarih: string) => tarih.split('-').reverse().join('.')

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
export const ayAdi = (ay: number) => AYLAR[ay - 1]
export const ayYil = (tarih: string) => `${ayAdi(+tarih.slice(5, 7))} ${tarih.slice(0, 4)}`

// Penaltılara kalan tek maç: skor 1-1, turu penaltılarla geçtik.
export const skor = (m: Mac) => `${m.gol}-${m.yenen}` + (m.tarih === '2008-06-20' ? ' (pen. 3-1)' : '')

export const bul = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
export function oge<K extends keyof HTMLElementTagNameMap>(ad: K, metin = '', sinif = '') {
  const e = document.createElement(ad)
  e.textContent = metin
  if (sinif) e.className = sinif
  return e
}
export const paragraflar = (kap: HTMLElement, ...metinler: string[]) =>
  kap.replaceChildren(...metinler.map(m => oge('p', m)))
