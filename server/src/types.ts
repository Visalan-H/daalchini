/** A machine we know about, with the floor a human would name. */
export interface MachineDoc {
  _id: number;
  floor: string;
  label: string;
  /** Sort key. Higher is physically higher in the building. */
  order: number;
  /** Upstream's own name for the machine, filled in on first sync. */
  name?: string;
  address?: string;
}

export interface Item {
  slotId: number;
  mvId: number;
  name: string;
  /** What you actually pay. */
  price: number;
  mrp: number;
  count: number;
  image: string | null;
}

/** One cached inventory read. One doc per machine, overwritten on refresh. */
export interface InventoryDoc {
  _id: number;
  /** When these items were last read successfully. This is the age users see. */
  fetchedAt: Date;
  /** When we last tried, successful or not. Retries are gated on this so a
   *  machine that is down does not get hammered once per request. */
  checkedAt: Date;
  ok: boolean;
  error?: string;
  items: Item[];
}

export interface TokenDoc {
  _id: "guest";
  jwt: string;
  deviceId: string;
  issuedAt: Date;
}

/** The shape upstream returns. Only the fields we read. */
export interface UpstreamItem {
  slot_id: number;
  mv_id: number;
  mv_name: string;
  active: boolean;
  active_count: number;
  mrp: number;
  offer_price: number;
  image_path: string | null;
}
