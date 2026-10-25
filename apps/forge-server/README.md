# Forge community server

Backend for Forge's leaderboards, blueprint gallery and cloud saves.

- Node ≥ 22, TypeScript, ESM. Uses only `node:http`, `node:crypto` and `node:fs/promises`, with no runtime dependencies.
- There are no accounts. Each browser makes up an anonymous device id (a UUID) and can pick a display name (sanitized, max 24 characters).
- Data is kept as plain JSON files in one directory. Writes are atomic (the file is written to a temp name, then renamed over the old one). It is designed for **one process on one small VM or container**.

The web client lives in `apps/forge/src/net/` (`api.ts`, `device.ts`, `sync.ts`, `blueprint.ts`). The UI lives in `apps/forge/src/ui/social/`.

## Run locally

Run these from the repo root. The root `package.json` deliberately has no shortcuts for this server.

```sh
pnpm install                                          # links the workspace (no new external deps)
pnpm --filter @signal-foundry/forge-server dev        # tsx watch, http://localhost:8787, data in apps/forge-server/data
pnpm --filter @signal-foundry/forge-server test       # vitest (ephemeral ports, temp data dirs)
pnpm --filter @signal-foundry/forge-server typecheck
pnpm --filter @signal-foundry/forge-server build      # tsc → dist/
pnpm --filter @signal-foundry/forge-server start      # node dist/main.js
```

Point the game at the server in either of these ways:

```sh
# at build/dev time
VITE_FORGE_API=http://localhost:8787 pnpm --filter @signal-foundry/forge dev
```

```js
// or at runtime, in the browser console (this overrides the env var)
localStorage.setItem("forge:api", "http://localhost:8787");
```

If neither is set, the game stays fully local. Every client call resolves to `{ ok:false, offline:true, reason:"no-server" }`, and the UI shows a friendly offline note.

## Environment variables

| Variable                                                        | Default                   | Meaning                                                                                                              |
| --------------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `PORT` / `HOST`                                                 | `8787` / `0.0.0.0`        | Listen address                                                                                                       |
| `FORGE_DATA_DIR`                                                | `./data`                  | Where the JSON files go (created if missing)                                                                         |
| `FORGE_CORS_ORIGINS`                                            | `*`                       | Comma-separated allowed origins, e.g. `https://forge.example.com,http://127.0.0.1:5180`                              |
| `FORGE_TRUST_PROXY`                                             | off                       | `1`: rate-limit by the first `X-Forwarded-For` hop. Only enable this behind a proxy you control                      |
| `FORGE_ORDERS`                                                  | (any)                     | Optional comma-separated allow-list of order ids, e.g. the ids in `apps/forge/src/game/hub.ts`                       |
| `FORGE_MAX_PARTS`                                               | `400`                     | Max total parts in a blueprint or score design                                                                       |
| `FORGE_MAX_CIRCUIT_BYTES`                                       | `200000`                  | Max size of a blueprint's `circuits` JSON                                                                            |
| `FORGE_MAX_SAVE_BYTES`                                          | `2000000`                 | Max size of a cloud save body                                                                                        |
| `FORGE_BLUEPRINTS_PER_DAY`                                      | `20`                      | Publishes allowed per device per rolling 24 h                                                                        |
| `FORGE_MAX_BLUEPRINTS` / `FORGE_MAX_SAVES` / `FORGE_MAX_ORDERS` | `20000` / `20000` / `500` | Hard caps that bound disk use (the server answers `507 storage_full`)                                                |
| `FORGE_READ_BURST` / `FORGE_READ_PER_SEC`                       | `120` / `4`               | Per-IP token bucket for GETs                                                                                         |
| `FORGE_WRITE_BURST` / `FORGE_WRITE_PER_SEC`                     | `30` / `0.5`              | Per-IP token bucket for POST/PUT/DELETE                                                                              |
| `FORGE_LOG`                                                     | off                       | `1`: log one line per request (method, route, status, ms). Device ids in paths are redacted and IPs are never logged |

Worst-case disk use with the defaults:

- Saves: 20k × 2 MB = 40 GB.
- Blueprints: 20k × 200 KB = 4 GB.

Lower `FORGE_MAX_SAVES` on a small disk.

## API

All bodies are JSON (`content-type: application/json` is required for writes). Errors look like `{ "error": "<code>", "message": "..." }` and use the matching HTTP status: 400, 403, 404, 405, 409, 413, 415, 429 (with `Retry-After`), or 507.

The optional header `X-Forge-Device: <device>` lets reads mark "you", "liked" and "mine". Device ids are **never** returned by the server.

