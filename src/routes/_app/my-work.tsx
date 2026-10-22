import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AssignWorkDialog } from "@/components/assign-work";
import { PageHeader, PriorityBadge, StatCard, StatusBadge, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { ProgressRail, Skeleton } from "@/components/ui/display";
import { Textarea } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { canManageWork, hasPerm } from "@/lib/permissions";
import { addTimeEntry, listMyClientWork, listTasks, listTimeEntries, updateClientWork, updateTask } from "@/lib/server/fns";
import {
  CLIENT_WORK_LABEL,
  CLIENT_WORK_STATUSES,
  type ClientWorkStatus,
  type Task,
  type TaskStatus,
} from "@/lib/types";
import { cn, formatHours, formatShortDate } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/my-work")({ component: MyWorkPage });

const STEPS = [0, 25, 50, 75, 100];

function MyWorkPage() {
  const { me } = useWorkspace();
  const tasks = useQuery({
    queryKey: ["tasks", "mine"],
    queryFn: () => listTasks({ data: { mine: true } }),
  });
  const time = useQuery({ queryKey: ["time"], queryFn: () => listTimeEntries() });
  const clientWork = useQuery({ queryKey: ["my-client-work"], queryFn: () => listMyClientWork() });
  const mine = tasks.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const open = mine
    .filter((t) => t.status !== "completed" && t.status !== "backlog")
    .sort((a, b) => rank(a, today) - rank(b, today));
  const done = mine.filter((t) => t.status === "completed");
  const overdue = open.filter((t) => t.dueDate && t.dueDate < today);
  const weekMinutes = (time.data ?? [])
    .filter((e) => Date.now() - new Date(e.startedAt).getTime() < 7 * 86400000)
    .reduce((s, e) => s + e.minutes, 0);
  const canAssign = hasPerm(me.role, "task.assign");

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Today"
        title="My work"
        description="Move your work. A short note is enough."
        actions={
          canAssign ? (
            <AssignWorkDialog>
              <Button>Assign work</Button>
            </AssignWorkDialog>
          ) : null
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Open" value={open.length} />
        <StatCard label="Overdue" value={overdue.length} tone={overdue.length ? "danger" : "ok"} />
        <StatCard label="This week" value={formatHours(weekMinutes)} hint="Time you logged" />
      </div>

      {(clientWork.isPending || (clientWork.data ?? []).length > 0) ? (
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Client work</h2>
        {clientWork.isPending ? (
          <Skeleton className="h-28" />
        ) : (
          <ul className="space-y-3">
            {(clientWork.data ?? []).map((w) => (
              <ClientUpdate key={w.id} work={w} />
            ))}
          </ul>
        )}
      </section>
      ) : null}

      <section className="space-y-8">
        {tasks.isPending ? (
          <Skeleton className="h-40" />
        ) : open.length === 0 ? (
          <Surface className="p-5 text-sm text-muted-foreground">Nothing is waiting on you.</Surface>
        ) : (
          SECTIONS.map((section) => {
            const rows = open.filter((t) => bucket(t, today) === section.id);
            if (rows.length === 0) return null;
            return (
              <div key={section.id} className="space-y-3">
                <div>
                  <h2 className="font-display text-lg font-semibold">{section.title}</h2>
                  <p className="text-sm text-muted-foreground">{section.hint}</p>
                </div>
                <ul className="space-y-3">
                  {rows.map((t) => (
                    <TaskUpdate key={t.id} task={t} today={today} />
                  ))}
                </ul>
              </div>
            );
          })
        )}
        {done.length > 0 ? (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold">Completed</h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
              {done.slice(0, 8).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link to="/tasks/$taskId" params={{ taskId: t.id }} className="truncate text-sm">
                    {t.title}
                  </Link>
                  <StatusBadge status={t.status} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <Surface className="p-4">
        <h2 className="font-display text-sm font-semibold">Time</h2>
        {(time.data ?? []).length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Log time from a task when you work on it.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {(time.data ?? []).slice(0, 6).map((e) => {
              const task = mine.find((t) => t.id === e.taskId);
              return (
                <li key={e.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="truncate">{task?.title ?? e.note ?? "Unlinked"}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatHours(e.minutes)} · {formatShortDate(e.startedAt)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Surface>
    </div>
  );
}

const SECTIONS = [
  { id: "now", title: "Now", hint: "Late, in progress, or sent back." },
  { id: "today", title: "Today", hint: "Due before the day ends." },
  { id: "upcoming", title: "Upcoming", hint: "Committed, not due today." },
  { id: "waiting", title: "Waiting", hint: "With a reviewer." },
  { id: "blocked", title: "Blocked", hint: "Cannot move until the reason is cleared." },
] as const;

function bucket(task: Task, today: string) {
  if (task.status === "blocked" || task.blocked) return "blocked";
  if (task.status === "in_review") return "waiting";
  if ((task.dueDate && task.dueDate < today) || task.status === "in_progress" || task.status === "changes_requested") return "now";
  if (task.dueDate === today) return "today";
  return "upcoming";
}

function rank(task: Task, today: string) {
  if (task.dueDate && task.dueDate < today) return 0;
  if (task.status === "in_progress" || task.status === "changes_requested") return 1;
  if (task.status === "blocked") return 2;
  if (task.status === "in_review") return 3;
  return 4;
}

function movesFor(status: TaskStatus, canReview: boolean): { label: string; status: TaskStatus }[] {
  if (status === "todo" || status === "backlog") return [{ label: "Start", status: "in_progress" }];
  if (status === "in_progress") {
    return [
      { label: "Send for review", status: "in_review" },
      { label: "Done", status: "completed" },
      { label: "I'm blocked", status: "blocked" },
    ];
  }
  if (status === "blocked") return [{ label: "Resume", status: "in_progress" }];
  if (status === "in_review") {
    return canReview
      ? [
          { label: "Approve", status: "completed" },
          { label: "Ask for changes", status: "changes_requested" },
        ]
      : [
          { label: "Done", status: "completed" },
          { label: "Keep working", status: "in_progress" },
        ];
  }
  if (status === "changes_requested") {
    return [
      { label: "Start again", status: "in_progress" },
      { label: "Done", status: "completed" },
    ];
  }
  return [];
}

function TaskUpdate({ task, today }: { task: Task; today: string }) {
  const qc = useQueryClient();
  const { me } = useWorkspace();
  const [panel, setPanel] = useState<"note" | "block" | null>(null);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState(task.blockedReason);
  const [minutes, setMinutes] = useState(0);
  const late = Boolean(task.dueDate && task.dueDate < today);
  const moves = movesFor(task.status, canManageWork(me.role));

  const save = useMutation({
    mutationFn: async (next: { status: TaskStatus; note?: string; reason?: string; minutes?: number }) => {
      await updateTask({
        data: {
          id: task.id,
          status: next.status,
          note: next.note?.trim() || undefined,
          blockedReason: next.status === "blocked" ? next.reason?.trim() : undefined,
        },
      });
      if (next.minutes && next.minutes > 0) {
        await addTimeEntry({ data: { taskId: task.id, minutes: next.minutes, note: next.note?.trim() || undefined } });
      }
    },
    onSuccess: async () => {
      toast.success("Saved");
      setNote("");
      setMinutes(0);
      setPanel(null);
      await qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <li className="rounded-2xl bg-card p-4 shadow-soft">
      <Link to="/tasks/$taskId" params={{ taskId: task.id }} className="font-medium hover:underline">
        {task.title}
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
        {task.dueDate ? (
          <span className={cn("text-xs", late ? "text-danger" : "text-muted-foreground")}>
            {late ? "Late" : "Due"} {formatShortDate(task.dueDate)}
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {moves.map((move, i) => (
          <Button
            key={move.label}
            size="sm"
            variant={i === 0 ? "default" : "secondary"}
            disabled={save.isPending}
            onClick={() => {
              if (move.status === "blocked") {
                setPanel("block");
                return;
              }
              save.mutate({ status: move.status });
            }}
          >
            {move.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setPanel((p) => (p === "note" ? null : "note"))}>
          Add a note
        </Button>
      </div>
      {panel ? (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          {panel === "block" ? (
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What is in the way?" className="min-h-16" />
          ) : (
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What changed?" className="min-h-16" />
          )}
          <div className="flex flex-wrap gap-2">
            {[0, 15, 30, 60].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                className={cn(
                  "h-9 rounded-full px-3 text-sm",
                  minutes === m ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                )}
              >
                {m === 0 ? "No time" : `${m}m`}
              </button>
            ))}
          </div>
          <Button
            disabled={save.isPending || (panel === "block" && !reason.trim()) || (panel === "note" && !note.trim() && minutes === 0)}
            onClick={() =>
              save.mutate({
                status: panel === "block" ? "blocked" : task.status,
                note,
                reason,
                minutes,
              })
            }
          >
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      ) : null}
    </li>
  );
}

function ClientUpdate({
  work,
}: {
  work: {
    id: string;
    clientId: string;
    title: string;
    requirement: string;
    percent: number;
    status: ClientWorkStatus;
    note: string;
    company?: string;
    clientName?: string;
  };
}) {
  const { me } = useWorkspace();
  const qc = useQueryClient();
  const [percent, setPercent] = useState(work.percent);
  const [status, setStatus] = useState<ClientWorkStatus>(work.status);
  const [note, setNote] = useState(work.note ?? "");
  const canOpen = hasPerm(me.role, "lead.view");

  const save = useMutation({
    mutationFn: () =>
      updateClientWork({
        data: {
          id: work.id,
          percent,
          status: percent >= 100 ? "done" : status,
          note,
        },
      }),
    onSuccess: async () => {
      toast.success("Client progress saved");
      await qc.invalidateQueries({ queryKey: ["my-client-work"] });
      await qc.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function pickPercent(n: number) {
    setPercent(n);
    if (n >= 100) setStatus("done");
    else if (n === 0) setStatus("todo");
    else if (status === "todo" || status === "done") setStatus("doing");
  }

  return (
    <li className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-medium">{work.title}</p>
        <p className="text-xs text-muted-foreground">{work.company || work.clientName}</p>
      </div>
      {work.requirement ? <p className="mt-1 text-sm text-muted-foreground">{work.requirement}</p> : null}
      <div className="mt-3 flex items-center gap-3">
        <ProgressRail value={percent} className="min-w-0 flex-1" />
        <span className="w-10 text-right text-sm tabular-nums">{percent}%</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {STEPS.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => pickPercent(n)}
            className={cn(
              "h-9 rounded-full px-3 text-sm",
              percent === n ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
            )}
          >
            {n}%
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {CLIENT_WORK_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s);
              if (s === "done") setPercent(100);
            }}
            className={cn(
              "h-9 rounded-full px-3 text-sm",
              status === s ? "bg-brand text-brand-foreground" : "bg-secondary text-secondary-foreground",
            )}
          >
            {CLIENT_WORK_LABEL[s]}
          </button>
        ))}
      </div>
      <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Latest update for the client desk" className="mt-3 min-h-16" />
      <div className="mt-3 flex items-center justify-between gap-3">
        {canOpen ? (
          <Link to="/clients/$clientId" params={{ clientId: work.clientId }} className="text-xs text-muted-foreground hover:text-foreground">
            Open client
          </Link>
        ) : (
          <span />
        )}
        <Button size="sm" disabled={save.isPending} onClick={() => save.mutate()}>
          {save.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </li>
  );
}
