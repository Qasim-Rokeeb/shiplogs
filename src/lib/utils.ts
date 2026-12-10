export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function dayLabel(day: number) {
  return `DAY ${String(day).padStart(2, "0")}/30`;
}

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Parses a `YYYY-MM-DD` date as local midnight (not UTC). */
export function parseDateOnly(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Today's date as `YYYY-MM-DD` in the browser's local timezone. */
export function todayLocalISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calendar day of a sprint: day 1 is the project's `start_date`.
 * Returns <= 0 before the sprint starts and > 30 after it ends.
 */
export function dayNumberFor(startDate: string, date = new Date()) {
  const start = startOfLocalDay(parseDateOnly(startDate));
  const today = startOfLocalDay(date);
  return Math.round((today.getTime() - start.getTime()) / DAY_MS) + 1;
}

/** The real calendar date for a given sprint day. */
export function dateForDay(startDate: string, day: number) {
  const start = startOfLocalDay(parseDateOnly(startDate));
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + (day - 1));
}

export function formatShortDate(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

/**
 * Streak of consecutive calendar days shipped, counting back from `currentDay`.
 * Today not being logged yet doesn't break the streak until the day ends.
 */
export function computeStreak(loggedDays: Set<number>, currentDay: number) {
  const anchor = Math.min(currentDay, 30);
  if (anchor < 1) return 0;
  let day = loggedDays.has(anchor) ? anchor : anchor - 1;
  let streak = 0;
  while (day >= 1 && loggedDays.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

/** Counts days that were already possible to ship but have no log. */
export function countMissedDays(loggedDays: Set<number>, currentDay: number) {
  const upTo = Math.min(Math.max(currentDay - 1, 0), 30);
  let missed = 0;
  for (let day = 1; day <= upTo; day += 1) {
    if (!loggedDays.has(day)) missed += 1;
  }
  return missed;
}

export function formatRelativeDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function isToday(dateString: string) {
  const d = new Date(dateString);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export function cohortLabel(slug: string) {
  return slug
    .split("-")
    .map((s) => (s.length <= 3 ? s.toUpperCase() : s.charAt(0).toUpperCase() + s.slice(1)))
    .join(" ");
}

export function normalizeCohortSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "global-30d";
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export const SUPABASE_FEATURES = [
  "Auth",
  "Database",
  "Storage",
  "Edge Functions",
  "Realtime",
  "RLS",
  "Vector",
] as const;
