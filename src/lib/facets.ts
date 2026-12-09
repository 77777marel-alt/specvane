import type { ProductCardData } from './types'

export type FilterDef = { key: string; label: string; type: string; hib: boolean | null }
export type FacetOption = { v: number | string | boolean; d: string; n: number }

/** Варианты значений для каждого фильтра (только те, что реально встречаются) — считается на сервере и в браузере одинаково. */
export function facetOptions(items: ProductCardData[], filters: FilterDef[]): Record<string, FacetOption[]> {
  const out: Record<string, FacetOption[]> = {}
  for (const f of filters) {
    const m = new Map<string, FacetOption>()
    for (const it of items) {
      const x = it.facets?.[f.key]; if (!x || x.v == null) continue
      const k = String(x.v); const e = m.get(k)
      if (e) e.n++; else m.set(k, { v: x.v, d: x.d, n: 1 })
    }
    const arr = [...m.values()]
    if (f.type === 'number') arr.sort((a, b) => (a.v as number) - (b.v as number))
    else arr.sort((a, b) => b.n - a.n)
    out[f.key] = f.type === 'number' || f.type === 'bool' ? arr : arr.slice(0, 12)
  }
  return out
}

/** Облегчённая карточка для браузера: только то, что рисует ProductCard и нужно фильтрам. */
export function lightCard<T extends ProductCardData>(p: T): T {
  return { ...p, keySpecs: p.keySpecs.slice(0, 3).map((s) => ({ key: s.key, display: s.display })) as T['keySpecs'] }
}
