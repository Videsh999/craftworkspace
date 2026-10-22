import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import { canManageWork, canStartMeeting, hasPerm, isExecOffice, type MeetingScope } from "@/lib/permissions";
import type { Meeting } from "@/lib/types";
import { nid, toIso } from "@/lib/utils";
import { ensureActor, notify, writeActivity, writeAudit } from "./actor";
import { googleMeetHref } from "@/lib/meet";
import { asString } from "./map";

export function mapMeeting(r: Record<string, unknown>, participantIds: string[] = []): Meeting {
  const status = asString(r.status, "scheduled");
  const scope = asString(r.scope, "direct") as Meeting["scope"];
  return {
    id: asString(r.id),
    orgId: asString(r.org_id),
    title: asString(r.title),
    description: asString(r.description),
    organizerId: r.organizer_id ? asString(r.organizer_id) : null,
    scope: ["company", "department", "team", "project", "direct", "selected"].includes(scope)
      ? scope
      : "direct",
    departmentId: r.department_id ? asString(r.department_id) : null,
    teamId: r.team_id ? asString(r.team_id) : null,
    projectId: r.project_id ? asString(r.project_id) : null,
    taskId: r.task_id ? asString(r.task_id) : null,
    startsAt: toIso(r.starts_at),
    endsAt: r.ends_at ? toIso(r.ends_at) : null,
    meetUrl: r.meet_url ? asString(r.meet_url) : null,
    meetProvider: asString(r.meet_provider, "google_meet"),
    status: ["scheduled", "live", "ended", "cancelled"].includes(status)
      ? (status as Meeting["status"])
      : "scheduled",
    createdAt: toIso(r.created_at),
    participantIds,
    myRsvp: r.my_rsvp ? asString(r.my_rsvp) : undefined,
  };
}

async function resolveParticipants(
  sql: Sql,
  orgId: string,
  data: {
    scope: MeetingScope;
    departmentId?: string;
    teamId?: string;
    projectId?: string;
    profileIds?: string[];
    organizerId: string;
  },
): Promise<string[]> {
  const ids = new Set<string>([data.organizerId]);
  if (data.scope === "company") {
    const rows = await sql<{ id: string }>`select id from profiles where org_id = ${orgId} and status = ${"active"}`;
    for (const r of rows) ids.add(r.id);
  } else if (data.scope === "department" && data.departmentId) {
    const rows = await sql<{ id: string }>`select id from profiles where org_id = ${orgId} and department_id = ${data.departmentId} and status != ${"disabled"}`;
    for (const r of rows) ids.add(r.id);
  } else if (data.scope === "team" && data.teamId) {
    const rows = await sql<{ profile_id: string }>`select profile_id from team_members where team_id = ${data.teamId}`;
    for (const r of rows) ids.add(r.profile_id);
  } else if (data.scope === "project" && data.projectId) {
    const rows = await sql<{ profile_id: string }>`select profile_id from project_members where project_id = ${data.projectId}`;
    for (const r of rows) ids.add(r.profile_id);
  } else if (data.profileIds) {
    for (const id of data.profileIds) ids.add(id);
  }
  return [...ids];
}

