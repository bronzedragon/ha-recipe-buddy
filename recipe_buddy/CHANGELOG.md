# Changelog

## 2.0.8-3 (development candidate)

- Parse decimals, fractions, mixed numbers and explicit units in the recipe editor.
- Default ingredients described as to taste to 1 Dash; preserve a note and original source text.
- Suggest uniquely matching Grocy products and quantity units.
- Preserve recipe units when changing products; warn on stock-unit mismatch.
- Require a positive amount, selected product and selected unit before importing.
- Build the modified editor from pinned upstream source; full build and deployment pending.

## 2.0.8-2

- Prefer dual-stack IPv4/IPv6 web server listening, with IPv4 fallback in automatic mode.
- Add configurable `listen_mode` (`auto`, `ipv4`, `dual_stack`).
- Use IPv4 loopback for internal NextAuth requests.
- Log the selected listener mode at startup.
- Keep upstream Recipe Buddy v2.0.8 and existing port mapping.

## 2.0.8-1

- Initial local Home Assistant OS app/add-on wrapper.
- Uses Recipe Buddy v2.0.8.
- Supports `aarch64` and `amd64`.
- Stores SQLite data in persistent `/data` storage.
- Exposes the web interface on host port 3005 by default.

