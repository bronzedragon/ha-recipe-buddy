#!/bin/sh
set -eu

OPTIONS_FILE="/data/options.json"

if [ ! -r "${OPTIONS_FILE}" ]; then
  echo "ERROR: ${OPTIONS_FILE} is unavailable."
  exit 1
fi

read_option() {
  jq -r --arg key "$1" '.[$key] // empty' "${OPTIONS_FILE}"
}

GROCY_BASE_URL="$(read_option grocy_base_url)"
GROCY_API_KEY="$(read_option grocy_api_key)"
NEXTAUTH_SECRET="$(read_option nextauth_secret)"
NEXTAUTH_URL="$(read_option external_url)"

missing=""
[ -n "${GROCY_BASE_URL}" ] || missing="${missing} grocy_base_url"
[ -n "${GROCY_API_KEY}" ] || missing="${missing} grocy_api_key"
[ -n "${NEXTAUTH_SECRET}" ] || missing="${missing} nextauth_secret"
[ -n "${NEXTAUTH_URL}" ] || missing="${missing} external_url"

if [ -n "${missing}" ]; then
  echo "ERROR: Missing required option(s):${missing}"
  exit 1
fi

case "${GROCY_BASE_URL}" in
  http://*|https://*) ;;
  *)
    echo "ERROR: grocy_base_url must begin with http:// or https://"
    exit 1
    ;;
esac

case "${NEXTAUTH_URL}" in
  http://*|https://*) ;;
  *)
    echo "ERROR: external_url must begin with http:// or https://"
    exit 1
    ;;
esac

export GROCY_BASE_URL
export GROCY_API_KEY
export NEXTAUTH_SECRET
export NEXTAUTH_URL
export NEXTAUTH_URL_INTERNAL="http://0.0.0.0:3000"
export DATABASE_URL="/data/sqlite.db"
export PORT="3000"
export HOSTNAME="0.0.0.0"

mkdir -p /data
cd /home/node/app

echo "Starting Recipe Buddy"
echo "Grocy URL: ${GROCY_BASE_URL}"
echo "Recipe Buddy URL: ${NEXTAUTH_URL}"
echo "Database: ${DATABASE_URL}"

exec dumb-init -- ./run.sh

