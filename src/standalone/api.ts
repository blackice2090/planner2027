// Standalone storage shim for the single-file GitHub build.
//
// In the original Muse Space, getState/saveState are server actions backed
// by a database. Here they read/write the same planner document in the
// browser's localStorage, so index.html runs anywhere with no backend.
// Data never leaves the device; clearing browser site data clears the planner.

export interface PlannerDoc {
  settings: {
    name: string;
    word: string;
    mantra: string;
    quarterFocus: string;
    lang?: "en" | "ar";
  };
  priorities: { id: string; date: string; slot: number; text: string; done: boolean }[];
  todos: { id: string; text: string; date: string; done: boolean; doneDate: string | null }[];
  habits: { id: string; name: string; color: string; createdDate: string }[];
  habitLogs: { habitId: string; date: string }[];
  goals: {
    id: string;
    title: string;
    category: string;
    why: string;
    targetDate: string | null;
    reached: boolean;
    createdDate: string;
  }[];
  goalSteps: { id: string; goalId: string; title: string; done: boolean }[];
  events: {
    id: string;
    title: string;
    date: string;
    time: string;
    repeat: "none" | "weekly" | "monthly";
    note: string;
  }[];
  money: {
    id: string;
    kind: "in" | "out";
    amount: number;
    category: string;
    note: string;
    date: string;
  }[];
  health: {
    id: string;
    date: string;
    water: number;
    steps: number;
    sleep: number;
    mood: number;
    weight: number | null;
    note: string;
  }[];
  content: {
    id: string;
    title: string;
    platform: string;
    status: "idea" | "draft" | "scheduled" | "published";
    date: string | null;
    note: string;
  }[];
  vision: { id: string; title: string; note: string; color: string }[];
  wins: { id: string; text: string; date: string }[];
  reviews: { id: string; month: string; highlight: string; lesson: string; focus: string }[];
}

const STORAGE_KEY = "planner-2027-v2-doc";

interface GetStateResponse {
  doc: PlannerDoc | null;
  updatedAt: string | null;
}

interface SaveStateResponse {
  ok: true;
  updatedAt: string;
}

export const api = {
  async getState(_args: Record<string, never>): Promise<GetStateResponse> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { doc: null, updatedAt: null };
      const parsed = JSON.parse(raw) as { doc?: PlannerDoc; updatedAt?: string };
      if (!parsed || typeof parsed !== "object" || !parsed.doc) {
        return { doc: null, updatedAt: null };
      }
      return { doc: parsed.doc, updatedAt: parsed.updatedAt ?? null };
    } catch {
      return { doc: null, updatedAt: null };
    }
  },

  async saveState(args: { doc: PlannerDoc }): Promise<SaveStateResponse> {
    const updatedAt = new Date().toISOString();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ doc: args.doc, updatedAt }));
    return { ok: true as const, updatedAt };
  },
};

export type ApiResponse<
  _Api,
  Method extends "getState" | "saveState",
> = Method extends "getState" ? GetStateResponse : SaveStateResponse;
