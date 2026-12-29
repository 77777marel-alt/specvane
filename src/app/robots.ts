import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Те же боты, что закрыты в Vercel Firewall. Firewall отбивает их в любом случае,
// но послушный бот, прочитав robots.txt, просто не придёт — это экономит и запросы к CDN.
// Google, Bing и Яндекс НЕ трогаем: с них идёт поиск (Яндекс открыт 25.11.2026 ради ru/uk-аудитории).
// Поддельный «YandexBot» (AS Edge Technology Plus, Белград) режется в Cloudflare WAF, не здесь.
// 26.11.2026 (после переезда на VPS) открыты: поиск ИИ — OAI-SearchBot, ChatGPT-User, PerplexityBot
// (Claude-SearchBot/Claude-User и Perplexity-User и так не в списке), а также Applebot и DuckDuckBot.
// Боты ОБУЧЕНИЯ моделей (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended…) остаются закрыты.
// Следить за нагрузкой сервера; если кто-то из открытых перегружает — вернуть сюда.
// 27.12.2026: Claude-SearchBot давал ~59 тыс. запросов в сутки (Google — меньше 1 тыс.), Exa — тысячи
// картинок /og/. Не закрываем (это поиск ИИ), а просим ходить реже: Crawl-delay 5 с ≈ до 17 тыс. в сутки.
// Своя группа для бота заменяет группу '*', поэтому запреты '*' повторяем.
// 29.12.2026: Epochal-Search (IP Oracle Cloud) — не меньше 66 тыс. страниц в сутки, процессор до 94 %.
const SLOW = ['Claude-SearchBot', 'ExaSearchBot', 'Epochal-Search']
const BLOCKED = [
  'AhrefsBot', 'SemrushBot', 'SERanking', 'MJ12bot', 'DotBot', 'DataForSeoBot',
  'BLEXBot', 'Barkrowler', 'serpstat', 'PetalBot', 'Bytespider', 'Amazonbot',
  'GPTBot', 'ClaudeBot', 'Claude-Web', 'anthropic-ai',
  'CCBot', 'Reflectionbot', 'Google-Extended', 'Applebot-Extended', 'GoogleOther', 'meta-externalagent',
  'ImagesiftBot', 'Timpibot', 'Diffbot', 'omgili', 'YouBot', 'cohere-ai',
  'MojeekBot', 'SeznamBot', 'Baiduspider', 'Sogou',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/', '/*/design-preview'] },
      ...SLOW.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/api/', '/*/design-preview', '/og/'],
        crawlDelay: 5,
      })),
      ...BLOCKED.map((userAgent) => ({ userAgent, disallow: '/' })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
