'use client'
import { useEffect, useState } from 'react'

// Прямые кнопки «Поделиться»: WhatsApp, Viber, Telegram, Facebook, почта, копировать ссылку.
// Простые ссылки без сторонних скриптов (не тормозят, без трекеров). «Ещё…» — системное меню телефона, если есть.
// В ссылку для отправки добавляется utm_source — в аналитике видно, откуда пришли; canonical страницы остаётся чистым.
export function ShareButtons({ url, title, message, t, compact }: {
  url: string; title: string; message: string; compact?: boolean
  t: { email: string; copy: string; copied: string; more: string }
}) {
  const [copied, setCopied] = useState(false)
  const [native, setNative] = useState(false)
  useEffect(() => { setNative(typeof navigator !== 'undefined' && typeof navigator.share === 'function') }, [])
  const tag = (src: string) => `${url}${url.includes('?') ? '&' : '?'}utm_source=${src}&utm_medium=share`
  const enc = encodeURIComponent
  const links = [
    { k: 'whatsapp', label: 'WhatsApp', bg: '#25D366', href: `https://wa.me/?text=${enc(`${message}\n${tag('whatsapp')}`)}` },
    { k: 'viber', label: 'Viber', bg: '#7360F2', href: `viber://forward?text=${enc(`${message}\n${tag('viber')}`)}` },
    { k: 'telegram', label: 'Telegram', bg: '#229ED9', href: `https://t.me/share/url?url=${enc(tag('telegram'))}&text=${enc(message)}` },
    { k: 'facebook', label: 'Facebook', bg: '#1877F2', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(tag('facebook'))}` },
  ]
  const copy = async () => {
    try { await navigator.clipboard.writeText(tag('copy')); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* без буфера обмена */ }
  }
  const more = async () => { try { await navigator.share({ title: message, text: message, url: tag('native') }) } catch { /* отменено */ } }
  const btn = `inline-flex min-h-11 items-center justify-center rounded-xl font-medium ${compact ? 'px-3 text-sm' : 'px-4'}`
  return (
    <section className={compact ? 'mt-4' : 'mx-auto mt-10 max-w-3xl'} aria-label={title}>
      {compact ? <p className="mb-2 text-sm text-muted">{title}</p> : <h2 className="mb-3 text-lg font-semibold">{title}</h2>}
      <div className="flex flex-wrap gap-2">
        {links.map((l) => (
          <a key={l.k} href={l.href} target="_blank" rel="noopener noreferrer nofollow"
            className={`${btn} text-white hover:opacity-90`} style={{ backgroundColor: l.bg }}>{l.label}</a>
        ))}
        <a href={`mailto:?subject=${enc(message)}&body=${enc(`${message}\n${tag('email')}`)}`} rel="nofollow"
          className={`${btn} border border-border hover:border-accent hover:text-accent`}>{t.email}</a>
        <button type="button" onClick={copy} className={`${btn} border border-border hover:border-accent hover:text-accent`} aria-live="polite">
          {copied ? `✓ ${t.copied}` : t.copy}</button>
        {native && <button type="button" onClick={more} className={`${btn} border border-border hover:border-accent hover:text-accent`}>{t.more}</button>}
      </div>
    </section>
  )
}
