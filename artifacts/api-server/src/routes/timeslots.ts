import { Router } from "express";
import { db } from "@workspace/db";
import { timeslotsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/timeslots", async (_req, res) => {
  const slots = await db.select().from(timeslotsTable).orderBy(timeslotsTable.id);
  res.json(
    slots.map((s) => ({
      id: String(s.id),
      startTime: s.startTime,
      endTime: s.endTime,
      slotType: s.slotType,
    }))
  );
});

router.post("/timeslots", async (req, res) => {
  const { startTime, endTime, slotType } = req.body as {
    startTime: string;
    endTime: string;
    slotType: string;
  };
  if (!startTime || !endTime || !slotType) {
    res.status(400).json({ error: "startTime, endTime, slotType required" });
    return;
  }
  const [slot] = await db
    .insert(timeslotsTable)
    .values({ startTime, endTime, slotType })
    .returning();
  res.json({
    id: String(slot.id),
    startTime: slot.startTime,
    endTime: slot.endTime,
    slotType: slot.slotType,
  });
});

router.delete("/timeslots/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(timeslotsTable).where(eq(timeslotsTable.id, id));
  res.json({ ok: true });
});

export default router;