export const createMeeting = createServerFn({ method: "POST" })
  .validator((data: {
    title?: string;
    description?: string;
    scope: MeetingScope;
    departmentId?: string;
    teamId?: string;
    projectId?: string;
    taskId?: string;
    profileIds?: string[];
    startsAt?: string;
    durationMinutes?: number;
    meetUrl?: string;
    instant?: boolean;
  }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canStartMeeting(me.role, data.scope)) throw new Error("You cannot start that kind of meeting");
    if (data.scope === "company" && !hasPerm(me.role, "meeting.company")) throw new Error("Forbidden");
    const id = nid("mtg");
    const instant = Boolean(data.instant);
    const starts = data.startsAt ? new Date(data.startsAt) : new Date();
    const duration = data.durationMinutes ?? (instant ? 30 : 30);
    const ends = new Date(starts.getTime() + duration * 60_000);
    const title =
      data.title?.trim() ||
      (data.scope === "company"
        ? "Company meeting"
        : data.scope === "team"
          ? "Team sync"
          : data.scope === "project"
            ? "Project sync"
            : instant
              ? "Instant meeting"
              : "Meeting");
    const meetUrl = googleMeetHref(data.meetUrl);
    if (data.meetUrl?.trim() && !meetUrl) {
      throw new Error("Use a Google Meet room link, like https://meet.google.com/abc-defg-hij");
    }
    const status = instant ? "live" : "scheduled";
    const wanted = await resolveParticipants(sql, org.id, {
      scope: data.scope,
      departmentId: data.departmentId,
      teamId: data.teamId,
      projectId: data.projectId,
      profileIds: data.profileIds,
      organizerId: me.id,
    });
    const knownRows = await sql<{ id: string }>`select id from profiles where org_id = ${org.id}`;
    const known = new Set(knownRows.map((row) => String(row.id)));
    const participants = wanted.filter((id) => known.has(id));
    if (!known.has(me.id)) throw new Error("Your profile is missing. Refresh Lance and try again.");
    await sql`insert into meetings (
      id, org_id, title, description, organizer_id, scope, department_id, team_id, project_id, task_id,
      starts_at, ends_at, meet_url, meet_provider, status
    ) values (
      ${id}, ${org.id}, ${title}, ${data.description ?? ""}, ${me.id}, ${data.scope},
      ${data.departmentId ?? null}, ${data.teamId ?? null}, ${data.projectId ?? null}, ${data.taskId ?? null},
      ${starts.toISOString()}, ${ends.toISOString()}, ${meetUrl || null}, ${"google_meet"}, ${status}
    )`;
    const href = `/meetings/${id}`;
    const whenLabel = starts.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const noteTitle = instant ? "Live meeting" : "New meeting invitation";
    const noteBody = [
      instant ? `${me.displayName} started a meeting.` : `${me.displayName} invited you to a meeting.`,
      title,
      whenLabel,
      meetUrl || "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      for (const pid of participants) {
        await sql`insert into meeting_participants (meeting_id, profile_id, role, rsvp)
          values (${id}, ${pid}, ${pid === me.id ? "organizer" : "attendee"}, ${pid === me.id ? "accepted" : "invited"})
          on conflict do nothing`;
        if (pid === me.id) continue;
        const prior = await sql`select id from notifications where profile_id = ${pid} and href = ${href} and type = ${"meeting"} limit 1`;
        if (prior[0]) continue;
        await notify(sql, org.id, pid, "meeting", noteTitle, noteBody, href);
      }
    } catch {
      await sql`delete from meetings where id = ${id}`;
      throw new Error("Couldn't add the people to this meeting. Refresh and try again.");
    }
    const evId = nid("evt");
    await sql`insert into calendar_events (id, org_id, title, starts_at, ends_at, type, project_id, meeting_id)
      values (${evId}, ${org.id}, ${title}, ${starts.toISOString()}, ${ends.toISOString()}, ${"meeting"}, ${data.projectId ?? null}, ${id})`;
    await writeActivity(sql, org.id, me.id, "meeting", id, instant ? "started" : "scheduled", `${instant ? "Started" : "Scheduled"} ${title}`);
    await writeAudit(sql, org.id, me.id, "meeting.created", "meeting", id, title);
    return { id };
  });

export const listMeetings = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`
      select m.*, mp.rsvp as my_rsvp from meetings m
      join meeting_participants mp on mp.meeting_id = m.id
      where m.org_id = ${org.id} and mp.profile_id = ${me.id} and m.status != ${"cancelled"}
      order by m.starts_at desc
      limit 80`;
    const ids = rows.map((r) => asString(r.id));
    const parts = ids.length
      ? await sql.query<{ meeting_id: string; profile_id: string }>(
          `select meeting_id, profile_id from meeting_participants where meeting_id = any($1::text[])`,
          [ids],
        )
      : [];
    const by = new Map<string, string[]>();
    for (const p of parts) {
      const list = by.get(p.meeting_id) ?? [];
      list.push(p.profile_id);
      by.set(p.meeting_id, list);
    }
    return rows.map((r) => mapMeeting(r, by.get(asString(r.id)) ?? []));
  });

export const getMeeting = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`select * from meetings where id = ${id} and org_id = ${org.id}`;
    if (!rows[0]) return null;
    const member = await sql`select 1 from meeting_participants where meeting_id = ${id} and profile_id = ${me.id}`;
    if (!member[0] && !isExecOffice(me.role)) throw new Error("Forbidden");
    const parts = await sql<{ profile_id: string; role: string; rsvp: string }>`
      select profile_id, role, rsvp from meeting_participants where meeting_id = ${id}`;
    const activity = await sql<{ summary: string; created_at: string }>`
      select summary, created_at from activity_logs where org_id = ${org.id} and entity_id = ${id} order by created_at desc limit 8`;
    return {
      meeting: mapMeeting(
        rows[0],
        parts.map((p) => p.profile_id),
      ),
      participants: parts,
      activity: activity.map((row) => ({ summary: row.summary, createdAt: toIso(row.created_at) })),
    };
  });

