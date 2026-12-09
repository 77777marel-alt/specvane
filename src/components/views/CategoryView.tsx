import type { Locale } from '@/lib/i18n/config'
import type { Dict } from '@/lib/i18n'
import type { ProductCardData } from '@/lib/types'
import { fill } from '@/lib/format'
import { Breadcrumbs, type Crumb } from '../Breadcrumbs'
import { ProductCard } from '../product/ProductCard'
import { CategoryBrowser } from './CategoryBrowser'
import type { FacetOption } from '@/lib/facets'
import { Trends } from '../charts/Trends'

/** Категория: заголовок, фильтры человеческим языком (чипы), сортировка, сетка карточек. */
export function CategoryView({ lang, t, title, intro, items, crumbs, brands, browser, tops, trends, extra }:
  { lang: Locale; t: Dict; title: string; intro?: string; items: ProductCardData[]; chips?: string[]; crumbs: Crumb[]; brands?: string[]; tops?: { label: string; href: string }[]
    trends?: Parameters<typeof Trends>[0]['trends']
    extra?: { label: string; href: string }[]
    browser?: { filters: { key: string; label: string; type: string; hib: boolean | null }[]; compare: { cat: string; base: string }; total: number; options: Record<string, FacetOption[]>; src: string } }) {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
        </div>
        {!browser && <span className="num text-sm text-muted">{fill(t.ui.models, { n: items.length })}</span>}
      </div>
      {extra && extra.length > 0 && <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">{extra.map((x) => <a key={x.href} href={x.href} className="font-medium text-accent hover:underline">{x.label} →</a>)}</p>}
      {tops && tops.length > 0 && (
        <nav className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 no-scrollbar" aria-label={t.ui.bestIndexTitle}>
          <span className="shrink-0 text-sm text-muted">{t.ui.bestIndexTitle}:</span>
          {tops.map((x) => <a key={x.href} href={x.href} className="shrink-0 rounded-full bg-surface px-3 py-1 text-sm hover:text-accent">{x.label}</a>)}
        </nav>
      )}
      {browser ? (
        <CategoryBrowser lang={lang} items={items} total={browser.total} options={browser.options} src={browser.src} filters={browser.filters} brands={brands ?? []} compare={browser.compare}
          s={{ ...t.ui, models: t.ui.models }} />
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.slug} lang={lang} p={p} />)}
        </div>
      )}
      {trends && <Trends trends={trends} title={t.ui.trendTitle} note={t.ui.trendNote} />}
    </>
  )
}
