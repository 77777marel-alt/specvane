import type { Locale } from '@/lib/i18n/config'

/** Данные официальной энергоэтикетки ЕС (EPREL) для одной модели. */
export type Energy = {
  regNo: string; group: string; cls: string | null; range: string | null; since: string | null
  w: number | null; h: number | null; d: number | null; data: Record<string, unknown>
}

// Тексты блока на 20 языках (короткие подписи; цифры и единицы — как на этикетке).
const T: Record<string, [string, string, string, string, string, string, string, string, string]> = {
  //   заголовок, класс, энергия на 100 циклов, вода за цикл, шум, вместимость (комплектов), на рынке с, размеры (Ш×В×Г), ссылка
  en: ['EU energy label', 'Energy class', 'Energy per 100 cycles', 'Water per cycle', 'Noise', 'Place settings', 'On the EU market since', 'Dimensions (W×H×D)', 'Official label in EPREL'],
  de: ['EU-Energielabel', 'Energieeffizienzklasse', 'Energie pro 100 Zyklen', 'Wasser pro Zyklus', 'Geräusch', 'Maßgedecke', 'Auf dem EU-Markt seit', 'Maße (B×H×T)', 'Offizielles Label in EPREL'],
  fr: ['Étiquette énergie UE', 'Classe énergétique', 'Énergie pour 100 cycles', 'Eau par cycle', 'Bruit', 'Couverts', 'Sur le marché UE depuis', 'Dimensions (L×H×P)', 'Étiquette officielle EPREL'],
  it: ['Etichetta energetica UE', 'Classe energetica', 'Energia per 100 cicli', 'Acqua per ciclo', 'Rumore', 'Coperti', 'Sul mercato UE dal', 'Dimensioni (L×A×P)', 'Etichetta ufficiale EPREL'],
  es: ['Etiqueta energética UE', 'Clase energética', 'Energía por 100 ciclos', 'Agua por ciclo', 'Ruido', 'Cubiertos', 'En el mercado de la UE desde', 'Medidas (An×Al×Pr)', 'Etiqueta oficial en EPREL'],
  nl: ['EU-energielabel', 'Energieklasse', 'Energie per 100 cycli', 'Water per cyclus', 'Geluid', 'Couverts', 'Op de EU-markt sinds', 'Afmetingen (B×H×D)', 'Officieel label in EPREL'],
  pl: ['Etykieta energetyczna UE', 'Klasa energetyczna', 'Energia na 100 cykli', 'Woda na cykl', 'Hałas', 'Liczba kompletów', 'Na rynku UE od', 'Wymiary (S×W×G)', 'Oficjalna etykieta w EPREL'],
  sv: ['EU:s energimärkning', 'Energiklass', 'Energi per 100 cykler', 'Vatten per cykel', 'Ljud', 'Kuvert', 'På EU-marknaden sedan', 'Mått (B×H×D)', 'Officiell etikett i EPREL'],
  'pt-br': ['Etiqueta energética da UE', 'Classe energética', 'Energia por 100 ciclos', 'Água por ciclo', 'Ruído', 'Serviços', 'No mercado da UE desde', 'Dimensões (L×A×P)', 'Etiqueta oficial no EPREL'],
  ja: ['EUエネルギーラベル', 'エネルギークラス', '100サイクルあたりの電力', '1サイクルあたりの水', '騒音', '食器セット数', 'EU市場での発売', '寸法（幅×高さ×奥行）', 'EPRELの公式ラベル'],
  tr: ['AB enerji etiketi', 'Enerji sınıfı', '100 döngüde enerji', 'Döngü başına su', 'Gürültü', 'Kişilik takım', 'AB pazarında şu tarihten beri', 'Boyutlar (G×Y×D)', 'EPREL resmî etiketi'],
  el: ['Ενεργειακή σήμανση ΕΕ', 'Ενεργειακή κλάση', 'Ενέργεια ανά 100 κύκλους', 'Νερό ανά κύκλο', 'Θόρυβος', 'Σερβίτσια', 'Στην αγορά της ΕΕ από', 'Διαστάσεις (Π×Υ×Β)', 'Επίσημη ετικέτα στο EPREL'],
  cs: ['Energetický štítek EU', 'Energetická třída', 'Energie na 100 cyklů', 'Voda na cyklus', 'Hluk', 'Sad nádobí', 'Na trhu EU od', 'Rozměry (Š×V×H)', 'Oficiální štítek v EPREL'],
  ro: ['Eticheta energetică UE', 'Clasa energetică', 'Energie la 100 de cicluri', 'Apă pe ciclu', 'Zgomot', 'Seturi de vase', 'Pe piața UE din', 'Dimensiuni (L×Î×A)', 'Eticheta oficială în EPREL'],
  da: ['EU-energimærke', 'Energiklasse', 'Energi pr. 100 cyklusser', 'Vand pr. cyklus', 'Støj', 'Kuverter', 'På EU-markedet siden', 'Mål (B×H×D)', 'Officiel mærkning i EPREL'],
  fi: ['EU-energiamerkintä', 'Energialuokka', 'Energia / 100 ohjelmaa', 'Vesi / ohjelma', 'Melu', 'Astiastoa', 'EU-markkinoilla alkaen', 'Mitat (L×K×S)', 'Virallinen merkintä EPREL'],
  nb: ['EUs energimerke', 'Energiklasse', 'Energi per 100 sykluser', 'Vann per syklus', 'Støy', 'Kuverter', 'På EU-markedet siden', 'Mål (B×H×D)', 'Offisiell merking i EPREL'],
  ru: ['Энергоэтикетка ЕС', 'Класс энергоэффективности', 'Энергия на 100 циклов', 'Вода за цикл', 'Шум', 'Комплектов посуды', 'На рынке ЕС с', 'Размеры (Ш×В×Г)', 'Официальная этикетка в EPREL'],
  uk: ['Енергоетикетка ЄС', 'Клас енергоефективності', 'Енергія на 100 циклів', 'Вода за цикл', 'Шум', 'Комплектів посуду', 'На ринку ЄС з', 'Розміри (Ш×В×Г)', 'Офіційна етикетка в EPREL'],
  ar: ['ملصق الطاقة الأوروبي', 'فئة الطاقة', 'الطاقة لكل 100 دورة', 'الماء لكل دورة', 'الضوضاء', 'أطقم الأواني', 'في سوق الاتحاد الأوروبي منذ', 'الأبعاد (ع×ا×ع)', 'الملصق الرسمي في EPREL'],
}
const SRC: Record<string, string> = { en: 'Source', de: 'Quelle', fr: 'Source', it: 'Fonte', es: 'Fuente', nl: 'Bron', pl: 'Źródło', sv: 'Källa', 'pt-br': 'Fonte', ja: '出典', tr: 'Kaynak', el: 'Πηγή', cs: 'Zdroj', ro: 'Sursa', da: 'Kilde', fi: 'Lähde', nb: 'Kilde', ru: 'Источник', uk: 'Джерело', ar: 'المصدر' }

