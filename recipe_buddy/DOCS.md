# Recipe Buddy configuration

## Prerequisites

1. Install and start the Grocy Home Assistant app/add-on.
2. In Grocy's **Network** settings, expose container port `9192` on host port
   `9192`.
3. In Grocy, open **Manage API keys** and create an API key.

## Options

### `grocy_base_url`

The directly reachable base URL for Grocy, for example:

```text
http://192.168.1.10:9192
```

Do not append `/api`.

### `grocy_api_key`

The API key created inside Grocy.

### `nextauth_secret`

A persistent random secret. Generate one in Terminal & SSH with:

```sh
openssl rand -base64 32
```

Keep the same value after upgrades or reinstalls when preserving the existing
database.

### `external_url`

The exact URL used by browsers to open Recipe Buddy, for example:

```text
http://192.168.1.10:3005
```

If you later put Recipe Buddy behind HTTPS or a reverse proxy, change this
option to the final browser-visible URL.

### `listen_mode`

Controls the web server listener. The default, `auto`, tests IPv4 and IPv6
loopback connectivity on a temporary wildcard socket and prefers dual-stack,
falling back to IPv4 if unavailable.

- `auto`: prefer dual-stack and fall back to IPv4.
- `ipv4`: listen on 0.0.0.0 only.
- `dual_stack`: require dual-stack support or fail startup with a clear error.

On native IPv6 Docker networks, an IPv4-only listener can cause connection
resets when the Open Web UI button uses a hostname that resolves to IPv6.
Use the default mode unless troubleshooting. The external URL remains the
canonical browser-visible authentication URL; keep it consistent with the
address used for sign-in.

## Data

Recipe Buddy's SQLite database is stored at `/data/sqlite.db`, which is
persistent Home Assistant app/add-on storage.

## Notes

Recipe Buddy does not currently use Home Assistant Ingress. Use the **Open Web
UI** button or browse directly to the configured external URL.

