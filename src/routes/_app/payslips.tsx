import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listPayslips } from "@/lib/server/life";
import { withCache } from "@/lib/offline";
import { Skeleton } from "@/components/ui/display";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/marks";
import { formatInr, formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/payslips")({ component: PayslipsPage });

function PayslipsPage() {
  const slips = useQuery(withCache(["payslips"], listPayslips));

  function download(slip: { paidOn: string; amount: number; note: string }) {
    if (!slips.data) return;
    const text = [
      "Craft payslip",
      slips.data.name,
      slips.data.title,
      `Paid on ${slip.paidOn}`,
      `Amount ${formatInr(slip.amount)}`,
      slips.data.monthlyPay ? `Monthly pay ${formatInr(slips.data.monthlyPay)}` : "",
      slip.note,
    ].filter(Boolean).join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `craft-payslip-${slip.paidOn}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Payslips</h1>
        <p className="mt-1 text-sm text-muted-foreground">Only months someone actually paid you. Empty months are not listed.</p>
      </div>
      {slips.isPending && !slips.data ? <Skeleton className="h-40" /> : null}
      {slips.isError && !slips.data ? <EmptyState title="Could not load payslips" description={slips.error.message} /> : null}
      {slips.data && slips.data.slips.length === 0 ? (
        <EmptyState title="No payslip yet" description={slips.data.monthlyPay ? `Your monthly pay is set at ${formatInr(slips.data.monthlyPay)}. A slip appears when a payment is recorded.` : "A slip appears when leadership records a payment."} />
      ) : null}
      {slips.data && slips.data.slips.length > 0 ? (
        <ul className="divide-y divide-border">
          {slips.data.slips.map((slip) => (
            <li key={slip.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium">{formatShortDate(slip.paidOn)}</p>
                <p className="text-sm text-muted-foreground">{formatInr(slip.amount)}{slip.note ? ` · ${slip.note}` : ""}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => download(slip)}>Save</Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
