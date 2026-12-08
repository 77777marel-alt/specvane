// Импорт EPREL → таблица eprel_models (+ product_id, если модель есть у нас).
// Только чтение у EPREL, ≤ 4 запроса/с (лимит 5). Запись в нашу базу через PostgREST пачками.
// Env: EPREL_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GROUPS (через пробел), MAX_PAGES (необязательно), DRY_RUN=1.
import { norm, codesOf } from './codes.mjs'
const KEY = process.env.EPREL_API_KEY
const DB = process.env.SUPABASE_URL
const DBKEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const DRY = process.env.DRY_RUN === '1'
const MAX_PAGES = Number(process.env.MAX_PAGES || 100000)
const API = 'https://eprel.ec.europa.eu/api'
// группа EPREL → наши категории (ключи categories.key)
const GROUP_CATS = {
  dishwashers2019: ['dishwashers'],
  washingmachines2019: ['washing-machines'],
  washerdriers2019: ['washer-dryers'],
  refrigeratingappliances2019: ['fridges', 'fridges-1323', 'freezers', 'wine-coolers'],
  electronicdisplays: ['tvs', 'monitors'],
  tumbledriers: ['tumble-dryers'],
  ovens: ['ovens', 'cookers'],
  rangehoods: ['cooker-hoods'],
}
const GROUPS = (process.env.GROUPS || Object.keys(GROUP_CATS).join(' ')).split(/\s+/).filter(Boolean)
if (!KEY || !DB || !DBKEY) { console.error('нужны EPREL_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY'); process.exit(1) }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let last = 0
async function eprel(path, tries = 4) {
  for (let t = 1; ; t++) {
    const wait = 260 - (Date.now() - last)
    if (wait > 0) await sleep(wait)
    last = Date.now()
    const r = await fetch(API + path, { headers: { 'x-api-key': KEY, accept: 'application/json' } })
    if (r.ok) return r.json()
    if (t >= tries || (r.status < 500 && r.status !== 429)) throw new Error(`${r.status} ${path}: ${(await r.text()).slice(0, 200)}`)
    await sleep(r.status === 429 ? 5000 * t : 2000 * t)
  }
}
async function db(path, init = {}) {
  const r = await fetch(`${DB}/rest/v1/${path}`, { ...init, headers: { apikey: DBKEY, authorization: `Bearer ${DBKEY}`, 'content-type': 'application/json', ...(init.headers || {}) } })
  if (!r.ok) throw new Error(`db ${r.status} ${path.slice(0, 80)}: ${(await r.text()).slice(0, 300)}`)
  return r.status === 204 || init.method === 'POST' ? null : r.json()
}

const brandKey = (s) => norm(s).replace(/(GMBH|AG|SPA|SAS|LTD|BV|INC|SA|SRL|HAUSGERATE|HOMEAPPLIANCES|ELECTRONICS|ELECTRONIC)+$/g, '').slice(0, 5)
const ymd = (a) => (Array.isArray(a) && a[0] > 1990 ? `${a[0]}-${String(a[1]).padStart(2, '0')}-${String(a[2] || 1).padStart(2, '0')}` : null)
const DROP = new Set(['organisation', 'contactDetails', 'additionalInfos', 'additionalDetails', 'modelAvailabilityInEUEEACountries', 'modelAvailabilityInOtherCountries', 'modelAvailabilityInCountries', 'contactId', 'trademarkOwner', 'importedOn', 'exportDateTS', 'versionId', 'productModelCoreId', 'energyLabelId', 'trademarkId', 'visibleToUkMsa', 'blocked', 'orgVerificationStatus', 'trademarkVerificationStatus', 'registrantNature', 'status', 'lastVersion', 'versionNumber'])
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null)

