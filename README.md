# Daalchini floor directory

Four Daalchini vending machines sit on different floors of the building and each
one has its own QR sticker. This puts them behind one URL, adds search across
all of them, and frames the real Daalchini page when you actually want to buy.

## Why it is built this way

Daalchini's web app sends no `X-Frame-Options` and no `frame-ancestors`, so we
can embed it. We do, because the buy flow involves payment and that should stay
theirs. What a frame cannot do is answer "which floor has a samosa right now",
so the server reads their consumer API directly and serves the cross-machine
search itself.

Their API needs a bearer token, but `POST /auth/user/guest/login` hands one out
with no credentials, which is exactly what their own frontend does for every
anonymous visitor. The guest JWT carries no `exp` claim, so the server mints one
token, keeps it in Mongo, and re-logs in only on a 401.

This is an undocumented internal API. Treat the endpoints as something that can
change without warning, keep the cache TTL sane, and stay at building scale.

## Layout

```
server/   Bun + Express + MongoDB. Talks to Daalchini, caches, serves /api.
web/      React + Vite. Floor stack, item search, iframe pane.
standalone/  The zero-backend version. Static HTML, links out, no search.
```

## Running it

You need Bun and a MongoDB you can reach. There is no local `mongod` on this
machine, so either install one or point `MONGO_URL` at a free Atlas cluster.

```sh
bun install
cp .env.example .env      # then set MONGO_URL if you are not on localhost
bun run seed              # writes the four machines and their floors
bun run dev               # api on :8787, web on :5173
```

`bun run dev` runs both workspaces. `bun run dev:server` and `bun run dev:web`
run them one at a time.

## API

| Route | What it does |
| --- | --- |
| `GET /api/machines` | The directory, with stocked-slot counts and read age |
| `GET /api/machines/:id/items` | One machine's normalized inventory |
| `GET /api/items?q=&inStock=` | Search across every machine, grouped by item |
| `GET /api/health` | Liveness |

Every response carries `fetchedAt` and `ok`. A failed upstream read keeps the
last good items but flips `ok` to false, so the UI can say "machine unreachable"
instead of showing yesterday's stock as current.

## Floors

Upstream names the machines "Vm 1" through "Vm 4", which says nothing about
where they are. The mapping in `server/src/seed.ts` is the only source of truth:

| Machine | Floor |
| --- | --- |
| 6941 | GF |
| 6942 | 1F |
| 6943 | 2F |
| 6940 | 4F |

3F has no machine. The UI draws it as an explicit gap in the stack, because
"is there one on 3?" is a question worth answering.

## Adding a machine

Scan its QR, take `machineId` out of the URL, add a row to `FLOORS` in
`server/src/seed.ts`, re-run `bun run seed`. Nothing else needs to change.