| Method & path                   | Body / query                                                                           | Response                                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`               |                                                                                        | `{ ok, version, time, orders, blueprints, saves }` (not rate-limited)                                                      |
| `POST /api/scores`              | `{ device, name?, order, gatesPerLane, critical, lanes, design?: { root, circuits } }` | `{ improved, best, rank, total, percentile }`                                                                              |
| `GET /api/leaderboard/:order`   |                                                                                        | `{ order, total, top[≤50]: {rank,name,gatesPerLane,critical,lanes,score,at,you}, histograms: {score,gates,critical}, me }` |
| `POST /api/blueprints`          | `{ device, name?, title, description?, circuits, root, order? }`                       | `201 { id }`                                                                                                               |
| `GET /api/blueprints`           | `?order=&sort=new\|top&limit=1..100&offset=&mine=1`                                    | `{ total, sort, offset, items: BlueprintSummary[] }`                                                                       |
| `GET /api/blueprints/:id`       |                                                                                        | `BlueprintSummary & { circuits }`                                                                                          |
| `POST /api/blueprints/:id/like` | `{ device, like?: boolean }` (default `true`, idempotent)                              | `{ id, likes, liked }`                                                                                                     |
| `DELETE /api/blueprints/:id`    | header `X-Forge-Device` must be the publisher                                          | `{ deleted: true }`                                                                                                        |
| `PUT /api/saves/:device`        | any JSON object ≤ 2 MB; optional header `X-Forge-Base: <updatedAt>`                    | `{ updatedAt, bytes }`, or `409 { error:"conflict", updatedAt }`                                                           |
| `GET /api/saves/:device`        |                                                                                        | `{ updatedAt, bytes, data }`, or `404 no_save`                                                                             |
| `DELETE /api/saves/:device`     |                                                                                        | `{ deleted }`                                                                                                              |

### Scores

- `score = max(1, gatesPerLane) × (critical + 1)`. Lower is better. This is the same formula as `designScore` in the game.
- The server keeps **only the best entry per (device, order)**. Ties keep the older entry.
- Ranking sorts by score, then gates, then delay, then time.
- `rank` uses competition ranking: equal scores share a rank.
- `percentile` is the percentage of _other_ players with a strictly worse score. 100 means you are best or alone.
- Sending a different `name` with a score renames you on every board.

### Histograms

Each histogram is `{ min, max, bins: [{lo, hi, count}], overflow }`. It has up to 20 integer bins.

With 20 or more entries, the range is clipped at the 95th percentile so one terrible design doesn't squash the chart. In that case `overflow: true` and the last bin also counts everything above it.

### Blueprints

`circuits` is the game's `Record<string, Circuit>`. The server checks:

- 1–64 circuits.
- Each circuit has `id` (matching its key), `name`, `parts[]` and `wires[]`.
- Each part has `id`, `kind`, `x` and `y`.
- Each wire has `from` and `to` pin refs.
- Every `kind:"chip"` part's `props.circuit` must be included.
- At most 400 parts in total, at most 1,600 wires, and ≤ 200 KB of JSON.
- `root` must be one of the circuit ids.

`stats = { circuits, parts, wires, chips }`.

Titles are cleaned and capped at 60 characters, descriptions at 400 (multi-line).

### Cloud saves

The client (`src/net/sync.ts`) uploads `{ app:"forge", v:1, at, keys: { "forge:…": "<raw localStorage string>" } }`. That covers every `forge:` key except `forge:device`, `forge:api` and the client's own `forge:sync:*` metadata.

The server treats the body as an opaque JSON object.

`updatedAt` always increases. With `X-Forge-Base` the write only succeeds if the stored version still equals the base (`0` means "I expect no save"). This stops a stale browser that shares the same sync code from overwriting newer progress.

## Data layout

```
$FORGE_DATA_DIR/
  scores/<order>.json           { "<deviceHash>": {name,gatesPerLane,critical,lanes,score,at,hasDesign} }
  designs/<order>/<hash>.json   optional {root,circuits} attached to a personal best
  blueprints/<id>.json          full record incl. circuits and owner hash
  likes/<id>.json               ["<deviceHash>", ...]
  saves/<deviceHash>.json       {"updatedAt":…,"bytes":…,"data":{…}}
  tmp/                          in-flight writes (cleared on start)
