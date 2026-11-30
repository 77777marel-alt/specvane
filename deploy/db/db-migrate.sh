#!/usr/bin/env bash
# Restore the Supabase dump (public schema) into the local specvane database. Run on the server as root.
# Usage: bash db-migrate.sh /tmp/specvane-public.sql.gz
set -euo pipefail
dump="$1"
su postgres -c "psql -q -d specvane" <<'SQL'
drop schema if exists public cascade;
create schema public;
grant usage on schema public to anon, authenticated, service_role;
SQL
# Grants to Supabase-only roles fail harmlessly; everything else must succeed (checked by counts below).
gunzip -c "$dump" | su postgres -c "psql -q -d specvane" 2>&1 | grep -v -E 'role "(supabase_admin|postgres|dashboard_user|pgsodium_keyiduser|supabase_[a-z_]+)" does not exist|^$' | head -40 || true
su postgres -c "psql -q -d specvane" <<'SQL'
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to service_role;
analyze;
SQL
su postgres -c "psql -d specvane -c \"select pg_size_pretty(pg_database_size('specvane')) as size\""
su postgres -c "psql -d specvane -tA" <<'SQL' > /tmp/specvane-counts-local.txt
select table_name || ' ' || (xpath('/row/c/text()', query_to_xml('select count(*) as c from public.' || quote_ident(table_name), false, true, '')))[1]::text
from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1;
SQL
cat /tmp/specvane-counts-local.txt
systemctl kill -s SIGUSR1 postgrest-specvane || true
