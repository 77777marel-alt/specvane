import type { Locale } from './i18n/config'

// Кнопки «Поделиться» (WhatsApp, Viber, Telegram, Facebook, почта, копировать ссылку).
// compare / product — заголовок блока; msg — текст сообщения перед ссылкой ({name} — модели).
type ShareText = { compare: string; product: string; msgCompare: string; msgProduct: string; email: string; copy: string; copied: string; more: string }

const T: Record<Locale, ShareText> = {
  en: { compare: 'Share this comparison', product: 'Share this model', msgCompare: '{name} — side-by-side comparison', msgProduct: '{name} — specs and comparisons', email: 'Email', copy: 'Copy link', copied: 'Link copied', more: 'More…' },
  de: { compare: 'Vergleich teilen', product: 'Modell teilen', msgCompare: '{name} — direkter Vergleich', msgProduct: '{name} — technische Daten und Vergleiche', email: 'E-Mail', copy: 'Link kopieren', copied: 'Link kopiert', more: 'Mehr…' },
  fr: { compare: 'Partager ce comparatif', product: 'Partager ce modèle', msgCompare: '{name} — comparatif côte à côte', msgProduct: '{name} — caractéristiques et comparatifs', email: 'E-mail', copy: 'Copier le lien', copied: 'Lien copié', more: 'Plus…' },
  it: { compare: 'Condividi il confronto', product: 'Condividi il modello', msgCompare: '{name} — confronto diretto', msgProduct: '{name} — specifiche e confronti', email: 'E-mail', copy: 'Copia link', copied: 'Link copiato', more: 'Altro…' },
  es: { compare: 'Compartir comparación', product: 'Compartir modelo', msgCompare: '{name} — comparación lado a lado', msgProduct: '{name} — especificaciones y comparaciones', email: 'Correo', copy: 'Copiar enlace', copied: 'Enlace copiado', more: 'Más…' },
  nl: { compare: 'Vergelijking delen', product: 'Model delen', msgCompare: '{name} — naast elkaar vergeleken', msgProduct: '{name} — specificaties en vergelijkingen', email: 'E-mail', copy: 'Link kopiëren', copied: 'Link gekopieerd', more: 'Meer…' },
  pl: { compare: 'Udostępnij porównanie', product: 'Udostępnij model', msgCompare: '{name} — porównanie obok siebie', msgProduct: '{name} — specyfikacja i porównania', email: 'E-mail', copy: 'Kopiuj link', copied: 'Skopiowano link', more: 'Więcej…' },
  sv: { compare: 'Dela jämförelsen', product: 'Dela modellen', msgCompare: '{name} — jämförelse sida vid sida', msgProduct: '{name} — specifikationer och jämförelser', email: 'E-post', copy: 'Kopiera länk', copied: 'Länken kopierad', more: 'Mer…' },
  'pt-br': { compare: 'Compartilhar comparação', product: 'Compartilhar modelo', msgCompare: '{name} — comparação lado a lado', msgProduct: '{name} — especificações e comparações', email: 'E-mail', copy: 'Copiar link', copied: 'Link copiado', more: 'Mais…' },
  ja: { compare: 'この比較を共有', product: 'このモデルを共有', msgCompare: '{name} — 並べて比較', msgProduct: '{name} — スペックと比較', email: 'メール', copy: 'リンクをコピー', copied: 'コピーしました', more: 'その他…' },
  tr: { compare: 'Karşılaştırmayı paylaş', product: 'Modeli paylaş', msgCompare: '{name} — yan yana karşılaştırma', msgProduct: '{name} — özellikler ve karşılaştırmalar', email: 'E-posta', copy: 'Bağlantıyı kopyala', copied: 'Bağlantı kopyalandı', more: 'Daha fazla…' },
  el: { compare: 'Κοινοποίηση σύγκρισης', product: 'Κοινοποίηση μοντέλου', msgCompare: '{name} — σύγκριση δίπλα-δίπλα', msgProduct: '{name} — χαρακτηριστικά και συγκρίσεις', email: 'Email', copy: 'Αντιγραφή συνδέσμου', copied: 'Ο σύνδεσμος αντιγράφηκε', more: 'Περισσότερα…' },
  cs: { compare: 'Sdílet srovnání', product: 'Sdílet model', msgCompare: '{name} — srovnání vedle sebe', msgProduct: '{name} — parametry a srovnání', email: 'E-mail', copy: 'Kopírovat odkaz', copied: 'Odkaz zkopírován', more: 'Další…' },
  ro: { compare: 'Distribuie comparația', product: 'Distribuie modelul', msgCompare: '{name} — comparație față în față', msgProduct: '{name} — specificații și comparații', email: 'E-mail', copy: 'Copiază linkul', copied: 'Link copiat', more: 'Mai mult…' },
  da: { compare: 'Del sammenligningen', product: 'Del modellen', msgCompare: '{name} — side om side', msgProduct: '{name} — specifikationer og sammenligninger', email: 'E-mail', copy: 'Kopiér link', copied: 'Link kopieret', more: 'Mere…' },
  fi: { compare: 'Jaa vertailu', product: 'Jaa malli', msgCompare: '{name} — rinnakkain vertailtuna', msgProduct: '{name} — tekniset tiedot ja vertailut', email: 'Sähköposti', copy: 'Kopioi linkki', copied: 'Linkki kopioitu', more: 'Lisää…' },
  nb: { compare: 'Del sammenligningen', product: 'Del modellen', msgCompare: '{name} — side om side', msgProduct: '{name} — spesifikasjoner og sammenligninger', email: 'E-post', copy: 'Kopier lenke', copied: 'Lenke kopiert', more: 'Mer…' },
  ru: { compare: 'Поделиться сравнением', product: 'Поделиться моделью', msgCompare: '{name} — сравнение бок о бок', msgProduct: '{name} — характеристики и сравнения', email: 'Почта', copy: 'Копировать ссылку', copied: 'Ссылка скопирована', more: 'Ещё…' },
  uk: { compare: 'Поділитися порівнянням', product: 'Поділитися моделлю', msgCompare: '{name} — порівняння пліч-о-пліч', msgProduct: '{name} — характеристики та порівняння', email: 'Пошта', copy: 'Копіювати посилання', copied: 'Посилання скопійовано', more: 'Ще…' },
  ar: { compare: 'شارك هذه المقارنة', product: 'شارك هذا الطراز', msgCompare: '{name} — مقارنة جنبًا إلى جنب', msgProduct: '{name} — المواصفات والمقارنات', email: 'البريد', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط', more: 'المزيد…' },
}

export const shareText = (l: Locale): ShareText => T[l] ?? T.en