async function ourProducts(catKeys) {
  const cats = await db(`categories?select=id,key&key=in.(${catKeys.map((k) => `"${k}"`).join(',')})`)
  const map = new Map() // code → [{ id, brand }]
  for (const c of cats) {
    for (let off = 0; ; off += 1000) {
      const part = await db(`products?select=id,model_number,brands(name),product_identifiers(kind,value)&category_id=eq.${c.id}&order=id&limit=1000&offset=${off}`)
      for (const r of part) {
        const codes = [r.model_number, ...(r.product_identifiers || []).filter((x) => x.kind === 'mpn').map((x) => x.value)]
        for (const code of codes) {
          const n = norm(code)
          if (n.length < 5) continue
          if (!map.has(n)) map.set(n, [])
          map.get(n).push({ id: r.id, brand: brandKey(r.brands?.name) })
        }
      }
      if (part.length < 1000) break
    }
  }
  return { cats, map }
}

let grand = { models: 0, matched: 0 }
for (const g of GROUPS) {
  const t0 = Date.now()
  const { cats, map } = GROUP_CATS[g] ? await ourProducts(GROUP_CATS[g]) : { cats: [], map: new Map() }
  console.log(`\n===== ${g}: наших категорий ${cats.length}, кодов моделей ${map.size}`)
  let page = 1, total = null, done = 0, matched = 0, batch = []
  const used = new Set() // один наш товар — одна запись EPREL (последняя версия)
  const seen = new Set() // EPREL при постраничной выдаче может повторять модель — берём один раз
  const flush = async () => {
    if (!batch.length || DRY) { batch = []; return }
    await db('eprel_models?on_conflict=reg_no', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(batch) })
    batch = []
  }
  for (; page <= MAX_PAGES; page++) {
    let res
    try { res = await eprel(`/products/${g}?_page=${page}&_limit=100`) } catch (e) { console.log('ошибка EPREL:', e.message); break }
    if (total == null) { total = res.size ?? null; console.log('моделей в EPREL:', total) }
    const hits = res.hits || []
    if (!hits.length) break
    for (const h of hits) {
      if (!h.eprelRegistrationNumber || !h.modelIdentifier || h.blocked) continue
      if (seen.has(String(h.eprelRegistrationNumber))) continue
      seen.add(String(h.eprelRegistrationNumber))
      const brand = String(h.supplierOrTrademark || '').trim()
      let pid = null
      for (const code of codesOf(h.modelIdentifier)) {
        const cand = (map.get(code) || []).find((o) => !o.brand || brandKey(brand).startsWith(o.brand.slice(0, 4)) || o.brand.startsWith(brandKey(brand).slice(0, 4)))
        if (cand && !used.has(cand.id)) { pid = cand.id; used.add(cand.id); break }
      }
      if (pid) matched++
      const data = {}
      for (const [k, v] of Object.entries(h)) if (!DROP.has(k) && v != null && !(Array.isArray(v) && !v.length)) data[k] = v
      batch.push({
        reg_no: String(h.eprelRegistrationNumber), product_group: g, brand: brand || '?', model: String(h.modelIdentifier).slice(0, 200), model_norm: norm(h.modelIdentifier),
        energy_class: h.energyClass ?? null, energy_class_range: h.energyClassRange ?? null, on_market_start: ymd(h.onMarketStartDate),
        width_cm: num(h.dimensionWidth), height_cm: num(h.dimensionHeight), depth_cm: num(h.dimensionDepth),
        data, product_id: pid, updated_at: new Date().toISOString(),
      })
      done++
      if (batch.length >= 500) await flush()
    }
    if (page % 20 === 0) console.log(`  стр. ${page}: моделей ${done}, совпало ${matched}`)
  }
  await flush()
  console.log(`итог ${g}: моделей ${done}${total ? ' из ' + total : ''}, совпало с нашими ${matched}, ${Math.round((Date.now() - t0) / 1000)} с${DRY ? ' (пробный, без записи)' : ''}`)
  grand.models += done; grand.matched += matched
}
console.log(`\nВСЕГО: моделей ${grand.models}, совпало с нашими ${grand.matched}`)
