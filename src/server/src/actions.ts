// Actions for 2027 Planner V2.
//
// The whole planner is one zod-validated document stored in a single row.
// getState returns it (or null on first open — the planner starts empty);
// saveState replaces it after the client edits. Dates inside the document
// are YYYY-MM-DD day strings in Asia/Riyadh.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const id = z.string().min(1).max(64);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const shortText = z.string().max(200);
const longText = z.string().max(1000);

export const plannerDocSchema = z.object({
  settings: z.object({
    name: z.string().max(60),
    word: z.string().max(40),
    mantra: z.string().max(200),
    quarterFocus: z.string().max(200),
    // Optional so documents saved before the language toggle still parse.
    lang: z.enum(["en", "ar"]).optional(),
  }),
  priorities: z
    .array(
      z.object({
        id,
        date: day,
        slot: z.number().int().min(0).max(2),
        text: shortText,
        done: z.boolean(),
      }),
    )
    .max(5000),
  todos: z
    .array(
      z.object({
        id,
        text: shortText,
        date: day,
        done: z.boolean(),
        doneDate: day.nullable(),
      }),
    )
    .max(5000),
  habits: z
    .array(
      z.object({
        id,
        name: shortText,
        color: z.string().max(20),
        createdDate: day,
      }),
    )
    .max(200),
  habitLogs: z.array(z.object({ habitId: id, date: day })).max(20000),
  goals: z
    .array(
      z.object({
        id,
        title: shortText,
        category: z.string().max(40),
        why: longText,
        targetDate: day.nullable(),
        reached: z.boolean(),
        createdDate: day,
      }),
    )
    .max(500),
  goalSteps: z
    .array(
      z.object({ id, goalId: id, title: shortText, done: z.boolean() }),
    )
    .max(5000),
  events: z
    .array(
      z.object({
        id,
        title: shortText,
        date: day,
        time: z.string().max(10),
        repeat: z.enum(["none", "weekly", "monthly"]),
        note: longText,
      }),
    )
    .max(5000),
  money: z
    .array(
      z.object({
        id,
        kind: z.enum(["in", "out"]),
        amount: z.number().min(0).max(100000000),
        category: z.string().max(40),
        note: shortText,
        date: day,
      }),
    )
    .max(10000),
  health: z
    .array(
      z.object({
        id,
        date: day,
        water: z.number().int().min(0).max(50),
        steps: z.number().int().min(0).max(200000),
        sleep: z.number().min(0).max(24),
        mood: z.number().int().min(0).max(5),
        weight: z.number().min(0).max(500).nullable(),
        note: shortText,
      }),
    )
    .max(2000),
  content: z
    .array(
      z.object({
        id,
        title: shortText,
        platform: z.string().max(40),
        status: z.enum(["idea", "draft", "scheduled", "published"]),
        date: day.nullable(),
        note: longText,
      }),
    )
    .max(5000),
  vision: z
    .array(
      z.object({
        id,
        title: shortText,
        note: longText,
        color: z.string().max(20),
      }),
    )
    .max(500),
  wins: z.array(z.object({ id, text: shortText, date: day })).max(5000),
  reviews: z
    .array(
      z.object({
        id,
        month: z.string().regex(/^\d{4}-\d{2}$/),
        highlight: longText,
        lesson: longText,
        focus: longText,
      }),
    )
    .max(100),
});

export type PlannerDoc = z.infer<typeof plannerDocSchema>;

const getStateResponse = z.object({
  doc: plannerDocSchema.nullable(),
  updatedAt: z.string().nullable(),
});

const saveStateResponse = z.object({
  ok: z.literal(true),
  updatedAt: z.string(),
});

export const Actions = {
  getState: defineAction({
    description:
      "Returns the saved 2027 planner document (priorities, todos, habits, goals, events, money, health, content, vision, wins, reviews), or null if nothing has been saved yet.",
    request: z.object({}),
    response: getStateResponse,
    async handler(ctx): Promise<z.infer<typeof getStateResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.plannerState)
        .where(eq(schema.plannerState.id, 1))
        .limit(1);
      const row = rows[0];
      if (!row) return { doc: null, updatedAt: null };
      let parsed: unknown;
      try {
        parsed = JSON.parse(row.data);
      } catch {
        return { doc: null, updatedAt: row.updatedAt.toISOString() };
      }
      const result = plannerDocSchema.safeParse(parsed);
      return {
        doc: result.success ? result.data : null,
        updatedAt: row.updatedAt.toISOString(),
      };
    },
  }),

  saveState: defineAction({
    description:
      "Saves the full 2027 planner document, replacing the previous version. Used by the planner UI after every edit.",
    request: z.object({ doc: plannerDocSchema }),
    response: saveStateResponse,
    async handler(ctx, args): Promise<z.infer<typeof saveStateResponse>> {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const data = JSON.stringify(args.doc);
      await db
        .insert(schema.plannerState)
        .values({ id: 1, data, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.plannerState.id,
          set: { data, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const, updatedAt: now.toISOString() };
    },
  }),
} satisfies ActionsModule;
