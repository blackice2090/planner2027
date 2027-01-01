// Drizzle schema for 2027 Planner V2.
//
// The planner is a single structured document (priorities, todos, habits,
// goals, events, money, health, content, vision, wins, reviews, settings)
// validated by zod in actions.ts and stored as JSON in one row. It starts
// empty; every row of content is entered by the user in the UI.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const plannerState = sqliteTable("planner_state", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
