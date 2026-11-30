#!/usr/bin/env bash
# Specvane database on the shared Fornex server: PostgreSQL 17 (localhost only) + PostgREST,
# the same REST API that Supabase gives, so the site and importers keep using supabase-js.
# Repeatable. Touches only: postgresql, /etc/postgrest-specvane.conf, postgrest-specvane.service,
# /etc/caddy/sites/specvane-db.caddy. Usage: bash db-setup.sh  (env: PG_AUTH_PASSWORD, PGRST_JWT_SECRET)
set -euo pipefail
: "${PG_AUTH_PASSWORD:?}" "${PGRST_JWT_SECRET:?}"
export DEBIAN_FRONTEND=noninteractive

if ! command -v psql >/dev/null || ! psql --version | grep -q " 17"; then
  apt-get install -y -q curl ca-certificates postgresql-common >/dev/null
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
  apt-get install -y -q postgresql-17 postgresql-contrib-17 >/dev/null
fi

conf=/etc/postgresql/17/main/conf.d/specvane.conf
cat > "$conf" <<'CONF'
# Shared 4 GB server: keep PostgreSQL small. Localhost only.
listen_addresses = 'localhost'
max_connections = 40
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 8MB
maintenance_work_mem = 128MB
random_page_cost = 1.1
wal_compression = on
max_wal_size = 1GB
CONF
systemctl enable --now postgresql >/dev/null
systemctl restart postgresql

su postgres -c "psql -v ON_ERROR_STOP=1 -q" <<SQL
do \$\$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then create role authenticator login noinherit; end if;
end \$\$;
alter role authenticator password '${PG_AUTH_PASSWORD}';
grant anon, authenticated, service_role to authenticator;
SQL
su postgres -c "psql -tAc \"select 1 from pg_database where datname='specvane'\"" | grep -q 1 || su postgres -c "createdb specvane"
su postgres -c "psql -v ON_ERROR_STOP=1 -q -d specvane" <<'SQL'
create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;
alter database specvane set search_path = public, extensions;
SQL

# PostgREST (static binary).
ver=v12.2.3
if ! /usr/local/bin/postgrest --version 2>/dev/null | grep -q "${ver#v}"; then
  curl -fsSL "https://github.com/PostgREST/postgrest/releases/download/$ver/postgrest-$ver-linux-static-x64.tar.xz" | tar -xJ -C /usr/local/bin postgrest
fi
umask 077
cat > /etc/postgrest-specvane.conf <<CONF
db-uri = "postgres://authenticator:${PG_AUTH_PASSWORD}@127.0.0.1:5432/specvane"
db-schemas = "public"
db-anon-role = "anon"
db-pool = 10
db-extra-search-path = "public, extensions"
jwt-secret = "${PGRST_JWT_SECRET}"
server-host = "127.0.0.1"
server-port = 3010
db-max-rows = 5000
CONF
chown root:app /etc/postgrest-specvane.conf && chmod 640 /etc/postgrest-specvane.conf
cat > /etc/systemd/system/postgrest-specvane.service <<'UNIT'
[Unit]
Description=PostgREST for Specvane
After=postgresql.service
Requires=postgresql.service

[Service]
User=app
ExecStart=/usr/local/bin/postgrest /etc/postgrest-specvane.conf
ExecReload=/bin/kill -SIGUSR1 $MAINPID
Restart=always
RestartSec=3
MemoryMax=200M

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now postgrest-specvane >/dev/null
systemctl restart postgrest-specvane

# Same path as Supabase (/rest/v1/...): public https for importers, plain localhost port for the site.
umask 022
cat > /etc/caddy/sites/specvane-db.caddy <<'CADDY'
db.specvane.com {
	encode zstd gzip
	handle_path /rest/v1/* {
		reverse_proxy 127.0.0.1:3010
	}
	respond 404
}
http://127.0.0.1:3011 {
	handle_path /rest/v1/* {
		reverse_proxy 127.0.0.1:3010
	}
}
CADDY
caddy validate --config /etc/caddy/Caddyfile >/dev/null && systemctl reload caddy
sleep 2
curl -fsS -o /dev/null -w "postgrest %{http_code}\n" http://127.0.0.1:3011/rest/v1/ || true
free -h