export const respondToMeeting = createServerFn({ method: "POST" })
  .validator((data: { id: string; rsvp: "accepted" | "declined" | "joined" }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`select title from meetings where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0]) throw new Error("Not found");
    const member = await sql`select role from meeting_participants where meeting_id = ${data.id} and profile_id = ${me.id}`;
    if (!member[0]) throw new Error("You are not on this meeting");
    await sql`update meeting_participants set rsvp = ${data.rsvp} where meeting_id = ${data.id} and profile_id = ${me.id}`;
    const verb = data.rsvp === "joined" ? "joined" : data.rsvp === "declined" ? "declined" : "accepted";
    await writeActivity(sql, org.id, me.id, "meeting", data.id, data.rsvp, `${me.displayName} ${verb} ${asString(rows[0].title)}`);
    return { ok: true };
  });

export const updateMeeting = createServerFn({ method: "POST" })
  .validator((data: { id: string; meetUrl?: string; status?: Meeting["status"]; title?: string; startsAt?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`select * from meetings where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0]) throw new Error("Not found");
    if (asString(rows[0].organizer_id) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) {
      throw new Error("Only the organizer or a manager can change this meeting");
    }
    const meetUrl = data.meetUrl === undefined ? rows[0].meet_url : googleMeetHref(String(data.meetUrl ?? ""));
    if (data.meetUrl !== undefined && data.meetUrl && !meetUrl) {
      throw new Error("Use a Google Meet room link, like https://meet.google.com/abc-defg-hij");
    }
    const status = data.status ?? asString(rows[0].status);
    const title = data.title ?? asString(rows[0].title);
    let startsAt = rows[0].starts_at;
    let endsAt = rows[0].ends_at;
    if (data.startsAt) {
      const prev = new Date(String(rows[0].starts_at)).getTime();
      const next = new Date(data.startsAt).getTime();
      if (Number.isNaN(next)) throw new Error("That date is not valid");
      const delta = next - prev;
      startsAt = new Date(next).toISOString();
      endsAt = rows[0].ends_at ? new Date(new Date(String(rows[0].ends_at)).getTime() + delta).toISOString() : null;
    }
    await sql`update meetings set meet_url = ${meetUrl}, status = ${status}, title = ${title}, starts_at = ${startsAt}, ends_at = ${endsAt} where id = ${data.id}`;
    if (data.startsAt) {
      await sql`update calendar_events set starts_at = ${startsAt}, ends_at = ${endsAt ?? startsAt} where meeting_id = ${data.id}`;
      await writeActivity(sql, org.id, me.id, "meeting", data.id, "rescheduled", `Moved ${title}`);
    }
    if (data.status === "cancelled") {
      await writeAudit(sql, org.id, me.id, "meeting.cancelled", "meeting", data.id, title);
    }
    return { ok: true };
  });

export const rescheduleEvent = createServerFn({ method: "POST" })
  .validator((data: { id: string; startsAt: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`select * from calendar_events where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0]) throw new Error("Not found");
    if (asString(rows[0].created_by) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) {
      throw new Error("Only the organizer or a manager can move this");
    }
    const prev = new Date(String(rows[0].starts_at)).getTime();
    const next = new Date(data.startsAt).getTime();
    if (Number.isNaN(next)) throw new Error("That date is not valid");
    const delta = next - prev;
    const ends = new Date(new Date(String(rows[0].ends_at)).getTime() + delta).toISOString();
    const starts = new Date(next).toISOString();
    await sql`update calendar_events set starts_at = ${starts}, ends_at = ${ends} where id = ${data.id}`;
    return { ok: true };
  });

export const googleCalendarProbe = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async () => {
    const { callTool } = await import("@/lib/app-data/client.server");
    const { ConnectorType, GoogleCalendarTools } = await import("@/lib/app-data/types");
    const result = await callTool(GoogleCalendarTools.listCalendars, {}, { connectorType: ConnectorType.GoogleCalendar });
    return {
      ok: result.ok,
      pending: Boolean(result.pending),
      loginRequired: Boolean(result.loginRequired),
      loginUrl: result.loginUrl ?? null,
      error: result.errorMessage ?? null,
    };
  });

export const useCalendarMeetLink = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const rows = await sql`select * from meetings where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0]) throw new Error("Not found");
    if (asString(rows[0].organizer_id) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) {
      throw new Error("Only the organizer or a manager can attach the Meet link");
    }
    const title = asString(rows[0].title);
    const starts = new Date(String(rows[0].starts_at));
    const { callTool } = await import("@/lib/app-data/client.server");
    const { ConnectorType, GoogleCalendarTools } = await import("@/lib/app-data/types");
    const result = await callTool(
      GoogleCalendarTools.search,
      {
        q: title,
        timeMin: new Date(starts.getTime() - 60 * 60_000).toISOString(),
        timeMax: new Date(starts.getTime() + 3 * 60 * 60_000).toISOString(),
      },
      { connectorType: ConnectorType.GoogleCalendar },
    );
    if (!result.ok) {
      if (result.loginRequired) throw new Error("Connect Google Calendar, then try again.");
      throw new Error("Google Calendar did not return a Meet link. Paste the room address instead.");
    }
    const href = googleMeetHref(JSON.stringify(result.data ?? ""));
    if (!href) throw new Error("No Google Meet room was on the calendar for this meeting. Paste the room address.");
    await sql`update meetings set meet_url = ${href} where id = ${data.id}`;
    return { meetUrl: href };
  });
