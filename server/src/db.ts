import { MongoClient, type Collection, type Db } from "mongodb";
import { MONGO_DB, MONGO_URL } from "./env.ts";
import type { InventoryDoc, MachineDoc, TokenDoc } from "./types.ts";

let db: Db | null = null;

export async function connect(): Promise<Db> {
  if (db) return db;
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  db = client.db(MONGO_DB);

  await db.collection("machines").createIndex({ order: 1 });
  // Text search over item names, so /api/items?q= does not scan in memory.
  await db.collection("inventory").createIndex({ "items.name": "text" });

  return db;
}

function require_(): Db {
  if (!db) throw new Error("connect() has not run yet");
  return db;
}

export const machines = (): Collection<MachineDoc> => require_().collection<MachineDoc>("machines");
export const inventory = (): Collection<InventoryDoc> => require_().collection<InventoryDoc>("inventory");
export const tokens = (): Collection<TokenDoc> => require_().collection<TokenDoc>("tokens");
