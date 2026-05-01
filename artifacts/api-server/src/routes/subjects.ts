import { Router } from "express";
import { db } from "@workspace/db";
import {
  subjectsTable,
  facultySubjectsTable,
  facultyTable,
} from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

async function getSubjectWithFaculty(subj: typeof subjectsTable.$inferSelect) {
  const links = await db
    .select()
    .from(facultySubjectsTable)
    .where(eq(facultySubjectsTable.subjectId, subj.id));
  return {
    id: String(subj.id),
    semester: subj.semester,
    code: subj.code,
    name: subj.name,
    subjectType: subj.subjectType as "Class" | "Lab",
    labType: (subj.labType ?? undefined) as "Core Lab" | "IPCC Lab" | undefined,
    sessionsPerWeek: subj.sessionsPerWeek ?? 4,
    isLab: subj.subjectType === "Lab",
    facultyIds: links.map((l) => String(l.facultyId)),
  };
}

router.get("/subjects", async (_req, res) => {
  const subjects = await db.select().from(subjectsTable).orderBy(subjectsTable.id);
  res.json(await Promise.all(subjects.map(getSubjectWithFaculty)));
});

router.post("/subjects", async (req, res) => {
  const { semester, code, name, isLab, labType, sessionsPerWeek } = req.body as {
    semester: string;
    code: string;
    name: string;
    isLab?: boolean;
    labType?: string;
    sessionsPerWeek?: number;
  };
  if (!semester || !code || !name) {
    res.status(400).json({ error: "semester, code, name required" });
    return;
  }
  const subjectType = isLab ? "Lab" : "Class";
  try {
    const [subj] = await db
      .insert(subjectsTable)
      .values({ semester, code, name, subjectType, labType: labType ?? null, sessionsPerWeek: sessionsPerWeek ?? 4 })
      .returning();
    res.json(await getSubjectWithFaculty(subj));
  } catch {
    res.status(409).json({ error: "Subject code already exists" });
  }
});

router.put("/subjects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { semester, code, name, isLab, labType, sessionsPerWeek } = req.body as {
    semester: string;
    code: string;
    name: string;
    isLab?: boolean;
    labType?: string;
    sessionsPerWeek?: number;
  };
  const subjectType = isLab ? "Lab" : "Class";
  try {
    const [subj] = await db
      .update(subjectsTable)
      .set({ semester, code, name, subjectType, labType: labType ?? null, sessionsPerWeek: sessionsPerWeek ?? 4 })
      .where(eq(subjectsTable.id, id))
      .returning();
    if (!subj) { res.status(404).json({ error: "Subject not found" }); return; }
    res.json(await getSubjectWithFaculty(subj));
  } catch {
    res.status(409).json({ error: "Subject code already exists" });
  }
});

router.delete("/subjects/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(subjectsTable).where(eq(subjectsTable.id, id));
  res.json({ ok: true });
});

router.post("/subjects/:id/faculty", async (req, res) => {
  const subjectId = parseInt(req.params.id);
  const { facultyId } = req.body as { facultyId: string };
  if (!facultyId) { res.status(400).json({ error: "facultyId required" }); return; }
  try {
    await db
      .insert(facultySubjectsTable)
      .values({ subjectId, facultyId: parseInt(facultyId) })
      .onConflictDoNothing();
    const subj = await db
      .select()
      .from(subjectsTable)
      .where(eq(subjectsTable.id, subjectId))
      .then((r) => r[0]);
    if (!subj) { res.status(404).json({ error: "Subject not found" }); return; }
    res.json(await getSubjectWithFaculty(subj));
  } catch {
    res.status(400).json({ error: "Failed to assign faculty" });
  }
});

router.delete("/subjects/:id/faculty/:facultyId", async (req, res) => {
  const subjectId = parseInt(req.params.id);
  const facultyId = parseInt(req.params.facultyId);
  await db
    .delete(facultySubjectsTable)
    .where(
      and(
        eq(facultySubjectsTable.subjectId, subjectId),
        eq(facultySubjectsTable.facultyId, facultyId)
      )
    );
  const subj = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.id, subjectId))
    .then((r) => r[0]);
  if (!subj) { res.status(404).json({ error: "Subject not found" }); return; }
  res.json(await getSubjectWithFaculty(subj));
});

export default router;
