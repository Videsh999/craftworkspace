import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Skeleton } from "@/components/ui/display";
import { Button } from "@/components/ui/button";
import { googleMeetHref } from "@/lib/meet";
import { listNotifications, markNotificationsRead, respondToMeeting } from "@/lib/server/fns";
import { cn, parseAppHref, relativeTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/inbox")({ component: InboxPage });

function InboxPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const q = useQuery({ queryKey: ["notifications"], queryFn: () => listNotifications() });
  const mark = useMutation({
    mutationFn: (id?: string) => markNotificationsRead({ data: id }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const rows = (q.data ?? []).filter((n) => FILTERS.find((f) => f.id === filter)?.match(n.type) ?? true);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Alerts"
        title="Inbox"
        description="What happened, why it matters, and where to go next."
        actions={
          <Button variant="secondary" size="sm" onClick={() => mark.mutate(undefined)}>
            Mark all read
          </Button>
        }
      />
      <div className="flex gap-1 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              "h-8 shrink-0 rounded-full px-3 text-sm",
              filter === f.id ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      {q.isPending ? (
        <Skeleton className="h-64" />
      ) : q.isError ? (
        <EmptyState title="Inbox could not be loaded" description="Refresh the page and try again." />
      ) : rows.length === 0 ? (
        <EmptyState title="Nothing in this list" description="When work needs you, it will land here." />
      ) : (
        <Surface className="divide-y divide-border">
          {rows.map((n) =>
            n.type === "meeting" ? (
              <MeetingNotice
                key={n.id}
                notice={n}
                onOpen={() => {
                  if (!n.read) mark.mutate(n.id);
                }}
              />
            ) : (
              <NoticeLink
                key={n.id}
                href={n.href}
                onOpen={() => {
                  if (!n.read) mark.mutate(n.id);
                }}
                className={cn("block px-4 py-3 transition-colors hover:bg-accent/50", !n.read && "bg-brand/5")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{relativeTime(n.createdAt)}</span>
                </div>
              </NoticeLink>
            ),
          )}
        </Surface>
      )}
    </div>
  );
}

const FILTERS = [
  { id: "all", label: "All", match: (_type: string) => true },
  { id: "assignments", label: "Assignments", match: (type: string) => type === "task" || type === "employee" },
  { id: "reviews", label: "Reviews", match: (type: string) => type === "review" || type === "approved" || type === "changes" },
  { id: "clients", label: "Clients", match: (type: string) => type === "client" },
  { id: "sales", label: "Sales", match: (type: string) => type === "sales" || type === "lead" },
  { id: "files", label: "Files", match: (type: string) => type === "file" },
  { id: "announcements", label: "Announcements", match: (type: string) => type === "announce" },
  { id: "meetings", label: "Meetings", match: (type: string) => type === "meeting" },
] as const;

function NoticeLink({
  href,
  onOpen,
  className,
  children,
}: {
  href: string;
  onOpen: () => void;
  className?: string;
  children: ReactNode;
}) {
  const parsed = parseAppHref(href);
  const props = { onClick: onOpen, className };
  if (parsed.kind === "task") {
    return (
      <Link to="/tasks/$taskId" params={{ taskId: parsed.id }} {...props}>
        {children}
      </Link>
    );
  }
  if (parsed.kind === "project") {
    return (
      <Link to="/projects/$projectId" params={{ projectId: parsed.id }} {...props}>
        {children}
      </Link>
    );
  }
  if (parsed.kind === "employee") {
    return (
      <Link to="/employees/$employeeId" params={{ employeeId: parsed.id }} {...props}>
        {children}
      </Link>
    );
  }
  if (parsed.kind === "meeting") {
    return (
      <Link to="/meetings/$meetingId" params={{ meetingId: parsed.id }} {...props}>
        {children}
      </Link>
    );
  }
  if (parsed.kind === "chat") {
    return (
      <Link to="/chat" search={{ channel: parsed.channel }} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/" {...props}>
      {children}
    </Link>
  );
}

function visibleNotice(body: string) {
  return body
    .split("\n")
    .filter((line) => !googleMeetHref(line))
    .join(" ");
}

function MeetingNotice({
  notice,
  onOpen,
}: {
  notice: { title: string; body: string; href: string; read: boolean; createdAt: string };
  onOpen: () => void;
}) {
  const meet = googleMeetHref(notice.body);
  const parsed = parseAppHref(notice.href);
  return (
    <div className={cn("px-4 py-3", !notice.read && "bg-brand/5")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{notice.title}</p>
          <p className="text-sm text-muted-foreground">{visibleNotice(notice.body)}</p>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">{relativeTime(notice.createdAt)}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {meet ? (
          <a
            href={meet}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              onOpen();
              if (parsed.kind === "meeting") void respondToMeeting({ data: { id: parsed.id, rsvp: "joined" } }).catch(() => undefined);
            }}
            className="inline-flex h-8 items-center rounded-full bg-primary px-3 text-xs text-primary-foreground"
          >
            Join meeting
          </a>
        ) : null}
        {parsed.kind === "meeting" ? (
          <Link
            to="/meetings/$meetingId"
            params={{ meetingId: parsed.id }}
            onClick={onOpen}
            className="inline-flex h-8 items-center rounded-full px-3 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            View details
          </Link>
        ) : null}
      </div>
    </div>
  );
}
