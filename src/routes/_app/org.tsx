import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Label, Select } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { hasPerm } from "@/lib/permissions";
import { getOrgChart, setReportingManager } from "@/lib/server/branches";
import { ROLE_LABEL, type Role } from "@/lib/types";

export const Route = createFileRoute("/_app/org")({ component: OrgPage });

type Person = Awaited<ReturnType<typeof getOrgChart>>[number];

function OrgPage() {
  const { me } = useWorkspace();
  const canEdit = hasPerm(me.role, "employee.update");
  const qc = useQueryClient();
  const chart = useQuery({ queryKey: ["org-chart"], queryFn: () => getOrgChart() });
  const save = useMutation({
    mutationFn: (data: { profileId: string; managerId: string | null }) => setReportingManager({ data }),
    onSuccess: async () => {
      toast.success("Reporting line updated");
      await qc.invalidateQueries({ queryKey: ["org-chart"] });
      await qc.invalidateQueries({ queryKey: ["workspace"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const people = chart.data ?? [];
  const roots = useMemo(() => {
    const ids = new Set(people.map((person) => person.id));
    return people.filter((person) => !person.managerId || !ids.has(person.managerId));
  }, [people]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="People"
        title="Organization"
        description="Built from the managers and departments you already have. A small team can stay flat."
      />
      {chart.isPending && !chart.data ? <Skeleton className="h-48" /> : null}
      {chart.isError && !chart.data ? <EmptyState title="Could not draw the organization" description={chart.error.message} /> : null}
      {people.length === 0 && chart.data ? <EmptyState title="No one to show" description="Enroll people and the chart fills in." /> : null}
      <div className="space-y-3">
        {roots.map((person) => (
          <Node
            key={person.id}
            person={person}
            people={people}
            depth={0}
            canEdit={canEdit}
            pending={save.isPending}
            onSave={(profileId, managerId) => save.mutate({ profileId, managerId })}
            seen={new Set()}
          />
        ))}
      </div>
    </div>
  );
}

function Node({
  person,
  people,
  depth,
  canEdit,
  pending,
  onSave,
  seen,
}: {
  person: Person;
  people: Person[];
  depth: number;
  canEdit: boolean;
  pending: boolean;
  onSave: (profileId: string, managerId: string | null) => void;
  seen: Set<string>;
}) {
  const [open, setOpen] = useState(depth < 2);
  if (seen.has(person.id)) return null;
  const nextSeen = new Set(seen);
  nextSeen.add(person.id);
  const children = people.filter((other) => other.managerId === person.id && !nextSeen.has(other.id));
  return (
    <div className={depth ? "ml-4 border-l border-border pl-3" : ""}>
      <Surface className="p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => setOpen((value) => !value)} className="text-left">
            <p className="font-medium">{person.name}</p>
            <p className="text-xs text-muted-foreground">
              {ROLE_LABEL[person.role as Role] ?? person.role} · {person.title}
              {person.department ? ` · ${person.department}` : ""}
              {person.branch ? ` · ${person.branch}` : ""}
              {children.length ? ` · ${children.length} reporting` : ""}
            </p>
          </button>
          <Link to="/employees/$employeeId" params={{ employeeId: person.id }} className="text-xs text-muted-foreground hover:underline">
            Profile
          </Link>
        </div>
        {canEdit && open ? (
          <form
            className="mt-3 flex flex-wrap items-end gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              const managerId = String(fd.get("managerId") ?? "");
              onSave(person.id, managerId || null);
            }}
          >
            <div>
              <Label htmlFor={`mgr-${person.id}`}>Reports to</Label>
              <Select id={`mgr-${person.id}`} name="managerId" defaultValue={person.managerId ?? ""}>
                <option value="">Nobody</option>
                {people.filter((other) => other.id !== person.id).map((other) => (
                  <option key={other.id} value={other.id}>{other.name}</option>
                ))}
              </Select>
            </div>
            <Button type="submit" size="sm" variant="secondary" disabled={pending}>Save</Button>
          </form>
        ) : null}
      </Surface>
      {open ? (
        <div className="mt-2 space-y-2">
          {children.map((child) => (
            <Node key={child.id} person={child} people={people} depth={depth + 1} canEdit={canEdit} pending={pending} onSave={onSave} seen={nextSeen} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
