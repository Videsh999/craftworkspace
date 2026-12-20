import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { K as nid, r as AUTO_TRIGGERS } from "./utils-BQsWgVP8.mjs";
import { I as notify, l as authMiddleware, z as writeActivity } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/automations-D86qkjAs.js
var automations_exports = /* @__PURE__ */ __exportAll({
	deleteAutomation: () => deleteAutomation,
	dispatchAutomations: () => dispatchAutomations,
	ensureAutomationSeed: () => ensureAutomationSeed,
	listAutomations: () => listAutomations,
	saveAutomation: () => saveAutomation,
	setAutomationEnabled: () => setAutomationEnabled,
	sweepFollowUps: () => sweepFollowUps
});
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
function fill(template, event, fallback) {
	return (template?.trim() || fallback).replaceAll("{subject}", event.subject || "this record").replaceAll("{detail}", event.detail || "").replaceAll("{stage}", event.stage || "");
}
function matches(condition, event) {
	if (condition.stage && event.stage !== condition.stage) return false;
	if (condition.allDone && !event.allDone) return false;
	if (typeof condition.percentAtLeast === "number" && (event.percent ?? 0) < condition.percentAtLeast) return false;
	return true;
}
function dedupeFor(ruleId, condition, trigger, event) {
	if (condition.allDone && event.clientId) return `${ruleId}:${event.clientId}:complete`;
	if (typeof condition.percentAtLeast === "number" && event.clientId) return `${ruleId}:${event.clientId}:pct:${condition.percentAtLeast}`;
	if (trigger === "lead.stage" && event.leadId) return `${ruleId}:${event.leadId}:${event.stage ?? ""}`;
	if (trigger === "followup.overdue" && event.leadId) return `${ruleId}:${event.leadId}:${event.dedupeKey ?? ""}`;
	if (trigger === "employee.enrolled" && event.dedupeKey) return `${ruleId}:${event.dedupeKey}`;
	return null;
}
async function claim(sql, ruleId, key) {
	if (!key) return true;
	const rows = await sql`insert into automation_dedupe (automation_id, dedupe_key) values (${ruleId}, ${key}) on conflict do nothing returning automation_id`;
	return Boolean(rows[0]);
}
async function release(sql, ruleId, key) {
	if (!key) return;
	await sql`delete from automation_dedupe where automation_id = ${ruleId} and dedupe_key = ${key}`;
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
async function dispatchAutomations(sql, orgId, actorId, event) {
	let handled = false;
	let clientId;
	let issued = false;
	let rules = [];
	try {
		rules = await sql`select * from automations where org_id = ${orgId} and trigger = ${event.trigger}`;
	} catch {
		return { handled: false };
	}
	for (const rule of rules) {
		if (rule.trigger !== event.trigger) continue;
		handled = true;
		if (!asBool(rule.enabled)) continue;
		const condition = parseCondition(rule.condition_json);
		if (!matches(condition, event)) continue;
		const key = dedupeFor(rule.id, condition, asTrigger(rule.trigger), event);
		if (!await claim(sql, rule.id, key)) continue;
		try {
			const lines = [];
			let pack = false;
			for (const action of parseActions(rule.actions_json)) if (action.type === "issue_welcome_pack") {
				if (pack || !event.leadId || event.stage && event.stage !== "won") continue;
				pack = true;
				const { onboardClientFromLead } = await import("./clients-C65HSoh8.mjs").then((n) => n.i).then((n) => n.i);
				const opened = await onboardClientFromLead(sql, orgId, actorId, event.leadId);
				clientId = opened.id;
				issued = issued || opened.issued;
				lines.push(opened.issued ? `Issued welcome, thank-you and invoice for ${event.subject}` : `Client already open for ${event.subject}`);
			} else if (action.type === "notify_owner") {
				if (!event.ownerId) continue;
				if (action.skipActor && event.ownerId === actorId) continue;
				const title = fill(action.title, event, "Workflow");
				const body = fill(action.body, event, event.subject);
				await notify(sql, orgId, event.ownerId, "workflow", title, body, event.href || "/");
				lines.push(`Told the owner`);
			} else if (action.type === "notify_leadership") {
				const people = await sql`select id from profiles where org_id = ${orgId} and status = ${"active"} and role in ('ceo','founder','executive_assistant')`;
				const title = fill(action.title, event, "Workflow");
				const body = fill(action.body, event, event.subject);
				let n = 0;
				for (const person of people) {
					if (String(person.id) === actorId) continue;
					await notify(sql, orgId, String(person.id), "workflow", title, body, event.href || "/");
					n += 1;
				}
				if (n) lines.push(`Told leadership`);
			} else if (action.type === "create_task") {
				const title = fill(action.title, event, `Follow up on ${event.subject}`).slice(0, 180);
				const assignee = event.ownerId || actorId;
				const id = nid("task");
				const due = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
				await sql`insert into tasks (
            id, org_id, project_id, parent_id, title, description, creator_id, assignee_id, status, priority, due_date, estimated_minutes, tags
          ) values (
            ${id}, ${orgId}, ${null}, ${null}, ${title}, ${event.detail || event.href}, ${actorId}, ${assignee},
            ${"todo"}, ${"high"}, ${due}, ${30}, ${"workflow"}
          )`;
				if (assignee !== actorId) await notify(sql, orgId, assignee, "task", "Workflow opened a task", title, `/tasks/${id}`);
				lines.push(`Opened task “${title}”`);
			} else if (action.type === "set_client_status") {
				if (!event.clientId) continue;
				const status = [
					"onboarding",
					"active",
					"paused",
					"complete"
				].includes(action.status) ? action.status : "active";
				await sql`update clients set status = ${status} where id = ${event.clientId} and org_id = ${orgId}`;
				lines.push(`Marked the client ${status}`);
			} else if (action.type === "issue_followup") {
				if (!event.clientId) continue;
				const subject = fill(action.subject, event, `Follow-up — ${event.subject}`);
				const body = fill(action.body, event, `Follow-up for ${event.subject}.`);
				await sql`insert into client_letters (
            id, org_id, client_id, kind, subject, body, status, issued_by
          ) values (
            ${nid("let")}, ${orgId}, ${event.clientId}, ${"follow_up"}, ${subject}, ${body}, ${"issued"}, ${actorId}
          )`;
				lines.push(`Issued a follow-up note`);
			} else if (action.type === "draft_followup") {
				const line = await draftFollowup(sql, orgId, actorId, event);
				if (line) lines.push(line);
			}
			if (!lines.length) {
				await release(sql, rule.id, key);
				continue;
			}
			await sql`insert into automation_runs (id, org_id, automation_id, status, summary, subject, href, actor_id)
        values (${nid("run")}, ${orgId}, ${rule.id}, ${"ok"}, ${lines.join(" · ")}, ${event.subject}, ${event.href}, ${actorId})`;
			await writeActivity(sql, orgId, actorId, "workflow", rule.id, "ran", `${rule.name}: ${lines.join(" · ")}`);
		} catch (err) {
			const message = err instanceof Error ? err.message : "Workflow failed";
			await sql`insert into automation_runs (id, org_id, automation_id, status, summary, subject, href, actor_id)
        values (${nid("run")}, ${orgId}, ${rule.id}, ${"error"}, ${message}, ${event.subject}, ${event.href}, ${actorId})`;
		}
	}
	return {
		handled,
		clientId,
		issued
	};
}
async function sweepFollowUps(sql, orgId, actorId) {
	try {
		if (!(await sql`select id from automations where org_id = ${orgId} and trigger = ${"followup.overdue"} and enabled = true limit 1`)[0]) return;
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const leads = await sql`
      select id, name, company, owner_id from leads
      where org_id = ${orgId} and stage not in ('won','lost') and next_follow_up is not null and next_follow_up < ${today}
      order by next_follow_up asc limit 12`;
		for (const lead of leads) await dispatchAutomations(sql, orgId, actorId, {
			trigger: "followup.overdue",
			subject: lead.company || lead.name,
			href: `/leads/${lead.id}`,
			detail: lead.name,
			dedupeKey: today,
			leadId: lead.id,
			ownerId: lead.owner_id
		});
	} catch {}
}
async function draftFollowup(sql, orgId, actorId, event) {
	let clientId = event.clientId ?? null;
	if (clientId) {
		if (!(await sql`select id from clients where id = ${clientId} and org_id = ${orgId}`)[0]) clientId = null;
	}
	if (!clientId && event.leadId) {
		const linked = await sql`select id from clients where org_id = ${orgId} and lead_id = ${event.leadId} limit 1`;
		clientId = linked[0] ? String(linked[0].id) : null;
	}
	if (!clientId) return null;
	const client = await sql`
    select name, company, status, requirements, notes, lead_id from clients where id = ${clientId} and org_id = ${orgId}`;
	if (!client[0]) return "Follow-up was not drafted: the client is not in this company";
	const row = client[0];
	const work = await sql`
    select title, requirement, percent, status from client_work where client_id = ${clientId} and org_id = ${orgId} order by position`;
	const updates = await sql`
    select title, body, next_step from sales_updates where client_id = ${clientId} and org_id = ${orgId} order by met_at desc limit 3`;
	const activities = row.lead_id ? await sql`
        select kind, body from lead_activities where lead_id = ${row.lead_id} and org_id = ${orgId} order by created_at desc limit 3` : [];
	const company = row.company || row.name || event.subject;
	const facts = {
		company,
		contact: row.name,
		status: row.status,
		requirements: row.requirements,
		notes: row.notes,
		work: work.map((item) => ({
			title: item.title,
			requirement: item.requirement,
			percent: item.percent,
			status: item.status
		})),
		recentSalesNotes: updates.map((item) => ({
			title: item.title,
			body: item.body,
			nextStep: item.next_step
		})),
		recentLeadNotes: activities.map((item) => ({
			kind: item.kind,
			body: item.body
		})),
		event: {
			trigger: event.trigger,
			subject: event.subject,
			detail: event.detail ?? "",
			stage: event.stage ?? ""
		}
	};
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return "Follow-up was not drafted: Lance AI is not available. No note was stored.";
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		signal: AbortSignal.timeout(2e4),
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 500,
			messages: [{
				role: "system",
				content: "You draft an internal follow-up note for one client. Use only the facts given. Do not invent meetings, prices, dates, promises, or people. Do not mention money. Do not say the note was emailed or delivered. Write two short paragraphs in plain text. No subject line. No sign-off."
			}, {
				role: "user",
				content: JSON.stringify(facts)
			}]
		})
	});
	if (!res.ok) return `Follow-up was not drafted: Lance AI is unavailable (${res.status}). No note was stored.`;
	const text = ((await res.json()).choices?.[0]?.message?.content ?? "").replace(/^```[\w]*\n?|```$/g, "").trim().slice(0, 4e3);
	if (!text) return "Follow-up was not drafted: Lance AI returned nothing. No note was stored.";
	const subject = `Follow-up — ${company}`.slice(0, 180);
	await sql`insert into client_letters (
    id, org_id, client_id, kind, subject, body, status, issued_by
  ) values (
    ${nid("let")}, ${orgId}, ${clientId}, ${"follow_up"}, ${subject}, ${text}, ${"issued"}, ${actorId}
  )`;
	return `Drafted a follow-up note for ${company}. It is issued, not sent.`;
}
var listAutomations = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("f565d3880581a2beacb30be815d85fb78d34c137b68989bfc87f419588b87a94"));
var saveAutomation = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("e5561b0689b55f7645a68262b55bdc6d7c54aa7de2ec7ec64cd0bf3c7c8f687c"));
var setAutomationEnabled = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("cffa8e7f0fcda68b16b7ce714e9c7d6518ac6932f7cf11906e1f115fb3a41d64"));
var deleteAutomation = createServerFn({ method: "POST" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("ec9aadb718a9ae795ed2600046ce973667aca3600784fc628a4c6dbfcc4b4e6f"));
//#endregion
export { listAutomations as a, sweepFollowUps as c, ensureAutomationSeed as i, deleteAutomation as n, saveAutomation as o, dispatchAutomations as r, setAutomationEnabled as s, automations_exports as t };
