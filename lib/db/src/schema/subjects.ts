import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subjectsTable = pgTable("subjects", {
  id: serial("id").primaryKey(),
  semester: text("semester").notNull(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  subjectType: text("subject_type").notNull(),
  labType: text("lab_type"),
  sessionsPerWeek: integer("sessions_per_week").notNull().default(4),
});

export const insertSubjectSchema = createInsertSchema(subjectsTable).omit({
  id: true,
});
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjectsTable.$inferSelect;