```

The server reads everything except saves and blueprint circuits into memory at start. Writes to the same file are serialized, and each one is atomic (temp file plus `rename`).

**Backups:** copy or `rsync` the directory. Each file is always complete.

**Moderation:** delete `blueprints/<id>.json` and restart, or have the publisher use `DELETE`.

## Deployment (single small VM or container)

1. Build the JS with `pnpm --filter @signal-foundry/forge-server build`.
2. Build and run the image:

   ```sh
   docker build -t forge-server apps/forge-server
   docker run -d --restart unless-stopped -p 127.0.0.1:8787:8787 -v forge-data:/data \
     -e FORGE_CORS_ORIGINS=https://forge.example.com -e FORGE_TRUST_PROXY=1 forge-server
   ```

   The Dockerfile copies the prebuilt `dist/`. That works because there are no runtime dependencies. The container runs as the `node` user, keeps its data in the `/data` volume, and has a `HEALTHCHECK` against `/api/health`.

   Without Docker, you can instead copy `dist/` and `package.json` to the VM and run `node dist/main.js` under systemd, with `FORGE_DATA_DIR` on persistent disk.

3. Put **TLS** in front with Caddy, nginx or a cloud load balancer. The device id travels in request bodies and in the save URL, so plain HTTP must not be used in production.

   Make sure the proxy:
   - Does not log full request paths for `/api/saves/*` (or redacts them).
   - Allows bodies of at least 2 MB on `/api/saves/*`.

   Caddy example: `forge-api.example.com { reverse_proxy 127.0.0.1:8787 }`.

4. Set `FORGE_CORS_ORIGINS` to the game's origin(s).
5. Run **one instance**. The rate limiter and indexes live in memory, and the file store expects a single writer.

The server shuts down cleanly on SIGTERM (it flushes pending writes). It also sets `requestTimeout` to 30 s and `headersTimeout` to 10 s against slowloris-style attacks.

## Security & privacy notes

- **No personal data is required.** The only identity is a random device id generated in the browser. Display names are optional and public.
- **The device id is a bearer secret** for that browser's cloud save. Anyone holding it can read or overwrite the save. Because of that:
  - It is never returned by the API. Leaderboards and the gallery show only names.
  - It is stored on disk only as a SHA-256 hash (filenames and indexes alike); ids are high-entropy, so the hash cannot be brute-forced back.
  - It is never put in a query string. The `:device` path segment is redacted from our logs.
  - The id must be 32–64 characters of `[A-Za-z0-9_-]`. The client uses `crypto.randomUUID()`, which gives 122 random bits.
  - The UI calls it a "sync code" and warns players to keep it secret.
- Rate limiting is a per-IP token bucket, with separate buckets for reads and writes. The bucket map has a size cap.
- Every input is validated and capped:
  - Request body sizes are limited before parsing.
  - Integers are range-checked.
  - Order and blueprint ids are restricted to safe characters, so they can't be used for path traversal.
  - Text is NFKC-normalized, with control, bidi-override and zero-width characters and `<`/`>` removed.
- Writes require `application/json`, so cross-site writes from a browser need a CORS preflight. No cookies are used (`credentials: "omit"`).
- Every response carries `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`.
- **Deletion:** players can delete their own blueprints and their cloud save (`DELETE /api/saves/:device`). Scores are not deletable through the API; an operator can edit `scores/<order>.json`.

## Limitations

- **Scores are self-reported.** The server cannot simulate circuits, so `gatesPerLane` and `critical` are trusted. The optional `design` is stored under `designs/` so you can audit suspicious top entries offline, for example by re-running them with the game's simulator. Cheaters can still post fake numbers. A determined attacker can also mint many device ids, which is limited only by the per-IP rate limits.
- **One process only.** There is no clustering. The memory indexes grow with the number of blueprints and scores, which is fine for tens of thousands.
- **Last-writer conflicts:** cloud saves use optimistic concurrency per sync code. Merging two diverged saves is up to the player, who chooses which copy to keep.
- **No moderation UI or reporting endpoint** yet. Blueprint titles and descriptions are sanitized but not filtered for content.
- **IPv6:** rate limiting keys on the full address. Clients that rotate within a /64 get separate buckets.

## Classrooms

The same API serves classes and assignments. Run `pnpm --filter @signal-foundry/forge-server build` before deployment: it includes the pure classroom simulator grader in `dist/classroom-grade.mjs`, so the production Docker image checks submissions itself. `/api/health` reports `grading`. `FORGE_GRADER=off` is an explicit development fallback: scores supplied by the browser are marked **unverified** and should not be used as authoritative grades.

A teacher creates `/api/classes`; the response supplies a secret `ownerToken` once. Store it securely and send it as `X-Forge-Owner`, never in a URL. Teacher class, assignment, submission and CSV routes require this token. Students identify their device, choose a display name and submit their actual circuit; the server reruns the truth-table tests. This is a lightweight anonymous classroom workflow, not institution SSO. Treat teacher tokens and submitted student work as private. Device identity is lost when browser storage is cleared. Configure HTTPS and allowed CORS origins for deployment.

Classroom-generated assignments target combinational circuits. Up to 8 input bits receive exhaustive tests; wider inputs receive a deterministic sample, not a proof of equivalence. Sequential tests and weighted/hidden tests use the separate `apps/forge-grader` CLI/Gradescope contract. Classroom “hide results” delays the displayed submission score; its preview test vectors remain public to students. Exported CSV neutralizes spreadsheet formula prefixes.
