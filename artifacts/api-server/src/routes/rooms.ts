import { Router } from "express";
import { db } from "@workspace/db";
import { roomsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/rooms", async (req, res) => {
  const rooms = await db.select().from(roomsTable).orderBy(roomsTable.id);
  res.json(rooms.map((r) => ({ id: String(r.id), name: r.name, type: r.type })));
});

router.post("/rooms", async (req, res) => {
  const { name, type } = req.body as { name: string; type: string };
  if (!name || !type) {
    res.status(400).json({ error: "name and type are required" });
    return;
  }
  try {
    const [room] = await db
      .insert(roomsTable)
      .values({ name, type })
      .returning();
    res.json({ id: String(room.id), name: room.name, type: room.type });
  } catch {
    res.status(409).json({ error: "A room with this name already exists" });
  }
});

router.put("/rooms/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, type } = req.body as { name: string; type: string };
  if (!name || !type) {
    res.status(400).json({ error: "name and type are required" });
    return;
  }
  try {
    const [room] = await db
      .update(roomsTable)
      .set({ name, type })
      .where(eq(roomsTable.id, id))
      .returning();
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ id: String(room.id), name: room.name, type: room.type });
  } catch {
    res.status(409).json({ error: "A room with this name already exists" });
  }
});

router.delete("/rooms/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(roomsTable).where(eq(roomsTable.id, id));
  res.json({ ok: true });
});

export default router;
