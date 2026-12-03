#!/usr/bin/env bash
# Готовые карты сайта файлами: Caddy отдаёт их Googlebot мгновенно (без расчёта и без лимита Cloudflare 100 с).
# Считаем у самого приложения по localhost, по 2 файла за раз, без ограничения времени на файл.
# Не собравшийся файл не затирает вчерашний. Запускает таймер specvane-sitemaps.timer и выкладка.
set -uo pipefail
APP=http://127.0.0.1:3000
OUT=/srv/specvane/shared/sm
TMP="$OUT.new"
rm -rf "$TMP"; mkdir -p "$TMP/sitemaps" "$OUT/sitemaps"
start=$(date +%s)
get() { curl -sS --max-time 900 -H 'Host: specvane.com' -o "$2" -w '%{http_code}' "$APP$1" 2>/dev/null; }

for i in 1 2 3; do code=$(get /sitemap.xml "$TMP/sitemap.xml"); [ "$code" = 200 ] && grep -q '<sitemapindex' "$TMP/sitemap.xml" && break; sleep 30; done
if ! grep -q '<sitemapindex' "$TMP/sitemap.xml" 2>/dev/null; then echo "индекс не получен (код $code), старые карты оставлены"; rm -rf "$TMP"; exit 1; fi

grep -o '<loc>[^<]*</loc>' "$TMP/sitemap.xml" | sed -E 's#<loc>https://specvane.com/sitemaps/##; s#</loc>##' > "$TMP/list.txt"
total=$(wc -l < "$TMP/list.txt")

one() {
  f="$1"; dst="$TMP/sitemaps/$f"
  for try in 1 2; do
    code=$(get "/sitemaps/$f" "$dst")
    if [ "$code" = 200 ] && grep -q '<urlset' "$dst"; then echo "ok $f"; return; fi
    [ "$code" = 404 ] && { rm -f "$dst"; echo "nf $f"; return; }
    sleep 10
  done
  rm -f "$dst"
  if [ -f "$OUT/sitemaps/$f" ]; then cp "$OUT/sitemaps/$f" "$dst"; echo "old $f"; else echo "bad $f"; fi
}
export -f one get; export APP TMP OUT
xargs -a "$TMP/list.txt" -P 2 -I{} bash -c 'one "$@"' _ {} > "$TMP/result.txt"

ok=$(grep -c '^ok ' "$TMP/result.txt"); old=$(grep -c '^old ' "$TMP/result.txt"); bad=$(grep -c '^bad ' "$TMP/result.txt")
urls=$(cat "$TMP"/sitemaps/*.xml 2>/dev/null | grep -o '<loc>' | wc -l)
echo "файлов: $total, свежих: $ok, старых: $old, без файла: $bad, адресов: $urls, за $(( ($(date +%s)-start)/60 )) мин"
grep '^bad ' "$TMP/result.txt" | head -20

# менять, только если собралось хотя бы 80 % (иначе оставить прошлые карты целиком)
if [ $(( (ok + old) * 100 )) -lt $(( total * 80 )) ]; then echo "собралось мало, карты не заменены"; rm -rf "$TMP"; exit 1; fi
rm -f "$TMP/list.txt" "$TMP/result.txt"
rm -rf "$OUT.old"; mv "$OUT" "$OUT.old" && mv "$TMP" "$OUT" && rm -rf "$OUT.old"
echo "карты сайта обновлены: $(date '+%F %T')"
