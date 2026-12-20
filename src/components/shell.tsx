import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Bot,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Crown,
  FolderKanban,
  Inbox,
  ChevronDown,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Shield,
  SquareCheckBig,
  Timer,
  Users,
  Wallet,
  Files,
  ChartNoAxesCombined,
  Briefcase,
  Video,
  Store,
  Target,
  IndianRupee,
  Handshake,
  IdCard,
  NotebookPen,
  Workflow,
  Network,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserButton } from "@/lib/auth/gates";
import { googleMeetHref } from "@/lib/meet";
import { isOwnerEmail } from "@/lib/server/owner";
import { BUSINESS_TYPE_LABEL, ROLE_LABEL } from "@/lib/types";
import { listNotifications, markNotificationsRead, respondToMeeting, stopTimer } from "@/lib/server/fns";
import { canAutomate, hasPerm, isExecOffice } from "@/lib/permissions";
import { cn, firstName, parseAppHref, relativeTime } from "@/lib/utils";
import { CommandPalette } from "./command-palette";
import { AssignWorkDialog } from "./assign-work";
import { CreateTaskDialog } from "./create-dialogs";
import { MeetDialog } from "./meet-dialog";
import { ThemeSwitcher } from "./theme-switcher";
import { Button } from "./ui/button";
import { PersonAvatar, Tip } from "./ui/display";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/overlay";
import { useWorkspace } from "./workspace";

