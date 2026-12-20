import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D7D4PA-g.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { B as formatInr, K as nid } from "./utils-BQsWgVP8.mjs";
import { I as notify, l as authMiddleware, o as asNum, s as asString, z as writeActivity } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clients-C65HSoh8.js
var clients_C65HSoh8_exports = /* @__PURE__ */ __exportAll({
	a: () => createClient,
	c: () => issueClientPack,
	d: () => listMyClientWork,
	f: () => listSalesUpdates,
	h: () => updateClientWork,
	i: () => clients_exports,
	l: () => listClientWorkFor,
	m: () => saveClient,
	n: () => addClientWork,
	o: () => ensureClientDesk,
	p: () => onboardClientFromLead,
	r: () => addSalesUpdate,
	s: () => getClient,
	t: () => addClientLetter,
	u: () => listClients
});
var clients_exports = /* @__PURE__ */ __exportAll$1({
	addClientLetter: () => addClientLetter,
	addClientWork: () => addClientWork,
	addSalesUpdate: () => addSalesUpdate,
	createClient: () => createClient,
	ensureClientDesk: () => ensureClientDesk,
	getClient: () => getClient,
	issueClientPack: () => issueClientPack,
	listClientWorkFor: () => listClientWorkFor,
	listClients: () => listClients,
	listMyClientWork: () => listMyClientWork,
	listSalesUpdates: () => listSalesUpdates,
	onboardClientFromLead: () => onboardClientFromLead,
	saveClient: () => saveClient,
	updateClientWork: () => updateClientWork
});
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
var createClient = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("db999820d584bb0a2bcfb15bf7c32ead8ec7eeb082e56632a2e6008341f10c38"));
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
var listClients = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("968d4fe6ee7915f92bcd90cc89ecfc26697868aa2a33764fff8fd32a2c733c9a"));
var getClient = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("4a77eebd1bffad8105659f21b368a2f9f3bb2766c55cbefbc61d37e0c209b0a6"));
var saveClient = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("372736f413eb70c2f02ad63c3c0dfeb83416723d83ac2a92bfeab2d3257a2495"));
var addClientWork = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("7fe13f3ae5602bcd7676d17459be550b5efe9719aa09ad59b15520a47289082c"));
var updateClientWork = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("ac803c0fe083af6698c0d49ae1908c80af193455388e65a8218eac84bf41d12d"));
var listMyClientWork = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5f982616a64d5295e4a3da44b2b96bbc51d8971c9ca7767ce1b3c70fe0ab4357"));
var addClientLetter = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("86dad659657d259ad6034857beeba9f50aa249a90e3d87dbf2c30c70ceb8d81b"));
var listSalesUpdates = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("47c1d7c5b33c83e9c5745a4d2be25edb20a61ea3287792af648445eed7686be9"));
var addSalesUpdate = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("0b9fda0b7c661de3c6d6b17a3c3096bd8ff4f702a2665cbf6cdf6aa7df77ac50"));
var issueClientPack = createServerFn({ method: "POST" }).validator((leadId) => leadId).middleware([authMiddleware]).handler(createSsrRpc("2ba0f260d0d047dd92fa84378860f027fd954dd7f3d03c3cb11c2a745bd32060"));
var listClientWorkFor = createServerFn({ method: "GET" }).validator((profileId) => profileId).middleware([authMiddleware]).handler(createSsrRpc("521c4fabee82f0d12e1d33a1e71f760f97a4be040bc7587f3fb6045edfe9c229"));
//#endregion
export { createClient as a, issueClientPack as c, listMyClientWork as d, listSalesUpdates as f, updateClientWork as h, clients_C65HSoh8_exports as i, listClientWorkFor as l, saveClient as m, addClientWork as n, ensureClientDesk as o, onboardClientFromLead as p, addSalesUpdate as r, getClient as s, addClientLetter as t, listClients as u };
