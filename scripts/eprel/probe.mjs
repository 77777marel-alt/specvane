// Пробный запуск EPREL Public API (без записи в базу): какие группы есть, какие поля отдаёт,
// сколько моделей в группе и сколько совпадает с нашими товарами (по бренду + коду модели).
// Запуск: GitHub Actions → «EPREL probe». Ключ: секрет EPREL_API_KEY (только с сервера, не из браузера).
const KEY = process.env.EPREL_API_KEY
const DB = process.env.SUPABASE_URL
const DBKEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const GROUPS = (process.env.GROUPS || 'dishwashers2019').split(/\s+/).filter(Boolean)
const PAGES = Number(process.env.PAGES || 20) // по 100 моделей
const API = 'https://eprel.ec.europa.eu/api'
if (!KEY) { console.error('нет EPREL_API_KEY'); process.exit(1) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let last = 0
async function eprel(path) {
  const wait = 260 - (Date.now() - last) // ≤ 4 запроса в секунду (лимит EPREL — 5)
  if (wait > 0) await sleep(wait)
  last = Date.now()
  const r = await fetch(API + path, { headers: { 'x-api-key': KEY, accept: 'application/json' } })
  const text = await r.text()
  if (!r.ok) throw new Error(`${r.status} ${path}: ${text.slice(0, 200)}`)
  return JSON.parse(text)
}
const norm = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
const normBrand = (s) => norm(s).replace(/(GMBH|AG|SPA|SAS|LTD|BV|INC|SA|HAUSGERATE|HOMEAPPLIANCES|ELECTRONICS)$/g, '')

async function db(path) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { headers: { apikey: DBKEY, authorization: `Bearer ${DBKEY}` } })
  if (!r.ok) throw new Error(`db ${r.status} ${path}`)
  return r.json()
}

// 1) список групп
try {
  const groups = await eprel('/product-groups')
  const list = Array.isArray(groups) ? groups : groups.productGroups || groups.hits || groups
  console.log('== группы EPREL:', JSON.stringify(list).slice(0, 3000))
} catch (e) { console.log('== группы: ошибка', e.message) }

// наши товары: бренд + model_number + mpn
let ours = new Map()
if (DB && DBKEY) {
  const cats = await db('categories?select=id,key')
  console.log('== наши категории:', cats.map((c) => c.key).join(' '))
}

for (const g of GROUPS) {
  console.log(`\n===== ${g} =====`)
  let total = null, sample = null, got = []
  for (let p = 1; p <= PAGES; p++) {
    let res
    try { res = await eprel(`/products/${g}?_page=${p}&_limit=100`) } catch (e) { console.log('ошибка', e.message); break }
    const hits = res.hits || res.products || res.content || (Array.isArray(res) ? res : [])
    if (p === 1) {
      total = res.size ?? res.total ?? res.totalElements ?? null
      console.log('ключи ответа:', Object.keys(res).join(', '), '| всего моделей:', total)
      sample = hits[0]
      if (sample) {
        console.log('поля модели:', Object.keys(sample).join(', '))
        console.log('пример:', JSON.stringify(sample).slice(0, 2500))
      }
    }
    if (!hits.length) break
    got.push(...hits)
  }
  const brands = new Map()
  for (const h of got) { const b = h.supplierOrTrademark || h.trademark || h.supplier || '?'; brands.set(b, (brands.get(b) || 0) + 1) }
  console.log(`скачано ${got.length}; топ брендов:`, [...brands].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([b, n]) => `${b} ${n}`).join(', '))
  const years = new Map()
  for (const h of got) { const y = h.onMarketStartDate?.[0] || h.onMarketStartDate?.year || String(h.onMarketStartDate || '').slice(0, 4) || '?'; years.set(y, (years.get(y) || 0) + 1) }
  console.log('год выхода на рынок:', [...years].sort().map(([y, n]) => `${y}:${n}`).join(' '))

  // совпадения с нашей базой (по коду модели; бренд проверяем мягко)
  if (DB && DBKEY) {
    const catKey = { dishwashers2019: 'dishwashers', washingmachines2019: 'washing-machines', washerdriers2019: 'washer-dryers', refrigeratingappliances2019: 'fridges', electronicdisplays: 'tvs' }[g]
    const cat = catKey && (await db(`categories?select=id,key&key=eq.${catKey}`))[0]
    if (!cat) { console.log('нашей категории для сравнения нет (ключ', catKey, ')'); continue }
    const rows = []
    for (let off = 0; ; off += 1000) {
      const part = await db(`products?select=id,model_number,brands(name),product_identifiers(kind,value)&category_id=eq.${cat.id}&limit=1000&offset=${off}`)
      rows.push(...part); if (part.length < 1000) break
    }
    ours = new Map()
    for (const r of rows) {
      const codes = [r.model_number, ...(r.product_identifiers || []).filter((x) => x.kind === 'mpn').map((x) => x.value)]
      for (const c of codes) if (norm(c).length >= 4) ours.set(norm(c), { id: r.id, brand: r.brands?.name })
    }
    let hit = 0, brandOk = 0
    for (const h of got) {
      const o = ours.get(norm(h.modelIdentifier))
      if (o) { hit++; if (normBrand(o.brand) && normBrand(h.supplierOrTrademark).includes(normBrand(o.brand).slice(0, 4))) brandOk++ }
    }
    console.log(`наших товаров в «${cat.key}»: ${rows.length}; совпало по коду модели: ${hit} из ${got.length} скачанных (бренд тоже совпал: ${brandOk})`)
  }
}
