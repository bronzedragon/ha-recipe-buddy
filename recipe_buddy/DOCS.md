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

## Data

Recipe Buddy's SQLite database is stored at `/data/sqlite.db`, which is
persistent Home Assistant app/add-on storage.

## Notes

Recipe Buddy does not currently use Home Assistant Ingress. Use the **Open Web
UI** button or browse directly to the configured external URL.

