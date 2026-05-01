import { pgTable, serial, text, integer, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { subjectsTable } from "./subjects";

export const facultyTable = pgTable("faculty", {
  id: serial("id").primaryKey(),
  facultyId: text("faculty_id").notNull().unique(),
  name: text("name").notNull(),
});

export const facultySubjectsTable = pgTable(
  "faculty_subjects",
  {
    id: serial("id").primaryKey(),
    facultyId: integer("faculty_id")
      .notNull()
      .references(() => facultyTable.id, { onDelete: "cascade" }),
    subjectId: integer("subject_id")
      .notNull()
      .references(() => subjectsTable.id, { onDelete: "cascade" }),
  },
  (t) => [unique().on(t.facultyId, t.subjectId)]
);

export const insertFacultySchema = createInsertSchema(facultyTable).omit({
  id: true,
});
export type InsertFaculty = z.infer<typeof insertFacultySchema>;
export type Faculty = typeof facultyTable.$inferSelect;
