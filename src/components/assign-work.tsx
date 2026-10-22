import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { addClientWork, createTask, getDashboard, listClients, listProjects } from "@/lib/server/fns";
import { hasPerm } from "@/lib/permissions";
import { PRIORITIES, PRIORITY_LABEL, type Priority } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { PersonAvatar } from "./ui/display";
import { Input, Label, Textarea } from "./ui/forms";
import { Dialog, DialogContent, DialogTrigger } from "./ui/overlay";
import { useWorkspace } from "./workspace";

export function AssignWorkDialog({
  children,
  open: controlledOpen,
  onOpenChange,
  defaultAssigneeId,
}: {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  defaultAssigneeId?: string;
}) {
  const { members, me } = useWorkspace();
  const canClient = hasPerm(me.role, "lead.manage");
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects(), enabled: open }).data ?? [];
  const load = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboard(), enabled: open });
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: () => listClients(),
    enabled: canClient,
  });
  const clients = clientsQuery.data ?? [];
  const firstClientId = clientsQuery.data?.[0]?.id ?? "";
  const qc = useQueryClient();
  const [kind, setKind] = useState<"task" | "client">("task");
  const [who, setWho] = useState(defaultAssigneeId ?? "");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [due, setDue] = useState("");
  const [projectId, setProjectId] = useState("");
  const [clientId, setClientId] = useState("");

  const people = members.filter((m) => m.status === "active");
  const openById = new Map((load.data?.workload ?? []).map((row) => [row.profileId, row.active]));
  const lateById = new Map((load.data?.workload ?? []).map((row) => [row.profileId, row.overdue]));
  const ranked = [...people].sort((a, b) => (openById.get(a.id) ?? 0) - (openById.get(b.id) ?? 0) || a.displayName.localeCompare(b.displayName));
  const suggested = new Set(ranked.slice(0, 2).map((person) => person.id));
  const chosen = people.find((person) => person.id === who);

  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setKind("task");
      setWho(defaultAssigneeId ?? "");
      setTitle("");
      setDetail("");
      setPriority("medium");
      setDue("");
      setProjectId("");
      setClientId(firstClientId);
    }
    wasOpen.current = open;
  }, [open, defaultAssigneeId, firstClientId]);

  useEffect(() => {
    if (open && !clientId && firstClientId) setClientId(firstClientId);
  }, [open, clientId, firstClientId]);

  const assignTask = useMutation({
    mutationFn: () =>
      createTask({
        data: {
          title,
          description: detail,
          assigneeId: who,
          priority,
          dueDate: due || undefined,
          projectId: projectId || undefined,
          status: "todo",
        },
      }),
    onSuccess: async () => {
      const name = people.find((p) => p.id === who)?.displayName ?? "them";
      toast.success(`Assigned to ${name}`);
      setOpen(false);
      await qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const assignClient = useMutation({
    mutationFn: () =>
      addClientWork({
        data: { clientId, title, requirement: detail, ownerId: who },
      }),
    onSuccess: async () => {
      const name = people.find((p) => p.id === who)?.displayName ?? "them";
      toast.success(`Client work assigned to ${name}`);
      setOpen(false);
      await qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const pending = assignTask.isPending || assignClient.isPending;
  const clientReady = kind === "task" || (Boolean(clientId) && clients.length > 0);

  function submit() {
    if (!title.trim()) {
      toast.error("Name the work");
      return;
    }
    if (!who) {
      toast.error("Choose who will do it");
      return;
    }
    if (kind === "client") assignClient.mutate();
    else assignTask.mutate();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent title="Assign work" className="max-h-[min(100%-2rem,40rem)] overflow-y-auto">
        <p className="mt-1 text-sm text-muted-foreground">
          They will see it on My Work and can update status, progress and notes.
        </p>
        {canClient ? (
          <div className="mt-4 grid grid-cols-2 rounded-full bg-secondary p-1">
            {(
              [
                ["task", "Task"],
                ["client", "Client work"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setKind(id)}
                className={cn(
                  "h-9 rounded-full text-sm",
                  kind === id ? "bg-card text-foreground shadow-soft" : "text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="assign-title">What</Label>
            <Input
              id="assign-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={kind === "client" ? "Patient portal screens" : "What needs to be done?"}
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="assign-detail">{kind === "client" ? "Requirement" : "Context"}</Label>
            <Textarea
              id="assign-detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="What done looks like"
              className="min-h-16"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Who</Label>
            <p className="text-xs text-muted-foreground">Suggested means fewer open tasks. Nothing is assigned until you confirm.</p>
            <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
              {ranked.map((p) => {
                const on = who === p.id;
                const openCount = openById.get(p.id) ?? 0;
                const lateCount = lateById.get(p.id) ?? 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setWho(p.id)}
                    className={cn(
                      "flex h-11 w-full items-center gap-3 rounded-xl px-2 text-left text-sm",
                      on ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                    )}
                  >
                    <PersonAvatar person={p} size="sm" />
                    <span className="min-w-0 flex-1 truncate">{p.displayName}</span>
                    {suggested.has(p.id) ? (
                      <span className={cn("text-[11px]", on ? "text-primary-foreground/80" : "text-muted-foreground")}>Suggested</span>
                    ) : null}
                    <span className={cn("text-xs tabular-nums", on ? "text-primary-foreground/70" : "text-muted-foreground")}>
                      {openCount} open{lateCount ? ` · ${lateCount} late` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {kind === "client" ? (
            <div className="space-y-1.5">
              <Label htmlFor="assign-client">Client</Label>
              {clients.length === 0 ? (
                <p className="text-sm text-muted-foreground">No clients yet. Win a lead or open the client desk first.</p>
              ) : (
                <select
                  id="assign-client"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-secondary px-3 text-sm"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company || c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="assign-project">Project</Label>
                <select
                  id="assign-project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-secondary px-3 text-sm"
                >
                  <option value="">None</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="assign-due">Due</Label>
                <Input id="assign-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="h-11" />
              </div>
            </div>
          )}
          {kind === "task" ? (
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <div className="flex flex-wrap gap-2">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={cn(
                      "h-9 rounded-full px-3 text-sm",
                      priority === p ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {PRIORITY_LABEL[p]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <Button type="button" className="h-11 w-full" disabled={pending || !clientReady} onClick={submit}>
            {pending ? "Assigning…" : chosen ? `Assign to ${chosen.displayName.split(" ")[0]}` : "Assign"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
