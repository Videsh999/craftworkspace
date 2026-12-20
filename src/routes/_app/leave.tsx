import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { getLeaveBook } from "@/lib/server/life";
import { getSelfService, requestLeave, reviewLeave } from "@/lib/server/self";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Textarea } from "@/components/ui/forms";
import { EmptyState } from "@/components/marks";

export const Route = createFileRoute("/_app/leave")({ component: LeavePage });

function daysBetween(start: string, end: string) {
  if (!start || !end) return 0;
  const a = new Date(`${start}T00:00:00Z`).getTime();
  const b = new Date(`${end}T00:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return 0;
  return Math.round((b - a) / 86_400_000) + 1;
}

function LeavePage() {
  const { members, me } = useWorkspace();
  const book = useQuery(withCache(["leave-book"], getLeaveBook));
  const self = useQuery(withCache(["self"], getSelfService));
  const qc = useQueryClient();
  const today = new Date().toISOString().slice(0, 10);
  const [starts, setStarts] = useState(today);
  const [ends, setEnds] = useState(today);
  const [kind, setKind] = useState("casual");
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState<string[]>([]);
  const days = daysBetween(starts, ends);
  const ask = useMutation({
    mutationFn: () => {
      const data = { kind, startsOn: starts, endsOn: ends, reason: note, notifyIds: notify };
      return runOrQueue("leave", data, () => requestLeave({ data }));
    },
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        return;
      }
      toast.success("Leave sent");
      setNote("");
      await qc.invalidateQueries({ queryKey: ["leave-book"] });
      await qc.invalidateQueries({ queryKey: ["self"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const review = useMutation({
    mutationFn: (data: { id: string; status: "approved" | "declined" }) => reviewLeave({ data }),
    onSuccess: async () => {
      toast.success("Updated");
      await qc.invalidateQueries({ queryKey: ["self"] });
      await qc.invalidateQueries({ queryKey: ["leave-book"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const chosen = book.data?.types.find((type) => type.id === kind);
  const open = useMemo(() => (book.data?.types ?? []).filter((type) => type.available && (type.left === null || type.left >= Math.max(days, 1))), [book.data, days]);
  const closed = (book.data?.types ?? []).filter((type) => !open.includes(type));

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Time off</h1>
      </div>
      {book.isPending && !book.data ? <Skeleton className="h-40" /> : null}
      {book.isError && !book.data ? <EmptyState title="Could not load leave" description={book.error.message} /> : null}
      {book.data ? (
        <>
          <section className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 rounded-2xl border border-border p-3">
            <div>
              <Label htmlFor="leave-start">From</Label>
              <Input id="leave-start" type="date" value={starts} onChange={(event) => setStarts(event.target.value)} />
            </div>
            <p className="pb-2 text-center text-sm text-muted-foreground">{days > 0 ? `${days} day${days === 1 ? "" : "s"}` : "—"}</p>
            <div>
              <Label htmlFor="leave-end">To</Label>
              <Input id="leave-end" type="date" value={ends} onChange={(event) => setEnds(event.target.value)} />
            </div>
          </section>

          <section>
            <h2 className="text-xs tracking-wide text-muted-foreground uppercase">Open</h2>
            <ul className="mt-2 divide-y divide-border">
              {open.map((type) => (
                <li key={type.id}>
                  <button
                    type="button"
                    onClick={() => setKind(type.id)}
                    className={`flex w-full items-center justify-between py-3 text-left ${kind === type.id ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    <span>
                      <span className="block text-sm font-medium text-foreground">{type.label}</span>
                      <span className="text-xs">{type.allowance === null ? "No yearly cap" : `${type.left} left · ${type.used} already held`}</span>
                    </span>
                    {kind === type.id ? <Badge tone="ok">Chosen</Badge> : null}
                  </button>
                </li>
              ))}
              {open.length === 0 ? <li className="py-3 text-sm text-muted-foreground">Nothing covers {days || "these"} day{days === 1 ? "" : "s"}.</li> : null}
            </ul>
          </section>

          {closed.length > 0 ? (
            <section>
              <h2 className="text-xs tracking-wide text-muted-foreground uppercase">Closed</h2>
              <ul className="mt-2 divide-y divide-border">
                {closed.map((type) => (
                  <li key={type.id} className="py-3">
                    <p className="text-sm">{type.label}</p>
                    <p className="text-xs text-muted-foreground">{type.reason || "Not enough days for this period."}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="leave-note">Note for the reviewer</Label>
            <Textarea id="leave-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What the team should know" />
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Tell teammates</legend>
            <p className="text-xs text-muted-foreground">They get a note in Inbox. Your manager is told either way.</p>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
              {members.filter((person) => person.id !== me.id && person.status !== "disabled").map((person) => (
                <li key={person.id}>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={notify.includes(person.id)}
                      onChange={(event) => setNotify((current) => (event.target.checked ? [...current, person.id] : current.filter((id) => id !== person.id)))}
                    />
                    {person.displayName}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <Button className="w-full" disabled={ask.isPending || days < 1 || !chosen?.available} onClick={() => ask.mutate()}>
            {days < 1 ? "Pick the dates" : `Ask for ${days} day${days === 1 ? "" : "s"}`}
          </Button>
        </>
      ) : null}

      {self.data && self.data.requests.length > 0 ? (
        <section>
          <h2 className="font-display text-base font-semibold">Yours</h2>
          <ul className="mt-2 divide-y divide-border">
            {self.data.requests.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{row.kind} · {row.startsOn} to {row.endsOn}</span>
                <Badge tone={row.status === "approved" ? "ok" : row.status === "declined" ? "danger" : "warn"}>{row.status}</Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {self.data && self.data.queue.length > 0 ? (
        <section>
          <h2 className="font-display text-base font-semibold">Waiting on you</h2>
          <ul className="mt-2 space-y-3">
            {self.data.queue.map((row) => (
              <li key={row.id} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-medium">{row.name}</p>
                <p className="text-muted-foreground">{row.kind} · {row.startsOn} to {row.endsOn} · {row.days} day{row.days === 1 ? "" : "s"}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "approved" })}>Approve</Button>
                  <Button size="sm" variant="secondary" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "declined" })}>Decline</Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
