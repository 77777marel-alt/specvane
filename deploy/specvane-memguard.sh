#!/usr/bin/env bash
# Страховка от утечки памяти Specvane (08.12.2026): если приложение заняло больше LIMIT_MB,
# перезапускаем его заранее (≈ 5–10 с недоступности), а не ждём падения «heap out of memory» (≈ 1–3 мин 502).
# Не чаще раза в 30 минут. Запускается таймером specvane-memguard.timer каждые 5 минут.
set -u
LIMIT_MB=${LIMIT_MB:-3900}
STAMP=/run/specvane-memguard.last
# Считаем только «живую» память процесса (anon), без файлового кеша страниц: MemoryCurrent systemd включает
# кеш файлов route-cache, который ядро само освобождает, — по нему перезапуск был бы ложным (проверено 08.12).
cg=$(systemctl show specvane -p ControlGroup --value 2>/dev/null)
cur=$(awk '$1=="anon"{print $2}' "/sys/fs/cgroup${cg}/memory.stat" 2>/dev/null)
case "$cur" in ''|*[!0-9]*) exit 0;; esac
mb=$(( cur / 1024 / 1024 ))
[ "$mb" -lt "$LIMIT_MB" ] && exit 0
now=$(date +%s); last=$(cat "$STAMP" 2>/dev/null || echo 0)
[ $(( now - last )) -lt 1800 ] && { echo "память ${mb} МБ > ${LIMIT_MB}, но перезапуск был недавно — ждём"; exit 0; }
echo "$now" > "$STAMP"
echo "память Specvane ${mb} МБ > ${LIMIT_MB} МБ — плановый перезапуск"
systemctl restart specvane
