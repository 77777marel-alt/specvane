// Privacy policy of the Specvane mobile app: https://specvane.com/app/privacy/ (linked from the app and from Google Play).
// A plain static page: no scripts, no cookies, no database.
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow"><title>Specvane app: privacy policy</title>
<style>body{margin:0;font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f1217;background:#fff}
main{max-width:720px;margin:0 auto;padding:28px 20px 60px}h1{font-size:28px;line-height:1.2}h2{font-size:20px;margin-top:32px}a{color:#2f5bea}
@media (prefers-color-scheme:dark){body{background:#0c0e12;color:#eceef3}a{color:#7092ff}}</style></head><body><main>
<h1>Specvane app: privacy policy</h1>
<p>Last updated: 24 December 2026. This policy covers the Specvane app for Android and iPhone. The website specvane.com has its own policy.</p>
<h2>In short</h2>
<p>The app has no accounts, shows no ads and sells nothing. We do not collect, receive or share any personal data through it.</p>
<h2>What stays on your phone</h2>
<p>Your language, saved error codes, recently viewed items, the comparison list and the devices you add under “My tech” (brand, model, purchase date, warranty period, notes, care reminders, repairs and their cost, and photos of receipts or rating plates) are stored only on your phone. We cannot see them. If backup is switched on in your phone’s settings, your phone may include this data in your own Google or Apple backup.</p>
<p>“Save My tech to a file” creates a file on your phone and opens your phone’s share menu; where the file goes is your choice. Photos are not included in that file. “Share as a picture” makes a picture of an error code or a comparison on your phone and opens the same share menu; nothing is sent unless you choose where to send it.</p>
<p>You can delete everything at any time: Settings → “Delete my data”, or uninstall the app.</p>
<h2>Internet</h2>
<p>Error codes, specifications, calculators, guides and the glossary are inside the app and work without internet. The app opens a web page only when you tap a link (a manufacturer’s page, specvane.com or this policy). That page opens in your browser under the privacy policy of that website.</p>
<h2>Permissions</h2>
<p>Notifications: asked only when you switch on a reminder (warranty, return period, care, software updates). Reminders are created on the phone itself; no push service is used.</p>
<p>Camera: asked only when you tap “Take a photo” to add a picture of a receipt or a rating plate. The picture is stored inside the app on your phone and is never uploaded.</p>
<p>The app does not use the microphone, location, contacts or the advertising ID.</p>
<h2>Children</h2>
<p>The app is a reference tool for a general audience and is not directed at children.</p>
<h2>Changes</h2>
<p>If a later version adds statistics, ads, shop links or purchases, this page will be updated before that version is released and the app will ask for your choice where the law requires it.</p>
<h2>Who we are</h2>
<p>Maxim Marinin (sole trader, trading as MAXWEBCREATIVE), Fylis 274, 11253 Athens, Greece. Questions and requests under the GDPR: <a href="mailto:info@specvane.com">info@specvane.com</a>.</p>
</main></body></html>`

export function GET() {
  return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600, s-maxage=86400', 'X-Robots-Tag': 'noindex, follow' } })
}
