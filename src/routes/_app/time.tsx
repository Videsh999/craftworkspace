import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { calculateOvertime, clockIn, clockOut, listAttendance, listOvertime } from "@/lib/server/platform";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { formatInr } from "@/lib/utils";

export const Route = createFileRoute("/_app/time")({ component: TimePage });

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { hour: "numeric", minute: "2-digit", month: "short", day: "numeric" });
}

function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function TimePage() {
  const qc = useQueryClient();
  const list = useQuery(withCache(["attendance"], listAttendance));
  const overtime = useQuery(withCache(["overtime"], listOvertime));
  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof calculateOvertime>> | null>(null);
  const run = useMutation({
    mutationFn: () => calculateOvertime({ data: { profileIds: picked } }),
    onSuccess: (data) => setResult(data),
    onError: (err) => toast.error(err.message),
  });
  function toggle(id: string) {
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    setResult(null);
  }
  const inn = useMutation({
    mutationFn: (note: string) => runOrQueue("clock-in", { note }, () => clockIn({ data: { note } })),
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        return;
      }
      toast.success("Clocked in");
      await qc.invalidateQueries({ queryKey: ["attendance"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
      await qc.invalidateQueries({ queryKey: ["pay"] });
      await qc.invalidateQueries({ queryKey: ["overtime"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const out = useMutation({
    mutationFn: () => runOrQueue("clock-out", {}, () => clockOut()),
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        return;
      }
      toast.success("Clocked out");
      await qc.invalidateQueries({ queryKey: ["attendance"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
      await qc.invalidateQueries({ queryKey: ["pay"] });
      await qc.invalidateQueries({ queryKey: ["overtime"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const open = list.data?.find((row) => row.mine && !row.clockOut);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Attendance"
        title="Clock"
        description="Clock in when the day starts. Clock out when you leave. Time past 8 hours in one day is overtime."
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
      {overtime.isPending ? <Skeleton className="h-24" /> : null}
      {overtime.data ? (
        <Surface className="p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-base font-semibold">Overtime this month</h2>
            <p className="text-sm text-muted-foreground">
              {overtime.data.totals.people} {overtime.data.totals.people === 1 ? "person" : "people"} · {hours(overtime.data.totals.overtimeMinutes)} · {formatInr(overtime.data.totals.overtimePay)}
            </p>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {overtime.data.people.map((person) => (
              <li key={person.id} className="flex flex-col gap-1 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2">
                  {overtime.data && overtime.data.people.length > 1 ? (
                    <input
                      type="checkbox"
                      className="size-4 accent-current"
                      checked={picked.includes(person.id)}
                      onChange={() => toggle(person.id)}
                    />
                  ) : null}
                  <span>
                    {person.name}
                    {person.mine ? <span className="text-muted-foreground"> · You</span> : null}
                    <span className="text-muted-foreground"> · {person.title}</span>
                  </span>
                </label>
                <span className="text-muted-foreground">
                  {hours(person.regularMinutes)} regular · {hours(person.overtimeMinutes)} overtime
                  {person.overtimePay > 0 ? ` · ${formatInr(person.overtimePay)}` : ""}
                </span>
              </li>
            ))}
          </ul>
          {overtime.data.people.length > 1 ? (
            <Button className="mt-4" disabled={picked.length < 2 || run.isPending} onClick={() => run.mutate()}>
              Calculate {picked.length > 1 ? `${picked.length} people` : "selected"}
            </Button>
          ) : null}
        </Surface>
      ) : null}
      {result ? (
        <Surface className="p-5">
          <h2 className="font-display text-base font-semibold">Calculated</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.totals.people} people · {hours(result.totals.regularMinutes)} regular · {hours(result.totals.overtimeMinutes)} overtime · {formatInr(result.totals.overtimePay)}
          </p>
          <ul className="mt-3 divide-y divide-border">
            {result.people.map((person) => (
              <li key={person.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{person.name}</span>
                <span className="text-muted-foreground">
                  {hours(person.overtimeMinutes)} · {formatInr(person.overtimePay)}
                </span>
              </li>
            ))}
          </ul>
        </Surface>
      ) : null}
      {list.isPending && !list.data ? <Skeleton className="h-40" /> : null}
      {list.isError && !list.data ? <EmptyState title="Could not load times" description={list.error.message} /> : null}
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