export function AppShell() {
  const { me, org, unreadNotifications, runningTimer, liveMeetingCount, openOnboardingCount, overdueFollowUps } = useWorkspace();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [meetOpen, setMeetOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const qc = useQueryClient();
  const stop = useMutation({
    mutationFn: () => stopTimer(),
    onSuccess: async (r) => {
      toast.success(r.ok ? `Logged ${r.minutes}m` : "No timer running");
      await qc.invalidateQueries();
    },
  });

  useEffect(() => {
    setMobileNav(false);
  }, [pathname]);

  const showOnboarding = isExecOffice(me.role) || openOnboardingCount > 0;
  const commercial = hasPerm(me.role, "lead.view");
  const canAssign = hasPerm(me.role, "task.assign");
  const floor = org.businessType === "restaurant" || org.businessType === "salon";
  const exec = isExecOffice(me.role);
  const manager = me.role === "manager";
  const lead = me.role === "team_lead";
  const today = [
    { to: "/", label: "Home", icon: LayoutDashboard },
    { to: "/self", label: "My desk", icon: IdCard },
    { to: "/time", label: "Clock", icon: Clock },
    { to: "/pay", label: "Pay", icon: Wallet },
  ];
  const groups: { label: string; items: { to: string; label: string; icon: typeof LayoutDashboard }[] }[] =
    !exec && !manager
      ? [
          { label: "Today", items: [...today, { to: "/my-work", label: "My work", icon: Briefcase }] },
          {
            label: "Me",
            items: [
              { to: "/leave", label: "Time off", icon: CalendarDays },
              { to: "/wfh", label: "Work away", icon: Timer },
              { to: "/expenses", label: "Claims", icon: IndianRupee },
              { to: "/payslips", label: "Payslips", icon: Wallet },
              { to: "/holidays", label: "Holidays", icon: CalendarDays },
              { to: "/wall", label: "Wall", icon: NotebookPen },
              { to: "/crew", label: "Crew", icon: Users },
              { to: "/org", label: "Organization", icon: Network },
            ],
          },
          ...(floor
            ? [{ label: "Sales", items: [{ to: "/floor", label: org.businessType === "salon" ? "Chair book" : "Floor book", icon: Store }] }]
            : []),
          { label: "Work", items: lead ? [{ to: "/tasks", label: "Tasks", icon: SquareCheckBig }, { to: "/meetings", label: "Meetings", icon: Video }] : [{ to: "/meetings", label: "Meetings", icon: Video }] },
          { label: "Messages", items: [{ to: "/inbox", label: "Inbox", icon: Inbox }, { to: "/chat", label: "Chat", icon: MessageSquare }] },
        ]
      : manager
        ? [
            { label: "Today", items: today },
            {
              label: "Me",
              items: [
                { to: "/leave", label: "Time off", icon: CalendarDays },
                { to: "/wfh", label: "Work away", icon: Timer },
                { to: "/expenses", label: "Claims", icon: IndianRupee },
                { to: "/holidays", label: "Holidays", icon: CalendarDays },
                { to: "/wall", label: "Wall", icon: NotebookPen },
              ],
            },
            ...(floor
              ? [{ label: "Sales", items: [{ to: "/floor", label: org.businessType === "salon" ? "Chair book" : "Floor book", icon: Store }] }]
              : []),
            {
              label: "Team",
              items: [
                { to: "/employees", label: "People", icon: Users },
                { to: "/branches", label: "Branches", icon: Building2 },
                { to: "/org", label: "Organization", icon: Network },
                { to: "/teams", label: "Teams", icon: Building2 },
                { to: "/tasks", label: "Tasks", icon: SquareCheckBig },
                { to: "/meetings", label: "Meetings", icon: Video },
              ],
            },
            {
              label: "Messages",
              items: [
                { to: "/inbox", label: "Inbox", icon: Inbox },
                { to: "/chat", label: "Chat", icon: MessageSquare },
                { to: "/calendar", label: "Calendar", icon: CalendarDays },
              ],
            },
          ]
        : [
            { label: "Today", items: [...today, { to: "/my-work", label: "My work", icon: Briefcase }] },
            ...(isOwnerEmail(me.email) || floor
              ? [
                  {
                    label: "Business",
                    items: [
                      ...(isOwnerEmail(me.email) ? [{ to: "/platform", label: "Platform", icon: Crown }] : []),
                      ...(floor
                        ? [{ to: "/floor", label: org.businessType === "salon" ? "Chair book" : "Floor book", icon: Store }]
                        : []),
                    ],
                  },
                ]
              : []),
            ...(commercial
              ? [
                  {
                    label: "Clients",
                    items: [
                      { to: "/clients", label: "Clients", icon: Handshake },
                      { to: "/leads", label: "Leads", icon: Target },
                      { to: "/sales", label: "Sales", icon: NotebookPen },
                    ],
                  },
                ]
              : []),
            {
              label: "Work",
              items: [
                { to: "/tasks", label: "Tasks", icon: SquareCheckBig },
                { to: "/projects", label: "Projects", icon: FolderKanban },
                { to: "/files", label: "Files", icon: Files },
                { to: "/meetings", label: "Meetings", icon: Video },
              ],
            },
            {
              label: "People",
              items: [
                { to: "/employees", label: "People", icon: Users },
                { to: "/branches", label: "Branches", icon: Building2 },
                { to: "/org", label: "Organization", icon: Network },
                ...(canAutomate(me.role) ? [{ to: "/workflows", label: "Workflows", icon: Workflow }] : []),
                { to: "/teams", label: "Teams", icon: Building2 },
                ...(showOnboarding ? [{ to: "/onboarding", label: "Onboarding", icon: ClipboardCheck }] : []),
              ],
            },
            {
              label: "Office",
              items: [
                { to: "/chat", label: "Chat", icon: MessageSquare },
                { to: "/inbox", label: "Inbox", icon: Inbox },
                { to: "/calendar", label: "Calendar", icon: CalendarDays },
                ...(hasPerm(me.role, "finance.view") ? [{ to: "/finance", label: "Finance", icon: IndianRupee }] : []),
                ...(hasPerm(me.role, "employee.update") || hasPerm(me.role, "admin.audit_logs")
                  ? [{ to: "/admin", label: "Admin", icon: Shield }]
                  : []),
                { to: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
                { to: "/ai", label: "Ask Craft", icon: Bot },
              ],
            },
          ];

  const [closedNav, setClosedNav] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("lance-nav");
      if (raw) setClosedNav(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
  }, []);

  const nav = (
    <nav className="flex flex-col gap-1 px-2 pb-4">
      {groups.map((group) => {
        const containsActive = group.items.some((item) => (item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)));
        const open = containsActive || !closedNav.includes(group.label);
        return (
          <div key={group.label}>
            <button
              type="button"
              className="flex h-8 w-full items-center justify-between px-3 text-xs font-medium text-muted-foreground"
              onClick={() =>
                setClosedNav((current) => {
                  const next = current.includes(group.label) ? current.filter((label) => label !== group.label) : [...current, group.label];
                  localStorage.setItem("lance-nav", JSON.stringify(next));
                  return next;
                })
              }
            >
              {group.label}
              <ChevronDown className={cn("size-3 transition-transform", open ? "" : "-rotate-90")} />
            </button>
            {open ? (
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  const Icon = item.icon;
                  const badge =
                    item.to === "/inbox" && unreadNotifications > 0
                      ? unreadNotifications
                      : item.to === "/meetings" && liveMeetingCount > 0
                        ? liveMeetingCount
                        : item.to === "/onboarding" && openOnboardingCount > 0
                          ? openOnboardingCount
                          : item.to === "/leads" && overdueFollowUps > 0
                            ? overdueFollowUps
                            : 0;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={cn(
                        "flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150",
                        active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      )}
                    >
                      <span className={cn("h-4 w-0.5 rounded-full", active ? "bg-brand" : "bg-transparent")} />
                      <Icon className="size-4" />
                      <span className="flex-1">{item.label}</span>
                      {badge ? (
                        <span className="grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-foreground tabular-nums">
                          {badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-border bg-sidebar md:flex">
        <div className="flex h-16 items-center gap-2 px-4">
          <LogoMark />
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold tracking-tight">Craft</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {org.name === "Craft" ? "The Craft Lance" : `${org.name} · ${BUSINESS_TYPE_LABEL[org.businessType]}`}
            </p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar">{nav}</div>
        <div className="border-t border-border p-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <PersonAvatar person={me} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{firstName(me.displayName)}</p>
              <p className="truncate text-xs text-muted-foreground">{ROLE_LABEL[me.role]}</p>
            </div>
          </div>
          <Link
            to="/settings"
            className={cn(
              "flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              pathname.startsWith("/settings") && "bg-accent text-foreground",
            )}
          >
            <Settings className="size-4" />
            Settings
          </Link>
        </div>
      </aside>

      <div className="min-w-0 md:pl-56">
        <header className="sticky top-0 z-[70] flex h-16 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-8">
          <button
            type="button"
            onClick={() => {
              setMobileNav(false);
              setCmdOpen(true);
            }}
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-secondary/80 px-3 text-sm text-muted-foreground hover:text-foreground md:max-w-xs"
          >
            <Search className="size-4 shrink-0" />
            <span className="truncate max-sm:sr-only">Search</span>
          </button>
          <div className="ml-auto flex items-center gap-1">
            {runningTimer ? (
              <Tip label="Stop timer">
                <button
                  type="button"
                  onClick={() => stop.mutate()}
                  className="flex h-9 items-center gap-1.5 rounded-full bg-brand/15 px-3 text-xs font-medium text-brand"
                >
                  <Timer className="size-3.5" />
                  Tracking
                </button>
              </Tip>
            ) : null}
            {canAssign ? (
              <AssignWorkDialog>
                <Button size="sm" className="hidden sm:inline-flex">
                  <Plus className="size-4" />
                  Assign
                </Button>
              </AssignWorkDialog>
            ) : (
              <CreateTaskDialog>
                <Button size="sm" className="hidden sm:inline-flex">
                  <Plus className="size-4" />
                  Add
                </Button>
              </CreateTaskDialog>
            )}
            <MeetDialog open={meetOpen} onOpenChange={setMeetOpen}>
              <Button size="icon-sm" variant="ghost" className="hidden sm:inline-flex" aria-label="Meet">
                <Video className="size-4" />
              </Button>
            </MeetDialog>
            <ThemeSwitcher />
            <NotificationBell unread={unreadNotifications} />
            <div className="flex items-center pl-1 [&_img]:hidden [&_span.grid.h-8]:hidden [&_span.text-sm.font-medium]:hidden">
              <span className="md:hidden">
                <PersonAvatar person={me} />
              </span>
              <UserButton />
            </div>
          </div>
        </header>

        <main className="px-3 py-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-8 md:pb-10">
          <div className="page-enter mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {mobileNav ? (
        <>
          <button
            type="button"
            className="fixed inset-x-0 top-0 z-30 bg-black/50 md:hidden bottom-[calc(3.5rem+env(safe-area-inset-bottom))]"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
          />
          <div className="fixed inset-x-0 top-16 z-40 overflow-y-auto overscroll-contain border-b border-border bg-background px-2 py-3 md:hidden bottom-[calc(3.5rem+env(safe-area-inset-bottom))]">
            {nav}
          </div>
        </>
      ) : null}

      <nav className="mobile-tabs fixed inset-x-0 bottom-0 z-[60] grid grid-cols-5 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        {!exec && !manager ? (
          <>
            <MobileTab to="/" icon={LayoutDashboard} label="Home" active={pathname === "/"} />
            <MobileTab to="/inbox" icon={Inbox} label="Inbox" active={pathname.startsWith("/inbox")} badge={unreadNotifications} />
            <MobileTab to="/wall" icon={NotebookPen} label="Wall" active={pathname.startsWith("/wall")} />
            <MobileTab to="/self" icon={IdCard} label="Me" active={pathname.startsWith("/self") || pathname.startsWith("/leave") || pathname.startsWith("/payslips")} />
            <MobileTab to="/crew" icon={Users} label="Crew" active={pathname.startsWith("/crew")} />
          </>
        ) : (
          <>
            <MobileTab to="/" icon={LayoutDashboard} label="Home" active={pathname === "/"} />
            <MobileTab to="/time" icon={Clock} label="Clock" active={pathname.startsWith("/time")} />
            <MobileTab to="/self" icon={IdCard} label="Me" active={pathname.startsWith("/self")} />
            <MobileTab to="/inbox" icon={Inbox} label="Inbox" active={pathname.startsWith("/inbox")} badge={unreadNotifications} />
            <button
              type="button"
              onClick={() => setMobileNav((open) => !open)}
              aria-expanded={mobileNav}
              aria-label="More"
              className={cn(
                "mobile-tabs flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                mobileNav ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <Menu className="size-5" />
              More
            </button>
          </>
        )}
      </nav>

      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        onCreateTask={() => setTaskOpen(true)}
        onAssign={() => setAssignOpen(true)}
        onStartMeeting={() => setMeetOpen(true)}
      />
      <CreateTaskDialog open={taskOpen} onOpenChange={setTaskOpen} />
      {canAssign ? <AssignWorkDialog open={assignOpen} onOpenChange={setAssignOpen} /> : null}
    </div>
  );
}

function MobileTab({
  to,
  icon: Icon,
  label,
  active,
  badge = 0,
}: {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "mobile-tabs relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {active ? <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand" /> : null}
      <Icon className="size-5" />
      {label}
      {badge > 0 ? <span className="absolute top-2 right-1/4 size-1.5 rounded-full bg-brand" /> : null}
    </Link>
  );
}

function NotificationBell({ unread }: { unread: number }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["notifications"], queryFn: () => listNotifications() });
  const mark = useMutation({
    mutationFn: (id?: string) => markNotificationsRead({ data: id }),
    onSuccess: () => void qc.invalidateQueries(),
  });
  const rows = (q.data ?? []).slice(0, 6);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative hidden size-10 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground sm:grid"
          aria-label={unread > 0 ? `Inbox, ${unread} unread` : "Inbox"}
        >
          <Bell className="size-4" />
          {unread > 0 ? (
            <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-medium text-primary-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-2">
        <div className="flex items-center justify-between px-2 py-1">
          <p className="text-sm font-medium">Notifications</p>
          <Link to="/inbox" className="text-xs text-muted-foreground hover:underline">
            Inbox
          </Link>
        </div>
        {rows.length === 0 ? (
          <p className="px-2 py-4 text-sm text-muted-foreground">Nothing new.</p>
        ) : (
          <ul className="max-h-80 space-y-1 overflow-y-auto">
            {rows.map((notice) => {
              const meet = notice.type === "meeting" ? googleMeetHref(notice.body) : "";
              const parsed = parseAppHref(notice.href);
              return (
                <li key={notice.id} className={cn("rounded-lg px-2 py-2", !notice.read && "bg-brand/5")}>
                  <p className="text-sm font-medium">{notice.title}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {notice.body
                      .split("\n")
                      .filter((line) => !googleMeetHref(line))
                      .join(" ")}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{relativeTime(notice.createdAt)}</p>
                  <div className="mt-1 flex gap-2">
                    {meet ? (
                      <a
                        href={meet}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-brand hover:underline"
                        onClick={() => {
                          if (!notice.read) mark.mutate(notice.id);
                          if (parsed.kind === "meeting") void respondToMeeting({ data: { id: parsed.id, rsvp: "joined" } }).catch(() => undefined);
                        }}
                      >
                        Join meeting
                      </a>
                    ) : null}
                    {parsed.kind === "meeting" ? (
                      <Link
                        to="/meetings/$meetingId"
                        params={{ meetingId: parsed.id }}
                        className="text-xs text-muted-foreground hover:underline"
                        onClick={() => {
                          if (!notice.read) mark.mutate(notice.id);
                        }}
                      >
                        View details
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function LogoMark() {
  return (
    <span
      className="grid size-8 place-items-center rounded-lg bg-primary font-display text-[15px] font-semibold leading-none text-primary-foreground"
      aria-hidden="true"
    >
      C
    </span>
  );
}
