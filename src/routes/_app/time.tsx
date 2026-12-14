import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { clockIn, clockOut, listAttendance } from "@/lib/server/platform";

export const Route = createFileRoute("/_app/time")({ component: TimePage });

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" });
}

function TimePage() {
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ["attendance"], queryFn: () => listAttendance() });
  const inn = useMutation({
    mutationFn: (note: string) => clockIn({ data: { note } }),
    onSuccess: async () => {
      toast.success("Clocked in");
      await qc.invalidateQueries({ queryKey: ["attendance"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const out = useMutation({
    mutationFn: () => clockOut(),
    onSuccess: async () => {
      toast.success("Clocked out");
      await qc.invalidateQueries({ queryKey: ["attendance"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const open = list.data?.find((row) => row.mine && !row.clockOut);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attendance"
        title="Time"
        description="Clock in when the day starts. Clock out when you leave. Leadership sees the team. Everyone else sees their own times."
      />
      <Surface className="p-5">
        <p className="text-sm">{open ? `On shift since ${when(open.clockIn)}` : "You are not on shift."}</p>
        {open ? (
          <Button className="mt-4" disabled={out.isPending} onClick={() => out.mutate()}>
            Clock out
          </Button>
        ) : (
          <form
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              const note = String(new FormData(event.currentTarget).get("note") ?? "");
              inn.mutate(note);
              event.currentTarget.reset();
            }}
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <Label htmlFor="shift-note">Note</Label>
              <Input id="shift-note" name="note" placeholder="Floor, desk, or site" />
            </div>
            <Button type="submit" disabled={inn.isPending}>
              Clock in
            </Button>
          </form>
        )}
      </Surface>
      {list.isPending ? <Skeleton className="h-40" /> : null}
      {list.isError ? <EmptyState title="Could not load times" description={list.error.message} /> : null}
      {list.data && list.data.length === 0 ? (
        <EmptyState title="No shifts yet" description="Clock in to start the record." />
      ) : null}
      {list.data && list.data.length > 0 ? (
        <Surface className="divide-y divide-border">
          {list.data.map((row) => (
            <div key={row.id} className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">{row.name}</p>
                <p className="text-xs text-muted-foreground">{row.note || "No note"}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                {when(row.clockIn)}
                {row.clockOut ? ` – ${when(row.clockOut)}` : " – on shift"}
              </p>
            </div>
          ))}
        </Surface>
      ) : null}
    </div>
  );
}
