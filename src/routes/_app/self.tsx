import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { ROLE_LABEL } from "@/lib/types";
import { updateEmployee } from "@/lib/server/people";
import { getSelfService, reviewLeave } from "@/lib/server/self";
import { withCache } from "@/lib/offline";

export const Route = createFileRoute("/_app/self")({ component: SelfPage });

function SelfPage() {
  const { me } = useWorkspace();
  const qc = useQueryClient();
  const self = useQuery(withCache(["self"], getSelfService));
  const save = useMutation({
    mutationFn: (data: { phone: string; location: string; emergencyContact: string; dob: string }) =>
      updateEmployee({
        data: {
          id: me.id,
          name: me.displayName,
          email: me.email ?? "",
          phone: data.phone,
          location: data.location,
          emergencyContact: data.emergencyContact,
          dob: data.dob,
        },
      }),
    onSuccess: async () => {
      toast.success("Your record was saved");
      await qc.invalidateQueries({ queryKey: ["self"] });
      await qc.invalidateQueries({ queryKey: ["workspace"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const review = useMutation({
    mutationFn: (data: { id: string; status: "approved" | "declined" }) => reviewLeave({ data }),
    onSuccess: async () => {
      toast.success("Leave updated");
      await qc.invalidateQueries({ queryKey: ["self"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Employee"
        title="My desk"
        description="Your record, your leave, and the doors to your time and pay. You do not need the company screens for these."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" asChild>
              <Link to="/leave">Time off</Link>
            </Button>
            <Button size="sm" variant="secondary" asChild>
              <Link to="/wfh">Work away</Link>
            </Button>
            <Button size="sm" variant="secondary" asChild>
              <Link to="/expenses">Claims</Link>
            </Button>
            <Button size="sm" variant="secondary" asChild>
              <Link to="/payslips">Payslips</Link>
            </Button>
          </div>
        }
      />
      {self.isPending && !self.data ? <Skeleton className="h-40" /> : null}
      {self.isError && !self.data ? <EmptyState title="Could not open your desk" description={self.error.message} /> : null}
      {self.data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Surface className="p-4">
              <p className="text-xs text-muted-foreground">Casual left</p>
              <p className="font-display text-2xl font-semibold">{self.data.balance.casual.left}</p>
              <p className="text-xs text-muted-foreground">{self.data.balance.casual.used} of {self.data.balance.casual.allowance} used</p>
            </Surface>
            <Surface className="p-4">
              <p className="text-xs text-muted-foreground">Sick left</p>
              <p className="font-display text-2xl font-semibold">{self.data.balance.sick.left}</p>
              <p className="text-xs text-muted-foreground">{self.data.balance.sick.used} of {self.data.balance.sick.allowance} used</p>
            </Surface>
            <Surface className="p-4">
              <p className="text-xs text-muted-foreground">Unpaid used</p>
              <p className="font-display text-2xl font-semibold">{self.data.balance.unpaid.used}</p>
              <p className="text-xs text-muted-foreground">No yearly cap</p>
            </Surface>
          </div>

          <Surface className="p-5">
            <h2 className="font-display text-base font-semibold">{self.data.person.name}</h2>
            <p className="text-sm text-muted-foreground">
              {self.data.person.code ? `${self.data.person.code} · ` : ""}
              {ROLE_LABEL[self.data.person.role]} · {self.data.person.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{self.data.person.email}</p>
            <form
              className="mt-4 grid gap-3 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                const fd = new FormData(event.currentTarget);
                save.mutate({
                  phone: String(fd.get("phone") ?? ""),
                  location: String(fd.get("location") ?? ""),
                  emergencyContact: String(fd.get("emergency") ?? ""),
                  dob: String(fd.get("dob") ?? ""),
                });
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="self-phone">Phone</Label>
                <Input id="self-phone" name="phone" defaultValue={self.data.person.phone ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="self-location">Location</Label>
                <Input id="self-location" name="location" defaultValue={self.data.person.location ?? ""} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="self-dob">Birthday</Label>
                <Input id="self-dob" name="dob" type="date" defaultValue={self.data.person.dob?.slice(0, 10) ?? ""} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="self-emergency">Emergency contact</Label>
                <Input id="self-emergency" name="emergency" defaultValue={self.data.person.emergencyContact ?? ""} placeholder="Name and phone" />
              </div>
              <Button type="submit" disabled={save.isPending} className="sm:w-fit">
                Save my record
              </Button>
            </form>
          </Surface>

          <Surface className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold">Time off</h2>
              <Button size="sm" asChild>
                <Link to="/leave">Ask</Link>
              </Button>
            </div>
            {self.data.requests.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">No leave requests yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {self.data.requests.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>
                      {row.kind} · {row.startsOn} to {row.endsOn} · {row.days} day{row.days === 1 ? "" : "s"}
                      {row.reason ? <span className="text-muted-foreground"> · {row.reason}</span> : null}
                    </span>
                    <Badge tone={row.status === "approved" ? "ok" : row.status === "declined" ? "danger" : "warn"}>{row.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Surface>

          {self.data.queue.length > 0 ? (
            <Surface className="p-5">
              <h2 className="font-display text-base font-semibold">Waiting for you</h2>
              <ul className="mt-3 divide-y divide-border">
                {self.data.queue.map((row) => (
                  <li key={row.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-muted-foreground">
                        {row.kind} · {row.startsOn} to {row.endsOn} · {row.days} day{row.days === 1 ? "" : "s"}
                        {row.reason ? ` · ${row.reason}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "approved" })}>
                        Approve
                      </Button>
                      <Button size="sm" variant="secondary" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "declined" })}>
                        Decline
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Surface>
          ) : null}
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <Link to="/time" className="text-brand">Clock</Link>
            <Link to="/my-work" className="text-brand">My work</Link>
            <Link to="/meetings" className="text-brand">Meetings</Link>
            <Link to="/chat" className="text-brand">Chat</Link>
            <Link to="/holidays" className="text-brand">Holidays</Link>
            <Link to="/settings" className="text-brand">Settings</Link>
          </div>
        </>
      ) : null}
    </div>
  );
}
