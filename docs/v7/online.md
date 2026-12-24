# V7 online room relay

Legomania online play is a **casual, non-contact** room mode, not ranked competition or server-simulated physics. Drivers create a six-character invite code, share it, join from another browser/device, mark Ready, and the host starts one shared five-second countdown. Both race and free-roam rooms support up to four drivers. Race finishes are client-reported. Drivers can leave without deleting their friends' active race; the host leaving an unstarted lobby closes it.

- Seat tokens are 192-bit random credentials, sent only to their own client over the same-origin API; SHA-256 token hashes are stored, never raw tokens. No other driver's token, identity account, or browser credential appears in snapshots. The lobby uses display nicknames.
- The database is the authority for membership, ready flags, server start time, first reported finish, and collectible ownership. A server-side atomic unique key deduplicates the 24 roam prism IDs from the shared map and rejects unknown/far-away claims against accepted pose telemetry. Physics and driver poses remain client-reported, so the system is intentionally not anti-cheat.
- Local steering is never delayed by the network. At most one client heartbeat/pose poll runs at a time, about four updates per second during a live event, slower in the lobby; other cars interpolate buffered snapshots and disappear when stale. Private rooms expire after 45 minutes. The relay limits active rooms to 32, seats to four, request bodies to 8 KiB and enforces a minimum heartbeat interval. Expired/closed rooms and associated rows are reclaimed on the next creation.
- The client exposes errors instead of silently switching to computer opponents. It does not create a fake room when hosted with no server binding.

## Build and local tests

The standard Vite build supplies actual frontend files. The Sites Worker build embeds compressed bytes of that exact build and includes the ordered SQL migration. It enforces a conservative 3 MiB compressed Worker budget and 10 MiB source budget, with no external asset CDN or paid service.

```sh
npm ci
npm run build
node tools/build_online_worker.mjs --local
node tools/test_online_http.mjs
node tools/test_online_clients.mjs
# Optional full local game + relay in two independent browser windows
node tools/serve_online_local.mjs
# http://127.0.0.1:4174
```

Node 24 provides the local SQLite adapter; it executes the exact D1 SQL through the same built Worker URL paths. The first test verifies actual HTTP calls by independent clients, origin/token isolation, capacity races, ready/start synchronization, peer pose, scoreboard, prism claims and TTL/leave behavior. The second uses the production browser client class over HTTP (Node timer adapter) to verify common countdown, delayed remote-pose interpolation, appearance, finish propagation and vehicle removal.

## Hosted site

Preserve the existing Site's project ID and public audience. Source `.openai/hosting.json` must omit its former static field and specify `"d1":"DB"`. Use `node tools/build_online_worker.mjs` after Vite, without `--local`. The worker emits `dist/server/index.js`, `dist/drizzle/0000_online_rooms.sql` and the output hosting manifest. No schema creation occurs in request handlers. Sites provisions D1 and runs pending migrations before deployment. Keep this migration immutable after publication. A fresh hosted release still requires real two-device network/DB and provider deployment verification; the local SQLite run alone is not that.
