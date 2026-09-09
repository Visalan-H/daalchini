import { Router } from "express";
import { machines } from "../db.ts";
import { machineUrl } from "../env.ts";
import { getAllInventory } from "../inventory.ts";

export const itemsRouter: Router = Router();

interface Placement {
  machineId: number;
  floor: string;
  label: string;
  url: string;
  /** One product often fills several slots in the same machine. */
  slots: number[];
  price: number;
  mrp: number;
  count: number;
  fetchedAt: Date;
  stale: boolean;
}

/**
 * Search across every machine at once. This is the reason the app exists: you
 * want to know where a samosa is, not what is in machine 6941.
 *
 * Results group by item name, then by machine, so one row answers "where can I
 * get this and how many are left".
 */
itemsRouter.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim().toLowerCase();
  const inStockOnly = req.query.inStock === "true";

  const known = await machines().find().toArray();
  const byId = new Map(known.map((m) => [m._id, m]));
  const snapshots = await getAllInventory();

  const grouped = new Map<string, { name: string; image: string | null; byMachine: Map<number, Placement> }>();

  for (const snap of snapshots) {
    const machine = byId.get(snap._id);
    if (!machine) continue;

    for (const item of snap.items) {
      if (q && !item.name.toLowerCase().includes(q)) continue;

      const key = item.name.toLowerCase();
      let group = grouped.get(key);
      if (!group) {
        group = { name: item.name, image: item.image, byMachine: new Map() };
        grouped.set(key, group);
      }
      if (!group.image) group.image = item.image;

      const existing = group.byMachine.get(snap._id);
      if (existing) {
        existing.slots.push(item.slotId);
        existing.count += item.count;
        existing.price = Math.min(existing.price, item.price);
        continue;
      }

      group.byMachine.set(snap._id, {
        machineId: snap._id,
        floor: machine.floor,
        label: machine.label,
        url: machineUrl(snap._id),
        slots: [item.slotId],
        price: item.price,
        mrp: item.mrp,
        count: item.count,
        fetchedAt: snap.fetchedAt,
        stale: !snap.ok,
      });
    }
  }

  const results = [...grouped.values()]
    .map((group) => {
      const places = [...group.byMachine.values()]
        .filter((place) => !inStockOnly || place.count > 0)
        .sort(byStockThenFloor(byId));

      return {
        name: group.name,
        image: group.image,
        places,
        totalCount: places.reduce((sum, place) => sum + place.count, 0),
        cheapest: places.length > 0 ? Math.min(...places.map((p) => p.price)) : 0,
      };
    })
    .filter((group) => group.places.length > 0)
    // Anything in stock somewhere outranks anything that is out everywhere.
    .sort((a, b) => {
      if ((a.totalCount > 0) !== (b.totalCount > 0)) return a.totalCount > 0 ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

  res.json(results);
});

function byStockThenFloor(byId: Map<number, { order: number }>) {
  return (a: Placement, b: Placement): number => {
    if ((a.count > 0) !== (b.count > 0)) return a.count > 0 ? -1 : 1;
    return (byId.get(b.machineId)?.order ?? 0) - (byId.get(a.machineId)?.order ?? 0);
  };
}
