import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { listAway, requestAway, reviewAway } from "@/lib/server/life";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Textarea } from "@/components/ui/forms";
import { EmptyState } from "@/components/marks";

export const Route = createFileRoute("/_app/wfh")({ component: AwayPage });

function AwayPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [starts, setStarts] = useState(today);
  const [ends, setEnds] = useState(today);
  const [reason, setReason] = useState("");
  const away = useQuery(withCache(["away", starts, ends], () => listAway({ data: { startsOn: starts, endsOn: ends } })));
  const qc = useQueryClient();
  const ask = useMutation({
    mutationFn: () => {
      const data = { startsOn: starts, endsOn: ends, reason };
      return runOrQueue("away", data, () => requestAway({ data }));
    },
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        return;
      }
      toast.success("Away request sent");
      setReason("");
      await qc.invalidateQueries({ queryKey: ["away"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const review = useMutation({
    mutationFn: (data: { id: string; status: "approved" | "declined" }) => reviewAway({ data }),
    onSuccess: async () => {
      toast.success("Updated");
      await qc.invalidateQueries({ queryKey: ["away"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Work away</h1>
        <p className="mt-1 text-sm text-muted-foreground">A day at home still counts as a working day. It does not use leave.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="away-start">From</Label>
          <Input id="away-start" type="date" value={starts} onChange={(event) => setStarts(event.target.value)} />
        </div>
        <div>
          <Label htmlFor="away-end">To</Label>
          <Input id="away-end" type="date" value={ends} onChange={(event) => setEnds(event.target.value)} />
        </div>
      </div>
      <div>
        <Label htmlFor="away-reason">Why</Label>
        <Textarea id="away-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="What you will be doing" />
      </div>
      <div className="text-sm text-muted-foreground">
        {away.data && away.data.overlap.length > 0
          ? `Also away then: ${away.data.overlap.map((person) => person.name).join(", ")}`
          : "No one else is approved to work away in this period."}
      </div>
      <Button className="w-full" disabled={ask.isPending || !reason.trim()} onClick={() => ask.mutate()}>
        Request work away
      </Button>
      {away.isPending && !away.data ? <Skeleton className="h-20" /> : null}
      {away.isError && !away.data ? <EmptyState title="Could not load away days" description={away.error.message} /> : null}
      {away.data && away.data.mine.length > 0 ? (
        <ul className="divide-y divide-border">
          {away.data.mine.map((row) => (
            <li key={row.id} className="flex items-center justify-between py-2 text-sm">
              <span>{row.startsOn} to {row.endsOn} · {row.reason}</span>
              <Badge tone={row.status === "approved" ? "ok" : row.status === "declined" ? "danger" : "warn"}>{row.status}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      {away.data && away.data.queue.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold">Waiting on you</h2>
          {away.data.queue.map((row) => (
            <div key={row.id} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">{row.name}</p>
              <p className="text-muted-foreground">{row.startsOn} to {row.endsOn} · {row.reason}</p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "approved" })}>Approve</Button>
                <Button size="sm" variant="secondary" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "declined" })}>Decline</Button>
              </div>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
