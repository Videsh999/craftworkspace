import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Video } from "lucide-react";
import { toast } from "sonner";
import type { ReactNode } from "react";
import { askLanceAi, getDashboard, listClients, listMyClientWork } from "@/lib/server/fns";
import { addSimpleClient } from "@/lib/server/clients";
import { clockIn, clockOut, createBusiness, getMyDesk, listBusinesses } from "@/lib/server/platform";
import { AssignWorkDialog } from "@/components/assign-work";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { PersonAvatar, ProgressRail, Skeleton } from "@/components/ui/display";
import { useWorkspace } from "@/components/workspace";
import { hasPerm, isExecOffice } from "@/lib/permissions";
import { readRecent, type RecentView } from "@/lib/recent";
import { Input, Select } from "@/components/ui/forms";
import { isOwnerEmail } from "@/lib/server/owner";
import { DayHome } from "@/components/day-home";
import { BUSINESS_TYPES, BUSINESS_TYPE_LABEL, CLIENT_STATUS_LABEL } from "@/lib/types";
import { firstName, formatInr, formatShortDate, greetingForHour, relativeTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/")({ component: DashboardPage });

function QuickStart() {
  const qc = useQueryClient();
  const businesses = useQuery({ queryKey: ["businesses"], queryFn: () => listBusinesses() });
  const addBiz = useMutation({
    mutationFn: (data: { name: string; businessType: string }) => createBusiness({ data }),
    onSuccess: async () => {
      toast.success("Business added");
      await qc.invalidateQueries({ queryKey: ["businesses"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const addClient = useMutation({
    mutationFn: (name: string) => addSimpleClient({ data: { name } }),
    onSuccess: async () => {
      toast.success("Client added");
      await qc.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (err) => toast.error(err.message),
  });
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Surface className="p-5">
        <h2 className="font-display text-base font-semibold">Add a business</h2>
        <p className="mt-1 text-sm text-muted-foreground">Restaurant, salon, software company, or startup. It stays on this account. No second email.</p>
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            const fd = new FormData(event.currentTarget);
            addBiz.mutate({ name: String(fd.get("name") ?? ""), businessType: String(fd.get("businessType") ?? "restaurant") });
            event.currentTarget.reset();
          }}
        >
          <Input name="name" required placeholder="Spice House" aria-label="Business name" className="sm:flex-1" />
          <Select name="businessType" defaultValue="restaurant" aria-label="Kind of business">
            {BUSINESS_TYPES.map((kind) => (
              <option key={kind} value={kind}>
                {BUSINESS_TYPE_LABEL[kind]}
              </option>
            ))}
          </Select>
          <Button type="submit" disabled={addBiz.isPending}>
            Add
          </Button>
        </form>
        {businesses.data && businesses.data.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {businesses.data.map((biz) => (
              <li key={biz.id}>
                {biz.name} · {BUSINESS_TYPE_LABEL[biz.businessType]}
              </li>
            ))}
          </ul>
        ) : null}
      </Surface>
      <Surface className="p-5">
        <h2 className="font-display text-base font-semibold">Add a client</h2>
        <p className="mt-1 text-sm text-muted-foreground">Someone this business works for. Type the name. That is the whole step.</p>
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            const name = String(new FormData(event.currentTarget).get("name") ?? "");
            addClient.mutate(name);
            event.currentTarget.reset();
          }}
        >
          <Input name="name" required placeholder="Big Bull" aria-label="Client name" className="sm:flex-1" />
          <Button type="submit" disabled={addClient.isPending}>
            Add
          </Button>
        </form>
      </Surface>
    </div>
  );
}

function DashboardPage() {
  const { me, members } = useWorkspace();
  const [recent, setRecent] = useState<RecentView[]>([]);
  const dash = useQuery({ queryKey: ["dashboard"], queryFn: () => getDashboard(), enabled: me.role !== "employee" && me.role !== "team_lead", refetchInterval: 20_000 });
  const desk = useQuery({ queryKey: ["my-desk"], queryFn: () => getMyDesk(), enabled: me.role !== "employee" && me.role !== "team_lead", refetchInterval: 20_000 });
  const qc = useQueryClient();
  const punch = useMutation({
    mutationFn: (inn: boolean) => (inn ? clockIn({ data: { note: "" } }) : clockOut()),
    onSuccess: async (_res, inn) => {
      toast.success(inn ? "Clocked in" : "Clocked out");
      await qc.invalidateQueries({ queryKey: ["my-desk"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const hour = new Date().getHours();
  const personal = me.role === "employee" || me.role === "team_lead";
  useEffect(() => {
    setRecent(readRecent());
  }, []);

  if (personal) {
    return (
      <div className="space-y-6">
        {isOwnerEmail(me.email) ? <QuickStart /> : null}
        <DayHome />
      </div>
    );
  }

  if (dash.isPending) {
    return (
      <div className="space-y-4">
        {isOwnerEmail(me.email) ? <QuickStart /> : null}
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      </div>
    );
  }
  if (!dash.data) return <EmptyState title="Dashboard unavailable" description="Refresh to load your workspace." />;

  const d = dash.data;
  const executive = isExecOffice(me.role);
  const ops = me.role === "manager" || me.role === "team_lead";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Today"
        title={`${greetingForHour(hour)}, ${firstName(me.displayName)}`}
        description={
          me.role === "employee"
            ? "Your shift, your pay, and the next piece of work."
            : me.role === "manager" || me.role === "team_lead"
              ? "Who is on shift, what the team still owes, and what is blocked."
              : "The business: people, pay still to give, and what needs a decision."
        }
        actions={<RoleActions role={me.role} />}
      />
      {isOwnerEmail(me.email) ? <QuickStart /> : null}

      {desk.data ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Shift</p>
            <p className="mt-1 font-medium">{desk.data.clockedIn ? "You are in" : "You are out"}</p>
            <p className="text-xs text-muted-foreground">
              {Math.floor(desk.data.monthMinutes / 60)}h {desk.data.monthMinutes % 60}m this month
            </p>
            <Button className="mt-3" size="sm" disabled={punch.isPending} onClick={() => punch.mutate(!desk.data?.clockedIn)}>
              {desk.data.clockedIn ? "Clock out" : "Clock in"}
            </Button>
          </div>
          <Link to="/pay" className="rounded-2xl border border-border bg-card p-4 hover:bg-accent/40">
            <p className="text-xs text-muted-foreground">{me.role === "employee" ? "Left for you" : desk.data.remaining >= 0 ? "Still to give" : "Paid ahead"}</p>
            <p className="mt-1 font-medium">{formatInr(Math.abs(desk.data.remaining))}</p>
            <p className="text-xs text-muted-foreground">
              {formatInr(desk.data.paidThisMonth)} paid of {formatInr(desk.data.monthlyPay)}
              {desk.data.overtimePay > 0 ? ` · ${formatInr(desk.data.overtimePay)} overtime` : ""}
            </p>
          </Link>
          <Link to="/self" className="rounded-2xl border border-border bg-card p-4 hover:bg-accent/40">
            <p className="text-xs text-muted-foreground">Work this month</p>
            <p className="mt-1 font-medium">{desk.data.performance == null ? "No work yet" : `${desk.data.performance}%`}</p>
            <p className="text-xs text-muted-foreground">
              {desk.data.assigned === 0 ? "Ask for leave on My desk" : `${desk.data.completed} of ${desk.data.assigned} finished`}
            </p>
          </Link>
        </div>
      ) : null}

      {me.role === "employee" ? null : (
      <Briefing
        data={d}
        executive={executive}
        ops={ops}
        live={dash.isFetching ? "Updating…" : `Updated ${relativeTime(new Date(dash.dataUpdatedAt).toISOString())}`}
      />
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(15rem,0.85fr)]">
        <div className="space-y-6">
          <NextStep
            overdue={d.stats.overdue}
            dueToday={d.stats.dueToday}
            review={d.stats.pendingReview}
            calls={d.commercial?.overdueFollowups ?? 0}
            blocked={d.stats.blocked}
            canAssign={hasPerm(me.role, "task.assign")}
            canReview={executive || ops}
            canCalls={hasPerm(me.role, "lead.view")}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatLink label="On you" value={d.stats.myActive} focus="mine" />
            <StatLink label="Due today" value={d.stats.dueToday} focus="today" />
            <StatLink label="In review" value={d.stats.pendingReview} focus="review" />
            <StatLink label="Blocked" value={d.stats.blocked} focus="blocked" alert />
          </div>

          <p className="text-sm text-muted-foreground">
            {executive || ops
              ? `${d.movement.thisWeek} finished this week · ${d.movement.lastWeek} last week`
              : d.movement.thisWeek === 1
                ? "You finished 1 task this week"
                : `You finished ${d.movement.thisWeek} tasks this week`}
          </p>

          {d.upcoming.length > 0 ? (
            <section>
              <h2 className="mb-2 text-sm font-medium">On the clock</h2>
              <ul className="divide-y divide-border">
                {d.upcoming.slice(0, 5).map((item) => (
                  <li key={`${item.type}-${item.id}`}>
                    <ClockRow item={item} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.blockedWork.length > 0 ? (
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-medium">Blocked</h2>
                <Link to="/tasks" search={{ focus: "blocked" }} className="text-xs text-muted-foreground hover:text-foreground">
                  All blocked
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {d.blockedWork.map((row) => (
                  <li key={row.id}>
                    <Link to="/tasks/$taskId" params={{ taskId: row.id }} className="block py-2.5">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-sm">{row.title}</span>
                        <span className="shrink-0 text-xs text-danger">{blockedFor(row.since)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {row.reason || "No reason recorded"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.overdueTasks.length > 0 ? (
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-medium">Late</h2>
                <Link to="/tasks" search={{ focus: "overdue" }} className="text-xs text-muted-foreground hover:text-foreground">
                  All overdue
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {d.overdueTasks.slice(0, 5).map((task) => (
                  <li key={task.id}>
                    <Link to="/tasks/$taskId" params={{ taskId: task.id }} className="flex items-baseline justify-between gap-3 py-2.5">
                      <span className="truncate text-sm">{task.title}</span>
                      <span className="shrink-0 text-xs text-danger">{task.dueDate ? formatShortDate(task.dueDate) : "Late"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.atRisk.length > 0 && (executive || ops) ? (
            <section>
              <h2 className="mb-2 text-sm font-medium">Projects that need a look</h2>
              <ul className="divide-y divide-border">
                {d.atRisk.map((project) => (
                  <li key={project.id} className="flex items-baseline justify-between gap-3 py-2.5">
                    <Link to="/projects/$projectId" params={{ projectId: project.id }} className="truncate text-sm hover:underline">
                      {project.name}
                    </Link>
                    <span className="shrink-0 text-xs text-muted-foreground">{project.reason}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h2 className="mb-2 text-sm font-medium">What changed</h2>
            {d.recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing new yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {groupActivity(d.recentActivity).slice(0, 6).map((row) => {
                  const actor = members.find((m) => m.id === row.actorId);
                  return (
                    <li key={row.summary} className="flex items-start gap-3 py-2.5">
                      <PersonAvatar person={actor} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm">
                          {row.count > 1 ? `${row.count} × ` : ""}
                          {row.summary}
                        </p>
                        <p className="text-xs text-muted-foreground">{relativeTime(row.createdAt)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {hasPerm(me.role, "task.assign") && d.workload.length > 0 ? (
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-medium">Team</h2>
                <AssignWorkDialog>
                  <button type="button" className="text-xs text-muted-foreground hover:text-foreground">
                    Assign
                  </button>
                </AssignWorkDialog>
              </div>
              <ul className="divide-y divide-border">
                {d.workload.slice(0, 6).map((row) => (
                  <li key={row.profileId}>
                    <Link to="/employees/$employeeId" params={{ employeeId: row.profileId }} className="flex items-baseline justify-between gap-3 py-2">
                      <span className="truncate text-sm">{row.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {row.active} open{row.overdue ? ` · ${row.overdue} late` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.meetingsToday.length > 0 ? (
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-medium">Meetings</h2>
                <Link to="/meetings" className="text-xs text-muted-foreground hover:text-foreground">
                  All
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {d.meetingsToday.map((meeting) => (
                  <li key={meeting.id}>
                    <Link to="/meetings/$meetingId" params={{ meetingId: meeting.id }} className="flex items-center gap-2 py-2 text-sm">
                      <Video className="size-3.5 text-muted-foreground" />
                      <span className="truncate">{meeting.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {recent.length > 0 ? (
            <section>
              <h2 className="mb-2 text-sm font-medium">Continue</h2>
              <ul className="divide-y divide-border">
                {recent.slice(0, 4).map((item) => (
                  <li key={`${item.kind}-${item.id}`}>
                    <RecentLink item={item} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.commercial && d.commercial.followups.length > 0 && hasPerm(me.role, "lead.view") ? (
            <section>
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-medium">Calls</h2>
                <Link to="/leads" className="text-xs text-muted-foreground hover:text-foreground">
                  Pipeline
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {d.commercial.followups.slice(0, 5).map((row) => {
                  const today = new Date().toISOString().slice(0, 10);
                  const overdue = Boolean(row.nextFollowUp && row.nextFollowUp < today);
                  return (
                    <li key={row.id}>
                      <Link to="/leads/$leadId" params={{ leadId: row.id }} className="flex items-baseline justify-between gap-3 py-2">
                        <span className="truncate text-sm">{row.company || row.name}</span>
                        <span className={`shrink-0 text-xs ${overdue ? "text-danger" : "text-muted-foreground"}`}>
                          {overdue ? "Late" : formatShortDate(row.nextFollowUp)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      {d.myOnboarding ? (
        <section className="max-w-xl">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-medium">Your first two weeks</h2>
            <Link to="/onboarding/$onboardingId" params={{ onboardingId: d.myOnboarding.id }} className="text-xs text-muted-foreground hover:text-foreground">
              Open checklist
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            {d.myOnboarding.stepDone} of {d.myOnboarding.stepTotal} steps
            {d.myOnboarding.dueAt ? ` · due ${formatShortDate(d.myOnboarding.dueAt)}` : ""}
          </p>
          <ProgressRail value={d.myOnboarding.progress} className="mt-2" />
        </section>
      ) : null}

      <ClientPulse />
    </div>
  );
}

function blockedFor(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "since today";
  if (days === 1) return "for 1 day";
  return `for ${days} days`;
}

function ClockRow({
  item,
}: {
  item: { id: string; title: string; dueDate: string; type: "task" | "milestone" | "event" | "meeting"; href?: string };
}) {
  const label = item.type === "meeting" ? "Meeting" : item.type === "milestone" ? "Milestone" : "Due";
  const body = (
    <span className="flex items-baseline justify-between gap-3 py-2.5">
      <span className="truncate text-sm">{item.title}</span>
      <span className="shrink-0 text-xs text-muted-foreground">
        {label} · {formatShortDate(item.dueDate)}
      </span>
    </span>
  );
  if (item.type === "task") return <Link to="/tasks/$taskId" params={{ taskId: item.id }}>{body}</Link>;
  if (item.type === "meeting") return <Link to="/meetings/$meetingId" params={{ meetingId: item.id }}>{body}</Link>;
  return body;
}

function Briefing({
  data,
  executive,
  ops,
  live,
}: {
  data: {
    stats: { overdue: number; blocked: number; pendingReview: number; myActive: number };
    movement: { thisWeek: number; lastWeek: number };
    atRisk: { id: string; name: string; reason: string }[];
    blockedWork: { id: string; title: string; reason: string; since: string }[];
  };
  executive: boolean;
  ops: boolean;
  live: string;
}) {
  const lead = executive || ops;
  const sentences: string[] = [];
  if (lead) {
    const parts = [
      data.stats.overdue ? `${data.stats.overdue} late` : "",
      data.stats.blocked ? `${data.stats.blocked} blocked` : "",
      data.stats.pendingReview ? `${data.stats.pendingReview} waiting for review` : "",
    ].filter(Boolean);
    sentences.push(parts.length ? `${parts.join(", ")}.` : "Nothing is late, blocked, or waiting for review.");
    sentences.push(`${data.movement.thisWeek} finished this week, ${data.movement.lastWeek} last week.`);
    if (data.atRisk[0]) sentences.push(`${data.atRisk[0].name} needs a look: ${data.atRisk[0].reason}.`);
  } else {
    sentences.push(data.stats.myActive ? `${data.stats.myActive} tasks are on you.` : "Nothing is assigned to you right now.");
    if (data.stats.overdue) sentences.push(`${data.stats.overdue} ${data.stats.overdue === 1 ? "is" : "are"} late.`);
  }
  const block = data.blockedWork[0];
  if (block) {
    sentences.push(
      `${block.title} has been blocked ${blockedFor(block.since)}${block.reason ? `: ${block.reason}` : ""}.`,
    );
  }
  const [note, setNote] = useState<string | null>(null);
  const explain = useMutation({
    mutationFn: () =>
      askLanceAi({
        data: {
          prompt: `Explain only these live workspace facts. Do not invent numbers, people, or projects.\n${sentences.join("\n")}`,
        },
      }),
    onSuccess: (res) => {
      setNote(
        res.ok
          ? res.text
          : res.error.includes("not available")
            ? "Craft is not connected. The briefing above is still calculated from the records."
            : res.error,
      );
    },
  });

  return (
    <section className="rounded-2xl border border-border bg-card px-5 py-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Live briefing</h2>
        <span className="text-xs text-muted-foreground">{live}</span>
      </div>
      <p className="max-w-3xl text-sm leading-6">{sentences.join(" ")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {data.stats.overdue > 0 ? (
          <Link to="/tasks" search={{ focus: "overdue" }} className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent">
            Open overdue
          </Link>
        ) : null}
        {data.stats.blocked > 0 ? (
          <Link to="/tasks" search={{ focus: "blocked" }} className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent">
            View blockers
          </Link>
        ) : null}
        {lead && data.stats.pendingReview > 0 ? (
          <Link to="/tasks" search={{ focus: "review" }} className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent">
            Review queue
          </Link>
        ) : null}
        {lead && data.atRisk[0] ? (
          <Link to="/projects/$projectId" params={{ projectId: data.atRisk[0].id }} className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent">
            Open project
          </Link>
        ) : null}
        <button
          type="button"
          disabled={explain.isPending}
          onClick={() => explain.mutate()}
          className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent disabled:opacity-50"
        >
          {explain.isPending ? "Asking Craft…" : "Explain with Craft"}
        </button>
        <Link to="/analytics" className="rounded-full border border-border px-3 py-1 text-xs hover:bg-accent">
          Analytics
        </Link>
      </div>
      {note ? <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{note}</p> : null}
    </section>
  );
}

function StatLink({ label, value, focus, alert }: { label: string; value: number; focus: string; alert?: boolean }) {
  const hot = alert && value > 0;
  return (
    <Link
      to="/tasks"
      search={{ focus }}
      className="rounded-2xl border border-border bg-card px-4 py-4 shadow-soft transition-colors hover:border-brand/40"
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className={`mt-2 font-display text-3xl font-semibold tabular-nums tracking-tight ${hot ? "text-danger" : ""}`}>{value}</p>
    </Link>
  );
}

function groupActivity(items: { id: string; summary: string; createdAt: string; actorId: string | null }[]) {
  const groups: { summary: string; count: number; createdAt: string; actorId: string | null }[] = [];
  for (const item of items) {
    const found = groups.find((row) => row.summary === item.summary);
    if (found) found.count += 1;
    else groups.push({ summary: item.summary, count: 1, createdAt: item.createdAt, actorId: item.actorId });
  }
  return groups.map((row) =>
    row.count > 1 && /nudge an overdue follow-up/i.test(row.summary)
      ? { ...row, summary: `${row.count} follow-ups nudged` , count: 1 }
      : row,
  );
}

function RecentLink({ item }: { item: RecentView }) {
  const className = "flex items-baseline justify-between gap-3 py-2.5";
  const body = (
    <>
      <span className="truncate text-sm">{item.title}</span>
      <span className="shrink-0 text-xs capitalize text-muted-foreground">{item.kind}</span>
    </>
  );
  if (item.kind === "task") return <Link to="/tasks/$taskId" params={{ taskId: item.id }} className={className}>{body}</Link>;
  if (item.kind === "project") return <Link to="/projects/$projectId" params={{ projectId: item.id }} className={className}>{body}</Link>;
  if (item.kind === "person") return <Link to="/employees/$employeeId" params={{ employeeId: item.id }} className={className}>{body}</Link>;
  return <Link to="/clients/$clientId" params={{ clientId: item.id }} className={className}>{body}</Link>;
}

function ClientPulse() {
  const { me } = useWorkspace();
  const canClients = hasPerm(me.role, "lead.view");
  const clients = useQuery({ queryKey: ["clients"], queryFn: () => listClients(), enabled: canClients });
  const mine = useQuery({ queryKey: ["my-client-work"], queryFn: () => listMyClientWork() });
  const rows = clients.data ?? [];
  const work = mine.data ?? [];
  if (!canClients && work.length === 0 && !mine.isPending) return null;

  return (
    <div className="space-y-6">
      {canClients ? (
        <Surface className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold">Clients</h2>
            </div>
            <Link to="/clients" className="text-xs text-muted-foreground hover:text-foreground">
              All clients
            </Link>
          </div>
          {clients.isPending ? (
            <Skeleton className="h-16" />
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">Win a lead and the welcome pack issues immediately.</p>
          ) : (
            <ul className="space-y-4">
              {rows.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link to="/clients/$clientId" params={{ clientId: c.id }} className="block">
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm">{c.company || c.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {CLIENT_STATUS_LABEL[c.status]} · {c.progress}%
                      </span>
                    </div>
                    <ProgressRail value={c.progress} />
                    <p className="mt-1.5 line-clamp-1 text-[11px] text-muted-foreground">{c.requirements}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Surface>
      ) : null}
      {work.length > 0 ? (
        <Surface className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Your client work</h2>
            <Link to="/my-work" className="text-xs text-muted-foreground hover:text-foreground">
              Update progress
            </Link>
          </div>
          <ul className="space-y-4">
            {work.slice(0, 4).map((w) => (
              <li key={w.id}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm">{w.title}</span>
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{w.percent}%</span>
                </div>
                <ProgressRail value={w.percent} />
                <p className="mt-1 text-[11px] text-muted-foreground">{w.company || w.clientName}</p>
              </li>
            ))}
          </ul>
        </Surface>
      ) : null}
    </div>
  );
}

function RoleActions({ role }: { role: string }) {
  const assign = hasPerm(role as never, "task.assign");
  if (assign) {
    return (
      <AssignWorkDialog>
        <Button>Assign work</Button>
      </AssignWorkDialog>
    );
  }
  return (
    <Link to="/my-work">
      <Button>Update my work</Button>
    </Link>
  );
}

function NextStep({
  overdue,
  dueToday,
  review,
  calls,
  blocked,
  canAssign,
  canReview,
  canCalls,
}: {
  overdue: number;
  dueToday: number;
  review: number;
  calls: number;
  blocked: number;
  canAssign: boolean;
  canReview: boolean;
  canCalls: boolean;
}) {
  if (overdue > 0) {
    return (
      <Focus
        title={overdue === 1 ? "1 piece of work is late" : `${overdue} pieces of work are late`}
        body="Update it, or hand it to someone who can."
        action={<Link to="/tasks" search={{ focus: "overdue" }}><Button>Open overdue</Button></Link>}
      />
    );
  }
  if (canReview && review > 0) {
    return (
      <Focus
        title={review === 1 ? "1 update is waiting on you" : `${review} updates are waiting on you`}
        body="Someone finished a step and needs a yes or a change."
        action={<Link to="/tasks" search={{ focus: "review" }}><Button>Review</Button></Link>}
      />
    );
  }
  if (canCalls && calls > 0) {
    return (
      <Focus
        title={calls === 1 ? "1 follow-up is late" : `${calls} follow-ups are late`}
        body="Open the lead and note what was said. No amount is shown here."
        action={<Link to="/leads"><Button>Open calls</Button></Link>}
      />
    );
  }
  if (dueToday > 0) {
    return (
      <Focus
        title={dueToday === 1 ? "1 thing is due today" : `${dueToday} things are due today`}
        body="Start with yours. A short note is enough when you move it."
        action={<Link to="/tasks" search={{ focus: "today" }}><Button>Open today's work</Button></Link>}
      />
    );
  }
  if (blocked > 0) {
    return (
      <Focus
        title={blocked === 1 ? "1 piece of work is blocked" : `${blocked} pieces of work are blocked`}
        body="The reason is on the task. Clear it, or say what is still in the way."
        action={<Link to="/tasks" search={{ focus: "blocked" }}><Button>See blocked work</Button></Link>}
      />
    );
  }
  return (
    <Focus
      title="Nothing needs you right now"
      body={canAssign ? "Assign the next piece of work so someone can pick it up." : "New work will show up on My Work."}
      action={
        canAssign ? (
          <AssignWorkDialog>
            <Button>Assign work</Button>
          </AssignWorkDialog>
        ) : (
          <Link to="/my-work">
            <Button variant="secondary">My work</Button>
          </Link>
        )
      }
    />
  );
}

function Focus({ title, body, action }: { title: string; body: string; action: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-brand/25 bg-card px-5 py-5 shadow-soft sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] font-medium tracking-[0.14em] text-brand uppercase">Your focus</p>
        <h2 className="mt-2 font-display text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">{body}</p>
      </div>
      <div className="shrink-0">{action}</div>
    </div>
  );
}
