import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Select } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { getBranch, listBranches, saveBranch, transferEmployee } from "@/lib/server/branches";

export const Route = createFileRoute("/_app/branches")({ component: BranchesPage });

function BranchesPage() {
  const { me, members } = useWorkspace();
  const canEdit = hasPerm(me.role, "employee.update");
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["branches"], queryFn: () => listBranches() });
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const detail = useQuery({ queryKey: ["branch", openId], queryFn: () => getBranch({ data: openId! }), enabled: Boolean(openId) });
  const save = useMutation({
    mutationFn: (data: Parameters<typeof saveBranch>[0]["data"]) => saveBranch({ data }),
    onSuccess: async (res) => {
      toast.success("Branch saved");
      setEditing(false);
      setOpenId(res.id);
      await qc.invalidateQueries({ queryKey: ["branches"] });
      await qc.invalidateQueries({ queryKey: ["branch"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const move = useMutation({
    mutationFn: (data: { profileId: string; branchId: string }) => transferEmployee({ data }),
    onSuccess: async () => {
      toast.success("Transfer recorded");
      await qc.invalidateQueries({ queryKey: ["branches"] });
      await qc.invalidateQueries({ queryKey: ["branch"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Branches"
        description="Each business keeps its own branches. People, attendance and leave stay with the branch they are in now. Older punches and pay are not rewritten."
        actions={canEdit ? <Button onClick={() => { setEditing(true); setOpenId(null); }}>New branch</Button> : null}
      />
      {list.isPending && !list.data ? <Skeleton className="h-40" /> : null}
      {list.isError && !list.data ? <EmptyState title="Could not load branches" description={list.error.message} /> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {(list.data ?? []).map((branch) => (
          <button key={branch.id} type="button" onClick={() => { setOpenId(branch.id); setEditing(false); }} className="text-left">
            <Surface className={`p-4 ${openId === branch.id ? "ring-1 ring-foreground/20" : ""}`}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-medium">{branch.name}</p>
                <Badge tone={branch.status === "active" ? "ok" : "muted"}>{branch.code}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{branch.address || "No address yet"}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {branch.people} people · {branch.present} on shift · {branch.leavePending} leave waiting
              </p>
            </Surface>
          </button>
        ))}
      </div>

      {editing && canEdit ? (
        <Surface className="p-5">
          <h2 className="font-display text-base font-semibold">New branch</h2>
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              save.mutate({
                name: String(fd.get("name") ?? ""),
                code: String(fd.get("code") ?? ""),
                address: String(fd.get("address") ?? ""),
                phone: String(fd.get("phone") ?? ""),
                email: String(fd.get("email") ?? ""),
                managerId: String(fd.get("managerId") ?? "") || null,
              });
            }}
          >
            <Field name="name" label="Name" />
            <Field name="code" label="Code" placeholder="BLR" />
            <Field name="address" label="Address" />
            <Field name="phone" label="Phone" />
            <Field name="email" label="Email" />
            <div>
              <Label htmlFor="managerId">Manager</Label>
              <Select id="managerId" name="managerId" defaultValue="">
                <option value="">None</option>
                {members.filter((person) => person.status === "active").map((person) => (
                  <option key={person.id} value={person.id}>{person.displayName}</option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={save.isPending}>Save branch</Button>
            </div>
          </form>
        </Surface>
      ) : null}

      {detail.data ? (
        <Surface className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">{detail.data.name}</h2>
              <p className="text-sm text-muted-foreground">
                {detail.data.code} · {detail.data.status} · {detail.data.phone || "No phone"} · {detail.data.email || "No email"}
              </p>
            </div>
          </div>
          <h3 className="mt-5 text-sm font-medium">People</h3>
          <ul className="mt-2 divide-y divide-border">
            {detail.data.people.length === 0 ? <li className="py-3 text-sm text-muted-foreground">Nobody is assigned here yet.</li> : null}
            {detail.data.people.map((person) => (
              <li key={person.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <Link to="/employees/$employeeId" params={{ employeeId: person.id }} className="hover:underline">
                  {person.name}
                  <span className="ml-2 text-muted-foreground">{person.title}</span>
                </Link>
                <span className="text-xs text-muted-foreground">{person.onShift ? "On shift" : person.status}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-sm font-medium">Leave</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {detail.data.leave.length === 0 ? <li className="text-muted-foreground">No leave requests.</li> : null}
            {detail.data.leave.map((row) => (
              <li key={row.id}>{row.name} · {row.kind} · {row.startsOn} to {row.endsOn} · {row.status}</li>
            ))}
          </ul>
          {canEdit ? (
            <form
              className="mt-5 flex flex-wrap items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const fd = new FormData(event.currentTarget);
                move.mutate({ profileId: String(fd.get("profileId") ?? ""), branchId: detail.data!.id });
                event.currentTarget.reset();
              }}
            >
              <div>
                <Label htmlFor="profileId">Move someone here</Label>
                <Select id="profileId" name="profileId" required defaultValue="">
                  <option value="" disabled>Choose a person</option>
                  {members.filter((person) => person.status !== "disabled").map((person) => (
                    <option key={person.id} value={person.id}>{person.displayName}</option>
                  ))}
                </Select>
              </div>
              <Button type="submit" disabled={move.isPending}>Transfer</Button>
            </form>
          ) : null}
          {detail.data.transfers.length > 0 ? (
            <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
              {detail.data.transfers.map((row) => (
                <li key={row.id}>{row.on}: {row.name} from {row.from ?? "unassigned"} to {row.to}{row.by ? ` · by ${row.by}` : ""}</li>
              ))}
            </ul>
          ) : null}
        </Surface>
      ) : null}
    </div>
  );
}

function Field({ name, label, placeholder }: { name: string; label: string; placeholder?: string }) {
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} placeholder={placeholder} />
    </div>
  );
}
