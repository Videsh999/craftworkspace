import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { googleMeetHref } from "@/lib/meet";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { PersonAvatar, Skeleton } from "@/components/ui/display";
import { Input, Label } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { isExecOffice, canManageWork } from "@/lib/permissions";
import { getMeeting, respondToMeeting, updateMeeting, useCalendarMeetLink } from "@/lib/server/fns";
import { formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/meetings/$meetingId")({ component: MeetingDetailPage });

function MeetingDetailPage() {
  const { meetingId } = Route.useParams();
  const { members, me } = useWorkspace();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["meeting", meetingId],
    queryFn: () => getMeeting({ data: meetingId }),
  });
  const [url, setUrl] = useState("");
  const shown = url || (q.data ? googleMeetHref(q.data.meeting.meetUrl ?? "") : "");
  const fromCalendar = useMutation({
    mutationFn: () => useCalendarMeetLink({ data: { id: meetingId } }),
    onSuccess: async (res) => {
      setUrl(res.meetUrl);
      toast.success("Meet link taken from Google Calendar");
      await qc.invalidateQueries({ queryKey: ["meeting", meetingId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const save = useMutation({
    mutationFn: (data: { meetUrl?: string; status?: "scheduled" | "live" | "ended" | "cancelled"; title?: string }) =>
      updateMeeting({ data: { id: meetingId, ...data } }),
    onSuccess: async () => {
      toast.success("Updated");
      await qc.invalidateQueries({ queryKey: ["meeting", meetingId] });
      await qc.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const respond = useMutation({
    mutationFn: (rsvp: "accepted" | "declined" | "joined") => respondToMeeting({ data: { id: meetingId, rsvp } }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["meeting", meetingId] });
      await qc.invalidateQueries({ queryKey: ["meetings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (q.isPending) return <Skeleton className="h-64" />;
  if (!q.data) return <EmptyState title="Meeting not found" description="It may have been cancelled." />;

  const { meeting, participants, activity } = q.data;
  const organizer = members.find((m) => m.id === meeting.organizerId);
  const canEdit = meeting.organizerId === me.id || isExecOffice(me.role) || canManageWork(me.role);
  const meetHref = googleMeetHref(meeting.meetUrl ?? "");
  const mine = participants.find((person) => person.profile_id === me.id);
  const when = new Date(meeting.startsAt);
  const time = Number.isNaN(when.getTime()) ? "" : when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  function join() {
    if (!meetHref) return;
    respond.mutate("joined");
    window.open(meetHref, "_blank", "noopener");
  }

  function copyMeet() {
    if (!meetHref) {
      toast.error("There is no Google Meet URL on this meeting yet.");
      return;
    }
    void navigator.clipboard.writeText(meetHref);
    toast.success("Meet link copied");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={meeting.scope}
        title={meeting.title}
        description={meeting.description || `${organizer?.displayName ?? "Organizer"} · ${formatShortDate(meeting.startsAt)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={join} disabled={!meetHref}>
              <Video className="size-4" />
              {meetHref ? "Join meeting" : "No Meet link yet"}
            </Button>
            <Button variant="secondary" onClick={copyMeet} disabled={!meetHref}>
              <Copy className="size-4" />
              Copy Meet link
            </Button>
            {canEdit && meeting.status !== "ended" && meeting.status !== "cancelled" ? (
              <Button variant="ghost" onClick={() => save.mutate({ status: "ended" })}>
                End
              </Button>
            ) : null}
          </div>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <Surface className="space-y-4 p-5">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">Status</dt>
              <dd className="mt-1 capitalize">{meeting.status}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">Starts</dt>
              <dd className="mt-1">{formatShortDate(meeting.startsAt)}{time ? ` · ${time}` : ""}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">Organizer</dt>
              <dd className="mt-1">{organizer?.displayName ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">Provider</dt>
              <dd className="mt-1">Google Meet</dd>
            </div>
          </dl>
          {meetHref ? (
            <a href={meetHref} target="_blank" rel="noreferrer" className="break-all text-sm text-brand hover:underline">
              {meetHref}
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">
              No Google Meet link yet. Open meet.google.com, copy the room address, and paste it here so everyone joins the same call.
            </p>
          )}
          {canEdit ? (
            <div className="space-y-1.5">
              <Label htmlFor="url">Meet URL</Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  id="url"
                  value={shown}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://meet.google.com/abc-defg-hij"
                  className="min-w-0 flex-1"
                />
                <Button
                  variant="secondary"
                  disabled={!googleMeetHref(shown) || save.isPending}
                  onClick={() => {
                    const href = googleMeetHref(shown);
                    if (!href) {
                      toast.error("Paste a Google Meet link, like https://meet.google.com/abc-defg-hij");
                      return;
                    }
                    save.mutate({ meetUrl: href });
                  }}
                >
                  Save
                </Button>
                <Button variant="secondary" disabled={fromCalendar.isPending} onClick={() => fromCalendar.mutate()}>
                  Use Calendar link
                </Button>
              </div>
            </div>
          ) : null}
          {meeting.projectId ? (
            <Link to="/projects/$projectId" params={{ projectId: meeting.projectId }} className="text-sm text-brand hover:underline">
              Open project
            </Link>
          ) : null}
        </Surface>
        <Surface className="p-5">
          <h2 className="font-display text-sm font-semibold">Participants</h2>
          <ul className="mt-3 space-y-2">
            {participants.map((p) => {
              const person = members.find((m) => m.id === p.profile_id);
              return (
                <li key={p.profile_id} className="flex items-center gap-2">
                  <PersonAvatar person={person} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{person?.displayName ?? p.profile_id}</p>
                    <p className="text-[11px] text-muted-foreground">{p.role === "organizer" ? "Organizer" : rsvpLabel(p.rsvp)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          {mine && mine.role !== "organizer" && mine.rsvp !== "declined" ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => respond.mutate("accepted")} disabled={respond.isPending}>
                Accept
              </Button>
              <Button size="sm" variant="ghost" onClick={() => respond.mutate("declined")} disabled={respond.isPending}>
                Decline
              </Button>
            </div>
          ) : null}
          {activity.length > 0 ? (
            <div className="mt-5">
              <h2 className="font-display text-sm font-semibold">Activity</h2>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                {activity.map((item) => (
                  <li key={item.createdAt + item.summary}>{item.summary}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </Surface>
      </div>
    </div>
  );
}

function rsvpLabel(rsvp: string) {
  if (rsvp === "accepted") return "Accepted";
  if (rsvp === "joined") return "Joined";
  if (rsvp === "declined") return "Declined";
  if (rsvp === "organizer" || rsvp === "accepted") return "Accepted";
  return "Invited";
}
