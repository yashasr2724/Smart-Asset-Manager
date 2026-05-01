import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { roomsTable } from "./rooms";

export const sectionsTable = pgTable("sections", {
  id: serial("id").primaryKey(),
  semester: text("semester").notNull(),
  sectionLabel: text("section_label").notNull(),
  roomId: integer("room_id")
    .notNull()
    .references(() => roomsTable.id, { onDelete: "restrict" }),
  labRoomId: integer("lab_room_id").references(() => roomsTable.id, {
    onDelete: "set null",
  }),
});

export const insertSectionSchema = createInsertSchema(sectionsTable).omit({
  id: true,
});
export type InsertSection = z.infer<typeof insertSectionSchema>;
export type Section = typeof sectionsTable.$inferSelect;
