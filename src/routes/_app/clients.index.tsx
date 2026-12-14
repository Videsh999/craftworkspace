import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader, StatCard, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, ProgressRail, Skeleton } from "@/components/ui/display";
import { Input, Label, Select, Textarea } from "@/components/ui/forms";
import { Dialog, DialogContent } from "@/components/ui/overlay";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { createClient, listClients } from "@/lib/server/fns";
import { CLIENT_STATUS_LABEL, LETTER_KIND_LABEL, type ClientStatus, type LetterKind } from "@/lib/types";

export const Route = createFileRoute("/_app/clients/")({ component: ClientsPage });

function statusTone(status: ClientStatus): "brand" | "ok" | "warn" | "muted" {
  if (status === "active") return "ok";
  if (status === "onboarding") return "brand";
  if (status === "paused") return "warn";
  return "muted";
}

const PACK: LetterKind[] = ["welcome", "thanks", "invoice"];

function ClientsPage() {
  const { me } = useWorkspace();
  const canView = hasPerm(me.role, "lead.view");
  const canAdd = hasPerm(me.role, "lead.manage");
  const q = useQuery({ queryKey: ["clients"], queryFn: () => listClients(), enabled: canView });
  const [query, setQuery] = useState("");

  if (!canView) {
    return (
      <EmptyState
        title="Clients are on the commercial desk"
        description="Founders, the executive office and managers follow client work here. Assigned work still shows on My Work."
      />
    );
  }

  const rows = (q.data ?? []).filter((c) => {
    const hay = `${c.company} ${c.name} ${c.requirements}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  });
  const all = q.data ?? [];
  const onboarding = all.filter((c) => c.status === "onboarding").length;
  const avg = all.length ? Math.round(all.reduce((s, c) => s + c.progress, 0) / all.length) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Desk"
        title="Clients"
        description="Requirements, how far the work is, and the welcome pack issued the moment they come on."
        actions={canAdd ? <AddClientDialog /> : null}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Clients" value={all.length} />
        <StatCard label="Onboarding" value={onboarding} tone={onboarding ? "brand" : "default"} />
        <StatCard label="Average done" value={`${avg}%`} />
      </div>
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients" aria-label="Search clients" />
      {q.isPending ? (
        <Skeleton className="h-64" />
      ) : rows.length === 0 ? (
        <EmptyState
          title={all.length === 0 ? "No clients yet" : "No clients match"}
          description={all.length === 0 ? "Add a client to open the desk, the first three pieces of work, and the welcome pack." : "Try another name or requirement."}
          action={canAdd && all.length === 0 ? <AddClientDialog /> : undefined}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((c) => (
            <Link key={c.id} to="/clients/$clientId" params={{ clientId: c.id }}>
              <Surface className="h-full p-5 transition-colors hover:bg-accent/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-semibold">{c.company || c.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{c.name}</p>
                  </div>
                  <Badge tone={statusTone(c.status)}>{CLIENT_STATUS_LABEL[c.status]}</Badge>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>
                    {c.workDone}/{c.workTotal} pieces done
                  </span>
                  <span className="tabular-nums">{c.progress}%</span>
                </div>
                <ProgressRail value={c.progress} className="mt-2" />
                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{c.requirements || "Requirements not written yet."}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {PACK.map((kind) => (
                    <Badge key={kind} tone={c.lettersIssued.includes(kind) ? "ok" : "muted"}>
                      {c.lettersIssued.includes(kind) ? `${LETTER_KIND_LABEL[kind]} issued` : LETTER_KIND_LABEL[kind]}
                    </Badge>
                  ))}
                </div>
              </Surface>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function AddClientDialog() {
  const { me, members } = useWorkspace();
  const canProject = hasPerm(me.role, "project.create");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [requirements, setRequirements] = useState("");
  const [ownerId, setOwnerId] = useState(me.id);
  const [amount, setAmount] = useState("");
  const [projectName, setProjectName] = useState("");
  const people = members.filter((m) => m.status === "active");
  const create = useMutation({
    mutationFn: () =>
      createClient({
        data: {
          company,
          name,
          email,
          phone,
          requirements,
          ownerId,
          amountInr: amount ? Number(amount) : 0,
          projectName: canProject ? projectName : "",
        },
      }),
    onSuccess: async (res) => {
      toast.success(res.projectId ? "Client and project created" : "Client created");
      setOpen(false);
      setStep(0);
      await qc.invalidateQueries({ queryKey: ["clients"] });
      await navigate({ to: "/clients/$clientId", params: { clientId: res.id } });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const owner = people.find((m) => m.id === ownerId);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setStep(0);
      }}
    >
      <Button type="button" onClick={() => setOpen(true)}>
        Add client
      </Button>
      <DialogContent title={step === 0 ? "Company" : step === 1 ? "Relationship owner" : "Review"}>
        <p className="mt-1 text-sm text-muted-foreground">
          {step === 0
            ? "Who the client is, and what we are taking on."
            : step === 1
              ? "Who looks after this relationship."
              : "This opens the desk, three pieces of work, and the welcome pack."}
        </p>
        {step === 0 ? (
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="client-company">Company</Label>
              <Input id="client-company" value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="client-name">Primary contact</Label>
              <Input id="client-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="client-email">Email</Label>
                <Input id="client-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="client-phone">Phone</Label>
                <Input id="client-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="client-req">Requirements</Label>
              <Textarea id="client-req" value={requirements} onChange={(e) => setRequirements(e.target.value)} className="mt-1" />
            </div>
          </div>
        ) : null}
        {step === 1 ? (
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="client-owner" title="The TronX team member responsible for this client relationship.">
                Relationship owner
              </Label>
              <Select id="client-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className="mt-1">
                {people.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.displayName}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="client-amount">Invoice amount, INR</Label>
              <Input id="client-amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1" placeholder="0 if not confirmed" />
            </div>
            {canProject ? (
              <div>
                <Label htmlFor="client-project">Project name</Label>
                <Input id="client-project" value={projectName} onChange={(e) => setProjectName(e.target.value)} className="mt-1" placeholder="Optional" />
              </div>
            ) : null}
          </div>
        ) : null}
        {step === 2 ? (
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Company</dt>
              <dd>{company}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Contact</dt>
              <dd>{name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Relationship owner</dt>
              <dd>{owner?.displayName ?? "You"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Project</dt>
              <dd>{projectName.trim() || "None yet"}</dd>
            </div>
          </dl>
        ) : null}
        <div className="mt-5 flex justify-end gap-2">
          {step > 0 ? (
            <Button type="button" variant="secondary" onClick={() => setStep((n) => n - 1)}>
              Back
            </Button>
          ) : null}
          {step < 2 ? (
            <Button
              type="button"
              onClick={() => {
                if (step === 0 && (!company.trim() || !name.trim())) {
                  toast.error("Company and contact name are required");
                  return;
                }
                setStep((n) => n + 1);
              }}
            >
              Continue
            </Button>
          ) : (
            <Button type="button" disabled={create.isPending} onClick={() => create.mutate()}>
              {create.isPending ? "Creating…" : "Create client"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
