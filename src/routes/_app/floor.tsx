import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label, Select } from "@/components/ui/forms";
import { BUSINESS_TYPE_LABEL } from "@/lib/types";
import { listFloor, logFloorSale } from "@/lib/server/platform";
import { formatInr } from "@/lib/utils";
import { useWorkspace } from "@/components/workspace";

export const Route = createFileRoute("/_app/floor")({ component: FloorPage });

function FloorPage() {
  const { org } = useWorkspace();
  const qc = useQueryClient();
  const floor = org.businessType === "restaurant" || org.businessType === "salon";
  const book = useQuery({ queryKey: ["floor"], queryFn: () => listFloor(), enabled: floor });
  const log = useMutation({
    mutationFn: (data: { label: string; amount: number; kind: string }) => logFloorSale({ data }),
    onSuccess: async () => {
      toast.success("Saved to the floor book");
      await qc.invalidateQueries({ queryKey: ["floor"] });
    },
    onError: (err) => toast.error(err.message),
  });

  if (!floor) {
    return (
      <EmptyState
        title="This business does not run a floor"
        description={`${org.name} is a ${BUSINESS_TYPE_LABEL[org.businessType].toLowerCase()} portal. Work, clients and pay live in the rest of TronX. The floor book is for restaurants and salons.`}
      />
    );
  }

  const noun = org.businessType === "salon" ? "service" : "table";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={org.businessType === "salon" ? "Chair" : "Floor"}
        title={org.businessType === "salon" ? "Chair book" : "Floor book"}
        description="What each person logged today. This is the book inside TronX. A live cash-register feed is not connected."
      />
      <Surface className="p-5">
        <p className="text-sm text-muted-foreground">Today</p>
        <p className="font-display text-2xl font-semibold">{formatInr(book.data?.total ?? 0)}</p>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_8rem_8rem_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            const fd = new FormData(event.currentTarget);
            log.mutate({
              label: String(fd.get("label") ?? ""),
              amount: Number(fd.get("amount")),
              kind: String(fd.get("kind") ?? "bill"),
            });
            event.currentTarget.reset();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="floor-label">{noun === "service" ? "Guest or service" : "Table or order"}</Label>
            <Input id="floor-label" name="label" required placeholder={noun === "service" ? "Cut and colour" : "Table 4"} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="floor-amount">Amount</Label>
            <Input id="floor-amount" name="amount" type="number" min={0} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="floor-kind">Kind</Label>
            <Select id="floor-kind" name="kind" defaultValue={noun === "service" ? "service" : "bill"}>
              <option value="bill">Bill</option>
              <option value="order">Order</option>
              <option value="service">Service</option>
            </Select>
          </div>
          <Button type="submit" disabled={log.isPending}>
            Log
          </Button>
        </form>
      </Surface>
      {book.isPending ? <Skeleton className="h-32" /> : null}
      {book.isError ? <EmptyState title="Could not load the book" description={book.error.message} /> : null}
      {book.data && book.data.byPerson.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {book.data.byPerson.map((person) => (
            <Surface key={person.name} className="p-4">
              <p className="text-sm font-medium">{person.name}</p>
              <p className="text-xs text-muted-foreground">{person.count} logged</p>
              <p className="mt-2 font-display text-lg">{formatInr(person.amount)}</p>
            </Surface>
          ))}
        </div>
      ) : null}
      {book.data && book.data.sales.length === 0 ? (
        <EmptyState title="Nothing logged today" description="The first bill or service starts the book." />
      ) : null}
      {book.data && book.data.sales.length > 0 ? (
        <Surface className="divide-y divide-border">
          {book.data.sales.map((sale) => (
            <div key={sale.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <span>
                {sale.label}
                <span className="text-muted-foreground"> · {sale.name}</span>
              </span>
              <span>{formatInr(sale.amount)}</span>
            </div>
          ))}
        </Surface>
      ) : null}
    </div>
  );
}
