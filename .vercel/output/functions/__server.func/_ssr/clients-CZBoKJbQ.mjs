import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { B as formatInr, C as LETTER_KINDS, K as nid, Y as toIso, l as CLIENT_WORK_STATUSES, o as CLIENT_STATUSES } from "./utils-BQsWgVP8.mjs";
import { B as writeAudit, I as notify, g as hasPerm, h as ensureActor, l as authMiddleware, o as asNum, s as asString, z as writeActivity } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clients-CZBoKJbQ.js
function asClientStatus(v) {
	const s = asString(v, "onboarding");
	return CLIENT_STATUSES.includes(s) ? s : "onboarding";
}
function asWorkStatus(v) {
	const s = asString(v, "todo");
	return CLIENT_WORK_STATUSES.includes(s) ? s : "todo";
}
function asLetterKind(v) {
	const s = asString(v, "follow_up");
	return LETTER_KINDS.includes(s) ? s : "follow_up";
}
function mapClient(r, progress = 0, workTotal = 0, workDone = 0) {
	return {
		id: asString(r.id),
		orgId: asString(r.org_id),
		leadId: r.lead_id ? asString(r.lead_id) : null,
		name: asString(r.name),
		company: asString(r.company),
		email: r.email ? asString(r.email) : null,
		phone: r.phone ? asString(r.phone) : null,
		status: asClientStatus(r.status),
		requirements: asString(r.requirements),
		ownerId: r.owner_id ? asString(r.owner_id) : null,
		notes: asString(r.notes),
		startedAt: toIso(r.started_at),
		progress,
		workTotal,
		workDone,
		lettersIssued: []
	};
}
function mapWork(r) {
	return {
		id: asString(r.id),
		clientId: asString(r.client_id),
		title: asString(r.title),
		requirement: asString(r.requirement),
		ownerId: r.owner_id ? asString(r.owner_id) : null,
		percent: asNum(r.percent),
		status: asWorkStatus(r.status),
		note: asString(r.note),
		position: asNum(r.position),
		updatedAt: toIso(r.updated_at)
	};
}
function mapLetter(r) {
	return {
		id: asString(r.id),
		clientId: asString(r.client_id),
		kind: asLetterKind(r.kind),
		subject: asString(r.subject),
		body: asString(r.body),
		amountInr: r.amount_inr == null ? null : asNum(r.amount_inr),
		status: asString(r.status, "issued"),
		issuedBy: r.issued_by ? asString(r.issued_by) : null,
		issuedAt: toIso(r.issued_at)
	};
}
function lettersFor(input) {
	const who = input.company || input.name;
	const req = input.requirements.trim() || "We will confirm the scope on the first working session.";
	return [
		{
			kind: "welcome",
			subject: `Welcome to Lance — ${who}`,
			body: `Dear ${input.name},\n\nWelcome to Lance. ${who} is now on our client desk, and this note is issued the moment onboarding starts.\n\nWhat we are taking on:\n${req}\n\nYou will see progress, open requirements, and the next step in one place. Reply to this note with anything we should add before work moves.\n\n— Lance`,
			amount: null
		},
		{
			kind: "thanks",
			subject: `Thank you, ${input.name}`,
			body: `Dear ${input.name},\n\nThank you for trusting Lance with ${who}.\n\nYour welcome note and first invoice are issued with this onboarding. We will follow the work as it is done — requirement by requirement — and keep you current without waiting for a monthly pack.\n\n— Lance`,
			amount: null
		},
		{
			kind: "invoice",
			subject: `Invoice ${input.invoiceNo} — ${who}`,
			body: `Lance\nInvoice ${input.invoiceNo}\nIssued immediately\n\nBill to: ${input.name}${input.company ? `, ${input.company}` : ""}\nFor: ${req}\nAmount: ${input.amount > 0 ? formatInr(input.amount) : "To be confirmed"}\nStatus: Issued\n\nThis invoice is part of the onboarding pack. Payment tracking lives in Finance.\n\n— Lance`,
			amount: input.amount > 0 ? input.amount : null
		}
	];
}
async function insertLetters(sql, orgId, actorId, clientId, input) {
	const invoiceNo = `LN-${clientId.slice(-4).toUpperCase()}`;
	for (const letter of lettersFor({
		...input,
		invoiceNo
	})) await sql`insert into client_letters (
      id, org_id, client_id, kind, subject, body, amount_inr, status, issued_by
    ) values (
      ${nid("let")}, ${orgId}, ${clientId}, ${letter.kind}, ${letter.subject}, ${letter.body},
      ${letter.amount}, ${"issued"}, ${actorId}
    )`;
}
async function onboardClientFromLead(sql, orgId, actorId, leadId, extras) {
	const existing = await sql`select id from clients where org_id = ${orgId} and lead_id = ${leadId} limit 1`;
	if (existing[0]) return {
		id: String(existing[0].id),
		issued: false
	};
	const lead = await sql`select * from leads where id = ${leadId} and org_id = ${orgId}`;
	if (!lead[0]) throw new Error("Lead not found");
	const id = nid("cl");
	const name = asString(lead[0].name);
	const company = asString(lead[0].company);
	const requirements = extras?.requirements?.trim() || asString(lead[0].notes) || `Engagement for ${company || name}.`;
	const owner = lead[0].owner_id ? String(lead[0].owner_id) : actorId;
	await sql`insert into clients (
    id, org_id, lead_id, name, company, email, phone, status, requirements, owner_id, notes
  ) values (
    ${id}, ${orgId}, ${leadId}, ${name}, ${company}, ${lead[0].email}, ${lead[0].phone},
    ${"onboarding"}, ${requirements}, ${owner}, ${"Opened from a won lead. Welcome, thank-you and invoice issued immediately."}
  )`;
	const works = extras?.works ?? [
		{
			title: "Confirm requirements",
			requirement: requirements,
			percent: 10,
			status: "doing"
		},
		{
			title: "Delivery",
			requirement: "Build and review the agreed scope.",
			percent: 0,
			status: "todo"
		},
		{
			title: "Handover",
			requirement: "Walk the client through what is done.",
			percent: 0,
			status: "todo"
		}
	];
	let pos = 0;
	for (const w of works) {
		await sql`insert into client_work (
      id, org_id, client_id, title, requirement, owner_id, percent, status, position
    ) values (
      ${nid("cw")}, ${orgId}, ${id}, ${w.title}, ${w.requirement}, ${w.ownerId ?? owner}, ${w.percent}, ${w.status}, ${pos}
    )`;
		pos += 1;
	}
	await insertLetters(sql, orgId, actorId, id, {
		name,
		company,
		requirements,
		amount: asNum(lead[0].value_inr)
	});
	await writeActivity(sql, orgId, actorId, "client", id, "opened", `Opened client ${company || name} and issued the welcome pack`);
	if (owner !== actorId) await notify(sql, orgId, owner, "client", "Client onboarded", company || name, `/clients/${id}`);
	return {
		id,
		issued: true
	};
}
var createClient_createServerFn_handler = createServerRpc({
	id: "db999820d584bb0a2bcfb15bf7c32ead8ec7eeb082e56632a2e6008341f10c38",
	name: "createClient",
	filename: "src/lib/server/clients.ts"
}, (opts) => createClient.__executeServer(opts));
var createClient = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createClient_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	const company = data.company.trim();
	const name = data.name.trim();
	if (!company || !name) throw new Error("Company and contact name are required");
	const ownerId = data.ownerId || me.id;
	if (!(await sql`select id from profiles where id = ${ownerId} and org_id = ${org.id} and status = ${"active"}`)[0]) throw new Error("Choose an active owner");
	const requirements = data.requirements?.trim() || `Engagement for ${company}.`;
	const email = data.email?.trim() || null;
	const phone = data.phone?.trim() || null;
	const amount = Math.max(0, Math.round(Number(data.amountInr) || 0));
	const id = nid("cl");
	await sql`insert into clients (
      id, org_id, name, company, email, phone, status, requirements, owner_id, notes
    ) values (
      ${id}, ${org.id}, ${name}, ${company}, ${email}, ${phone}, ${"onboarding"}, ${requirements}, ${ownerId},
      ${"Opened from the client desk. Welcome, thank-you and invoice issued immediately."}
    )`;
	const works = [
		{
			title: "Confirm requirements",
			requirement: requirements,
			percent: 0,
			status: "todo",
			ownerId
		},
		{
			title: "Delivery",
			requirement: "Build and review the agreed scope.",
			percent: 0,
			status: "todo",
			ownerId
		},
		{
			title: "Handover",
			requirement: "Walk the client through what is done.",
			percent: 0,
			status: "todo",
			ownerId
		}
	];
	let pos = 0;
	for (const work of works) {
		await sql`insert into client_work (
        id, org_id, client_id, title, requirement, owner_id, percent, status, position
      ) values (
        ${nid("cw")}, ${org.id}, ${id}, ${work.title}, ${work.requirement}, ${work.ownerId ?? ownerId}, ${work.percent}, ${work.status}, ${pos}
      )`;
		pos += 1;
	}
	await insertLetters(sql, org.id, me.id, id, {
		name,
		company,
		requirements,
		amount
	});
	let projectId = null;
	const projectName = data.projectName?.trim() ?? "";
	if (projectName) {
		if (!hasPerm(me.role, "project.create")) throw new Error("You can add the client, but you cannot create a project");
		projectId = nid("prj");
		await sql`insert into projects (id, org_id, name, description, owner_id, status, priority, client_id)
        values (${projectId}, ${org.id}, ${projectName}, ${requirements}, ${ownerId}, ${"active"}, ${"medium"}, ${id})`;
		await sql`insert into project_members (project_id, profile_id, role) values (${projectId}, ${ownerId}, ${"owner"}) on conflict do nothing`;
		const channelId = nid("ch");
		const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32) || "project";
		await sql`insert into channels (id, org_id, type, name, project_id) values (${channelId}, ${org.id}, ${"project"}, ${slug}, ${projectId})`;
		await sql`insert into channel_members (channel_id, profile_id) values (${channelId}, ${ownerId}) on conflict do nothing`;
		await writeActivity(sql, org.id, me.id, "project", projectId, "created", `Created ${projectName} for ${company}`);
	}
	await writeActivity(sql, org.id, me.id, "client", id, "opened", `Opened client ${company} and issued the welcome pack`);
	await writeAudit(sql, org.id, me.id, "client.created", "client", id, `Created client ${company}`);
	if (ownerId !== me.id) await notify(sql, org.id, ownerId, "client", "You own a new client", company, `/clients/${id}`);
	return {
		id,
		projectId
	};
});
var seeded = /* @__PURE__ */ new Set();
async function ensureClientDesk(sql, orgId, actorId) {
	try {
		await sql`alter table projects add column if not exists client_id text references clients(id) on delete set null`;
		await sql`
      update projects p set client_id = c.id
      from clients c
      where p.org_id = ${orgId} and p.client_id is null and p.id = ${"seed_prj_hospital"}
        and c.org_id = p.org_id and c.lead_id = ${"ld_hospital"}
    `;
	} catch {}
	if (seeded.has(orgId)) return;
	try {
		if ((await sql`select id from clients where org_id = ${orgId} limit 1`)[0]) {
			seeded.add(orgId);
			return;
		}
		if (!(await sql`select id from leads where org_id = ${orgId} and id = ${"ld_hospital"}`)[0]) return;
		await onboardClientFromLead(sql, orgId, actorId, "ld_hospital", {
			requirements: "Hospital OS is live. Next: keep appointments reliable, finish the patient portal, and expand into two more wards.",
			works: [
				{
					title: "Appointment API",
					requirement: "Stable OPD booking with no double slots.",
					percent: 80,
					status: "review",
					ownerId: "seed_hemanth"
				},
				{
					title: "Patient portal",
					requirement: "Ward staff can see visits and records.",
					percent: 45,
					status: "doing",
					ownerId: "seed_ravi"
				},
				{
					title: "Ward expansion",
					requirement: "Same OS in two more wards, with training.",
					percent: 10,
					status: "todo",
					ownerId: "seed_harsha"
				}
			]
		});
		const client = await sql`select id from clients where org_id = ${orgId} and lead_id = ${"ld_hospital"} limit 1`;
		if (client[0]) {
			await sql`update projects set client_id = ${String(client[0].id)} where org_id = ${orgId} and id = ${"seed_prj_hospital"} and client_id is null`;
			await sql`insert into sales_updates (id, org_id, lead_id, client_id, actor_id, title, body, next_step)
        values (
          ${nid("su")}, ${orgId}, ${"ld_hospital"}, ${String(client[0].id)}, ${actorId},
          ${"Onboarding call — Aarogya"},
          ${"Dr. Kavya confirmed ward two is the first expansion. Portal review is booked with the nursing lead."},
          ${"Send portal screenshots before Friday."}
        )`;
		}
		seeded.add(orgId);
	} catch {}
}
async function progressFor(sql, orgId) {
	const rows = await sql`
    select client_id, percent, status from client_work where org_id = ${orgId}`;
	const map = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const cur = map.get(r.client_id) ?? {
			sum: 0,
			n: 0,
			done: 0
		};
		cur.sum += Number(r.percent);
		cur.n += 1;
		if (r.status === "done" || Number(r.percent) >= 100) cur.done += 1;
		map.set(r.client_id, cur);
	}
	return map;
}
function requireLeadView(role) {
	if (!hasPerm(role, "lead.view")) throw new Error("Forbidden");
}
function requireLeadManage(role) {
	if (!hasPerm(role, "lead.manage")) throw new Error("Forbidden");
}
var listClients_createServerFn_handler = createServerRpc({
	id: "968d4fe6ee7915f92bcd90cc89ecfc26697868aa2a33764fff8fd32a2c733c9a",
	name: "listClients",
	filename: "src/lib/server/clients.ts"
}, (opts) => listClients.__executeServer(opts));
var listClients = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listClients_createServerFn_handler, async ({ context }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadView(me.role);
	await ensureClientDesk(sql, org.id, me.id);
	const rows = await sql`select * from clients where org_id = ${org.id} order by started_at desc`;
	const prog = await progressFor(sql, org.id);
	const letterRows = await sql`select client_id, kind from client_letters where org_id = ${org.id}`;
	const letters = /* @__PURE__ */ new Map();
	for (const row of letterRows) {
		const kind = asLetterKind(row.kind);
		const list = letters.get(row.client_id) ?? [];
		if (!list.includes(kind)) list.push(kind);
		letters.set(row.client_id, list);
	}
	return rows.map((r) => {
		const p = prog.get(String(r.id));
		const client = mapClient(r, p && p.n ? Math.round(p.sum / p.n) : 0, p?.n ?? 0, p?.done ?? 0);
		client.lettersIssued = letters.get(String(r.id)) ?? [];
		return client;
	});
});
var getClient_createServerFn_handler = createServerRpc({
	id: "4a77eebd1bffad8105659f21b368a2f9f3bb2766c55cbefbc61d37e0c209b0a6",
	name: "getClient",
	filename: "src/lib/server/clients.ts"
}, (opts) => getClient.__executeServer(opts));
var getClient = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(getClient_createServerFn_handler, async ({ context, data: id }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadView(me.role);
	await ensureClientDesk(sql, org.id, me.id);
	const rows = await sql`select * from clients where id = ${id} and org_id = ${org.id}`;
	if (!rows[0]) return null;
	const works = (await sql`select * from client_work where client_id = ${id} order by position, title`).map(mapWork);
	const letters = (await sql`select * from client_letters where client_id = ${id} order by issued_at desc`).map(mapLetter);
	const sales = await sql`
      select s.*, coalesce(c.company, l.company, '') as company
      from sales_updates s
      left join clients c on c.id = s.client_id
      left join leads l on l.id = s.lead_id
      where s.client_id = ${id}
      order by s.met_at desc limit 20`;
	const progress = works.length ? Math.round(works.reduce((s, w) => s + w.percent, 0) / works.length) : 0;
	const done = works.filter((w) => w.status === "done" || w.percent >= 100).length;
	return {
		client: mapClient(rows[0], progress, works.length, done),
		works,
		letters,
		sales: sales.map(mapSales)
	};
});
function mapSales(r) {
	return {
		id: asString(r.id),
		leadId: r.lead_id ? asString(r.lead_id) : null,
		clientId: r.client_id ? asString(r.client_id) : null,
		actorId: r.actor_id ? asString(r.actor_id) : null,
		title: asString(r.title),
		body: asString(r.body),
		nextStep: asString(r.next_step),
		metAt: toIso(r.met_at),
		company: asString(r.company)
	};
}
var saveClient_createServerFn_handler = createServerRpc({
	id: "372736f413eb70c2f02ad63c3c0dfeb83416723d83ac2a92bfeab2d3257a2495",
	name: "saveClient",
	filename: "src/lib/server/clients.ts"
}, (opts) => saveClient.__executeServer(opts));
var saveClient = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(saveClient_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	const row = await sql`select * from clients where id = ${data.id} and org_id = ${org.id}`;
	if (!row[0]) throw new Error("Not found");
	await sql`update clients set
      requirements = ${data.requirements ?? asString(row[0].requirements)},
      status = ${asClientStatus(data.status ?? row[0].status)},
      notes = ${data.notes ?? asString(row[0].notes)},
      owner_id = ${data.ownerId === void 0 ? row[0].owner_id : data.ownerId || null}
      where id = ${data.id}`;
	return { ok: true };
});
var addClientWork_createServerFn_handler = createServerRpc({
	id: "7fe13f3ae5602bcd7676d17459be550b5efe9719aa09ad59b15520a47289082c",
	name: "addClientWork",
	filename: "src/lib/server/clients.ts"
}, (opts) => addClientWork.__executeServer(opts));
var addClientWork = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(addClientWork_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	if (!(await sql`select id, company, name from clients where id = ${data.clientId} and org_id = ${org.id}`)[0]) throw new Error("Not found");
	const title = data.title.trim();
	if (!title) throw new Error("Title is required");
	const id = nid("cw");
	await sql`insert into client_work (id, org_id, client_id, title, requirement, owner_id, percent, status, position)
      values (
        ${id}, ${org.id}, ${data.clientId}, ${title}, ${data.requirement?.trim() ?? ""}, ${data.ownerId || me.id},
        ${0}, ${"todo"}, ${99}
      )`;
	if (data.ownerId && data.ownerId !== me.id) await notify(sql, org.id, data.ownerId, "client", "Client work assigned", title, "/my-work");
	return { id };
});
var updateClientWork_createServerFn_handler = createServerRpc({
	id: "ac803c0fe083af6698c0d49ae1908c80af193455388e65a8218eac84bf41d12d",
	name: "updateClientWork",
	filename: "src/lib/server/clients.ts"
}, (opts) => updateClientWork.__executeServer(opts));
var updateClientWork = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(updateClientWork_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	const row = await sql`select * from client_work where id = ${data.id} and org_id = ${org.id}`;
	if (!row[0]) throw new Error("Not found");
	const assigned = row[0].owner_id ? String(row[0].owner_id) === me.id : false;
	if (!hasPerm(me.role, "lead.manage") && !assigned) throw new Error("Forbidden");
	const percent = data.percent === void 0 ? asNum(row[0].percent) : Math.max(0, Math.min(100, Math.round(data.percent)));
	let status = asWorkStatus(data.status ?? row[0].status);
	if (percent >= 100) status = "done";
	if (percent > 0 && status === "todo") status = "doing";
	const ownerId = hasPerm(me.role, "lead.manage") ? data.ownerId === void 0 ? row[0].owner_id : data.ownerId || null : row[0].owner_id;
	const note = data.note === void 0 ? asString(row[0].note) : data.note.trim().slice(0, 500);
	await sql`update client_work set
      percent = ${percent},
      status = ${status},
      requirement = ${data.requirement ?? asString(row[0].requirement)},
      owner_id = ${ownerId},
      note = ${note},
      updated_at = now()
      where id = ${data.id}`;
	if (data.note?.trim()) await writeActivity(sql, org.id, me.id, "client", String(row[0].client_id), "progress", `${asString(row[0].title)}: ${note}`);
	try {
		const clientId = String(row[0].client_id);
		const works = await sql`select percent, status from client_work where client_id = ${clientId}`;
		const allDone = works.length > 0 && works.every((w) => w.status === "done" || Number(w.percent) >= 100);
		const avg = works.length ? Math.round(works.reduce((s, w) => s + Number(w.percent), 0) / works.length) : 0;
		const client = await sql`select owner_id, company, name from clients where id = ${clientId} limit 1`;
		const { dispatchAutomations } = await import("./automations-D86qkjAs.mjs").then((n) => n.t);
		await dispatchAutomations(sql, org.id, me.id, {
			trigger: "client.progress",
			subject: client[0] ? asString(client[0].company) || asString(client[0].name) : "Client",
			href: `/clients/${clientId}`,
			detail: asString(row[0].title),
			clientId,
			ownerId: client[0]?.owner_id ? String(client[0].owner_id) : null,
			assigneeId: ownerId ? String(ownerId) : null,
			percent: avg,
			allDone
		});
	} catch {}
	return { ok: true };
});
var listMyClientWork_createServerFn_handler = createServerRpc({
	id: "5f982616a64d5295e4a3da44b2b96bbc51d8971c9ca7767ce1b3c70fe0ab4357",
	name: "listMyClientWork",
	filename: "src/lib/server/clients.ts"
}, (opts) => listMyClientWork.__executeServer(opts));
var listMyClientWork = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMyClientWork_createServerFn_handler, async ({ context }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	try {
		return (await sql`
        select w.*, c.company, c.name as client_name
        from client_work w
        join clients c on c.id = w.client_id
        where w.org_id = ${org.id} and w.owner_id = ${me.id}
        order by case when w.status = ${"done"} then 1 else 0 end, w.updated_at desc
        limit 24`).map((r) => ({
			...mapWork(r),
			company: asString(r.company),
			clientName: asString(r.client_name)
		}));
	} catch {
		return [];
	}
});
var addClientLetter_createServerFn_handler = createServerRpc({
	id: "86dad659657d259ad6034857beeba9f50aa249a90e3d87dbf2c30c70ceb8d81b",
	name: "addClientLetter",
	filename: "src/lib/server/clients.ts"
}, (opts) => addClientLetter.__executeServer(opts));
var addClientLetter = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(addClientLetter_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	const client = await sql`select * from clients where id = ${data.clientId} and org_id = ${org.id}`;
	if (!client[0]) throw new Error("Not found");
	const body = data.body.trim();
	if (!body) throw new Error("Write the note");
	const kind = asLetterKind(data.kind);
	const subject = data.subject?.trim() || (kind === "follow_up" ? `Follow-up — ${asString(client[0].company) || asString(client[0].name)}` : "Note");
	const id = nid("let");
	await sql`insert into client_letters (id, org_id, client_id, kind, subject, body, status, issued_by)
      values (${id}, ${org.id}, ${data.clientId}, ${kind}, ${subject}, ${body}, ${"issued"}, ${me.id})`;
	await writeActivity(sql, org.id, me.id, "client", data.clientId, "note", `Issued ${kind} for ${asString(client[0].company) || asString(client[0].name)}`);
	return { id };
});
var listSalesUpdates_createServerFn_handler = createServerRpc({
	id: "47c1d7c5b33c83e9c5745a4d2be25edb20a61ea3287792af648445eed7686be9",
	name: "listSalesUpdates",
	filename: "src/lib/server/clients.ts"
}, (opts) => listSalesUpdates.__executeServer(opts));
var listSalesUpdates = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listSalesUpdates_createServerFn_handler, async ({ context }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadView(me.role);
	await ensureClientDesk(sql, org.id, me.id);
	return (await sql`
      select s.*, coalesce(c.company, l.company, l.name, '') as company
      from sales_updates s
      left join clients c on c.id = s.client_id
      left join leads l on l.id = s.lead_id
      where s.org_id = ${org.id}
      order by s.met_at desc limit 40`).map(mapSales);
});
var addSalesUpdate_createServerFn_handler = createServerRpc({
	id: "0b9fda0b7c661de3c6d6b17a3c3096bd8ff4f702a2665cbf6cdf6aa7df77ac50",
	name: "addSalesUpdate",
	filename: "src/lib/server/clients.ts"
}, (opts) => addSalesUpdate.__executeServer(opts));
var addSalesUpdate = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(addSalesUpdate_createServerFn_handler, async ({ context, data }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	const title = data.title.trim();
	const body = data.body.trim();
	if (!title || !body) throw new Error("Title and what was said are required");
	const id = nid("su");
	await sql`insert into sales_updates (id, org_id, lead_id, client_id, actor_id, title, body, next_step)
      values (
        ${id}, ${org.id}, ${data.leadId || null}, ${data.clientId || null}, ${me.id}, ${title}, ${body}, ${data.nextStep?.trim() ?? ""}
      )`;
	await writeActivity(sql, org.id, me.id, "sales", id, "meet", title);
	await writeAudit(sql, org.id, me.id, "sales.logged", "sales", id, title);
	try {
		let ownerId = null;
		let subject = title;
		let href = "/sales";
		if (data.clientId) {
			const client = await sql`select owner_id, company, name from clients where id = ${data.clientId} and org_id = ${org.id}`;
			if (client[0]) {
				ownerId = client[0].owner_id ? String(client[0].owner_id) : null;
				subject = asString(client[0].company) || asString(client[0].name);
				href = `/clients/${data.clientId}`;
			}
		} else if (data.leadId) {
			const lead = await sql`select owner_id, company, name from leads where id = ${data.leadId} and org_id = ${org.id}`;
			if (lead[0]) {
				ownerId = lead[0].owner_id ? String(lead[0].owner_id) : null;
				subject = asString(lead[0].company) || asString(lead[0].name);
				href = `/leads/${data.leadId}`;
			}
		}
		const { dispatchAutomations } = await import("./automations-D86qkjAs.mjs").then((n) => n.t);
		await dispatchAutomations(sql, org.id, me.id, {
			trigger: "sales.logged",
			subject,
			href,
			detail: title,
			leadId: data.leadId || null,
			clientId: data.clientId || null,
			ownerId
		});
	} catch {}
	return { id };
});
var issueClientPack_createServerFn_handler = createServerRpc({
	id: "2ba0f260d0d047dd92fa84378860f027fd954dd7f3d03c3cb11c2a745bd32060",
	name: "issueClientPack",
	filename: "src/lib/server/clients.ts"
}, (opts) => issueClientPack.__executeServer(opts));
var issueClientPack = createServerFn({ method: "POST" }).validator((leadId) => leadId).middleware([authMiddleware]).handler(issueClientPack_createServerFn_handler, async ({ context, data: leadId }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	requireLeadManage(me.role);
	return onboardClientFromLead(sql, org.id, me.id, leadId);
});
var listClientWorkFor_createServerFn_handler = createServerRpc({
	id: "521c4fabee82f0d12e1d33a1e71f760f97a4be040bc7587f3fb6045edfe9c229",
	name: "listClientWorkFor",
	filename: "src/lib/server/clients.ts"
}, (opts) => listClientWorkFor.__executeServer(opts));
var listClientWorkFor = createServerFn({ method: "GET" }).validator((profileId) => profileId).middleware([authMiddleware]).handler(listClientWorkFor_createServerFn_handler, async ({ context, data: profileId }) => {
	const { sql, me, org } = await ensureActor(context.userId);
	if (profileId !== me.id && !hasPerm(me.role, "employee.view")) throw new Error("Forbidden");
	try {
		return (await sql`
        select w.*, c.company, c.name as client_name
        from client_work w
        join clients c on c.id = w.client_id
        where w.org_id = ${org.id} and w.owner_id = ${profileId}
        order by w.percent asc, w.title`).map((r) => ({
			...mapWork(r),
			company: asString(r.company),
			clientName: asString(r.client_name)
		}));
	} catch {
		return [];
	}
});
//#endregion
export { addClientLetter_createServerFn_handler, addClientWork_createServerFn_handler, addSalesUpdate_createServerFn_handler, createClient_createServerFn_handler, getClient_createServerFn_handler, issueClientPack_createServerFn_handler, listClientWorkFor_createServerFn_handler, listClients_createServerFn_handler, listMyClientWork_createServerFn_handler, listSalesUpdates_createServerFn_handler, saveClient_createServerFn_handler, updateClientWork_createServerFn_handler };
