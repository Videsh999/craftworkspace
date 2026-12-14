import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, PersonAvatar, ProgressRail, Skeleton } from "@/components/ui/display";
import { Input, Label, Select, Textarea } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { addClientLetter, addClientWork, addSalesUpdate, getClient, saveClient, updateClientWork } from "@/lib/server/fns";
import {
  CLIENT_STATUS_LABEL,
  CLIENT_STATUSES,
  CLIENT_WORK_LABEL,
  CLIENT_WORK_STATUSES,
  LETTER_KIND_LABEL,
  type LetterKind,
} from "@/lib/types";
import { formatInr, relativeTime } from "@/lib/utils";

function clientHealth(
  client: { status: string; progress: number; workTotal: number },
  works: { status: string }[],
) {
  const review = works.filter((work) => work.status === "review").length;
  if (client.workTotal > 0 && client.progress >= 100) {
    return { label: "Healthy", reason: "Every piece of work on this desk is done." };
  }
  if (review > 0) {
    return {
      label: "Needs attention",
      reason: review === 1 ? "1 piece is waiting for review." : `${review} pieces are waiting for review.`,
    };
  }
  if (client.status === "onboarding") {
    return { label: "Onboarding", reason: "The welcome pack is issued. The first pieces of work are still open." };
  }
  if (client.progress < 40) {
    return { label: "At risk", reason: `Only ${client.progress}% of the agreed work is done.` };
  }
  return { label: "Healthy", reason: `${client.progress}% of the agreed work is done, and nothing is waiting for review.` };
}

export const Route = createFileRoute("/_app/clients/$clientId")({ component: ClientPage });

