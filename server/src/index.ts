import express from "express";
import { connect } from "./db.ts";
import { PORT } from "./env.ts";
import { itemsRouter } from "./routes/items.ts";
import { machinesRouter } from "./routes/machines.ts";

const app = express();
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, at: new Date().toISOString() });
});

app.use("/api/machines", machinesRouter);
app.use("/api/items", itemsRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err instanceof Error ? err.message : "unknown error" });
});

await connect();
app.listen(PORT, () => {
  console.log(`api listening on http://localhost:${PORT}`);
});
