import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type FormEvent } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label, Select, Textarea } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { addSalesUpdate, listClients, listLeads, listSalesUpdates } from "@/lib/server/fns";
import { relativeTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/sales")({ component: SalesPage });

function SalesPage() {
  const { me, members } = useWorkspace();
  const qc = useQueryClient();
  const canView = hasPerm(me.role, "lead.view");
  const canManage = hasPerm(me.role, "lead.manage");
  const notes = useQuery({ queryKey: ["sales"], queryFn: () => listSalesUpdates(), enabled: canView });
  const clients = useQuery({ queryKey: ["clients"], queryFn: () => listClients(), enabled: canView });
  const leads = useQuery({ queryKey: ["leads"], queryFn: () => listLeads({ data: {} }), enabled: canView });
  const add = useMutation({
    mutationFn: addSalesUpdate,
    onSuccess: async () => {
      toast.success("Meeting note saved");
      await qc.invalidateQueries({ queryKey: ["sales"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!canView) {
    return <EmptyState title="Sales notes are for the commercial desk" description="Ask a founder or manager if you need a client update." />;
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    add.mutate({
      data: {
        title: String(fd.get("title") ?? ""),
        body: String(fd.get("body") ?? ""),
        nextStep: String(fd.get("nextStep") ?? ""),
        clientId: String(fd.get("clientId") || "") || undefined,
        leadId: String(fd.get("leadId") || "") || undefined,
      },
    });
    e.currentTarget.reset();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Meetings"
        title="Sales updates"
        description="What was said with a client or lead, and the next step. No money on this page."
      />
      {canManage ? (
        <Surface className="p-5">
          <h2 className="font-display text-base font-semibold">Log a meeting</h2>
          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required placeholder="Aarogya ward review" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="clientId">Client</Label>
                <Select id="clientId" name="clientId" defaultValue="">
                  <option value="">None</option>
                  {(clients.data ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company || c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadId">Lead</Label>
                <Select id="leadId" name="leadId" defaultValue="">
                  <option value="">None</option>
                  {(leads.data ?? []).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.company || l.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="body">What was said</Label>
              <Textarea id="body" name="body" required placeholder="They confirmed the portal review with the nursing lead." />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="next">Next step</Label>
              <Input id="next" name="nextStep" placeholder="Send screenshots before Friday" />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={add.isPending}>
                Save update
              </Button>
            </div>
          </form>
        </Surface>
      ) : null}

      {notes.isPending ? (
        <Skeleton className="h-48" />
      ) : !(notes.data ?? []).length ? (
        <EmptyState title="No sales notes yet" description="Log the first client or lead meeting above." />
      ) : (
        <ul className="space-y-3">
          {(notes.data ?? []).map((n) => {
            const actor = members.find((m) => m.id === n.actorId);
            return (
              <li key={n.id}>
                <Surface className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-base font-semibold">{n.title}</h2>
                    <span className="text-xs text-muted-foreground">{relativeTime(n.metAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{n.body}</p>
                  {n.nextStep ? <p className="mt-2 text-sm">Next: {n.nextStep}</p> : null}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {actor?.displayName ?? "Someone"}
                    {n.company ? ` · ${n.company}` : ""}
                    {n.clientId ? (
                      <>
                        {" "}
                        · <Link to="/clients/$clientId" params={{ clientId: n.clientId }} className="hover:underline">Client</Link>
                      </>
                    ) : null}
                    {n.leadId ? (
                      <>
                        {" "}
                        · <Link to="/leads/$leadId" params={{ leadId: n.leadId }} className="hover:underline">Lead</Link>
                      </>
                    ) : null}
                  </p>
                </Surface>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
