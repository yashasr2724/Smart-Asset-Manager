import { Router } from "express";
import { db } from "@workspace/db";
import {
  facultyTable,
  facultySubjectsTable,
} from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

async function getFacultyWithSubjects(fac: typeof facultyTable.$inferSelect) {
  const links = await db
    .select()
    .from(facultySubjectsTable)
    .where(eq(facultySubjectsTable.facultyId, fac.id));
  return {
    id: String(fac.id),
    facultyId: fac.facultyId,
    name: fac.name,
    subjectIds: links.map((l) => String(l.subjectId)),
  };
}

router.get("/faculty", async (_req, res) => {
  const faculty = await db.select().from(facultyTable).orderBy(facultyTable.id);
  res.json(await Promise.all(faculty.map(getFacultyWithSubjects)));
});

router.post("/faculty", async (req, res) => {
  const { facultyId, name } = req.body as { facultyId: string; name: string };
  if (!facultyId || !name) {
    res.status(400).json({ error: "facultyId and name are required" });
    return;
  }
  try {
    const [fac] = await db
      .insert(facultyTable)
      .values({ facultyId, name })
      .returning();
    res.json(await getFacultyWithSubjects(fac));
  } catch {
    res.status(409).json({ error: "Faculty ID already exists" });
  }
});

router.put("/faculty/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { facultyId, name } = req.body as { facultyId: string; name: string };
  if (!facultyId || !name) {
    res.status(400).json({ error: "facultyId and name are required" });
    return;
  }
  try {
    const [fac] = await db
      .update(facultyTable)
      .set({ facultyId, name })
      .where(eq(facultyTable.id, id))
      .returning();
    if (!fac) { res.status(404).json({ error: "Faculty not found" }); return; }
    res.json(await getFacultyWithSubjects(fac));
  } catch {
    res.status(409).json({ error: "Faculty ID already exists" });
  }
});

router.delete("/faculty/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(facultyTable).where(eq(facultyTable.id, id));
  res.json({ ok: true });
});

router.post("/faculty/:id/subjects", async (req, res) => {
  const facultyId = parseInt(req.params.id);
  const { subjectId } = req.body as { subjectId: string };
  if (!subjectId) { res.status(400).json({ error: "subjectId required" }); return; }
  try {
    await db
      .insert(facultySubjectsTable)
      .values({ facultyId, subjectId: parseInt(subjectId) })
      .onConflictDoNothing();
    const fac = await db
      .select()
      .from(facultyTable)
      .where(eq(facultyTable.id, facultyId))
      .then((r) => r[0]);
    if (!fac) { res.status(404).json({ error: "Faculty not found" }); return; }
    res.json(await getFacultyWithSubjects(fac));
  } catch {
    res.status(400).json({ error: "Failed to assign subject" });
  }
});

router.delete("/faculty/:id/subjects/:subjectId", async (req, res) => {
  const facultyId = parseInt(req.params.id);
  const subjectId = parseInt(req.params.subjectId);
  await db
    .delete(facultySubjectsTable)
    .where(
      and(
        eq(facultySubjectsTable.facultyId, facultyId),
        eq(facultySubjectsTable.subjectId, subjectId)
      )
    );
  const fac = await db
    .select()
    .from(facultyTable)
    .where(eq(facultyTable.id, facultyId))
    .then((r) => r[0]);
  if (!fac) { res.status(404).json({ error: "Faculty not found" }); return; }
  res.json(await getFacultyWithSubjects(fac));
});

export default router;
