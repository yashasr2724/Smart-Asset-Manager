import { Router } from "express";
import { db } from "@workspace/db";
import { sectionsTable, roomsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

async function getSectionWithRooms(sec: typeof sectionsTable.$inferSelect) {
  const room = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.id, sec.roomId))
    .then((r) => r[0]);
  const labRoom = sec.labRoomId
    ? await db
        .select()
        .from(roomsTable)
        .where(eq(roomsTable.id, sec.labRoomId))
        .then((r) => r[0])
    : null;
  return {
    id: String(sec.id),
    semester: sec.semester,
    section: sec.sectionLabel,
    roomId: String(sec.roomId),
    roomName: room?.name ?? "",
    labRoomId: sec.labRoomId ? String(sec.labRoomId) : undefined,
    labRoomName: labRoom?.name,
  };
}

router.get("/sections", async (_req, res) => {
  const sections = await db.select().from(sectionsTable).orderBy(sectionsTable.id);
  res.json(await Promise.all(sections.map(getSectionWithRooms)));
});

router.post("/sections", async (req, res) => {
  const { semester, section, roomId } = req.body as {
    semester: string;
    section: string;
    roomId: string;
  };
  if (!semester || !section || !roomId) {
    res.status(400).json({ error: "semester, section, and roomId are required" });
    return;
  }

  const existing = await db
    .select()
    .from(sectionsTable)
    .where(eq(sectionsTable.semester, semester));
  const dup = existing.find((s) => s.sectionLabel === section);
  if (dup) {
    res.status(409).json({ error: `Section ${section} for Semester ${semester} already exists` });
    return;
  }

  const [sec] = await db
    .insert(sectionsTable)
    .values({ semester, sectionLabel: section, roomId: parseInt(roomId) })
    .returning();
  res.json(await getSectionWithRooms(sec));
});

router.put("/sections/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { labRoomId } = req.body as { labRoomId?: string | null };
  const [sec] = await db
    .update(sectionsTable)
    .set({ labRoomId: labRoomId ? parseInt(labRoomId) : null })
    .where(eq(sectionsTable.id, id))
    .returning();
  if (!sec) { res.status(404).json({ error: "Section not found" }); return; }
  res.json(await getSectionWithRooms(sec));
});

router.delete("/sections/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(sectionsTable).where(eq(sectionsTable.id, id));
  res.json({ ok: true });
});

export default router;
