import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Video } from "lucide-react";
import { useState } from "react";
import { MeetDialog } from "@/components/meet-dialog";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { useWorkspace } from "@/components/workspace";
import { googleMeetHref } from "@/lib/meet";
import { listMeetings, respondToMeeting } from "@/lib/server/fns";
import type { Meeting } from "@/lib/types";
import { cn, formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/meetings/")({ component: MeetingsPage });

type Filter = "all" | "upcoming" | "live" | "past" | "invited";

function phaseOf(meeting: Meeting): "live" | "upcoming" | "past" {
  if (meeting.status === "ended" || meeting.status === "cancelled") return "past";
  if (meeting.status === "live") return "live";
  const start = new Date(meeting.startsAt).getTime();
  const end = meeting.endsAt ? new Date(meeting.endsAt).getTime() : start + 30 * 60_000;
  const now = Date.now();
  if (Number.isNaN(start)) return "upcoming";
  if (now < start) return "upcoming";
  if (now <= end) return "live";
  return "past";
}

function MeetingsPage() {
  const { members, me } = useWorkspace();
  const [filter, setFilter] = useState<Filter>("all");
  const q = useQuery({ queryKey: ["meetings"], queryFn: () => listMeetings(), refetchInterval: 15_000 });
  const rows = (q.data ?? []).filter((meeting) => {
    const phase = phaseOf(meeting);
    if (filter === "live") return phase === "live";
    if (filter === "upcoming") return phase === "upcoming";
    if (filter === "past") return phase === "past";
    if (filter === "invited") return meeting.myRsvp === "invited" && meeting.organizerId !== me.id;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Communication"
        title="Meetings"
        description="Invite people, then join the same Google Meet room."
        actions={
          <MeetDialog>
            <Button>
              <Video className="size-4" />
              Start meeting
            </Button>
          </MeetDialog>
        }
      />
      <div className="flex gap-1 overflow-x-auto">
        {(
          [
            ["all", "All"],
            ["upcoming", "Upcoming"],
            ["live", "Live"],
            ["past", "Past"],
            ["invited", "Invited"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={cn(
              "h-8 shrink-0 rounded-full px-3 text-sm",
              filter === id ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {q.isPending ? (
        <Skeleton className="h-64" />
      ) : q.isError ? (
        <EmptyState title="Meetings could not be loaded" description="Refresh the page and try again." />
      ) : rows.length === 0 ? (
        <EmptyState title="No meetings here" description="Start a meeting and invite the people who should join." />
      ) : (
        <div className="space-y-3">
          {rows.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} members={members} meId={me.id} />
          ))}
        </div>
      )}
    </div>
  );
}

function MeetingCard({
  meeting,
  members,
  meId,
}: {
  meeting: Meeting;
  members: { id: string; displayName: string }[];
  meId: string;
}) {
  const organizer = members.find((person) => person.id === meeting.organizerId);
  const meetHref = googleMeetHref(meeting.meetUrl ?? "");
  const phase = phaseOf(meeting);
  const others = Math.max(0, meeting.participantIds.length - 1);
  const invited = meeting.myRsvp === "invited" && meeting.organizerId !== meId;
  const when = new Date(meeting.startsAt);
  const time = Number.isNaN(when.getTime())
    ? ""
    : when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  function join() {
    if (!meetHref) return;
    void respondToMeeting({ data: { id: meeting.id, rsvp: "joined" } }).catch(() => undefined);
    window.open(meetHref, "_blank", "noopener");
  }

  return (
    <Surface className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
        <Video className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/meetings/$meetingId" params={{ meetingId: meeting.id }} className="truncate text-sm font-medium hover:underline">
            {meeting.title}
          </Link>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
            {phase === "live" ? "Live" : phase === "upcoming" ? "Scheduled" : "Completed"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {formatShortDate(meeting.startsAt)}
          {time ? ` · ${time}` : ""} · {organizer?.displayName ?? "Organizer"}
          {others > 0 ? ` + ${others}` : ""}
        </p>
        {invited ? <p className="mt-1 text-xs text-foreground">You are invited</p> : null}
        {meetHref ? <p className="mt-1 truncate text-xs text-muted-foreground">{meetHref.replace(/^https:\/\//, "")}</p> : null}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" onClick={join} disabled={!meetHref}>
          Join meeting
        </Button>
        <Link
          to="/meetings/$meetingId"
          params={{ meetingId: meeting.id }}
          className="inline-flex h-8 items-center rounded-full px-3 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          Details
        </Link>
      </div>
    </Surface>
  );
}
