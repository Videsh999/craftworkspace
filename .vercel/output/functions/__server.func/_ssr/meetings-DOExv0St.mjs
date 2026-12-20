import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { Y as toIso } from "./utils-BQsWgVP8.mjs";
import { l as authMiddleware, s as asString } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meetings-DOExv0St.js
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
var createMeeting = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("81923190b4026147ad60c70d9a673ce28d277d60dba011877cc804a01873e328"));
var listMeetings = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("3b0bf1e2dd8c82771f61106e6f6792f3a7415592066e0765921cde8ca28f7b88"));
var getMeeting = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("883ef9b2a83a6597cb6e7edc61f914ff8d0683b89b43bf9011dc6e15421c78aa"));
var updateMeeting = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("6213e4350b9f7410e51651bd011694cca022ffb2ebe507a07f7e40defcfd7e4d"));
var rescheduleEvent = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("0a6cbe34623d9aba5157cf59f405de562b49f30700edbf0c0f9745073e2277a8"));
var googleCalendarProbe = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("27903f7c314fc42796a15e7e64f697d2cb59eda0330b050fdd41c51700f0d259"));
var useCalendarMeetLink = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("7229f9cc6d948c411362d363591ce5f9e3eaff91330cc571bc0c77492d2bf979"));
//#endregion
export { mapMeeting as a, useCalendarMeetLink as c, listMeetings as i, getMeeting as n, rescheduleEvent as o, googleCalendarProbe as r, updateMeeting as s, createMeeting as t };
