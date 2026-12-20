import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { createClaim, listClaims, reviewClaim } from "@/lib/server/life";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Select, Textarea } from "@/components/ui/forms";
import { EmptyState } from "@/components/marks";
import { formatInr } from "@/lib/utils";

export const Route = createFileRoute("/_app/expenses")({ component: ClaimsPage });

const categories = [
  ["device", "Device"],
  ["travel", "Travel"],
  ["phone", "Phone"],
  ["meals", "Meals"],
  ["other", "Other"],
] as const;

function ClaimsPage() {
  const claims = useQuery(withCache(["claims"], listClaims));
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("travel");
  const [amount, setAmount] = useState("");
  const [spentOn, setSpentOn] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const add = useMutation({
    mutationFn: () => {
      const data = { category, amount: Number(amount), note, spentOn };
      return runOrQueue("claim", data, () => createClaim({ data }));
    },
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        setOpen(false);
        return;
      }
      toast.success("Claim sent");
      setOpen(false);
      setAmount("");
      setNote("");
      await qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const review = useMutation({
    mutationFn: (data: { id: string; status: "approved" | "declined" }) => reviewClaim({ data }),
    onSuccess: async () => {
      toast.success("Updated");
      await qc.invalidateQueries({ queryKey: ["claims"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Claims</h1>
      </div>
      {claims.isPending && !claims.data ? <Skeleton className="h-40" /> : null}
      {claims.isError && !claims.data ? <EmptyState title="Could not load claims" description={claims.error.message} /> : null}
      {claims.data && claims.data.mine.length === 0 && !open ? (
        <EmptyState title="No claims yet" description="When you spend for work, send it here. A manager approves it before it is paid." />
      ) : null}
      {claims.data && claims.data.mine.length > 0 ? (
        <ul className="divide-y divide-border">
          {claims.data.mine.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>
                <span className="block font-medium">{categories.find((item) => item[0] === row.category)?.[1] ?? row.category}</span>
                <span className="text-muted-foreground">{row.spentOn}{row.note ? ` · ${row.note}` : ""}</span>
              </span>
              <span className="text-right">
                <span className="block">{formatInr(row.amount)}</span>
                <Badge tone={row.status === "approved" ? "ok" : row.status === "declined" ? "danger" : "warn"}>{row.status}</Badge>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {open ? (
        <form
          className="space-y-3 rounded-2xl border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            add.mutate();
          }}
        >
          <div>
            <Label htmlFor="claim-cat">What it was</Label>
            <Select id="claim-cat" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="claim-amount">Amount</Label>
            <Input id="claim-amount" inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="claim-day">Spent on</Label>
            <Input id="claim-day" type="date" value={spentOn} onChange={(event) => setSpentOn(event.target.value)} required />
          </div>
          <div>
            <Label htmlFor="claim-note">Note</Label>
            <Textarea id="claim-note" value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={add.isPending}>Send claim</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button className="w-full" onClick={() => setOpen(true)}>Add a claim</Button>
      )}
      {claims.data && claims.data.queue.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold">Waiting on you</h2>
          {claims.data.queue.map((row) => (
            <div key={row.id} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">{row.name} · {formatInr(row.amount)}</p>
              <p className="text-muted-foreground">{row.category} · {row.spentOn}{row.note ? ` · ${row.note}` : ""}</p>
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
