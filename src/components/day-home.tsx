import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { clockIn, clockOut } from "@/lib/server/platform";
import { getDay } from "@/lib/server/life";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { PersonAvatar, Skeleton } from "@/components/ui/display";
import { EmptyState } from "@/components/marks";
import { firstName, formatShortDate, greetingForHour } from "@/lib/utils";

const actions = [
  { to: "/leave", label: "Time off" },
  { to: "/wfh", label: "Work away" },
  { to: "/payslips", label: "Payslips" },
  { to: "/expenses", label: "Claim" },
  { to: "/holidays", label: "Holidays" },
] as const;

export function DayHome() {
  const { me } = useWorkspace();
  const day = useQuery({ ...withCache(["day"], getDay), refetchInterval: 20_000 });
  const qc = useQueryClient();
  const punch = useMutation({
    mutationFn: (inn: boolean) =>
      runOrQueue(inn ? "clock-in" : "clock-out", {}, () => (inn ? clockIn({ data: { note: "" } }) : clockOut())).then((res) => ({
        ...res,
        inn,
      })),
    onSuccess: async (res) => {
      if (res.queued) {
        qc.setQueryData(["day"], (old: { clockedIn: boolean; clockInAt: string | null } | undefined) =>
          old ? { ...old, clockedIn: res.inn, clockInAt: res.inn ? new Date().toISOString() : null } : old,
        );
        toast.success(SAVED_ON_PHONE);
        return;
      }
      toast.success(res.inn ? "You are clocked in" : "You are clocked out");
      await qc.invalidateQueries({ queryKey: ["day"] });
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const hour = new Date().getHours();

  if (!day.data && day.isPending) return <Skeleton className="h-64" />;
  if (!day.data) return <EmptyState title="Could not open today" description={day.error?.message ?? "Try again."} />;

  const hours = Math.floor(day.data.todayMinutes / 60);
  const mins = day.data.todayMinutes % 60;
  const worked = `${hours}h ${mins}m`;

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center gap-3">
        <PersonAvatar person={me} />
        <div>
          <p className="text-xs text-muted-foreground">{greetingForHour(hour)}</p>
          <h1 className="font-display text-xl font-semibold">{firstName(me.displayName)}</h1>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="shrink-0 rounded-full border border-border px-3 py-1.5 text-sm hover:bg-accent"
          >
            {action.label}
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">Today</p>
        <p className="mt-2 font-medium">{formatShortDate(new Date().toISOString())}</p>
        <p className="text-sm text-muted-foreground">{worked} of an 8 hour day</p>
        <Button className="mt-4 w-full" disabled={punch.isPending} onClick={() => punch.mutate(!day.data.clockedIn)}>
          {day.data.clockedIn ? "Clock out" : "Clock in"}
        </Button>
        {day.data.pendingMine > 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{day.data.pendingMine} request{day.data.pendingMine === 1 ? "" : "s"} still waiting.</p>
        ) : null}
      </section>

      <section>
        <h2 className="font-display text-base font-semibold">Birthdays</h2>
        {day.data.birthdays.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No birthdays in the next three weeks. Add yours on Me if it is missing.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {day.data.birthdays.map((person) => (
              <li key={person.id} className="flex items-center justify-between py-2 text-sm">
                <span>{person.name}</span>
                <span className="text-muted-foreground">{person.away === 0 ? "Today" : formatShortDate(person.on)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold">Notices</h2>
          <Link to="/wall" className="text-sm text-brand">Wall</Link>
        </div>
        {day.data.notices.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Nothing posted. The wall is there when someone has news.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {day.data.notices.map((notice) => (
              <li key={notice.id} className="rounded-xl border border-border px-3 py-2">
                <p className="text-sm font-medium">{notice.title}</p>
                <p className="text-sm text-muted-foreground">{notice.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link to="/holidays" className="block rounded-2xl border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground">Next holiday</p>
        <p className="mt-1 font-medium">{day.data.nextHoliday ? day.data.nextHoliday.name : "None on the calendar"}</p>
        {day.data.nextHoliday ? <p className="text-sm text-muted-foreground">{formatShortDate(day.data.nextHoliday.on)}</p> : null}
      </Link>

      <InstallPhone />
    </div>
  );
}

function InstallPhone() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return (
    <section className="rounded-2xl border border-border p-4">
      <h2 className="font-display text-base font-semibold">Keep Craft on your phone</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Install it from this browser. It opens full screen, like an app, without an app store.
      </p>
      {prompt ? (
        <Button
          className="mt-3"
          variant="secondary"
          onClick={() => {
            void prompt.prompt();
          }}
        >
          Install
        </Button>
      ) : (
        <a className="mt-3 inline-block text-sm text-brand" href="/?install=1">
          How to add it to your home screen
        </a>
      )}
    </section>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}
