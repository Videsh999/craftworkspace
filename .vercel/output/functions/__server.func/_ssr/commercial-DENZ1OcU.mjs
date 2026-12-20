import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { K as nid, x as LEAD_TEMPS, y as LEAD_STAGES } from "./utils-BQsWgVP8.mjs";
import { l as authMiddleware, o as asNum, s as asString } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/commercial-DENZ1OcU.js
var STAGE_WEIGHT = {
	new: .1,
	contacted: .2,
	qualified: .4,
	proposal: .6,
	negotiation: .8,
	won: 1,
	lost: 0
};
var STAGE_SCORE = {
	new: 18,
	contacted: 32,
	qualified: 52,
	proposal: 70,
	negotiation: 84,
	won: 100,
	lost: 0
};
function asStage(v) {
	const s = asString(v, "new");
	return LEAD_STAGES.includes(s) ? s : "new";
}
function asTemp(v) {
	const s = asString(v, "warm");
	return LEAD_TEMPS.includes(s) ? s : "warm";
}
function scoreLead(stage, temp, value, nextFollowUp) {
	let n = STAGE_SCORE[stage];
	if (temp === "hot") n += 12;
	if (temp === "cold") n -= 8;
	if (value >= 1e6) n += 8;
	if (nextFollowUp && nextFollowUp < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) && stage !== "won" && stage !== "lost") n -= 10;
	return Math.max(0, Math.min(100, n));
}
var seeded = /* @__PURE__ */ new Set();
async function ensureCommercialSeed(sql, orgId, actorId) {
	if (seeded.has(orgId)) return;
	try {
		if ((await sql`select id from leads where org_id = ${orgId} limit 1`)[0]) {
			seeded.add(orgId);
			return;
		}
		const ceo = await sql`select id from profiles where org_id = ${orgId} and role = ${"ceo"} limit 1`;
		const founder = await sql`select id from profiles where org_id = ${orgId} and role = ${"founder"} limit 1`;
		const sales = await sql`select id from profiles where org_id = ${orgId} and title ilike ${"%product%"} limit 1`;
		const owner = founder[0] ? String(founder[0].id) : ceo[0] ? String(ceo[0].id) : actorId;
		const aisha = sales[0] ? String(sales[0].id) : owner;
		const today = /* @__PURE__ */ new Date();
		const d = (offset) => {
			const x = new Date(today);
			x.setDate(x.getDate() + offset);
			return x.toISOString().slice(0, 10);
		};
		const ym = (monthsAgo, day = 5) => {
			return new Date(today.getFullYear(), today.getMonth() - monthsAgo, day).toISOString().slice(0, 10);
		};
		const leads = [
			{
				id: "ld_hospital",
				name: "Dr. Kavya Reddy",
				company: "Aarogya Hospitals",
				email: "kavya@aarogya.example",
				phone: "+91 98480 11001",
				title: "CIO",
				source: "referral",
				stage: "won",
				temp: "hot",
				value: 185e4,
				city: "Hyderabad",
				industry: "Healthcare",
				next: null,
				notes: "Hospital OS live. Expansion wards in discussion."
			},
			{
				id: "ld_resto",
				name: "Sameer Patel",
				company: "Nava Kitchen Group",
				email: "sameer@nava.example",
				phone: "+91 98200 22002",
				title: "Founder",
				source: "inbound",
				stage: "proposal",
				temp: "hot",
				value: 94e4,
				city: "Mumbai",
				industry: "Hospitality",
				next: d(2),
				notes: "Kitchen display + inventory. Proposal sent last week."
			},
			{
				id: "ld_estate",
				name: "Priya Menon",
				company: "Coastal Estates",
				email: "priya@coastal.example",
				phone: "+91 98470 33003",
				title: "Head of Sales",
				source: "partner",
				stage: "negotiation",
				temp: "hot",
				value: 12e5,
				city: "Kochi",
				industry: "Real estate",
				next: d(1),
				notes: "Commission engine and listing portal. Legal review."
			},
			{
				id: "ld_review",
				name: "Arun Iyer",
				company: "BrightBite QSR",
				email: "arun@brightbite.example",
				phone: "+91 98840 44004",
				title: "Ops Director",
				source: "website",
				stage: "qualified",
				temp: "warm",
				value: 48e4,
				city: "Chennai",
				industry: "QSR",
				next: d(0),
				notes: "Google review automation for 40 outlets."
			},
			{
				id: "ld_kiosk",
				name: "Mehul Shah",
				company: "Orbit Malls",
				email: "mehul@orbit.example",
				phone: "+91 98790 55005",
				title: "CX Lead",
				source: "event",
				stage: "contacted",
				temp: "warm",
				value: 62e4,
				city: "Ahmedabad",
				industry: "Retail",
				next: d(-1),
				notes: "AI kiosk pilot for two properties."
			},
			{
				id: "ld_clinic",
				name: "Nandini Rao",
				company: "Lotus Clinics",
				email: "nandini@lotus.example",
				phone: "+91 99000 66006",
				title: "Practice Manager",
				source: "outbound",
				stage: "new",
				temp: "warm",
				value: 31e4,
				city: "Bengaluru",
				industry: "Healthcare",
				next: d(3),
				notes: "Inbound from hospital referral. Wants appointment API."
			},
			{
				id: "ld_lost",
				name: "Vikram Das",
				company: "Northwind Logistics",
				email: "vikram@northwind.example",
				phone: "+91 98100 77007",
				title: "IT Head",
				source: "outbound",
				stage: "lost",
				temp: "cold",
				value: 75e4,
				city: "Delhi",
				industry: "Logistics",
				next: null,
				notes: "Chose an incumbent. Revisit in two quarters."
			},
			{
				id: "ld_agency",
				name: "Leila Costa",
				company: "Harbor Brands",
				email: "leila@harbor.example",
				phone: "+1 415 555 0199",
				title: "CMO",
				source: "inbound",
				stage: "qualified",
				temp: "hot",
				value: 21e5,
				city: "Remote",
				industry: "Consumer",
				next: d(4),
				notes: "Reputation + review stack for D2C."
			}
		];
		for (const L of leads) {
			const stage = asStage(L.stage);
			const temp = asTemp(L.temp);
			const value = Number(L.value);
			const next = L.next ? String(L.next) : null;
			const sc = scoreLead(stage, temp, value, next);
			await sql`insert into leads (
        id, org_id, name, company, email, phone, title, source, stage, temperature, value_inr, score,
        owner_id, next_follow_up, city, industry, notes, lost_reason, created_by, last_contact_at
      ) values (
        ${String(L.id)}, ${orgId}, ${String(L.name)}, ${String(L.company)}, ${String(L.email)}, ${String(L.phone)},
        ${String(L.title)}, ${String(L.source)}, ${stage}, ${temp}, ${value}, ${sc},
        ${stage === "new" ? aisha : owner}, ${next}, ${String(L.city)}, ${String(L.industry)}, ${String(L.notes)},
        ${stage === "lost" ? "Chose incumbent" : null}, ${actorId},
        ${stage === "new" ? null : (/* @__PURE__ */ new Date()).toISOString()}
      )`;
		}
		await sql`insert into lead_activities (id, org_id, lead_id, actor_id, kind, body, next_follow_up) values
      (${nid("la")}, ${orgId}, ${"ld_resto"}, ${owner}, ${"email"}, ${"Sent proposal: KDS + inventory, 12-week delivery."}, ${d(2)}),
      (${nid("la")}, ${orgId}, ${"ld_estate"}, ${owner}, ${"call"}, ${"Walked commission rules. Legal wants SLA language."}, ${d(1)}),
      (${nid("la")}, ${orgId}, ${"ld_kiosk"}, ${aisha}, ${"follow_up"}, ${"Pilot scope agreed. Waiting on facilities date."}, ${d(-1)}),
      (${nid("la")}, ${orgId}, ${"ld_review"}, ${owner}, ${"meet"}, ${"Demoed reply copilot on two stores."}, ${d(0)})`;
		const money = [
			[
				"revenue",
				"project",
				62e4,
				ym(5),
				"Aarogya Hospitals — discovery + design",
				"ld_hospital"
			],
			[
				"revenue",
				"project",
				74e4,
				ym(3),
				"Aarogya Hospitals — appointment API",
				"ld_hospital"
			],
			[
				"revenue",
				"project",
				49e4,
				ym(1, 12),
				"Aarogya Hospitals — portal milestone",
				"ld_hospital"
			],
			[
				"revenue",
				"project",
				89e4,
				ym(0, 4),
				"Aarogya Hospitals — go-live",
				"ld_hospital"
			],
			[
				"revenue",
				"license",
				12e4,
				ym(1, 20),
				"Hospital OS annual license",
				"ld_hospital"
			],
			[
				"revenue",
				"retainer",
				18e4,
				ym(4),
				"Nava Kitchen — discovery retainer",
				"ld_resto"
			],
			[
				"revenue",
				"support",
				45e3,
				ym(2),
				"Hospital OS support window",
				"ld_hospital"
			],
			[
				"revenue",
				"project",
				22e4,
				ym(0, 8),
				"BrightBite evaluation sprint",
				"ld_review"
			],
			[
				"revenue",
				"retainer",
				16e4,
				ym(0, 6),
				"Harbor Brands discovery",
				"ld_agency"
			],
			[
				"expense",
				"payroll",
				42e4,
				ym(5, 28),
				"April payroll",
				null
			],
			[
				"expense",
				"payroll",
				435e3,
				ym(4, 28),
				"May payroll",
				null
			],
			[
				"expense",
				"payroll",
				448e3,
				ym(3, 28),
				"June payroll",
				null
			],
			[
				"expense",
				"payroll",
				452e3,
				ym(2, 28),
				"July payroll",
				null
			],
			[
				"expense",
				"payroll",
				46e4,
				ym(1, 28),
				"August payroll",
				null
			],
			[
				"expense",
				"payroll",
				468e3,
				ym(0, 1),
				"September payroll",
				null
			],
			[
				"expense",
				"tools",
				42e3,
				ym(0, 3),
				"Design + analytics stack",
				null
			],
			[
				"expense",
				"cloud",
				28500,
				ym(0, 4),
				"Neon, object storage, inference",
				null
			],
			[
				"expense",
				"vendors",
				64e3,
				ym(1, 10),
				"HL7 contractor",
				null
			],
			[
				"expense",
				"marketing",
				18e3,
				ym(1, 6),
				"Partner event booth",
				null
			],
			[
				"expense",
				"office",
				35e3,
				ym(0, 2),
				"Bengaluru studio",
				null
			],
			[
				"expense",
				"tax",
				52e3,
				ym(2, 15),
				"GST installment",
				null
			]
		];
		for (const [kind, cat, amt, date, title, leadId] of money) await sql`insert into finance_entries (
        id, org_id, kind, category, amount_inr, entry_date, title, lead_id, status, created_by
      ) values (
        ${nid("fin")}, ${orgId}, ${kind}, ${cat}, ${amt}, ${date}, ${title}, ${leadId}, ${"posted"}, ${actorId}
      )`;
		seeded.add(orgId);
	} catch {}
}
async function commercialBrief(sql, orgId) {
	try {
		const y = (/* @__PURE__ */ new Date()).getFullYear();
		const monthStart = `${y}-${String((/* @__PURE__ */ new Date()).getMonth() + 1).padStart(2, "0")}-01`;
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const yearStart = `${y}-01-01`;
		const revY = await sql`select coalesce(sum(amount_inr),0)::int as s from finance_entries where org_id = ${orgId} and kind = ${"revenue"} and status = ${"posted"} and entry_date >= ${yearStart}`;
		const costY = await sql`select coalesce(sum(amount_inr),0)::int as s from finance_entries where org_id = ${orgId} and kind = ${"expense"} and status = ${"posted"} and entry_date >= ${yearStart}`;
		const revM = await sql`select coalesce(sum(amount_inr),0)::int as s from finance_entries where org_id = ${orgId} and kind = ${"revenue"} and status = ${"posted"} and entry_date >= ${monthStart}`;
		const costM = await sql`select coalesce(sum(amount_inr),0)::int as s from finance_entries where org_id = ${orgId} and kind = ${"expense"} and status = ${"posted"} and entry_date >= ${monthStart}`;
		const pipe = await sql`select value_inr as value, stage from leads where org_id = ${orgId} and stage not in (${"won"}, ${"lost"})`;
		let pipelineOpen = 0;
		let pipelineWeighted = 0;
		for (const p of pipe) {
			pipelineOpen += Number(p.value);
			pipelineWeighted += Math.round(Number(p.value) * (STAGE_WEIGHT[asStage(p.stage)] ?? 0));
		}
		const openLeads = await sql`select count(*)::int as c from leads where org_id = ${orgId} and stage not in (${"won"}, ${"lost"})`;
		const wonMonth = await sql`select count(*)::int as c from leads where org_id = ${orgId} and stage = ${"won"} and updated_at >= ${monthStart}`;
		const overdue = await sql`select count(*)::int as c from leads where org_id = ${orgId} and stage not in (${"won"}, ${"lost"}) and next_follow_up is not null and next_follow_up < ${today}`;
		const dueToday = await sql`select count(*)::int as c from leads where org_id = ${orgId} and stage not in (${"won"}, ${"lost"}) and next_follow_up = ${today}`;
		const follow = await sql`
      select id, name, company, stage, next_follow_up, value_inr from leads
      where org_id = ${orgId} and stage not in (${"won"}, ${"lost"}) and next_follow_up is not null
      order by next_follow_up asc limit 8`;
		const revenueYtd = revY[0]?.s ?? 0;
		const costYtd = costY[0]?.s ?? 0;
		const profitYtd = revenueYtd - costYtd;
		return {
			revenueYtd,
			costYtd,
			profitYtd,
			marginPct: revenueYtd > 0 ? Math.round(profitYtd / revenueYtd * 100) : 0,
			revenueMonth: revM[0]?.s ?? 0,
			costMonth: costM[0]?.s ?? 0,
			profitMonth: (revM[0]?.s ?? 0) - (costM[0]?.s ?? 0),
			pipelineOpen,
			pipelineWeighted,
			openLeads: openLeads[0]?.c ?? 0,
			wonMonth: wonMonth[0]?.c ?? 0,
			overdueFollowups: overdue[0]?.c ?? 0,
			dueTodayFollowups: dueToday[0]?.c ?? 0,
			followups: follow.map((r) => ({
				id: asString(r.id),
				name: asString(r.name),
				company: asString(r.company),
				stage: asStage(r.stage),
				nextFollowUp: r.next_follow_up ? String(r.next_follow_up).slice(0, 10) : null,
				valueInr: asNum(r.value_inr)
			}))
		};
	} catch {
		return null;
	}
}
async function countOverdueFollowUps(sql, orgId) {
	try {
		return (await sql`select count(*)::int as c from leads where org_id = ${orgId} and stage not in (${"won"}, ${"lost"}) and next_follow_up is not null and next_follow_up < ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`)[0]?.c ?? 0;
	} catch {
		return 0;
	}
}
var listLeads = createServerFn({ method: "GET" }).validator((data = {}) => data).middleware([authMiddleware]).handler(createSsrRpc("154d709400d9267f3cb072c9c45845e9be08fb11060b0e577f9fe0fbe33d56bc"));
var getLead = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("84c8484f85c6fb38431895223a9180b3110bb286399f448ca22680e66244fb7b"));
var createLead = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("1ffba56f33b09a39187c016922286bbf7f9f449faf4b95efc07faea0b4c5bb5d"));
var updateLead = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("bd975bdea842562eca2f19466885e1d053642f6deaac93df5ab7e9030b4fe538"));
var addLeadActivity = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("2f1fb47e760019f860ab687a3eb353d0562cf6512277aef1fecdcb4a26b59277"));
var listFinance = createServerFn({ method: "GET" }).validator((data = {}) => data).middleware([authMiddleware]).handler(createSsrRpc("8b504e5109b2a7a8e273f7c5f58c09b759bd5916d7661925966724c459b0f22f"));
var createFinance = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("3339840be2248a9b0e121a2f7dadb8631a8c3a6e99e56bea3cdf5d051d104375"));
var getFinanceBoard = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1ec36882715ec62aa669cc281abc673d1c9ea1253e63d890a06e5479f8ccf930"));
//#endregion
export { createLead as a, getLead as c, updateLead as d, createFinance as i, listFinance as l, commercialBrief as n, ensureCommercialSeed as o, countOverdueFollowUps as r, getFinanceBoard as s, addLeadActivity as t, listLeads as u };
