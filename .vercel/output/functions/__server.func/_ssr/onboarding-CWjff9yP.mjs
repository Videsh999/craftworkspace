import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { F as addDays, K as nid, L as dayKey, Y as toIso } from "./utils-BQsWgVP8.mjs";
import { B as writeAudit, I as notify, _ as isExecOffice, l as authMiddleware, n as FOUNDER, o as asNum, s as asString, z as writeActivity } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboarding-CWjff9yP.js
var FOUNDER_STEPS = [
	{
		key: "workspace_login",
		title: "Claim workspace access",
		description: "Accept the invitation and sign in with the enrolled email.",
		category: "setup",
		ownerKind: "self",
		dueOffsetDays: 0,
		href: "/settings"
	},
	{
		key: "identity",
		title: "Confirm identity and title",
		description: "Name, title, phone and reporting line match the leadership record.",
		category: "setup",
		ownerKind: "desk",
		dueOffsetDays: 0,
		href: "/employees"
	},
	{
		key: "ea_intro",
		title: "Introduce the executive assistant",
		description: "The EA is assigned as office partner and a welcome note is sent.",
		category: "people",
		ownerKind: "desk",
		dueOffsetDays: 1
	},
	{
		key: "kickoff",
		title: "Kickoff with Founder & CEO",
		description: "Sit with Vides for a 45-minute office briefing.",
		category: "people",
		ownerKind: "desk",
		dueOffsetDays: 1,
		href: "/meetings"
	},
	{
		key: "access_os",
		title: "Open the operating system",
		description: "Company chat, meetings, calendar and the command palette.",
		category: "access",
		ownerKind: "self",
		dueOffsetDays: 1,
		href: "/chat"
	},
	{
		key: "org_tour",
		title: "Tour departments and flagship work",
		description: "Walk the org chart and Hospital, Restaurant and Estate projects.",
		category: "access",
		ownerKind: "desk",
		dueOffsetDays: 3,
		href: "/projects"
	},
	{
		key: "authority",
		title: "Authority briefing",
		description: "What they can enroll, approve, announce and see.",
		category: "access",
		ownerKind: "desk",
		dueOffsetDays: 3,
		href: "/admin"
	},
	{
		key: "heads",
		title: "Meet department heads",
		description: "Short 1:1s with Engineering, Product, Design, Ops and Finance.",
		category: "people",
		ownerKind: "desk",
		dueOffsetDays: 7
	},
	{
		key: "announce",
		title: "Internal announcement",
		description: "Company note that the director has joined.",
		category: "people",
		ownerKind: "desk",
		dueOffsetDays: 2,
		href: "/admin"
	},
	{
		key: "priorities",
		title: "First-week priorities signed off",
		description: "Three outcomes for week one, written on the desk.",
		category: "rhythm",
		ownerKind: "both",
		dueOffsetDays: 5
	},
	{
		key: "goals_30",
		title: "30-day goals recorded",
		description: "What done looks like at day 30.",
		category: "rhythm",
		ownerKind: "both",
		dueOffsetDays: 10
	},
	{
		key: "close",
		title: "Close the first two weeks",
		description: "EA and CEO confirm the desk is running without a checklist.",
		category: "rhythm",
		ownerKind: "desk",
		dueOffsetDays: 14
	}
];
var EA_STEPS = [
	{
		key: "workspace_login",
		title: "Claim workspace access",
		description: "Accept the invitation and sign in with the enrolled email.",
		category: "setup",
		ownerKind: "self",
		dueOffsetDays: 0,
		href: "/settings"
	},
	{
		key: "hours",
		title: "Office hours and contact",
		description: "Confirm hours, phone and how the CEO reaches the desk.",
		category: "setup",
		ownerKind: "desk",
		dueOffsetDays: 0
	},
	{
		key: "kickoff",
		title: "Kickoff with Founder & CEO",
		description: "Working session on calendar, meetings and follow-through.",
		category: "people",
		ownerKind: "desk",
		dueOffsetDays: 1,
		href: "/meetings"
	},
	{
		key: "calendar",
		title: "Calendar and meeting protocol",
		description: "How to start a Meet, paste the URL, and run selected vs company scope.",
		category: "access",
		ownerKind: "self",
		dueOffsetDays: 2,
		href: "/meetings"
	},
	{
		key: "directory",
		title: "People directory walkthrough",
		description: "Who is who, who reports to whom, and how enrollment works.",
		category: "access",
		ownerKind: "desk",
		dueOffsetDays: 2,
		href: "/employees"
	},
	{
		key: "enroll_practice",
		title: "Enrollment flow",
		description: "Invite an employee and copy the invitation link.",
		category: "access",
		ownerKind: "self",
		dueOffsetDays: 3,
		href: "/employees"
	},
	{
		key: "comms",
		title: "Communications runbook",
		description: "Announcements, DMs, and how follow-through is tracked.",
		category: "rhythm",
		ownerKind: "desk",
		dueOffsetDays: 5,
		href: "/inbox"
	},
	{
		key: "visitors",
		title: "Visitor and guest handling",
		description: "External guests, selected meetings, and Meet links.",
		category: "rhythm",
		ownerKind: "desk",
		dueOffsetDays: 7
	},
	{
		key: "priorities",
		title: "First-week operating rhythm",
		description: "Daily brief for the CEO, meeting prep, and close-of-day notes.",
		category: "rhythm",
		ownerKind: "both",
		dueOffsetDays: 5
	},
	{
		key: "goals_30",
		title: "30-day desk goals",
		description: "What a running executive office looks like at day 30.",
		category: "rhythm",
		ownerKind: "both",
		dueOffsetDays: 10
	},
	{
		key: "close",
		title: "Close onboarding",
		description: "CEO signs off that the desk is live.",
		category: "rhythm",
		ownerKind: "desk",
		dueOffsetDays: 14
	}
];
function templateFor(role) {
	if (role === "founder") return FOUNDER_STEPS;
	if (role === "executive_assistant") return EA_STEPS;
	return null;
}
function asOnboardingStatus(v) {
	const s = asString(v, "open");
	if (s === "completed" || s === "cancelled") return s;
	return "open";
}
function mapSummary(r) {
	const total = asNum(r.step_total);
	const done = asNum(r.step_done);
	return {
		id: asString(r.id),
		profileId: asString(r.profile_id),
		displayName: asString(r.display_name),
		title: asString(r.title),
		role: asString(r.person_role, "employee") || "employee",
		avatarKey: asString(r.avatar_key, "zinc"),
		status: asOnboardingStatus(r.status),
		ownerId: r.owner_id ? asString(r.owner_id) : null,
		ownerName: r.owner_name ? asString(r.owner_name) : null,
		startedAt: toIso(r.started_at),
		dueAt: r.due_at ? String(r.due_at).slice(0, 10) : null,
		completedAt: r.completed_at ? toIso(r.completed_at) : null,
		kickoffMeetingId: r.kickoff_meeting_id ? asString(r.kickoff_meeting_id) : null,
		stepTotal: total,
		stepDone: done,
		progress: total > 0 ? Math.round(done / total * 100) : 0
	};
}
var SUMMARY_SELECT = `
  o.*,
  p.display_name,
  p.title,
  coalesce(o.role, p.role) as person_role,
  p.avatar_key,
  owner.display_name as owner_name,
  (select count(*)::int from onboarding_steps s where s.onboarding_id = o.id) as step_total,
  (select count(*)::int from onboarding_steps s where s.onboarding_id = o.id and s.done = true) as step_done
`;
async function resolveOwner(sql, orgId, role, actorId) {
	if (role === "executive_assistant") {
		const ceo = await sql`select id from profiles where org_id = ${orgId} and role = ${"ceo"} order by created_at limit 1`;
		return ceo[0] ? String(ceo[0].id) : actorId;
	}
	const ea = await sql`select id from profiles where org_id = ${orgId} and role = ${"executive_assistant"} and status != ${"disabled"} order by created_at limit 1`;
	if (ea[0]) return String(ea[0].id);
	const ceo = await sql`select id from profiles where org_id = ${orgId} and role = ${"ceo"} order by created_at limit 1`;
	return ceo[0] ? String(ceo[0].id) : actorId;
}
async function createKickoff(sql, orgId, actorId, hireId, ownerId, name) {
	try {
		const id = nid("mtg");
		const starts = /* @__PURE__ */ new Date();
		starts.setDate(starts.getDate() + 1);
		starts.setHours(10, 0, 0, 0);
		const ends = new Date(starts.getTime() + 27e5);
		const title = `Executive onboarding — ${name}`;
		await sql`insert into meetings (
      id, org_id, title, description, organizer_id, scope, starts_at, ends_at, meet_provider, status
    ) values (
      ${id}, ${orgId}, ${title},
      ${"First-week briefing: identity, calendar, meetings, people and follow-through."},
      ${actorId}, ${"selected"}, ${starts.toISOString()}, ${ends.toISOString()}, ${"google_meet"}, ${"scheduled"}
    )`;
		const participants = /* @__PURE__ */ new Set([
			actorId,
			hireId,
			ownerId
		]);
		const ceo = await sql`select id from profiles where org_id = ${orgId} and role = ${"ceo"} limit 1`;
		if (ceo[0]) participants.add(String(ceo[0].id));
		for (const pid of participants) {
			await sql`insert into meeting_participants (meeting_id, profile_id, role, rsvp)
        values (${id}, ${pid}, ${pid === actorId ? "organizer" : "attendee"}, ${pid === actorId ? "accepted" : "invited"})
        on conflict do nothing`;
			if (pid !== actorId) await notify(sql, orgId, pid, "meeting", "Onboarding kickoff scheduled", title, `/meetings/${id}`);
		}
		await sql`insert into calendar_events (id, org_id, title, starts_at, ends_at, type, meeting_id)
      values (${nid("evt")}, ${orgId}, ${title}, ${starts.toISOString()}, ${ends.toISOString()}, ${"meeting"}, ${id})`;
		return id;
	} catch {
		return null;
	}
}
async function startExecutiveOnboardingInternal(sql, orgId, actorId, profileId) {
	const person = await sql`select * from profiles where id = ${profileId} and org_id = ${orgId}`;
	if (!person[0]) return null;
	const role = asString(person[0].role);
	const steps = templateFor(role);
	if (!steps) return null;
	const existing = await sql`select id from executive_onboardings where org_id = ${orgId} and profile_id = ${profileId} and status = ${"open"} limit 1`;
	if (existing[0]) return String(existing[0].id);
	const id = nid("onb");
	const ownerId = await resolveOwner(sql, orgId, role, actorId);
	const dueAt = dayKey(addDays(/* @__PURE__ */ new Date(), 14));
	const name = asString(person[0].display_name);
	await sql`insert into executive_onboardings (
    id, org_id, profile_id, role, owner_id, status, due_at, created_by
  ) values (
    ${id}, ${orgId}, ${profileId}, ${role}, ${ownerId}, ${"open"}, ${dueAt}, ${actorId}
  )`;
	for (let i = 0; i < steps.length; i += 1) {
		const s = steps[i];
		await sql`insert into onboarding_steps (
      id, onboarding_id, key, title, description, category, owner_kind, due_offset_days, position, href
    ) values (
      ${nid("ost")}, ${id}, ${s.key}, ${s.title}, ${s.description}, ${s.category}, ${s.ownerKind},
      ${s.dueOffsetDays}, ${i}, ${s.href ?? null}
    )`;
	}
	if (asString(person[0].status) === "active" || Boolean(person[0].user_id)) await sql`update onboarding_steps set done = true, done_at = now(), done_by = ${actorId}
      where onboarding_id = ${id} and key = ${"workspace_login"}`;
	const meetingId = await createKickoff(sql, orgId, actorId, profileId, ownerId, name);
	if (meetingId) {
		await sql`update executive_onboardings set kickoff_meeting_id = ${meetingId} where id = ${id}`;
		await sql`update onboarding_steps set href = ${`/meetings/${meetingId}`} where onboarding_id = ${id} and key = ${"kickoff"}`;
	}
	await writeActivity(sql, orgId, actorId, "onboarding", id, "started", `Opened executive onboarding for ${name}`);
	await writeAudit(sql, orgId, actorId, "onboarding.started", "onboarding", id, `Started onboarding for ${name}`);
	await notify(sql, orgId, profileId, "onboarding", "Your first two weeks", "An executive onboarding checklist is waiting on the desk.", `/onboarding/${id}`);
	if (ownerId !== profileId && ownerId !== actorId) await notify(sql, orgId, ownerId, "onboarding", "Onboarding assigned to you", `${name} — first-week desk.`, `/onboarding/${id}`);
	return id;
}
var ensuredOrgs = /* @__PURE__ */ new Set();
async function ensureOpenOnboardings(sql, orgId, actorId) {
	if (ensuredOrgs.has(orgId)) return;
	try {
		const people = await sql`
      select id from profiles
      where org_id = ${orgId}
        and role in (${"founder"}, ${"executive_assistant"})
        and status != ${"disabled"}
        and lower(coalesce(email,'')) != ${FOUNDER.email}
        and id != ${"seed_founder"}`;
		for (const p of people) await startExecutiveOnboardingInternal(sql, orgId, actorId, p.id);
		ensuredOrgs.add(orgId);
	} catch {}
}
async function markWorkspaceLogin(sql, orgId, profileId) {
	try {
		const rows = await sql`select id from executive_onboardings where org_id = ${orgId} and profile_id = ${profileId} and status = ${"open"}`;
		for (const r of rows) await sql`update onboarding_steps set done = true, done_at = now()
        where onboarding_id = ${r.id} and key = ${"workspace_login"} and done = false`;
	} catch {}
}
async function countOpenOnboardings(sql, orgId, meId, meRole) {
	try {
		if (isExecOffice(meRole)) return (await sql`select count(*)::int as c from executive_onboardings where org_id = ${orgId} and status = ${"open"}`)[0]?.c ?? 0;
		return (await sql`
      select count(*)::int as c from executive_onboardings
      where org_id = ${orgId} and status = ${"open"} and (profile_id = ${meId} or owner_id = ${meId})`)[0]?.c ?? 0;
	} catch {
		return 0;
	}
}
async function listOpenOnboardingSummaries(sql, orgId, limit = 6) {
	try {
		return (await sql.query(`select ${SUMMARY_SELECT}
       from executive_onboardings o
       join profiles p on p.id = o.profile_id
       left join profiles owner on owner.id = o.owner_id
       where o.org_id = $1 and o.status = 'open'
       order by o.due_at nulls last, o.started_at
       limit $2`, [orgId, limit])).map(mapSummary);
	} catch {
		return [];
	}
}
var listOnboardings = createServerFn({ method: "GET" }).validator((data = {}) => data).middleware([authMiddleware]).handler(createSsrRpc("bcf340cf121b8b98946ae7a10942b77415412d160ea653fe7464a948c948a1af"));
var getOnboarding = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("596896cca8dfe966dffadf1aa461ab758a7f9fe58ac2f5744530ef90cf7335bb"));
var getProfileOnboarding = createServerFn({ method: "GET" }).validator((profileId) => profileId).middleware([authMiddleware]).handler(createSsrRpc("abc85a522e72a6c24edb8cc7ffdc4b16b80fe33ce3e509eaea2532b18dad48fa"));
var startOnboarding = createServerFn({ method: "POST" }).validator((profileId) => profileId).middleware([authMiddleware]).handler(createSsrRpc("3238087f3386e573da8de64875f3174084efeeb23027f51f92b4a682ba498207"));
var toggleOnboardingStep = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("f2f040e40c072b4b1009d90b43c894779938b71b0fb5100473f5c54877ee8bcb"));
var saveOnboarding = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("a99a2b294c3f12e90c4392ae7a4517322164b55504fbff0573c6511d52f5151e"));
var completeOnboarding = createServerFn({ method: "POST" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("bac1cf5f409befad194a9d2819359f64dafef4d1c35bdc1d1633ed0289aed22d"));
var cancelOnboarding = createServerFn({ method: "POST" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("f57827e9b5dc93c0339c449b0a269683a3a688adfef5a68772b4703aa58e4485"));
//#endregion
export { getOnboarding as a, listOpenOnboardingSummaries as c, startExecutiveOnboardingInternal as d, startOnboarding as f, ensureOpenOnboardings as i, markWorkspaceLogin as l, completeOnboarding as n, getProfileOnboarding as o, toggleOnboardingStep as p, countOpenOnboardings as r, listOnboardings as s, cancelOnboarding as t, saveOnboarding as u };
