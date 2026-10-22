export type RecentView = {
  kind: "task" | "project" | "person" | "client";
  id: string;
  title: string;
  href: string;
  at: number;
};

const KEY = "lance-recent";

export function rememberView(item: Omit<RecentView, "at">) {
  if (typeof window === "undefined") return;
  try {
    const prev = readRecent();
    const next = [{ ...item, at: Date.now() }, ...prev.filter((row) => !(row.kind === item.kind && row.id === item.id))].slice(0, 6);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function readRecent(): RecentView[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as RecentView[]) : [];
    return Array.isArray(parsed) ? parsed.filter((row) => row?.title && row?.href) : [];
  } catch {
    return [];
  }
}
