// Widget: today's progress at a glance — priorities, to-dos and habits
// done vs planned, with the streak as the caption.

import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { widgetId } from "./spaceTarget";
import { Progress, WidgetFrame } from "./widget-kit";

function riyadhToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Riyadh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function addDays(date: string, n: number): string {
  const [y = 2027, m = 1, d = 1] = date.split("-").map(Number);
  const next = new Date(y, m - 1, d + n);
  const month = String(next.getMonth() + 1).padStart(2, "0");
  const day = String(next.getDate()).padStart(2, "0");
  return `${next.getFullYear()}-${month}-${day}`;
}

export function Widget() {
  const query = useQuery({
    queryKey: ["planner-state"],
    queryFn: () => api.getState({}),
  });
  const today = riyadhToday();
  const doc = query.data?.doc ?? null;

  let done = 0;
  let total = 0;
  let streak = 0;
  let nextUp = "";

  if (doc) {
    const priorities = doc.priorities.filter(
      (p) => p.date === today && p.text.trim(),
    );
    const todos = doc.todos.filter((t) => t.date <= today);
    const habitsDone = doc.habits.filter((h) =>
      doc.habitLogs.some((l) => l.habitId === h.id && l.date === today),
    ).length;
    total = priorities.length + todos.length + doc.habits.length;
    done =
      priorities.filter((p) => p.done).length +
      todos.filter((t) => t.done).length +
      habitsDone;

    const active = new Set<string>();
    for (const log of doc.habitLogs) active.add(log.date);
    for (const t of doc.todos) if (t.done && t.doneDate) active.add(t.doneDate);
    for (const p of doc.priorities) if (p.done) active.add(p.date);
    for (const w of doc.wins) active.add(w.date);
    let cursor = active.has(today) ? today : addDays(today, -1);
    while (active.has(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }

    const openPriority = priorities
      .filter((p) => !p.done)
      .sort((a, b) => a.slot - b.slot)[0];
    const openTodo = todos.filter((t) => !t.done)[0];
    nextUp = openPriority?.text ?? openTodo?.text ?? "";
  }

  const ar = doc?.settings.lang === "ar";
  const streakLabel = ar ? `سلسلة ${streak} يوم` : `${streak} day streak`;
  const caption = query.isPending
    ? ar
      ? "جارٍ فتح مخططك…"
      : "Opening your planner…"
    : total === 0
      ? ar
        ? "حدد أهم ثلاث مهام لليوم"
        : "Plan your top 3 for today"
      : done === total
        ? `${ar ? "كل شيء منجز" : "All done"} · ${streakLabel}`
        : nextUp
          ? `${ar ? "التالي" : "Next"}: ${nextUp} · ${streakLabel}`
          : streakLabel;

  return (
    <WidgetFrame surface>
      <div
        data-widget={widgetId ?? "default"}
        dir={ar ? "rtl" : "ltr"}
        style={{ display: "contents" }}
      >
        <Progress
          label={ar ? "اليوم" : "Today"}
          value={done}
          goal={Math.max(total, 1)}
          unit={
            total > 0
              ? ar
                ? `من ${total} منجزة`
                : `of ${total} done`
              : ar
                ? "مخططة"
                : "planned"
          }
          caption={caption}
        />
      </div>
    </WidgetFrame>
  );
}
