import { gun, maclar, oge, skor, type Mac } from './veri'

const SAYFA = 10

export function aramaKur(kap: HTMLElement) {
  let gosterilen = SAYFA
  const filtre = oge('div', '', 'filtre')
  const secim = (etiket: string, secenekler: string[], yazi: (s: string) => string = s => s) => {
    const l = oge('label', etiket), s = oge('select')
    s.append(new Option('Hepsi', ''), ...secenekler.map(x => new Option(yazi(x), x)))
    s.onchange = () => { gosterilen = SAYFA; ciz() }
    l.append(s)
    filtre.append(l)
    return s
  }
  const farkli = (al: (m: Mac) => string) => [...new Set(maclar.map(al))].sort((a, b) => a.localeCompare(b, 'tr'))
  const rakip = secim('Rakip', farkli(m => m.rakip))
  const hoca = secim('Teknik direktör', farkli(m => m.hoca))
  const donem = secim('Dönem', farkli(m => m.tarih.slice(0, 3)), d => `${d}0-${d}9`)

  const ozet = oge('p', '', 'vurgulu'), liste = oge('ol', '', 'maclar')
  const dahasi = oge('button', 'Daha fazla göster', 'yazi-dugme')
  ozet.setAttribute('aria-live', 'polite')
  dahasi.type = 'button'
  dahasi.onclick = () => { gosterilen += 30; ciz() }

  function ciz() {
    const bulunan = maclar.filter(m =>
      (!rakip.value || m.rakip === rakip.value) &&
      (!hoca.value || m.hoca === hoca.value) &&
      (!donem.value || m.tarih.startsWith(donem.value))).reverse()
    const kac = (s: string) => bulunan.filter(m => m.sonuc === s).length
    ozet.textContent = bulunan.length
      ? `${bulunan.length} maç: ${kac('G')} galibiyet, ${kac('B')} beraberlik, ${kac('M')} mağlubiyet`
      : 'Bu seçimle maç yok. Filtrelerden birini “Hepsi” yap.'
    liste.replaceChildren(...bulunan.slice(0, gosterilen).map(m => {
      const li = oge('li', '', m.sonuc)
      li.append(oge('time', gun(m.tarih)), oge('span', m.rakip, 'rakip'), oge('b', skor(m)), oge('span', `${m.turnuva}, ${m.saha}`, 'ayrinti'), oge('span', m.hoca, 'ayrinti'))
      return li
    }))
    dahasi.hidden = bulunan.length <= gosterilen
  }
  kap.append(filtre, ozet, liste, dahasi)
  ciz()
}
