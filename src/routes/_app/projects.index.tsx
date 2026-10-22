import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CreateProjectDialog } from "@/components/create-dialogs";
import { EmptyState, PageHeader } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/forms";
import { PersonAvatar, ProgressRail, Skeleton } from "@/components/ui/display";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { listProjects } from "@/lib/server/fns";
import { formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/projects/")({ component: ProjectsPage });

function ProjectsPage() {
  const { members, me } = useWorkspace();
  const q = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  useEffect(() => {
    const saved = localStorage.getItem("lance-projects-view");
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);

  const rows = useMemo(() => {
    const all = q.data ?? [];
    const needle = query.trim().toLowerCase();
    if (!needle) return all;
    return all.filter((project) => project.name.toLowerCase().includes(needle) || project.description.toLowerCase().includes(needle));
  }, [q.data, query]);

  const summary = useMemo(() => {
    const all = q.data ?? [];
    return {
      active: all.filter((project) => project.status === "active").length,
      planning: all.filter((project) => project.status === "planning").length,
      attention: all.filter((project) => project.taskOverdue > 0 || project.taskBlocked > 0).length,
      completed: all.filter((project) => project.status === "completed").length,
    };
  }, [q.data]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Delivery"
        title="Projects"
        description="Active work, counted from the tasks on each project."
        actions={
          hasPerm(me.role, "project.create") ? (
            <CreateProjectDialog>
              <Button>New project</Button>
            </CreateProjectDialog>
          ) : null
        }
      />
      {q.isPending ? (
        <Skeleton className="h-40" />
      ) : !q.data?.length ? (
        <EmptyState title="No projects yet" description="Create the first project. Tasks, files, and meetings hang off it." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border sm:grid-cols-4">
            <Summary label="Active" value={summary.active} />
            <Summary label="Planning" value={summary.planning} />
            <Summary label="Need attention" value={summary.attention} />
            <Summary label="Completed" value={summary.completed} />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" className="sm:max-w-xs" />
            <div className="flex gap-2 sm:ml-auto">
              <Button
                size="sm"
                variant={view === "list" ? "default" : "secondary"}
                onClick={() => {
                  setView("list");
                  localStorage.setItem("lance-projects-view", "list");
                }}
              >
                List
              </Button>
              <Button
                size="sm"
                variant={view === "grid" ? "default" : "secondary"}
                onClick={() => {
                  setView("grid");
                  localStorage.setItem("lance-projects-view", "grid");
                }}
              >
                Grid
              </Button>
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState title="No projects match" description="Try another name." />
          ) : view === "list" ? (
            <ul className="divide-y divide-border">
              {rows.map((project) => {
                const owner = members.find((member) => member.id === project.ownerId);
                const open = project.taskTotal - project.taskDone;
                return (
                  <li key={project.id}>
                    <Link to="/projects/$projectId" params={{ projectId: project.id }} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1.4fr)_8rem_7rem_6rem] sm:items-center">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{project.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {owner?.displayName ?? "No project lead"} · {project.status.replace("_", " ")}
                          {project.dueDate ? ` · due ${formatShortDate(project.dueDate)}` : ""}
                        </span>
                      </span>
                      <span className="text-xs text-muted-foreground">{project.progress}% · {open} open</span>
                      <span className="text-xs text-muted-foreground">{healthOf(project)}</span>
                      <ProgressRail value={project.progress} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {rows.map((project) => {
                const owner = members.find((member) => member.id === project.ownerId);
                const open = project.taskTotal - project.taskDone;
                return (
                  <Link key={project.id} to="/projects/$projectId" params={{ projectId: project.id }} className="rounded-2xl border border-border bg-card p-4 shadow-soft hover:bg-accent/40">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium tracking-tight">{project.name}</p>
                      <span className="text-xs capitalize text-muted-foreground">{project.status.replace("_", " ")}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {owner?.displayName ?? "No project lead"} · {open} open · {healthOf(project)}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <PersonAvatar person={owner} size="sm" />
                      <span className="text-xs tabular-nums text-muted-foreground">{project.progress}%</span>
                    </div>
                    <ProgressRail value={project.progress} className="mt-2" />
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function healthOf(project: { status: string; taskOverdue: number; taskBlocked: number }) {
  if (project.status === "completed") return "Completed";
  if (project.taskBlocked > 0) return project.taskBlocked === 1 ? "Blocked · 1 task" : `Blocked · ${project.taskBlocked} tasks`;
  if (project.taskOverdue > 0) return project.taskOverdue === 1 ? "At risk · 1 overdue" : `At risk · ${project.taskOverdue} overdue`;
  return "On track";
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-3 py-3 sm:border-l sm:first:border-l-0">
      <p className="font-display text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}