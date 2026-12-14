import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { listPay, recordPay, setSalary } from "@/lib/server/platform";
import { formatInr } from "@/lib/utils";

export const Route = createFileRoute("/_app/pay")({ component: PayPage });

function hours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function Bars({ week }: { week: { day: string; minutes: number }[] }) {
  const max = Math.max(1, ...week.map((d) => d.minutes));
  if (week.length === 0) return <p className="text-xs text-muted-foreground">No hours in the last six days.</p>;
  return (
    <div className="flex h-16 items-end gap-1.5" aria-hidden="true">
      {week.map((d) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
          <div className="w-full rounded-sm bg-brand/80" style={{ height: `${Math.max(8, (d.minutes / max) * 100)}%` }} />
          <span className="text-[10px] text-muted-foreground">{d.day.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}

function PayPage() {
  const qc = useQueryClient();
  const pay = useQuery({ queryKey: ["pay"], queryFn: () => listPay() });
  const save = useMutation({
    mutationFn: (data: { profileId: string; monthlyPay: number }) => setSalary({ data }),
    onSuccess: async () => {
      toast.success("Salary saved");
      await qc.invalidateQueries({ queryKey: ["pay"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const paid = useMutation({
    mutationFn: (data: { profileId: string; amount: number; note?: string }) => recordPay({ data }),
    onSuccess: async () => {
      toast.success("Payment recorded");
      await qc.invalidateQueries({ queryKey: ["pay"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Payroll"
        title="Pay"
        description="Monthly pay, what has been given this month, and what is still to give. The score is finished work against work assigned this month. Hours come from the clock."
      />
      {pay.isPending ? <Skeleton className="h-48" /> : null}
      {pay.isError ? <EmptyState title="Could not load pay" description={pay.error.message} /> : null}
      {pay.data?.people.length === 0 ? <EmptyState title="No people in view" description="Enroll someone, or clock your own time." /> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {pay.data?.people.map((person) => (
          <Surface key={person.id} className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold">{person.name}</h2>
                <p className="text-xs text-muted-foreground">{person.title}</p>
              </div>
              <p className="text-sm">{person.performance == null ? "No work yet" : `${person.performance}% work`}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Monthly</p>
                <p className="font-medium">{formatInr(person.monthlyPay)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="font-medium">{formatInr(person.paidThisMonth)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{person.mine && !pay.data?.canManage ? "Left for you" : person.remaining >= 0 ? "Still to give" : "Paid ahead"}</p>
                <p className="font-medium">{formatInr(Math.abs(person.remaining))}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {hours(person.monthMinutes)} this month · {person.completed} of {person.assigned} pieces finished
            </p>
            <Bars week={person.week} />
            {pay.data?.canManage ? (
              <form
                className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const fd = new FormData(event.currentTarget);
                  const action = String(fd.get("action") ?? "salary");
                  if (action === "pay") {
                    paid.mutate({ profileId: person.id, amount: Number(fd.get("amount")), note: String(fd.get("note") ?? "") });
                  } else {
                    save.mutate({ profileId: person.id, monthlyPay: Number(fd.get("monthly")) });
                  }
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor={`monthly-${person.id}`}>Monthly pay</Label>
                  <Input id={`monthly-${person.id}`} name="monthly" type="number" min={0} defaultValue={person.monthlyPay} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`amount-${person.id}`}>Payment now</Label>
                  <Input id={`amount-${person.id}`} name="amount" type="number" min={0} placeholder="0" />
                </div>
                <Input name="note" placeholder="Note, optional" className="sm:col-span-2" />
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" name="action" value="salary" variant="secondary" disabled={save.isPending}>
                    Save salary
                  </Button>
                  <Button type="submit" name="action" value="pay" disabled={paid.isPending}>
                    Record payment
                  </Button>
                </div>
              </form>
            ) : null}
          </Surface>
        ))}
      </div>
      {pay.data && pay.data.entries.length > 0 ? (
        <Surface className="p-5">
          <h2 className="font-display text-base font-semibold">Payments this view</h2>
          <ul className="mt-3 divide-y divide-border">
            {pay.data.entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>
                  {entry.name}
                  <span className="text-muted-foreground"> · {entry.paidOn}</span>
                  {entry.note ? <span className="text-muted-foreground"> · {entry.note}</span> : null}
                </span>
                <span>{formatInr(entry.amount)}</span>
              </li>
            ))}
          </ul>
        </Surface>
      ) : null}
    </div>
  );
}
