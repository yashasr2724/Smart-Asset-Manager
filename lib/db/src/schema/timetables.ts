import { pgTable, serial, integer, jsonb, text } from "drizzle-orm/pg-core";
import { sectionsTable } from "./sections";

export const timetablesTable = pgTable("timetables", {
  id: serial("id").primaryKey(),
  sectionId: integer("section_id")
    .notNull()
    .references(() => sectionsTable.id, { onDelete: "cascade" }),
  semester: text("semester").notNull(),
  sectionLabel: text("section_label").notNull(),
  grid: jsonb("grid").notNull(),
});

export type Timetable = typeof timetablesTable.$inferSelect;
