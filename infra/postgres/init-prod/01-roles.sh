#!/bin/sh
# Production roles. Passwords come from the environment, never from source control.
#   labos_owner : owns the schema and runs migrations. NOT a superuser and NOT BYPASSRLS.
#   labos_app   : runtime role used by the API. Subject to row-level security.
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v owner_pw="$LABOS_OWNER_PASSWORD" -v app_pw="$LABOS_APP_PASSWORD" <<'SQL'
CREATE ROLE labos_owner LOGIN PASSWORD :'owner_pw';
CREATE ROLE labos_app LOGIN PASSWORD :'app_pw' NOSUPERUSER NOBYPASSRLS;
ALTER DATABASE labos OWNER TO labos_owner;
SQL
