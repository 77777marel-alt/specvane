#!/usr/bin/env bash
# Выкладка новой версии Specvane на сервер. Вызывается из workflow "Deploy to Fornex".
set -euo pipefail
REL="$1"
BASE=/srv/specvane
mkdir -p "$BASE/releases/$REL" "$BASE/shared"
tar -xzf "/tmp/specvane-$REL.tgz" -C "$BASE/releases/$REL"
rm -f "/tmp/specvane-$REL.tgz"
chown -R app:app "$BASE/releases/$REL"

# Отчёт о здоровье сервера ДО перезапуска (смотреть в журнале выкладки на GitHub)
echo "===== Здоровье сервера ====="
uptime; free -m; df -h / | tail -1
systemctl show specvane -p NRestarts -p ActiveEnterTimestamp -p MemoryCurrent -p MemoryPeak 2>/dev/null || true
echo "--- перезапуски/падения specvane за 3 дня:"
journalctl -u specvane --since "-3 days" --no-pager 2>/dev/null | grep -ciE "Main process exited|oom|out of memory|heap|Killed|Failed with result" || true
journalctl -u specvane --since "-3 days" --no-pager 2>/dev/null | grep -iE "Main process exited|oom|out of memory|heap|Killed|Failed with result|Error" | tail -25 || true
echo "--- ядро (OOM):"; dmesg -T 2>/dev/null | grep -iE "oom|killed process" | tail -10 || true
echo "--- Caddy 5xx/403 за сутки:"; journalctl -u caddy --since "-1 day" --no-pager 2>/dev/null | grep -oE '"status":(403|5[0-9][0-9])' | sort | uniq -c || true
echo "--- postgrest/postgresql:"; systemctl is-active postgresql postgrest-specvane || true
journalctl -u postgrest-specvane --since "-1 day" --no-pager 2>/dev/null | tail -5 || true
echo "--- самые тяжёлые процессы:"; ps -eo pid,user,%cpu,%mem,rss,etime,comm --sort=-%mem | head -8
echo "--- карты сайта файлами:"; (ls /srv/specvane/shared/sm/sitemaps 2>/dev/null | wc -l) || true; journalctl -u specvane-sitemaps --since "-2 days" --no-pager 2>/dev/null | grep -E "файлов:|обновлены|не заменены|не получен" | tail -3 || true
echo "============================"

install -m 644 /tmp/specvane.service /etc/systemd/system/specvane.service
# Память для приложения — по тому, сколько её у сервера (4 ГБ → как в specvane.service; 8 ГБ → 4 ГБ сайту)
mem_mb=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
mkdir -p /etc/systemd/system/specvane.service.d
if [ "$mem_mb" -ge 7000 ]; then
  printf '[Service]\nEnvironment=NODE_OPTIONS=--max-old-space-size=4096\nMemoryHigh=4600M\nMemoryMax=5200M\n' > /etc/systemd/system/specvane.service.d/memory.conf
elif [ "$mem_mb" -ge 5500 ]; then
  printf '[Service]\nEnvironment=NODE_OPTIONS=--max-old-space-size=3000\nMemoryHigh=3400M\nMemoryMax=3800M\n' > /etc/systemd/system/specvane.service.d/memory.conf
else
  rm -f /etc/systemd/system/specvane.service.d/memory.conf
