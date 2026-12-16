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
export NEXTAUTH_URL_INTERNAL="http://127.0.0.1:3000"
export DATABASE_URL="/data/sqlite.db"
export PORT="3000"
# Probe both loopback families on a temporary IPv6 wildcard listener.
# No extra published ports or external network requests are needed.
supports_dual_stack() {
  node -e '
const net = require("node:net");
const server = net.createServer(socket => socket.end());
const fail = () => process.exit(1);
setTimeout(fail, 3000).unref();
server.on("error", fail);
server.listen({host: "::", port: 0}, () => {
  const port = server.address().port;
  let remaining = 2;
  for (const host of ["127.0.0.1", "::1"]) {
    const client = net.connect({host, port});
    client.on("error", fail);
    client.on("connect", () => {
      client.destroy();
      if (--remaining === 0) process.exit(0);
    });
  }
});
'
}

LISTEN_MODE="$(read_option listen_mode)"
LISTEN_MODE="${LISTEN_MODE:-auto}"
case "$LISTEN_MODE" in
  auto)
    if supports_dual_stack; then
      HOSTNAME="::"
    else
      HOSTNAME="0.0.0.0"
      echo "WARNING: Dual-stack probe failed; using IPv4 only."
    fi
    ;;
  ipv4)
    HOSTNAME="0.0.0.0"
    ;;
  dual_stack)
    if ! supports_dual_stack; then
      echo "ERROR: dual_stack requires working IPv4 and IPv6 sockets."
      exit 1
    fi
    HOSTNAME="::"
    ;;
  *)
    echo "ERROR: listen_mode must be auto, ipv4 or dual_stack."
    exit 1
    ;;
esac
export HOSTNAME

mkdir -p /data
cd /home/node/app

echo "Starting Recipe Buddy"
echo "Grocy URL: ${GROCY_BASE_URL}"
echo "Recipe Buddy URL: ${NEXTAUTH_URL}"
echo "Database: ${DATABASE_URL}"
echo "Web server listening mode: ${LISTEN_MODE} (bind ${HOSTNAME}, port ${PORT})"

exec dumb-init -- ./run.sh

