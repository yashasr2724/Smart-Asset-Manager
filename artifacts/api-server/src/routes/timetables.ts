import { Router } from "express";
import { db } from "@workspace/db";
import { timetablesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/timetables", async (req, res) => {
  const { sectionId } = req.query as { sectionId?: string };
  const query = db.select().from(timetablesTable);
  const rows = sectionId
    ? await query.where(eq(timetablesTable.sectionId, parseInt(sectionId)))
    : await query;

  res.json(
    rows.map((r) => ({
      sectionId: String(r.sectionId),
      semester: r.semester,
      section: r.sectionLabel,
      grid: r.grid,
    }))
  );
});

router.post("/timetables", async (req, res) => {
  const entries = req.body as Array<{
    sectionId: string;
    semester: string;
    section: string;
    grid: Record<string, Record<string, unknown>>;
  }>;

  if (!Array.isArray(entries) || entries.length === 0) {
    res.status(400).json({ error: "Array of timetable entries required" });
    return;
  }

  for (const entry of entries) {
    const sectionIdNum = parseInt(entry.sectionId);
    await db
      .delete(timetablesTable)
      .where(eq(timetablesTable.sectionId, sectionIdNum));
    await db.insert(timetablesTable).values({
      sectionId: sectionIdNum,
      semester: entry.semester,
      sectionLabel: entry.section,
      grid: entry.grid,
    });
  }

  const saved = await db.select().from(timetablesTable);
  res.json(
    saved.map((r) => ({
      sectionId: String(r.sectionId),
      semester: r.semester,
      section: r.sectionLabel,
      grid: r.grid,
    }))
  );
});

export default router;
