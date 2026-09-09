import { randomUUID } from "node:crypto";
import { tokens } from "./db.ts";
import { IMAGE_BASE, UPSTREAM } from "./env.ts";
import type { Item, UpstreamItem } from "./types.ts";

/**
 * Client for Daalchini's consumer API.
 *
 * There is no public documentation and no API key. Their web app signs every
 * anonymous visitor in as a guest and we do the same. The guest JWT carries no
 * `exp` claim, so we mint one, keep it in Mongo forever, and only re-login when
 * upstream answers 401. Minting a token per request would create a user row
 * upstream every time.
 */

function headers(jwt: string, deviceId: string): Record<string, string> {
  return {
    Authorization: `Bearer ${jwt}`,
    "x-app-platform": "web",
    "x-app-version": "v1.0.1",
    "x-device-id": deviceId,
  };
}

async function login(): Promise<{ jwt: string; deviceId: string }> {
  const deviceId = randomUUID();
  const res = await fetch(`${UPSTREAM}/auth/user/guest/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-app-platform": "web",
      "x-app-version": "v1.0.1",
      "x-device-id": deviceId,
    },
    body: JSON.stringify({ request: { clientId: null } }),
  });
  if (!res.ok) throw new Error(`guest login failed with ${res.status}`);

  const body = (await res.json()) as { response?: { jwt?: string } };
  const jwt = body.response?.jwt;
  if (!jwt) throw new Error("guest login returned no jwt");

  await tokens().updateOne(
    { _id: "guest" },
    { $set: { jwt, deviceId, issuedAt: new Date() } },
    { upsert: true },
  );
  return { jwt, deviceId };
}

async function credentials(): Promise<{ jwt: string; deviceId: string }> {
  const doc = await tokens().findOne({ _id: "guest" });
  if (doc) return { jwt: doc.jwt, deviceId: doc.deviceId };
  return login();
}

function normalize(raw: UpstreamItem): Item {
  return {
    slotId: raw.slot_id,
    mvId: raw.mv_id,
    name: raw.mv_name.trim(),
    price: raw.offer_price ?? raw.mrp,
    mrp: raw.mrp,
    // An inactive slot is empty even when it still reports a count.
    count: raw.active ? raw.active_count : 0,
    image: raw.image_path ? IMAGE_BASE + encodeURI(raw.image_path) : null,
  };
}

export interface FetchResult {
  items: Item[];
  name: string | null;
  address: string | null;
}

/** Read one machine's live stock. Retries once with a fresh token on 401. */
export async function fetchInventory(machineId: number): Promise<FetchResult> {
  let creds = await credentials();

  const call = () => {
    const url = new URL(`${UPSTREAM}/consumerbe/api/v2/outlet/${machineId}/items`);
    url.searchParams.set("sort_by", "slot");
    url.searchParams.set("sort_order", "asc");
    url.searchParams.set("exclude_inactive", "false");
    return fetch(url, { headers: headers(creds.jwt, creds.deviceId) });
  };

  let res = await call();
  if (res.status === 401) {
    creds = await login();
    res = await call();
  }
  if (!res.ok) throw new Error(`machine ${machineId} returned ${res.status}`);

  const body = (await res.json()) as { data?: UpstreamItem[] };
  return {
    items: (body.data ?? []).map(normalize),
    // Upstream puts the machine's own name and address in response headers.
    name: res.headers.get("name"),
    address: res.headers.get("address"),
  };
}
