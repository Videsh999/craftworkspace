import { Command } from "cmdk";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CalendarDays,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  SquareCheckBig,
  Target,
  UserPlus,
  Users,
  Video,
  IndianRupee,
  Handshake,
  NotebookPen,
  Files,
  Briefcase,
  Settings,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import { searchAll } from "@/lib/server/fns";
import { canAutomate, canEnroll, canStartMeeting, hasPerm, isExecOffice } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useWorkspace } from "./workspace";

export function CommandPalette({
  open,
  onOpenChange,
  onCreateTask,
  onAssign,
  onStartMeeting,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreateTask: () => void;
  onAssign?: () => void;
  onStartMeeting?: () => void;
}) {
  const navigate = useNavigate();
  const { me } = useWorkspace();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const results = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchAll({ data: q }),
    enabled: open && q.trim().length > 0,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lance-recent-search");
      if (raw) setRecent(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
  }, [open]);

  function remember(term: string) {
    const next = [term, ...recent.filter((r) => r !== term)].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem("lance-recent-search", JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  function go(href: string) {
    if (q.trim()) remember(q.trim());
    onOpenChange(false);
    setQ("");
    void navigate({ to: href });
  }

  const searching = q.trim().length > 0;
  const grouped = new Map<string, { id: string; title: string; subtitle: string; href: string; kind: string }[]>();
  for (const hit of results.data ?? []) {
    const list = grouped.get(hit.kind) ?? [];
    list.push(hit);
    grouped.set(hit.kind, list);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        className="absolute inset-0 bg-background/70"
        aria-label="Close search"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative mx-auto mt-[12vh] w-[min(100%-1.5rem,36rem)] overflow-hidden rounded-2xl border border-border bg-popover shadow-soft">
        <Command className="text-foreground" shouldFilter={q.trim().length === 0}>
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="size-4 text-muted-foreground" />
            <Command.Input
              value={q}
              onValueChange={setQ}
              placeholder="Search people, projects, tasks, leads, meetings…"
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="px-3 py-8 text-center text-sm text-muted-foreground">
              {results.isPending ? "Searching…" : searching ? "Nothing matches that search." : "Type to search people, work, clients, and files."}
            </Command.Empty>
            {!searching && recent.length > 0 ? (
              <Command.Group heading="Recent" className="mb-2 text-[11px] text-muted-foreground">
                {recent.map((term) => (
                  <Item key={term} icon={Search} label={term} onSelect={() => setQ(term)} />
                ))}
              </Command.Group>
            ) : null}
            {!searching ? (
            <Command.Group heading="Go to" className="mb-2 text-[11px] text-muted-foreground">
              {hasPerm(me.role, "task.assign") ? (
                <Item
                  icon={Plus}
                  label="Assign work"
                  onSelect={() => {
                    onOpenChange(false);
                    onAssign?.();
                  }}
                />
              ) : (
                <Item icon={Plus} label="Create task" onSelect={() => { onOpenChange(false); onCreateTask(); }} />
              )}
              {canEnroll(me.role) ? (
                <Item icon={UserPlus} label="Add employee" onSelect={() => go("/employees/new")} />
              ) : null}
              {hasPerm(me.role, "project.create") ? (
                <Item icon={FolderKanban} label="Create project" onSelect={() => go("/projects")} />
              ) : null}
              {canStartMeeting(me.role, "direct") ? (
                <Item
                  icon={Video}
                  label="Start meeting"
                  onSelect={() => {
                    onOpenChange(false);
                    onStartMeeting?.();
                  }}
                />
              ) : null}
              {canStartMeeting(me.role, "team") ? (
                <Item
                  icon={Video}
                  label="Meet team"
                  onSelect={() => {
                    onOpenChange(false);
                    onStartMeeting?.();
                  }}
                />
              ) : null}
              {canStartMeeting(me.role, "project") ? (
                <Item
                  icon={Video}
                  label="Meet project"
                  onSelect={() => {
                    onOpenChange(false);
                    onStartMeeting?.();
                  }}
                />
              ) : null}
              <Item icon={LayoutDashboard} label="Dashboard" onSelect={() => go("/")} />
              {hasPerm(me.role, "lead.view") ? (
                <Item icon={Handshake} label="Clients" onSelect={() => go("/clients")} />
              ) : null}
              {hasPerm(me.role, "lead.view") ? (
                <Item icon={Target} label="Leads" onSelect={() => go("/leads")} />
              ) : null}
              {hasPerm(me.role, "lead.view") ? (
                <Item icon={NotebookPen} label="Sales notes" onSelect={() => go("/sales")} />
              ) : null}
              {canAutomate(me.role) ? (
                <Item icon={Workflow} label="Workflows" onSelect={() => go("/workflows")} />
              ) : null}
              <Item icon={Users} label="Employees" onSelect={() => go("/employees")} />
              <Item icon={Briefcase} label="My work" onSelect={() => go("/my-work")} />
              <Item icon={Files} label="Files" onSelect={() => go("/files")} />
              {hasPerm(me.role, "lead.manage") ? (
                <Item icon={Plus} label="New lead" onSelect={() => go("/leads")} />
              ) : null}
              {hasPerm(me.role, "finance.view") ? (
                <Item icon={IndianRupee} label="Finance" onSelect={() => go("/finance")} />
              ) : null}
              {isExecOffice(me.role) || hasPerm(me.role, "onboarding.manage") ? (
                <Item icon={ClipboardCheck} label="Executive onboarding" onSelect={() => go("/onboarding")} />
              ) : null}
              <Item icon={FolderKanban} label="Projects" onSelect={() => go("/projects")} />
              <Item icon={SquareCheckBig} label="Tasks" onSelect={() => go("/tasks")} />
              <Item icon={MessageSquare} label="Chat" onSelect={() => go("/chat")} />
              <Item icon={Video} label="Meetings" onSelect={() => go("/meetings")} />
              <Item icon={CalendarDays} label="Calendar" onSelect={() => go("/calendar")} />
              <Item icon={Bell} label="Inbox" onSelect={() => go("/inbox")} />
              <Item icon={Sparkles} label="Ask Craft" onSelect={() => go("/ai")} />
              <Item icon={Settings} label="Appearance" onSelect={() => go("/settings")} />
            </Command.Group>
            ) : null}
            {searching
              ? [...grouped.entries()].map(([kind, hits]) => (
                  <Command.Group key={kind} heading={kind} className="text-[11px] text-muted-foreground">
                    {hits.map((hit) => (
                      <Command.Item
                        key={`${hit.kind}-${hit.id}`}
                        value={`${hit.kind} ${hit.title} ${hit.subtitle}`}
                        onSelect={() => go(hit.href)}
                        className="cmdk-item flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm"
                      >
                        <span className="min-w-0 flex-1 truncate">{hit.title}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{hit.subtitle}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                ))
              : null}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function Item({
  icon: Icon,
  label,
  onSelect,
}: {
  icon: typeof Search;
  label: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      value={label}
      onSelect={onSelect}
      className={cn("cmdk-item flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm")}
    >
      <Icon className="size-4 text-muted-foreground" />
      {label}
    </Command.Item>
  );
}
