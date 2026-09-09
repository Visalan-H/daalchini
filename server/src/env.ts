export const PORT = Number(process.env.PORT ?? 8787);
export const MONGO_URL = process.env.MONGO_URL ?? "mongodb://127.0.0.1:27017";
export const MONGO_DB = process.env.MONGO_DB ?? "daalchini";
export const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS ?? 60_000);
export const UPSTREAM = process.env.DAALCHINI_API ?? "https://api-prod.daalchini.co.in";

/** Where product photos live. Confirmed against a real image_path. */
export const IMAGE_BASE = "https://daalchini.s3.ap-south-1.amazonaws.com/dcprod/";

/** The page a QR sticker points at. We frame this for the buy flow. */
export function machineUrl(machineId: number): string {
  return `https://webapp.daalchini.co.in/items?machineId=${machineId}&value=null&showItems=true`;
}
