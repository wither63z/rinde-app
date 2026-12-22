#!/usr/bin/env bash
# Entrada: PostgreSQL 16 instalado · Proceso: base temporal → todas las migraciones → 0010 otra vez (idempotente) → pruebas
# Salida: 0 si todo pasa. No usa red ni toca la base real; borra la base temporal al terminar.
set -euo pipefail
cd "$(dirname "$0")/.."
bin="${PG_BIN:-/usr/lib/postgresql/16/bin}"
dir="$(mktemp -d)"
como=()
# initdb no funciona como root: se usa el usuario postgres del sistema.
if [ "$(id -u)" = 0 ]; then chown postgres "$dir"; como=(runuser -u postgres --); fi
trap '"${como[@]}" "$bin/pg_ctl" -D "$dir/datos" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$dir"' EXIT
"${como[@]}" "$bin/initdb" -D "$dir/datos" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
"${como[@]}" "$bin/pg_ctl" -D "$dir/datos" -o "-k $dir -c listen_addresses=''" -l "$dir/log" -w start >/dev/null
correr() { "${como[@]}" "$bin/psql" -h "$dir" -U postgres -X -q -v ON_ERROR_STOP=1 "$@"; }
correr < pruebas/base-local.sql
for m in migrations/*.sql migrations/0010_v2_cierre.sql; do
  PGOPTIONS='-c client_min_messages=warning' correr -1 < "$m"
  echo "aplicada $m"
done
correr -o /dev/null < pruebas/v2_cierre.sql
echo 'Pruebas SQL correctas.'