function ClientPage() {
  const { clientId } = Route.useParams();
  const { me, members } = useWorkspace();
  const qc = useQueryClient();
  const canView = hasPerm(me.role, "lead.view");
  const canManage = hasPerm(me.role, "lead.manage");
  const q = useQuery({ queryKey: ["client", clientId], queryFn: () => getClient({ data: clientId }), enabled: canView });

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["client", clientId] });
    await qc.invalidateQueries({ queryKey: ["clients"] });
    await qc.invalidateQueries({ queryKey: ["my-client-work"] });
    await qc.invalidateQueries({ queryKey: ["sales"] });
  };

  const save = useMutation({
    mutationFn: saveClient,
    onSuccess: async () => {
      toast.success("Client updated");
      await refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const addWork = useMutation({
    mutationFn: addClientWork,
    onSuccess: async () => {
      toast.success("Work added");
      await refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const updateWork = useMutation({
    mutationFn: updateClientWork,
    onSuccess: async () => {
      toast.success("Progress saved");
      await refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const letter = useMutation({
    mutationFn: addClientLetter,
    onSuccess: async () => {
      toast.success("Follow-up issued");
      await refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const sales = useMutation({
    mutationFn: addSalesUpdate,
    onSuccess: async () => {
      toast.success("Sales note saved");
      await refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!canView) return <EmptyState title="No access" description="The client desk is for the commercial office." />;
  if (q.isPending) return <Skeleton className="h-96" />;
  if (!q.data) return <EmptyState title="Client not found" description="They may have been removed." />;

  const { client, works, letters, sales: notes } = q.data;
  const people = members.filter((m) => m.status !== "disabled");

  function onRecord(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    save.mutate({
      data: {
        id: client.id,
        requirements: String(fd.get("requirements") ?? ""),
        status: String(fd.get("status") ?? client.status),
        notes: String(fd.get("notes") ?? ""),
        ownerId: String(fd.get("ownerId") ?? ""),
      },
    });
  }

  function onWork(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    addWork.mutate({
      data: {
        clientId: client.id,
        title: String(fd.get("title") ?? ""),
        requirement: String(fd.get("requirement") ?? ""),
        ownerId: String(fd.get("ownerId") ?? ""),
      },
    });
    e.currentTarget.reset();
  }

  function onFollow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    letter.mutate({ data: { clientId: client.id, kind: "follow_up", body: String(fd.get("body") ?? "") } });
    e.currentTarget.reset();
  }

  function onMeet(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    sales.mutate({
      data: {
        clientId: client.id,
        leadId: client.leadId ?? undefined,
        title: String(fd.get("title") ?? ""),
        body: String(fd.get("body") ?? ""),
        nextStep: String(fd.get("nextStep") ?? ""),
      },
    });
    e.currentTarget.reset();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={CLIENT_STATUS_LABEL[client.status]}
        title={client.company || client.name}
        description={`${client.name}${client.email ? ` · ${client.email}` : ""}`}
        actions={
          <div className="flex gap-2">
            <Link to="/clients">
              <Button size="sm" variant="secondary">
                All clients
              </Button>
            </Link>
            {client.leadId ? (
              <Link to="/leads/$leadId" params={{ leadId: client.leadId }}>
                <Button size="sm" variant="secondary">
                  Lead
                </Button>
              </Link>
            ) : null}
          </div>
        }
      />

      <Surface className="p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span>{clientHealth(client, works).label}</span>
          <span className="tabular-nums text-muted-foreground">
            {client.workDone}/{client.workTotal} · {client.progress}%
          </span>
        </div>
        <ProgressRail value={client.progress} />
        <p className="mt-2 text-sm text-muted-foreground">{clientHealth(client, works).reason}</p>
      </Surface>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Surface className="p-5">
            <h2 className="font-display text-base font-semibold">Requirements and status</h2>
            <form className="mt-4 space-y-3" onSubmit={onRecord}>
              <div className="space-y-1.5">
                <Label htmlFor="requirements">What the client needs</Label>
                <Textarea id="requirements" name="requirements" defaultValue={client.requirements} readOnly={!canManage} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="status">Status</Label>
                  <Select id="status" name="status" defaultValue={client.status} disabled={!canManage}>
                    {CLIENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {CLIENT_STATUS_LABEL[s]}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ownerId" title="The TronX team member responsible for this client relationship.">
                    Relationship owner
                  </Label>
                  <Select id="ownerId" name="ownerId" defaultValue={client.ownerId ?? ""} disabled={!canManage}>
                    <option value="">Unassigned</option>
                    {people.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.displayName}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Internal notes</Label>
                <Textarea id="notes" name="notes" defaultValue={client.notes} readOnly={!canManage} />
              </div>
              {canManage ? (
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={save.isPending}>
                    Save record
                  </Button>
                </div>
              ) : null}
            </form>
          </Surface>

          <Surface className="p-5">
            <h2 className="font-display text-base font-semibold">Work and how far it is</h2>
            <ul className="mt-4 space-y-4">
              {works.map((w) => {
                const owner = members.find((m) => m.id === w.ownerId);
                const canEdit = canManage || w.ownerId === me.id;
                return (
                  <li key={w.id} className="rounded-xl border border-border p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{w.title}</p>
                      <Badge tone={w.percent >= 100 ? "ok" : w.percent > 0 ? "brand" : "muted"}>{w.percent}%</Badge>
                    </div>
                    <ProgressRail value={w.percent} />
                    <form
                      className="mt-3 space-y-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        updateWork.mutate({
                          data: {
                            id: w.id,
                            percent: Number(fd.get("percent") || 0),
                            status: String(fd.get("status") || w.status),
                            requirement: String(fd.get("requirement") ?? ""),
                            ownerId: String(fd.get("ownerId") ?? ""),
                            note: String(fd.get("note") ?? ""),
                          },
                        });
                      }}
                    >
                      <Textarea name="requirement" defaultValue={w.requirement} readOnly={!canEdit} className="min-h-16" />
                      <Textarea name="note" defaultValue={w.note} readOnly={!canEdit} placeholder="Latest update" className="min-h-16" />
                      <div className="grid gap-2 sm:grid-cols-3">
                        <Input name="percent" type="number" min={0} max={100} defaultValue={w.percent} readOnly={!canEdit} />
                        <Select name="status" defaultValue={w.status} disabled={!canEdit}>
                          {CLIENT_WORK_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {CLIENT_WORK_LABEL[s]}
                            </option>
                          ))}
                        </Select>
                        <Select name="ownerId" aria-label="Assigned to" defaultValue={w.ownerId ?? ""} disabled={!canManage}>
                          <option value="">Unassigned</option>
                          {people.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.displayName}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-xs text-muted-foreground">
                          <PersonAvatar person={owner} size="sm" />
                          {owner?.displayName ?? "Unassigned"}
                        </span>
                        {canEdit ? (
                          <Button type="submit" size="sm" variant="secondary" disabled={updateWork.isPending}>
                            Save
                          </Button>
                        ) : null}
                      </div>
                    </form>
                  </li>
                );
              })}
            </ul>
            {canManage ? (
              <form className="mt-5 space-y-2 border-t border-border pt-4" onSubmit={onWork}>
                <p className="text-sm font-medium">Add a piece of work</p>
                <Input name="title" required placeholder="What is being built" />
                <Textarea name="requirement" placeholder="The requirement, in the client’s words" className="min-h-16" />
                <Select name="ownerId" aria-label="Assigned to" defaultValue={me.id}>
                  {people.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName}
                    </option>
                  ))}
                </Select>
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={addWork.isPending}>
                    Add work
                  </Button>
                </div>
              </form>
            ) : null}
          </Surface>
        </div>

        <div className="space-y-6">
          <Surface className="p-5">
            <h2 className="font-display text-base font-semibold">Notes issued</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome, thank-you and invoice are issued the moment onboarding starts. Copy or open mail — TronX does not send email from the server.
            </p>
            <ul className="mt-4 space-y-4">
              {letters.map((note) => (
                <LetterCard key={note.id} subject={note.subject} body={note.body} kind={note.kind} email={client.email} amount={note.amountInr} />
              ))}
            </ul>
            {canManage ? (
              <form className="mt-5 space-y-2 border-t border-border pt-4" onSubmit={onFollow}>
                <Label htmlFor="follow">Immediate follow-up</Label>
                <Textarea id="follow" name="body" required placeholder="What we promised on the call, and the next date." />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={letter.isPending}>
                    Issue follow-up
                  </Button>
                </div>
              </form>
            ) : null}
          </Surface>

          <Surface className="p-5">
            <h2 className="font-display text-base font-semibold">Sales meetings</h2>
            {notes.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No meeting notes yet.</p> : null}
            <ul className="mt-3 space-y-3">
              {notes.map((n) => (
                <li key={n.id} className="text-sm">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-muted-foreground">{n.body}</p>
                  {n.nextStep ? <p className="mt-1 text-xs text-muted-foreground">Next: {n.nextStep}</p> : null}
                  <p className="text-[11px] text-muted-foreground">{relativeTime(n.metAt)}</p>
                </li>
              ))}
            </ul>
            {canManage ? (
              <form className="mt-4 space-y-2" onSubmit={onMeet}>
                <Input name="title" required placeholder="Meeting title" />
                <Textarea name="body" required placeholder="What was said" className="min-h-16" />
                <Input name="nextStep" placeholder="Next step" />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" variant="secondary" disabled={sales.isPending}>
                    Log meeting
                  </Button>
                </div>
              </form>
            ) : null}
          </Surface>
        </div>
      </div>
    </div>
  );
}

function LetterCard({
  subject,
  body,
  kind,
  email,
  amount,
}: {
  subject: string;
  body: string;
  kind: LetterKind;
  email: string | null;
  amount: number | null;
}) {
  const [open, setOpen] = useState(kind === "welcome" || kind === "invoice");
  const href = `mailto:${email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return (
    <li className="rounded-xl border border-border p-3">
      <button type="button" className="flex w-full items-start justify-between gap-2 text-left" onClick={() => setOpen((v) => !v)}>
        <span>
          <span className="block text-sm font-medium">{subject}</span>
          <span className="text-[11px] text-muted-foreground">
            {LETTER_KIND_LABEL[kind]} · Issued{amount ? ` · ${formatInr(amount)}` : ""}
          </span>
        </span>
        <Badge tone="ok">Issued</Badge>
      </button>
      {open ? <pre className="mt-3 whitespace-pre-wrap font-sans text-sm text-muted-foreground">{body}</pre> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            void navigator.clipboard.writeText(`${subject}\n\n${body}`).then(
              () => toast.success("Copied"),
              () => toast.error("Could not copy"),
            );
          }}
        >
          Copy
        </Button>
        <a href={href}>
          <Button type="button" size="sm">
            Open in mail
          </Button>
        </a>
      </div>
    </li>
  );
}
