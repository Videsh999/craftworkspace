import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader, StatCard, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Select, Textarea } from "@/components/ui/forms";
import { Dialog, DialogContent } from "@/components/ui/overlay";
import { canAutomate } from "@/lib/permissions";
import { deleteAutomation, listAutomations, saveAutomation, setAutomationEnabled } from "@/lib/server/fns";
import {
  AUTO_TRIGGER_LABEL,
  AUTO_TRIGGERS,
  LEAD_STAGE_LABEL,
  LEAD_STAGES,
  type AutoAction,
  type AutoTrigger,
  type Automation,
} from "@/lib/types";
import { relativeTime } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace";

export const Route = createFileRoute("/_app/workflows")({ component: WorkflowsPage });

function actionLine(action: AutoAction) {
  if (action.type === "issue_welcome_pack") return "Issue welcome, thank-you and invoice";
  if (action.type === "notify_owner") return "Tell the relationship owner";
  if (action.type === "notify_leadership") return "Tell leadership";
  if (action.type === "create_task") return "Open a task";
  if (action.type === "set_client_status") return "Mark the client complete";
  if (action.type === "issue_followup") return "Issue a follow-up note";
  if (action.type === "draft_followup") return "Draft a follow-up note";
  return "Take the next step";
}

function whenLine(rule: Automation) {
  if (rule.trigger === "lead.stage") return `A lead moves to ${LEAD_STAGE_LABEL[rule.condition.stage as keyof typeof LEAD_STAGE_LABEL] ?? rule.condition.stage ?? "a stage"}`;
  if (rule.trigger === "client.progress" && rule.condition.allDone) return "Every piece of client work is done";
  if (rule.trigger === "client.progress") return `Client work reaches ${rule.condition.percentAtLeast ?? 0}%`;
  return AUTO_TRIGGER_LABEL[rule.trigger];
}

