import { fetchInventory } from "./daalchini.ts";
import { inventory, machines } from "./db.ts";
import { CACHE_TTL_MS } from "./env.ts";
import type { InventoryDoc } from "./types.ts";

/**
 * Mongo is the cache. A read older than CACHE_TTL_MS triggers a refetch, and
 * concurrent readers of the same machine share one in-flight request so a busy
 * lunch hour does not turn into a burst upstream.
 */
const inFlight = new Map<number, Promise<InventoryDoc>>();

const EPOCH = new Date(0);

function isStale(doc: InventoryDoc | null): boolean {
  if (!doc?.checkedAt) return true;
  return Date.now() - doc.checkedAt.getTime() > CACHE_TTL_MS;
}

async function refresh(machineId: number): Promise<InventoryDoc> {
  const now = new Date();
  let doc: InventoryDoc;

  try {
    const result = await fetchInventory(machineId);
    doc = { _id: machineId, fetchedAt: now, checkedAt: now, ok: true, items: result.items };

    if (result.name || result.address) {
      await machines().updateOne(
        { _id: machineId },
        { $set: { ...(result.name && { name: result.name }), ...(result.address && { address: result.address }) } },
      );
    }
  } catch (err) {
    // Keep the last good items so the UI can still show something, but flip ok
    // to false and leave fetchedAt at the real age. checkedAt moves so the next
    // request serves this from cache instead of retrying a machine that is down.
    const previous = await inventory().findOne({ _id: machineId });
    doc = {
      _id: machineId,
      fetchedAt: previous?.fetchedAt ?? EPOCH,
      checkedAt: now,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      items: previous?.items ?? [],
    };
  }

  await inventory().replaceOne({ _id: machineId }, doc, { upsert: true });
  return doc;
}

/** Cached read. Returns whatever we have rather than throwing. */
export async function getInventory(machineId: number): Promise<InventoryDoc> {
  const cached = await inventory().findOne({ _id: machineId });
  if (cached && !isStale(cached)) return cached;

  const existing = inFlight.get(machineId);
  if (existing) return existing;

  const job = refresh(machineId).finally(() => inFlight.delete(machineId));
  inFlight.set(machineId, job);
  return job;
}

export async function getAllInventory(): Promise<InventoryDoc[]> {
  const known = await machines().find().sort({ order: -1 }).toArray();
  return Promise.all(known.map((m) => getInventory(m._id)));
}
