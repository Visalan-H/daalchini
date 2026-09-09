import { Router } from "express";
import { machines } from "../db.ts";
import { machineUrl } from "../env.ts";
import { getInventory } from "../inventory.ts";

export const machinesRouter: Router = Router();

/** The directory. One row per machine, newest stock counts included. */
machinesRouter.get("/", async (_req, res) => {
  const known = await machines().find().sort({ order: -1 }).toArray();

  const rows = await Promise.all(
    known.map(async (m) => {
      const inv = await getInventory(m._id);
      return {
        machineId: m._id,
        floor: m.floor,
        label: m.label,
        order: m.order,
        name: m.name ?? null,
        url: machineUrl(m._id),
        ok: inv.ok,
        fetchedAt: inv.fetchedAt,
        inStock: inv.items.filter((i) => i.count > 0).length,
        total: inv.items.length,
      };
    }),
  );

  res.json(rows);
});

machinesRouter.get("/:machineId/items", async (req, res) => {
  const machineId = Number(req.params.machineId);
  if (!Number.isInteger(machineId)) {
    res.status(400).json({ error: "machineId must be a number" });
    return;
  }

  const machine = await machines().findOne({ _id: machineId });
  if (!machine) {
    res.status(404).json({ error: `machine ${machineId} is not in the directory` });
    return;
  }

  const inv = await getInventory(machineId);
  res.json({
    machineId,
    floor: machine.floor,
    label: machine.label,
    url: machineUrl(machineId),
    ok: inv.ok,
    fetchedAt: inv.fetchedAt,
    items: inv.items,
  });
});
