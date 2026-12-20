import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { K as nid, Y as toIso, r as AUTO_TRIGGERS } from "./utils-BQsWgVP8.mjs";
import { h as ensureActor, l as authMiddleware, u as canAutomate } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/automations-CUnFsun-.js
var seeded = /* @__PURE__ */ new Set();
var BUILTINS = [
	{
		id: "auto_won",
		name: "Won lead opens the client",
		description: "When a lead is marked won, issue the welcome note, thank-you and invoice, then tell leadership.",
		trigger: "lead.stage",
		condition: { stage: "won" },
		actions: [{ type: "issue_welcome_pack" }, {
			type: "notify_leadership",
			title: "Lead won",
			body: "{subject} is on the client desk. Welcome, thank-you and invoice are issued."
		}]
	},
	{
		id: "auto_handover",
		name: "Handover when the work is done",
		description: "When every piece of client work is finished, mark the client complete, issue a handover note, and tell the owner.",
		trigger: "client.progress",
		condition: { allDone: true },
		actions: [
			{
				type: "set_client_status",
				status: "complete"
			},
			{
				type: "issue_followup",
				subject: "Handover — {subject}",
				body: "Every agreed piece of work for {subject} is done. This handover note was issued automatically so the record shows what finished."
			},
			{
				type: "notify_owner",
				title: "Client work complete",
				body: "{subject} is ready to hand over."
			}
		]
	},
	{
		id: "auto_followup",
		name: "Nudge an overdue follow-up",
		description: "Once a day, tell the owner when a live lead’s follow-up date has passed.",
		trigger: "followup.overdue",
		condition: {},
		actions: [{
			type: "notify_owner",
			title: "Follow-up overdue",
			body: "{subject} was due for a follow-up. Open the lead and log what happened."
		}]
	},
	{
		id: "auto_hire",
		name: "Desk task for a new hire",
		description: "When someone is enrolled, open a setup task for the office. The enrollment notice still goes out on its own.",
		trigger: "employee.enrolled",
		condition: {},
		actions: [{
			type: "create_task",
			title: "Set up the desk for {subject}"
		}]
	},
	{
		id: "auto_sales",
		name: "Sales note reaches the owner",
		description: "When a meeting note is logged, the owner hears about it if they did not write it.",
		trigger: "sales.logged",
		condition: {},
		actions: [{
			type: "notify_owner",
			skipActor: true,
			title: "Sales update",
			body: "{subject}: {detail}"
		}]
	},
	{
		id: "auto_draft",
		name: "Draft the follow-up",
		description: "When a sales note is logged on a client, Lance drafts a follow-up from the record and stores it as issued. It is not sent. A note on a lead with no client is left alone.",
		trigger: "sales.logged",
		condition: {},
		actions: [{ type: "draft_followup" }]
	},
	{
		id: "auto_file",
		name: "Client file tells the owner",
		description: "When a file is stored on a client, the owner is told so it does not sit unseen.",
		trigger: "file.uploaded",
		condition: {},
		actions: [{
			type: "notify_owner",
			skipActor: true,
			title: "File added",
			body: "{detail} was added for {subject}."
		}]
	}
];
function asBool(v) {
	if (v === false || v === "f" || v === "false" || v === 0) return false;
	return Boolean(v);
}
function asTrigger(v) {
	return AUTO_TRIGGERS.includes(v) ? v : "lead.stage";
}
function parseCondition(raw) {
	try {
		const v = JSON.parse(raw);
		if (!v || typeof v !== "object") return {};
		return {
			stage: typeof v.stage === "string" ? v.stage : void 0,
			allDone: v.allDone === true ? true : void 0,
			percentAtLeast: typeof v.percentAtLeast === "number" ? v.percentAtLeast : void 0
		};
	} catch {
		return {};
	}
}
function parseActions(raw) {
	try {
		const v = JSON.parse(raw);
		if (!Array.isArray(v)) return [];
		return v.filter((a) => a && typeof a === "object" && typeof a.type === "string");
	} catch {
		return [];
	}
}
async function ensureAutomationSeed(sql, orgId, actorId) {
	if (seeded.has(orgId)) return;
	try {
		for (const rule of BUILTINS) await sql`insert into automations (
        id, org_id, name, description, trigger, condition_json, actions_json, enabled, builtin, created_by
      ) values (
        ${rule.id}, ${orgId}, ${rule.name}, ${rule.description}, ${rule.trigger},
        ${JSON.stringify(rule.condition)}, ${JSON.stringify(rule.actions)}, ${true}, ${true}, ${actorId}
      ) on conflict (id) do nothing`;
		seeded.add(orgId);
	} catch {}
}
function mapRule(row, runs) {
	const mine = runs.filter((r) => r.automationId === row.id);
	return {
		id: row.id,
		name: row.name,
		description: row.description,
		trigger: asTrigger(row.trigger),
		condition: parseCondition(row.condition_json),
		actions: parseActions(row.actions_json),
		enabled: asBool(row.enabled),
		builtin: asBool(row.builtin),
		updatedAt: toIso(row.updated_at),
		runCount: mine.length,
		lastRun: mine[0] ? {
			summary: mine[0].summary,
			status: mine[0].status,
			subject: mine[0].subject,
			createdAt: mine[0].createdAt
		} : null
	};
}
var listAutomations_createServerFn_handler = createServerRpc({
	id: "f565d3880581a2beacb30be815d85fb78d34c137b68989bfc87f419588b87a94",
	name: "listAutomations",
	filename: "src/lib/server/automations.ts"
}, (opts) => listAutomations.__executeServer(opts));
var listAutomations = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAutomations_createServerFn_handler, async ({ context }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (!canAutomate(me.role)) throw new Error("Forbidden");
	await ensureAutomationSeed(sql, org.id, me.id);
	const rules = await sql`select * from automations where org_id = ${org.id} order by builtin desc, name`;
	const runs = (await sql`
      select r.*, a.name as automation_name
      from automation_runs r
      join automations a on a.id = r.automation_id
      where r.org_id = ${org.id}
      order by r.created_at desc limit 40`).map((r) => ({
		id: String(r.id),
		automationId: String(r.automation_id),
		name: String(r.automation_name ?? "Workflow"),
		status: String(r.status),
		summary: String(r.summary ?? ""),
		subject: String(r.subject ?? ""),
		href: String(r.href ?? ""),
		createdAt: toIso(r.created_at)
	}));
	const counts = await sql`
      select automation_id, count(*)::int as c from automation_runs where org_id = ${org.id} group by automation_id`;
	const countMap = new Map(counts.map((c) => [c.automation_id, Number(c.c)]));
	return {
		automations: rules.map((row) => {
			const mapped = mapRule(row, runs);
			mapped.runCount = countMap.get(row.id) ?? mapped.runCount;
			return mapped;
		}),
		runs
	};
});
var ACTION_KEYS = [
	"notify_owner",
	"notify_leadership",
	"create_task",
	"set_client_status",
	"issue_followup",
	"issue_welcome_pack",
	"draft_followup"
];
var saveAutomation_createServerFn_handler = createServerRpc({
	id: "e5561b0689b55f7645a68262b55bdc6d7c54aa7de2ec7ec64cd0bf3c7c8f687c",
	name: "saveAutomation",
	filename: "src/lib/server/automations.ts"
}, (opts) => saveAutomation.__executeServer(opts));
var saveAutomation = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(saveAutomation_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (!canAutomate(me.role)) throw new Error("Forbidden");
	const name = data.name.trim();
	if (!name) throw new Error("Name the workflow");
	const trigger = asTrigger(data.trigger);
	const picked = data.actions.filter((a) => ACTION_KEYS.includes(a));
	if (!picked.length) throw new Error("Choose at least one action");
	if ((await sql`select id from automations where org_id = ${org.id} and lower(name) = ${name.toLowerCase()} limit 1`)[0]) throw new Error("A workflow with that name already exists");
	const condition = {};
	if (trigger === "lead.stage") {
		const stage = data.stage?.trim();
		if (!stage) throw new Error("Choose the stage");
		condition.stage = stage;
	}
	if (trigger === "client.progress") {
		if (data.allDone) condition.allDone = true;
		else condition.percentAtLeast = Math.max(1, Math.min(100, Math.round(data.percentAtLeast ?? 80)));
	}
	const actions = picked.map((key) => {
		if (key === "notify_owner") return {
			type: "notify_owner",
			skipActor: trigger === "sales.logged" || trigger === "file.uploaded",
			title: name,
			body: "{subject}. {detail}"
		};
		if (key === "notify_leadership") return {
			type: "notify_leadership",
			title: name,
			body: "{subject}"
		};
		if (key === "create_task") return {
			type: "create_task",
			title: data.taskTitle?.trim() || `Follow up — {subject}`
		};
		if (key === "set_client_status") return {
			type: "set_client_status",
			status: "complete"
		};
		if (key === "issue_followup") return {
			type: "issue_followup",
			subject: `Note — {subject}`,
			body: data.noteBody?.trim() || "Issued by a Lance workflow for {subject}."
		};
		if (key === "draft_followup") return { type: "draft_followup" };
		return { type: "issue_welcome_pack" };
	});
	const description = data.description?.trim() || `Custom rule. Runs when ${trigger.replace(".", " ")}.`;
	const id = nid("auto");
	await sql`insert into automations (
      id, org_id, name, description, trigger, condition_json, actions_json, enabled, builtin, created_by
    ) values (
      ${id}, ${org.id}, ${name}, ${description}, ${trigger}, ${JSON.stringify(condition)}, ${JSON.stringify(actions)}, ${true}, ${false}, ${me.id}
    )`;
	return { id };
});
var setAutomationEnabled_createServerFn_handler = createServerRpc({
	id: "cffa8e7f0fcda68b16b7ce714e9c7d6518ac6932f7cf11906e1f115fb3a41d64",
	name: "setAutomationEnabled",
	filename: "src/lib/server/automations.ts"
}, (opts) => setAutomationEnabled.__executeServer(opts));
var setAutomationEnabled = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(setAutomationEnabled_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (!canAutomate(me.role)) throw new Error("Forbidden");
	if (!(await sql`select id from automations where id = ${data.id} and org_id = ${org.id}`)[0]) throw new Error("Not found");
	await sql`update automations set enabled = ${data.enabled}, updated_at = now() where id = ${data.id}`;
	return { ok: true };
});
var deleteAutomation_createServerFn_handler = createServerRpc({
	id: "ec9aadb718a9ae795ed2600046ce973667aca3600784fc628a4c6dbfcc4b4e6f",
	name: "deleteAutomation",
	filename: "src/lib/server/automations.ts"
}, (opts) => deleteAutomation.__executeServer(opts));
var deleteAutomation = createServerFn({ method: "POST" }).validator((id) => id).middleware([authMiddleware]).handler(deleteAutomation_createServerFn_handler, async ({ context, data: id }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (!canAutomate(me.role)) throw new Error("Forbidden");
	const row = await sql`select builtin from automations where id = ${id} and org_id = ${org.id}`;
	if (!row[0]) throw new Error("Not found");
	if (row[0].builtin) throw new Error("Built-in workflows can be paused, not removed.");
	await sql`delete from automations where id = ${id}`;
	return { ok: true };
});
//#endregion
export { deleteAutomation_createServerFn_handler, listAutomations_createServerFn_handler, saveAutomation_createServerFn_handler, setAutomationEnabled_createServerFn_handler };
