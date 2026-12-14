import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, StatCard, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { ProgressRail, Skeleton } from "@/components/ui/display";
import { askLanceAi, getAnalytics } from "@/lib/server/fns";
import { STATUS_LABEL, type TaskStatus } from "@/lib/types";
import { formatHours, relativeTime } from "@/lib/utils";

function scoreBand(score: number) {
  if (score >= 80) return "Steady";
  if (score >= 50) return "Needs attention";
  return "Piling up";
}

export const Route = createFileRoute("/_app/analytics")({ component: AnalyticsPage });

function AnalyticsPage() {
  const q = useQuery({ queryKey: ["analytics"], queryFn: () => getAnalytics(), refetchInterval: 15_000 });
  const [insight, setInsight] = useState<string | null>(null);
  const explain = useMutation({
    mutationFn: (prompt: string) => askLanceAi({ data: { prompt } }),
    onSuccess: (res) => {
      setInsight(res.ok ? res.text : res.error.includes("not available") ? "TronX AI is not connected. The points above are still calculated from the records." : res.error);
    },
  });
  if (q.isPending) return <Skeleton className="h-96" />;
  if (!q.data) return null;
  const { byStatus, byProject, workload, teamScore, trend, mine, role } = q.data;
  const statusData = byStatus.map((s) => ({
    name: STATUS_LABEL[s.status as TaskStatus] ?? s.status,
    count: s.c,
  }));
  const notes = insightNotes(q.data);
  const updated = q.dataUpdatedAt ? relativeTime(new Date(q.dataUpdatedAt).toISOString()) : "just now";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={role === "ceo" || role === "founder" || role === "executive_assistant" ? "Company" : role === "manager" || role === "team_lead" ? "Team" : "Personal"}
        title="Analytics"
        description="Numbers refresh while this page is open. Insights are calculated from those numbers."
      />
      <p className="text-xs text-muted-foreground">{q.isFetching ? "Updating…" : `Updated ${updated}`}</p>
      <Surface className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-sm font-semibold">Insights</h2>
          <Button
            size="sm"
            variant="secondary"
            disabled={explain.isPending}
            onClick={() =>
              explain.mutate(
                `Explain only these analytics facts. Do not invent numbers or people. If a fact is missing, say so.\n${notes.map((note) => note.text).join("\n")}`,
              )
            }
          >
            {explain.isPending ? "Asking TronX…" : "Explain with TronX"}
          </Button>
        </div>
        <ul className="mt-3 space-y-2">
          {notes.map((note) => (
            <li key={note.text} className="text-sm">
              {note.projectId ? (
                <Link to="/projects/$projectId" params={{ projectId: note.projectId }} className="hover:underline">
                  {note.text}
                </Link>
              ) : note.personId ? (
                <Link to="/employees/$employeeId" params={{ employeeId: note.personId }} className="hover:underline">
                  {note.text}
                </Link>
              ) : (
                note.text
              )}
            </li>
          ))}
        </ul>
        {insight ? <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{insight}</p> : null}
      </Surface>
      <div className="grid gap-3 sm:grid-cols-4">
        <StatCard label="My active" value={mine.active} />
        <StatCard label="My completed" value={mine.completed} tone="ok" />
        <StatCard label="My overdue" value={mine.overdue} tone={mine.overdue ? "danger" : "ok"} />
        <StatCard label="My time" value={formatHours(mine.minutes)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Surface className="p-4">
          <h2 className="font-display text-sm font-semibold">Completion this week</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid stroke="rgb(242 242 243 / 0.06)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }}
                />
                <Bar dataKey="completed" fill="var(--color-brand)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
        <Surface className="p-4">
          <h2 className="font-display text-sm font-semibold">By status</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="rgb(242 242 243 / 0.06)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }}
                />
                <Bar dataKey="count" fill="var(--color-info)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>
      <Surface className="p-5">
        <h2 className="font-display text-sm font-semibold">Project velocity</h2>
        <div className="mt-4 space-y-4">
          {byProject.map((p) => (
            <div key={p.id}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{p.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {p.done}/{p.total} · {formatHours(p.minutes)}
                </span>
              </div>
              <ProgressRail value={p.total ? Math.round((p.done / p.total) * 100) : 0} />
            </div>
          ))}
        </div>
      </Surface>
      {role !== "employee" ? (
        <Surface className="overflow-x-auto">
          <div className="border-b border-border px-4 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-sm font-semibold">Work score</h2>
              <p className="text-sm tabular-nums">
                {teamScore === null ? "No open work" : `${teamScore} · ${scoreBand(teamScore)}`}
              </p>
            </div>
            <p className="mt-1 max-w-2xl text-xs text-muted-foreground">
              Urgent work counts as 4, high as 3, medium as 2, and low as 1. The score is 70% of that weight still on time, and 30% of that weight not blocked. The team figure uses the combined weight, not an average of people.
            </p>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] tracking-wide text-muted-foreground uppercase">
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-medium">Employee</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">On time</th>
                <th className="px-4 py-3 font-medium">Clear</th>
                <th className="px-4 py-3 font-medium">Weight</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Late</th>
                <th className="px-4 py-3 font-medium">Blocked</th>
                <th className="px-4 py-3 font-medium">Completed</th>
                <th className="px-4 py-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {workload.map((w) => (
                <tr key={w.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">{w.name}</td>
                  <td className="px-4 py-3 tabular-nums">{w.score === null ? "—" : `${w.score} · ${scoreBand(w.score)}`}</td>
                  <td className="px-4 py-3 tabular-nums">{w.onTime === null ? "—" : `${w.onTime}%`}</td>
                  <td className="px-4 py-3 tabular-nums">{w.clear === null ? "—" : `${w.clear}%`}</td>
                  <td className="px-4 py-3 tabular-nums">{w.weight}</td>
                  <td className="px-4 py-3 tabular-nums">{w.active}</td>
                  <td className="px-4 py-3 tabular-nums">{w.overdue}</td>
                  <td className="px-4 py-3 tabular-nums">{w.blocked}</td>
                  <td className="px-4 py-3 tabular-nums">{w.completed}</td>
                  <td className="px-4 py-3 tabular-nums">{formatHours(w.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Surface>
      ) : null}
    </div>
  );
}

function insightNotes(data: {
  trend: { completed: number }[];
  byProject: { id: string; name: string; total: number; done: number }[];
  workload: { id: string; name: string; score: number | null; active: number }[];
  teamScore: number | null;
  mine: { overdue: number };
  role: string;
}) {
  const notes: { text: string; projectId?: string; personId?: string }[] = [];
  const recent = data.trend.slice(-3).reduce((sum, day) => sum + day.completed, 0);
  const earlier = data.trend.slice(0, -3).reduce((sum, day) => sum + day.completed, 0);
  if (data.trend.length >= 6) {
    notes.push({
      text:
        recent === earlier
          ? `${recent} tasks finished in the last 3 days, the same pace as the days before.`
          : `${recent} tasks finished in the last 3 days, ${recent > earlier ? "more" : "fewer"} than the ${earlier} before that.`,
    });
  }
  const slow = [...data.byProject].filter((project) => project.total > 0).sort((a, b) => a.done / a.total - b.done / b.total)[0];
  if (slow && slow.done / slow.total < 0.4) {
    notes.push({
      text: `${slow.name} is ${Math.round((slow.done / slow.total) * 100)}% complete, ${slow.done} of ${slow.total}.`,
      projectId: slow.id,
    });
  }
  if (data.role !== "employee" && data.teamScore !== null) {
    notes.push({ text: `The team work score is ${data.teamScore}. Urgent work counts more than low-priority work.` });
    const weakest = [...data.workload].filter((row) => row.score !== null).sort((a, b) => (a.score ?? 0) - (b.score ?? 0))[0];
    if (weakest && weakest.score !== null && weakest.score < 80) {
      notes.push({ text: `${weakest.name} is at ${weakest.score}, with ${weakest.active} open.`, personId: weakest.id });
    }
  } else if (data.mine.overdue > 0) {
    notes.push({ text: `You have ${data.mine.overdue} late ${data.mine.overdue === 1 ? "task" : "tasks"}.` });
  }
  if (notes.length === 0) notes.push({ text: "Nothing in the current numbers needs attention." });
  return notes;
}