function WorkflowsPage() {
  const { me } = useWorkspace();
  const qc = useQueryClient();
  const allowed = canAutomate(me.role);
  const q = useQuery({ queryKey: ["workflows"], queryFn: () => listAutomations(), enabled: allowed });
  const [open, setOpen] = useState(false);

  const toggle = useMutation({
    mutationFn: (data: { id: string; enabled: boolean }) => setAutomationEnabled({ data }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["workflows"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteAutomation({ data: id }),
    onSuccess: async () => {
      toast.success("Workflow removed");
      await qc.invalidateQueries({ queryKey: ["workflows"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const create = useMutation({
    mutationFn: (data: Parameters<typeof saveAutomation>[0] extends { data: infer D } ? D : never) => saveAutomation({ data }),
    onSuccess: async () => {
      toast.success("Workflow is live");
      setOpen(false);
      await qc.invalidateQueries({ queryKey: ["workflows"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!allowed) {
    return <EmptyState title="Workflows are for the office" description="Founders, the CEO, the assistant and managers can run company rules." />;
  }
  if (q.isPending) return <Skeleton className="h-96" />;
  if (!q.data) return <EmptyState title="Workflows unavailable" description="Refresh and try again." />;

  const rules = q.data.automations;
  const runs = q.data.runs;
  const live = rules.filter((r) => r.enabled).length;
  const today = new Date().toISOString().slice(0, 10);
  const ranToday = runs.filter((r) => r.createdAt.slice(0, 10) === today).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Automation"
        title="Workflows"
        description="Rules that run when the company moves. A drafted follow-up is stored as issued. Nothing here sends email."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            New workflow
          </Button>
        }
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Live rules" value={live} hint={`${rules.length} on the desk`} tone="brand" />
        <StatCard label="Ran today" value={ranToday} hint="Including the morning sweep" />
        <StatCard label="Recent runs" value={runs.length} hint="Latest forty kept in view" />
      </section>

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={create.isPending}
          onClick={() =>
            create.mutate({
              name: "Lost lead tells leadership",
              description: "When a lead is marked lost, leadership hears why the pipeline moved.",
              trigger: "lead.stage",
              stage: "lost",
              actions: ["notify_leadership"],
            })
          }
        >
          Add lost-lead rule
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={create.isPending}
          onClick={() =>
            create.mutate({
              name: "Work at 80% tells the relationship owner",
              description: "When a client’s average progress crosses 80%, the relationship owner is told to look before handover.",
              trigger: "client.progress",
              percentAtLeast: 80,
              actions: ["notify_owner"],
            })
          }
        >
          Add 80% rule
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {rules.map((rule) => (
          <Surface key={rule.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-semibold">{rule.name}</h2>
                  {rule.builtin ? <Badge tone="muted">Built in</Badge> : <Badge tone="brand">Custom</Badge>}
                  <Badge tone={rule.enabled ? "ok" : "warn"}>{rule.enabled ? "Live" : "Paused"}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{rule.description}</p>
              </div>
            </div>
            <ol className="mt-4 space-y-3 border-l border-border pl-4">
              <li>
                <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">When</p>
                <p className="text-sm">{whenLine(rule)}</p>
              </li>
              {rule.actions.map((action, i) => (
                <li key={`${rule.id}-${action.type}-${i}`}>
                  <p className="text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">Then</p>
                  <p className="text-sm">{actionLine(action)}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">
              {rule.lastRun
                ? `Last run ${relativeTime(rule.lastRun.createdAt)} · ${rule.lastRun.summary}`
                : "Has not run yet"}
              {rule.runCount ? ` · ${rule.runCount} total` : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={toggle.isPending}
                onClick={() => toggle.mutate({ id: rule.id, enabled: !rule.enabled })}
              >
                {rule.enabled ? "Pause" : "Turn on"}
              </Button>
              {rule.builtin ? null : (
                <Button size="sm" variant="secondary" disabled={remove.isPending} onClick={() => remove.mutate(rule.id)}>
                  Remove
                </Button>
              )}
            </div>
          </Surface>
        ))}
      </div>

      <Surface className="p-5">
        <h2 className="font-display text-base font-semibold">Run history</h2>
        {runs.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Nothing has fired yet. Overdue follow-ups are checked when you open TronX. Mark a lead won, or finish a client’s work, and the run lands here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {runs.map((run) => (
              <li key={run.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm">{run.name}</p>
                    <Badge tone={run.status === "ok" ? "ok" : "danger"}>{run.status === "ok" ? "Ran" : "Failed"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{run.summary}</p>
                  {run.subject ? <p className="text-[11px] text-muted-foreground">{run.subject}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-xs text-muted-foreground">{relativeTime(run.createdAt)}</span>
                  {run.href ? (
                    <a href={run.href} className="text-xs text-muted-foreground hover:text-foreground">
                      Open
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Surface>

      <NewWorkflowDialog
        open={open}
        onOpenChange={setOpen}
        pending={create.isPending}
        onCreate={(data) => create.mutate(data)}
      />
    </div>
  );
}

function NewWorkflowDialog({
  open,
  onOpenChange,
  pending,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  pending: boolean;
  onCreate: (data: {
    name: string;
    description?: string;
    trigger: AutoTrigger;
    stage?: string;
    allDone?: boolean;
    percentAtLeast?: number;
    actions: string[];
    taskTitle?: string;
    noteBody?: string;
  }) => void;
}) {
  const [trigger, setTrigger] = useState<AutoTrigger>("lead.stage");
  const [actions, setActions] = useState<string[]>(["notify_leadership"]);

  function toggleAction(key: string) {
    setActions((cur) => (cur.includes(key) ? cur.filter((a) => a !== key) : [...cur, key]));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="New workflow" className="max-h-[min(100%-2rem,40rem)] overflow-y-auto">
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            onCreate({
              name: String(fd.get("name") ?? ""),
              description: String(fd.get("description") ?? ""),
              trigger,
              stage: String(fd.get("stage") ?? ""),
              allDone: fd.get("allDone") === "on",
              percentAtLeast: Number(fd.get("percent") || 80),
              actions,
              taskTitle: String(fd.get("taskTitle") ?? ""),
              noteBody: String(fd.get("noteBody") ?? ""),
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="wf-name">Name</Label>
            <Input id="wf-name" name="name" required placeholder="Proposal tells the account manager" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wf-desc">What it is for</Label>
            <Textarea id="wf-desc" name="description" placeholder="Optional. Shown on the card." />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wf-trigger">When</Label>
            <Select
              id="wf-trigger"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value as AutoTrigger)}
            >
              {AUTO_TRIGGERS.map((t) => (
                <option key={t} value={t}>
                  {AUTO_TRIGGER_LABEL[t]}
                </option>
              ))}
            </Select>
          </div>
          {trigger === "lead.stage" ? (
            <div className="space-y-1.5">
              <Label htmlFor="wf-stage">Stage</Label>
              <Select id="wf-stage" name="stage" defaultValue="proposal">
                {LEAD_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {LEAD_STAGE_LABEL[s]}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
          {trigger === "client.progress" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="allDone" className="size-4" />
                Only when everything is done
              </label>
              <div className="space-y-1.5">
                <Label htmlFor="wf-pct">Or percent at least</Label>
                <Input id="wf-pct" name="percent" type="number" min={1} max={100} defaultValue={80} />
              </div>
            </div>
          ) : null}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Then</legend>
            {(
              [
                ["notify_owner", "Tell the relationship owner"],
                ["notify_leadership", "Tell leadership"],
                ["create_task", "Open a task"],
                ["issue_followup", "Issue a follow-up note"],
                ["draft_followup", "Draft a follow-up note"],
                ["set_client_status", "Mark the client complete"],
                ["issue_welcome_pack", "Issue the welcome pack"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={actions.includes(key)}
                  onChange={() => toggleAction(key)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          {actions.includes("create_task") ? (
            <div className="space-y-1.5">
              <Label htmlFor="wf-task">Task title</Label>
              <Input id="wf-task" name="taskTitle" placeholder="Follow up — {subject}" />
            </div>
          ) : null}
          {actions.includes("issue_followup") ? (
            <div className="space-y-1.5">
              <Label htmlFor="wf-note">Note</Label>
              <Textarea id="wf-note" name="noteBody" placeholder="Use {subject} for the company name." />
            </div>
          ) : null}
          {actions.includes("draft_followup") ? (
            <p className="text-sm text-muted-foreground">
              TronX AI writes the note from the client record — work, requirements, and recent notes. No prices. It is stored as issued, not emailed. If there is no client yet, this step does nothing. If AI is unavailable, no note is stored and the run says why.
            </p>
          ) : null}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={pending || actions.length === 0}>
              {pending ? "Saving…" : "Turn it on"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
