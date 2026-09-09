# Daalchini floors

Four Daalchini vending machines sit on different floors of this building and
each one has its own QR sticker. This puts them behind one URL.

Pick a floor, and Daalchini's own page for that machine opens inside the app.

## Why it embeds their page

Their web app sends no `X-Frame-Options` and no `frame-ancestors` policy, so
framing it is allowed. Framing beats rebuilding because buying involves payment,
and that should stay on their side.

One rough edge you cannot avoid: Daalchini opens on a phone-number login wall
with a Skip link in the corner. That happens on their site too, not only in the
frame. The app says so above the embed.

## Running it

```sh
bun install
bun run dev
```

Vite listens on the LAN, so the address it prints under Network opens on a phone
on the same wifi.

## Deploying

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FVisalan-H%2Fdaalchini)

The button imports the repo and deploys it. `vercel.json` already points the
build at the `web` workspace (`bun run build` → `web/dist`), so there is nothing
to configure. It serves over HTTPS, which the embedded machine page needs.

## Floors

Daalchini names these machines "Vm 1" through "Vm 4", which says nothing about
where they are. The mapping in `web/src/machines.ts` is the only record of it.

| Machine | Floor |
| --- | --- |
| 6941 | GF |
| 6942 | 1F |
| 6943 | 2F |
| 6940 | 4F |

3F has no machine. The list shows that as its own row rather than skipping it.

To add a machine, scan its QR, copy `machineId` out of the URL, add a row to
`MACHINES`.

## Theme

Colours, radii and type come from [idlee.visalan.me](https://idlee.visalan.me),
so the two sit next to each other without clashing. The toggle in the corner
cross-fades between light and dark.