fi
echo "память сервера: ${mem_mb} МБ; настройка сайта: $(cat /etc/systemd/system/specvane.service.d/memory.conf 2>/dev/null | tr '\n' ' ' || echo 'по умолчанию 1800 МБ')"
# Готовые карты сайта файлами (раз в сутки + после выкладки)
install -m 755 /tmp/build-sitemaps.sh "$BASE/shared/build-sitemaps.sh"
install -m 644 /tmp/specvane-sitemaps.service /etc/systemd/system/specvane-sitemaps.service
install -m 644 /tmp/specvane-sitemaps.timer /etc/systemd/system/specvane-sitemaps.timer
install -m 755 /tmp/specvane-memguard.sh "$BASE/shared/specvane-memguard.sh"
install -m 644 /tmp/specvane-memguard.service /etc/systemd/system/specvane-memguard.service
install -m 644 /tmp/specvane-memguard.timer /etc/systemd/system/specvane-memguard.timer
mkdir -p "$BASE/shared/sm/sitemaps" && chown -R app:app "$BASE/shared/sm"
chown app:app "$BASE/shared"
mkdir -p /etc/caddy/sites
# журнал запросов Specvane (кто ходит: роботы по User-Agent), с ротацией
mkdir -p /var/log/caddy && chown caddy:caddy /var/log/caddy
install -m 644 /tmp/Caddyfile /etc/caddy/Caddyfile
install -m 644 /tmp/specvane.caddy /etc/caddy/sites/specvane.caddy

# старый кеш страниц (> 3 дней) чистим каждую ночь, чтобы не забить диск
# + кеш страниц Next на диске (.next/server/route-cache) — растёт на ГБ в сутки (до 11 ГБ за 3 дня к 12.12); чистим каждый час, храним 12 ч
printf '%s\n' \
  '17 4 * * * root find /srv/specvane/releases -path "*/.next/cache/*" -type f -mmin +4320 -delete' \
  '7 * * * * root find /srv/specvane/releases -path "*/.next/server/route-cache/*" -type f -mmin +720 -delete; find /srv/specvane/releases -path "*/.next/server/route-cache/*" -type d -empty -delete' \
  > /etc/cron.d/specvane-cache

systemctl stop specvane-sitemaps.service 2>/dev/null || true
ln -sfn "$BASE/releases/$REL" "$BASE/current"
# Lukingo (соседний сайт, свой репозиторий): лимит памяти 1,5 ГБ (12.12 упирался в 900 МБ). set-property действует сразу, без перезапуска, и переживает выкладки Lukingo (system.control важнее drop-in).
if systemctl list-unit-files lukingo.service >/dev/null 2>&1; then
  systemctl set-property lukingo.service MemoryHigh=1400M MemoryMax=1536M || true
  echo "--- lukingo: $(systemctl show lukingo -p MemoryMax -p MemoryHigh -p Environment | tr '\n' ' ')"
fi
systemctl daemon-reload
systemctl enable specvane >/dev/null
systemctl restart specvane
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl reload caddy || systemctl restart caddy

code=000
for i in $(seq 1 40); do
  code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/en || true)
  [ "$code" = 200 ] && break
  sleep 2
done
echo "health /en: $code"

# карты сайта: сборка ВРЕМЕННО ВЫКЛЮЧЕНА (08.12) — подозрение, что она съедает память приложения.
# Готовые файлы от 07.12 остаются и отдаются Caddy. Включить обратно: systemctl enable --now specvane-sitemaps.timer
systemctl disable --now specvane-sitemaps.timer >/dev/null 2>&1 || true
# страховка от утечки памяти: перезапуск заранее, если живая память > 3,9 ГБ (журнал: journalctl -u specvane-memguard)
systemctl daemon-reload; systemctl enable --now specvane-memguard.timer >/dev/null 2>&1 || true
systemctl stop specvane-sitemaps.service >/dev/null 2>&1 || true

# оставляем 3 последние версии
ls -1dt "$BASE"/releases/* | tail -n +4 | xargs -r rm -rf
# кеш страниц в старых выпусках не нужен (приложение работает из current) — освобождаем диск сразу
for d in "$BASE"/releases/*; do
  [ "$(readlink -f "$d")" = "$(readlink -f "$BASE/current")" ] || rm -rf "$d/.next/server/route-cache" "$d/.next/cache"
done

systemctl --no-pager --lines=15 status specvane || true
free -h; df -h /
[ "$code" = 200 ]