// стандартные цвета шкалы этикетки: от лучшего (тёмно-зелёный) к худшему (красный)
const COLORS = ['#00a651', '#50b848', '#bed630', '#fff200', '#fdb913', '#f37021', '#ed1c24']
const scale = (range: string | null): string[] => {
  if (range === 'APPP_D') return ['A+++', 'A++', 'A+', 'A', 'B', 'C', 'D']
  if (range === 'APP_F') return ['A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F']
  return ['A', 'B', 'C', 'D', 'E', 'F', 'G']
}
const clsText = (c: string) => c.replace(/P/g, '+').replace(/^A\+\+\+$/, 'A+++')
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null)

export function EnergyLabel({ lang, e }: { lang: Locale; e: Energy }) {
  const t = T[lang] ?? T.en
  const sc = scale(e.range)
  const cls = e.cls ? clsText(e.cls) : null
  const idx = cls ? sc.indexOf(cls) : -1
  const color = idx >= 0 ? COLORS[Math.round((idx / Math.max(sc.length - 1, 1)) * (COLORS.length - 1))] : '#888'
  const nf = new Intl.NumberFormat(lang === 'pt-br' ? 'pt-BR' : lang, { maximumFractionDigits: 2 })
  const rows: [string, string][] = []
  if (e.group === 'dishwashers2019') {
    const en = num(e.data.energyCons100), wa = num(e.data.waterCons), cap = num(e.data.ratedCapacity)
    if (en != null) rows.push([t[2], `${nf.format(en)} kWh`])
    if (wa != null) rows.push([t[3], `${nf.format(wa)} L`])
    if (cap != null) rows.push([t[5], nf.format(cap)])
  }
  const noise = num(e.data.noise)
  if (noise != null && e.group === 'dishwashers2019') rows.push([t[4], `${nf.format(noise)} dB(A)${typeof e.data.noiseClass === 'string' ? ` · ${e.data.noiseClass}` : ''}`])
  if (e.w && e.h && e.d) rows.push([t[7], `${nf.format(e.w)} × ${nf.format(e.h)} × ${nf.format(e.d)} cm`])
  if (e.since) rows.push([t[6], new Intl.DateTimeFormat(lang === 'pt-br' ? 'pt-BR' : lang, { year: 'numeric', month: 'long' }).format(new Date(e.since))])
  const href = `https://eprel.ec.europa.eu/screen/product/${encodeURIComponent(e.group)}/${encodeURIComponent(e.regNo)}`
  return (
    <section aria-labelledby="eu-energy" className="rounded-2xl border border-border p-4">
      <h2 id="eu-energy" className="mb-3 font-semibold">{t[0]}</h2>
      {cls && (
        <div className="mb-3 flex items-center gap-3">
          <span className="text-sm text-muted">{t[1]}</span>
          <span className="relative inline-flex h-9 items-center pe-4 ps-3 text-lg font-bold text-black" style={{ background: color, clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 50%, calc(100% - 14px) 100%, 0 100%)' }}>{cls}</span>
          <span className="text-xs text-muted">{sc[0]}–{sc[sc.length - 1]}</span>
        </div>
      )}
      {rows.length > 0 && (
        <dl className="space-y-1.5 text-sm">
          {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>))}
        </dl>
      )}
      <a href={href} target="_blank" rel="nofollow noopener" className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium hover:border-accent hover:text-accent">
        <span>{t[8]}</span><span aria-hidden="true" className="text-muted">↗</span>
      </a>
      <p className="mt-2 text-xs text-muted">{SRC[lang] ?? SRC.en}: EPREL, European Commission</p>
    </section>
  )
}
