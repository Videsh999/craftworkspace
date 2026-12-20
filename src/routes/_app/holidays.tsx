import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { addHoliday, listHolidays } from "@/lib/server/life";
import { withCache } from "@/lib/offline";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { EmptyState } from "@/components/marks";
import { formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/holidays")({ component: HolidaysPage });

function HolidaysPage() {
  const days = useQuery(withCache(["holidays"], listHolidays));
  const qc = useQueryClient();
  const add = useMutation({
    mutationFn: (data: { name: string; on: string }) => addHoliday({ data }),
    onSuccess: async () => {
      toast.success("Holiday added");
      await qc.invalidateQueries({ queryKey: ["holidays"] });
      await qc.invalidateQueries({ queryKey: ["day"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const year = new Date().getFullYear();

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Holidays {year}</h1>
        <p className="mt-1 text-sm text-muted-foreground">The national days start the list. Leadership can add the ones this business actually closes for.</p>
      </div>
      {days.isPending && !days.data ? <Skeleton className="h-40" /> : null}
      {days.isError && !days.data ? <EmptyState title="Could not load holidays" description={days.error.message} /> : null}
      {days.data ? (
        <ul className="divide-y divide-border">
          {days.data.days.map((day) => {
            const date = new Date(`${day.on}T00:00:00`);
            const month = date.toLocaleString("en", { month: "short" }).toUpperCase();
            return (
              <li key={day.id} className="flex items-center gap-3 py-3">
                <span className="grid w-12 place-items-center rounded-lg border border-border py-1 text-center">
                  <span className="text-[10px] text-muted-foreground">{month}</span>
                  <span className="font-display text-lg font-semibold leading-none">{date.getDate()}</span>
                </span>
                <span>
                  <span className="block text-sm font-medium">{day.name}</span>
                  <span className="text-xs text-muted-foreground">{formatShortDate(day.on)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
      {days.data?.canAdd ? (
        <form
          className="grid gap-3 rounded-2xl border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const fd = new FormData(event.currentTarget);
            add.mutate({ name: String(fd.get("name") ?? ""), on: String(fd.get("on") ?? "") });
            event.currentTarget.reset();
          }}
        >
          <div>
            <Label htmlFor="hol-name">Add a closing day</Label>
            <Input id="hol-name" name="name" required placeholder="Founders day" />
          </div>
          <Input name="on" type="date" required aria-label="Holiday date" />
          <Button type="submit" disabled={add.isPending}>Add</Button>
        </form>
      ) : null}
    </div>
  );
}
