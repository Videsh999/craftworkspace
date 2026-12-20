import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { K as nid, Y as toIso } from "./utils-BQsWgVP8.mjs";
import { B as writeAudit, I as notify, _ as isExecOffice, f as canManageWork, g as hasPerm, h as ensureActor, l as authMiddleware, m as canStartMeeting, s as asString, z as writeActivity } from "./actor-B-sPx1E6.mjs";
import { n as googleMeetHref } from "./meet-u6c1YlFQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meetings-rcsmH5FD.js
function mapMeeting(r, participantIds = []) {
	const status = asString(r.status, "scheduled");
	const scope = asString(r.scope, "direct");
	return {
		id: asString(r.id),
		orgId: asString(r.org_id),
		title: asString(r.title),
		description: asString(r.description),
		organizerId: r.organizer_id ? asString(r.organizer_id) : null,
		scope: [
			"company",
			"department",
			"team",
			"project",
			"direct",
			"selected"
		].includes(scope) ? scope : "direct",
		departmentId: r.department_id ? asString(r.department_id) : null,
		teamId: r.team_id ? asString(r.team_id) : null,
		projectId: r.project_id ? asString(r.project_id) : null,
		taskId: r.task_id ? asString(r.task_id) : null,
		startsAt: toIso(r.starts_at),
		endsAt: r.ends_at ? toIso(r.ends_at) : null,
		meetUrl: r.meet_url ? asString(r.meet_url) : null,
		meetProvider: asString(r.meet_provider, "google_meet"),
		status: [
			"scheduled",
			"live",
			"ended",
			"cancelled"
		].includes(status) ? status : "scheduled",
		createdAt: toIso(r.created_at),
		participantIds
	};
}
async function resolveParticipants(sql, orgId, data) {
	const ids = /* @__PURE__ */ new Set([data.organizerId]);
	if (data.scope === "company") {
		const rows = await sql`select id from profiles where org_id = ${orgId} and status = ${"active"}`;
		for (const r of rows) ids.add(r.id);
	} else if (data.scope === "department" && data.departmentId) {
		const rows = await sql`select id from profiles where org_id = ${orgId} and department_id = ${data.departmentId} and status != ${"disabled"}`;
		for (const r of rows) ids.add(r.id);
	} else if (data.scope === "team" && data.teamId) {
		const rows = await sql`select profile_id from team_members where team_id = ${data.teamId}`;
		for (const r of rows) ids.add(r.profile_id);
	} else if (data.scope === "project" && data.projectId) {
		const rows = await sql`select profile_id from project_members where project_id = ${data.projectId}`;
		for (const r of rows) ids.add(r.profile_id);
	} else if (data.profileIds) for (const id of data.profileIds) ids.add(id);
	return [...ids];
}
var createMeeting_createServerFn_handler = createServerRpc({
	id: "81923190b4026147ad60c70d9a673ce28d277d60dba011877cc804a01873e328",
	name: "createMeeting",
	filename: "src/lib/server/meetings.ts"
}, (opts) => createMeeting.__executeServer(opts));
var createMeeting = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createMeeting_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (!canStartMeeting(me.role, data.scope)) throw new Error("You cannot start that kind of meeting");
	if (data.scope === "company" && !hasPerm(me.role, "meeting.company")) throw new Error("Forbidden");
	const id = nid("mtg");
	const instant = Boolean(data.instant);
	const starts = data.startsAt ? new Date(data.startsAt) : /* @__PURE__ */ new Date();
	const duration = data.durationMinutes ?? (instant ? 30 : 30);
	const ends = new Date(starts.getTime() + duration * 6e4);
	const title = data.title?.trim() || (data.scope === "company" ? "Company meeting" : data.scope === "team" ? "Team sync" : data.scope === "project" ? "Project sync" : instant ? "Instant meeting" : "Meeting");
	const meetUrl = googleMeetHref(data.meetUrl);
	if (data.meetUrl?.trim() && !meetUrl) throw new Error("Use a Google Meet room link, like https://meet.google.com/abc-defg-hij");
	const status = instant ? "live" : "scheduled";
	const wanted = await resolveParticipants(sql, org.id, {
		scope: data.scope,
		departmentId: data.departmentId,
		teamId: data.teamId,
		projectId: data.projectId,
		profileIds: data.profileIds,
		organizerId: me.id
	});
	const knownRows = await sql`select id from profiles where org_id = ${org.id}`;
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
	try {
		for (const pid of participants) {
			await sql`insert into meeting_participants (meeting_id, profile_id, role, rsvp)
          values (${id}, ${pid}, ${pid === me.id ? "organizer" : "attendee"}, ${pid === me.id ? "accepted" : "invited"})
          on conflict do nothing`;
			if (pid !== me.id) await notify(sql, org.id, pid, "meeting", instant ? "Join meeting now" : "You're invited to a meeting", meetUrl ? `${title}\n${meetUrl}` : title, `/meetings/${id}`);
		}
	} catch {
		await sql`delete from meetings where id = ${id}`;
		throw new Error("Couldn't add the people to this meeting. Refresh and try again.");
	}
	await sql`insert into calendar_events (id, org_id, title, starts_at, ends_at, type, project_id, meeting_id)
      values (${nid("evt")}, ${org.id}, ${title}, ${starts.toISOString()}, ${ends.toISOString()}, ${"meeting"}, ${data.projectId ?? null}, ${id})`;
	await writeActivity(sql, org.id, me.id, "meeting", id, instant ? "started" : "scheduled", `${instant ? "Started" : "Scheduled"} ${title}`);
	await writeAudit(sql, org.id, me.id, "meeting.created", "meeting", id, title);
	return { id };
});
var listMeetings_createServerFn_handler = createServerRpc({
	id: "3b0bf1e2dd8c82771f61106e6f6792f3a7415592066e0765921cde8ca28f7b88",
	name: "listMeetings",
	filename: "src/lib/server/meetings.ts"
}, (opts) => listMeetings.__executeServer(opts));
var listMeetings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMeetings_createServerFn_handler, async ({ context }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const rows = await sql`
      select m.* from meetings m
      join meeting_participants mp on mp.meeting_id = m.id
      where m.org_id = ${org.id} and mp.profile_id = ${me.id} and m.status != ${"cancelled"}
      order by m.starts_at desc
      limit 80`;
	const ids = rows.map((r) => asString(r.id));
	const parts = ids.length ? await sql.query(`select meeting_id, profile_id from meeting_participants where meeting_id = any($1::text[])`, [ids]) : [];
	const by = /* @__PURE__ */ new Map();
	for (const p of parts) {
		const list = by.get(p.meeting_id) ?? [];
		list.push(p.profile_id);
		by.set(p.meeting_id, list);
	}
	return rows.map((r) => mapMeeting(r, by.get(asString(r.id)) ?? []));
});
var getMeeting_createServerFn_handler = createServerRpc({
	id: "883ef9b2a83a6597cb6e7edc61f914ff8d0683b89b43bf9011dc6e15421c78aa",
	name: "getMeeting",
	filename: "src/lib/server/meetings.ts"
}, (opts) => getMeeting.__executeServer(opts));
var getMeeting = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(getMeeting_createServerFn_handler, async ({ context, data: id }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const rows = await sql`select * from meetings where id = ${id} and org_id = ${org.id}`;
	if (!rows[0]) return null;
	if (!(await sql`select 1 from meeting_participants where meeting_id = ${id} and profile_id = ${me.id}`)[0] && !isExecOffice(me.role)) throw new Error("Forbidden");
	const parts = await sql`
      select profile_id, role, rsvp from meeting_participants where meeting_id = ${id}`;
	return {
		meeting: mapMeeting(rows[0], parts.map((p) => p.profile_id)),
		participants: parts
	};
});
var updateMeeting_createServerFn_handler = createServerRpc({
	id: "6213e4350b9f7410e51651bd011694cca022ffb2ebe507a07f7e40defcfd7e4d",
	name: "updateMeeting",
	filename: "src/lib/server/meetings.ts"
}, (opts) => updateMeeting.__executeServer(opts));
var updateMeeting = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(updateMeeting_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const rows = await sql`select * from meetings where id = ${data.id} and org_id = ${org.id}`;
	if (!rows[0]) throw new Error("Not found");
	if (asString(rows[0].organizer_id) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) throw new Error("Only the organizer or a manager can change this meeting");
	const meetUrl = data.meetUrl === void 0 ? rows[0].meet_url : googleMeetHref(String(data.meetUrl ?? ""));
	if (data.meetUrl !== void 0 && data.meetUrl && !meetUrl) throw new Error("Use a Google Meet room link, like https://meet.google.com/abc-defg-hij");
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
	if (data.status === "cancelled") await writeAudit(sql, org.id, me.id, "meeting.cancelled", "meeting", data.id, title);
	return { ok: true };
});
var rescheduleEvent_createServerFn_handler = createServerRpc({
	id: "0a6cbe34623d9aba5157cf59f405de562b49f30700edbf0c0f9745073e2277a8",
	name: "rescheduleEvent",
	filename: "src/lib/server/meetings.ts"
}, (opts) => rescheduleEvent.__executeServer(opts));
var rescheduleEvent = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(rescheduleEvent_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const rows = await sql`select * from calendar_events where id = ${data.id} and org_id = ${org.id}`;
	if (!rows[0]) throw new Error("Not found");
	if (asString(rows[0].created_by) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) throw new Error("Only the organizer or a manager can move this");
	const prev = new Date(String(rows[0].starts_at)).getTime();
	const next = new Date(data.startsAt).getTime();
	if (Number.isNaN(next)) throw new Error("That date is not valid");
	const delta = next - prev;
	const ends = new Date(new Date(String(rows[0].ends_at)).getTime() + delta).toISOString();
	await sql`update calendar_events set starts_at = ${new Date(next).toISOString()}, ends_at = ${ends} where id = ${data.id}`;
	return { ok: true };
});
var googleCalendarProbe_createServerFn_handler = createServerRpc({
	id: "27903f7c314fc42796a15e7e64f697d2cb59eda0330b050fdd41c51700f0d259",
	name: "googleCalendarProbe",
	filename: "src/lib/server/meetings.ts"
}, (opts) => googleCalendarProbe.__executeServer(opts));
var googleCalendarProbe = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(googleCalendarProbe_createServerFn_handler, async () => {
	const { callTool } = await import("./client.server-CD4ph0Ur.mjs");
	const { ConnectorType, GoogleCalendarTools } = await import("./types-CObftWNY.mjs").then((n) => n.o);
	const result = await callTool(GoogleCalendarTools.listCalendars, {}, { connectorType: ConnectorType.GoogleCalendar });
	return {
		ok: result.ok,
		pending: Boolean(result.pending),
		loginRequired: Boolean(result.loginRequired),
		loginUrl: result.loginUrl ?? null,
		error: result.errorMessage ?? null
	};
});
var useCalendarMeetLink_createServerFn_handler = createServerRpc({
	id: "7229f9cc6d948c411362d363591ce5f9e3eaff91330cc571bc0c77492d2bf979",
	name: "useCalendarMeetLink",
	filename: "src/lib/server/meetings.ts"
}, (opts) => useCalendarMeetLink.__executeServer(opts));
var useCalendarMeetLink = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(useCalendarMeetLink_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const rows = await sql`select * from meetings where id = ${data.id} and org_id = ${org.id}`;
	if (!rows[0]) throw new Error("Not found");
	if (asString(rows[0].organizer_id) !== me.id && !isExecOffice(me.role) && !canManageWork(me.role)) throw new Error("Only the organizer or a manager can attach the Meet link");
	const title = asString(rows[0].title);
	const starts = new Date(String(rows[0].starts_at));
	const { callTool } = await import("./client.server-CD4ph0Ur.mjs");
	const { ConnectorType, GoogleCalendarTools } = await import("./types-CObftWNY.mjs").then((n) => n.o);
	const result = await callTool(GoogleCalendarTools.search, {
		q: title,
		timeMin: (/* @__PURE__ */ new Date(starts.getTime() - 36e5)).toISOString(),
		timeMax: new Date(starts.getTime() + 108e5).toISOString()
	}, { connectorType: ConnectorType.GoogleCalendar });
	if (!result.ok) {
		if (result.loginRequired) throw new Error("Connect Google Calendar, then try again.");
		throw new Error("Google Calendar did not return a Meet link. Paste the room address instead.");
	}
	const href = googleMeetHref(JSON.stringify(result.data ?? ""));
	if (!href) throw new Error("No Google Meet room was on the calendar for this meeting. Paste the room address.");
	await sql`update meetings set meet_url = ${href} where id = ${data.id}`;
	return { meetUrl: href };
});
//#endregion
export { createMeeting_createServerFn_handler, getMeeting_createServerFn_handler, googleCalendarProbe_createServerFn_handler, listMeetings_createServerFn_handler, rescheduleEvent_createServerFn_handler, updateMeeting_createServerFn_handler, useCalendarMeetLink_createServerFn_handler };
