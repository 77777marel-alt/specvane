// Нормализация кодов моделей для сравнения EPREL ↔ Icecat.
export const norm = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
/** Варианты кода модели EPREL: целиком и первая «часть» (до пробела, скобки, слэша с артикулом). */
export function codesOf(model) {
  const s = String(model ?? '')
  const out = new Set([norm(s)])
  const first = s.split(/[\s(\/,;]+/)[0]
  if (norm(first).length >= 5) out.add(norm(first))
  return [...out].filter((x) => x.length >= 4)
}
