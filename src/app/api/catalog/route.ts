import { NextResponse, type NextRequest } from 'next/server'
import { isLocale } from '@/lib/i18n/config'
import { getCategoryByKey, getCategoryProducts } from '@/lib/catalog'
import { lightCard } from '@/lib/facets'

// Полный список моделей категории для фильтров/сортировки/«показать ещё» — грузится по первому нажатию, а не со страницей.
export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get('lang') ?? 'en'
  const key = req.nextUrl.searchParams.get('cat') ?? ''
  if (!isLocale(lang)) return NextResponse.json({ items: [] }, { status: 400 })
  const cat = await getCategoryByKey(lang, key)
  if (!cat) return NextResponse.json({ items: [] }, { status: 404 })
  const items = (await getCategoryProducts(lang, cat)).map(lightCard)
  return NextResponse.json({ items }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400' } })
}
