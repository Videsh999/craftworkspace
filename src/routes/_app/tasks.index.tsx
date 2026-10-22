import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AssignWorkDialog } from "@/components/assign-work";
import { CreateTaskDialog } from "@/components/create-dialogs";
import { KanbanBoard } from "@/components/kanban";
import { EmptyState, PageHeader, Surface, TaskRow } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/forms";
import { Skeleton } from "@/components/ui/display";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { listProjects, listTasks } from "@/lib/server/fns";
import { TASK_STATUSES } from "@/lib/types";

export const Route = createFileRoute("/_app/tasks/")({
  validateSearch: (search: Record<string, unknown>) => {
    const focus = typeof search.focus === "string" ? search.focus : "";
    return {
      focus: focus === "overdue" || focus === "review" || focus === "blocked" || focus === "today" || focus === "mine" ? focus : "",
    };
  },
  component: TasksPage,
});

function TasksPage() {
  const { members, me } = useWorkspace();
  const { focus } = Route.useSearch();
  const [view, setView] = useState<"kanban" | "list">(focus ? "list" : "kanban");
  const [q, setQ] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeId, setAssigneeId] = useState(me.role === "employee" ? me.id : "");
  const [status, setStatus] = useState("");
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });
  const tasks = useQuery({
    queryKey: ["tasks", projectId, assigneeId, status, q],
    queryFn: () =>
      listTasks({
        data: {
          projectId: projectId || undefined,
          assigneeId: assigneeId || undefined,
          status: status || undefined,
          q: q || undefined,
        },
      }),
  });

  const today = new Date().toISOString().slice(0, 10);
  const filtered = (tasks.data ?? []).filter((task) => {
    if (focus === "overdue") return task.status !== "completed" && Boolean(task.dueDate && task.dueDate < today);
    if (focus === "review") return task.status === "in_review";
    if (focus === "blocked") return task.blocked || task.status === "blocked";
    if (focus === "today") return task.dueDate === today && task.status !== "completed";
    if (focus === "mine") return task.assigneeId === me.id && task.status !== "completed";
    return true;
  });
  const mine = useMemo(() => filtered.filter((t) => t.assigneeId === me.id).length, [filtered, me.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Execution"
        title="Tasks"
        description={
          focus
            ? `${filtered.length} ${focus === "review" ? "waiting for review" : focus === "mine" ? "on you" : focus}`
            : `${filtered.length} in view · ${mine} assigned to you`
        }
        actions={
          <div className="flex gap-2">
            <Button variant={view === "kanban" ? "default" : "secondary"} size="sm" onClick={() => setView("kanban")}>
              Kanban
            </Button>
            <Button variant={view === "list" ? "default" : "secondary"} size="sm" onClick={() => setView("list")}>
              List
            </Button>
            {hasPerm(me.role, "task.assign") ? (
              <AssignWorkDialog>
                <Button size="sm">Assign</Button>
              </AssignWorkDialog>
            ) : (
              <CreateTaskDialog>
                <Button size="sm">New task</Button>
              </CreateTaskDialog>
            )}
          </div>
        }
      />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title" className="sm:max-w-xs" />
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="h-10 rounded-lg border border-input bg-secondary px-3 text-sm"
        >
          <option value="">All projects</option>
          {(projects.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          className="h-10 rounded-lg border border-input bg-secondary px-3 text-sm"
        >
          <option value="">{me.role === "employee" ? "Assigned to you" : "Everyone"}</option>
          {members
            .filter((m) => m.status === "active" && (me.role !== "employee" || m.id === me.id))
            .map((m) => (
            <option key={m.id} value={m.id}>
              {m.displayName}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-input bg-secondary px-3 text-sm"
        >
          <option value="">Any status</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>
      {tasks.isPending ? (
        <Skeleton className="h-80" />
      ) : filtered.length === 0 ? (
        <EmptyState title="No tasks match" description="Try clearing filters or creating work." />
      ) : view === "kanban" ? (
        <KanbanBoard tasks={filtered} people={members} />
      ) : (
        <Surface className="p-2">
          {filtered.map((t) => (
            <TaskRow key={t.id} task={t} people={members} />
          ))}
        </Surface>
      )}
    </div>
  );
}
