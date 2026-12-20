import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import { hasPerm } from "@/lib/permissions";
import type { Client, ClientLetter, ClientStatus, ClientWork, ClientWorkStatus, LetterKind, SalesUpdate } from "@/lib/types";
import { CLIENT_STATUSES, CLIENT_WORK_STATUSES, LETTER_KINDS } from "@/lib/types";
import { formatInr, nid, toIso } from "@/lib/utils";
import { ensureActor, notify, writeActivity, writeAudit } from "./actor";
import { asNum, asString } from "./map";

function asClientStatus(v: unknown): ClientStatus {
  const s = asString(v, "onboarding");
  return (CLIENT_STATUSES as readonly string[]).includes(s) ? (s as ClientStatus) : "onboarding";
}
function asWorkStatus(v: unknown): ClientWorkStatus {
  const s = asString(v, "todo");
  return (CLIENT_WORK_STATUSES as readonly string[]).includes(s) ? (s as ClientWorkStatus) : "todo";
}
function asLetterKind(v: unknown): LetterKind {
  const s = asString(v, "follow_up");
  return (LETTER_KINDS as readonly string[]).includes(s) ? (s as LetterKind) : "follow_up";
}

function mapClient(r: Record<string, unknown>, progress = 0, workTotal = 0, workDone = 0): Client {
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
    lettersIssued: [],
  };
}

function mapWork(r: Record<string, unknown>): ClientWork {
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
    updatedAt: toIso(r.updated_at),
  };
}

function mapLetter(r: Record<string, unknown>): ClientLetter {
  return {
    id: asString(r.id),
    clientId: asString(r.client_id),
    kind: asLetterKind(r.kind),
    subject: asString(r.subject),
    body: asString(r.body),
    amountInr: r.amount_inr == null ? null : asNum(r.amount_inr),
    status: asString(r.status, "issued"),
    issuedBy: r.issued_by ? asString(r.issued_by) : null,
    issuedAt: toIso(r.issued_at),
  };
}

type WorkSeed = { title: string; requirement: string; percent: number; status: ClientWorkStatus; ownerId?: string };

function lettersFor(input: {
  name: string;
  company: string;
  requirements: string;
  amount: number;
  invoiceNo: string;
}): { kind: LetterKind; subject: string; body: string; amount: number | null }[] {
  const who = input.company || input.name;
  const req = input.requirements.trim() || "We will confirm the scope on the first working session.";
  return [
    {
      kind: "welcome",
      subject: `Welcome to Craft — ${who}`,
      body: `Dear ${input.name},\n\nWelcome to Craft. ${who} is now on our client desk, and this note is issued the moment onboarding starts.\n\nWhat we are taking on:\n${req}\n\nYou will see progress, open requirements, and the next step in one place. Reply to this note with anything we should add before work moves.\n\n— Craft`,
      amount: null,
    },
    {
      kind: "thanks",
      subject: `Thank you, ${input.name}`,
      body: `Dear ${input.name},\n\nThank you for trusting Craft with ${who}.\n\nYour welcome note and first invoice are issued with this onboarding. We will follow the work as it is done — requirement by requirement — and keep you current without waiting for a monthly pack.\n\n— Craft`,
      amount: null,
    },
    {
      kind: "invoice",
      subject: `Invoice ${input.invoiceNo} — ${who}`,
      body: `Craft\nInvoice ${input.invoiceNo}\nIssued immediately\n\nBill to: ${input.name}${input.company ? `, ${input.company}` : ""}\nFor: ${req}\nAmount: ${input.amount > 0 ? formatInr(input.amount) : "To be confirmed"}\nStatus: Issued\n\nThis invoice is part of the onboarding pack. Payment tracking lives in Finance.\n\n— Craft`,
      amount: input.amount > 0 ? input.amount : null,
    },
  ];
}

async function insertLetters(
  sql: Sql,
  orgId: string,
  actorId: string,
  clientId: string,
  input: { name: string; company: string; requirements: string; amount: number },
) {
  const invoiceNo = `LN-${clientId.slice(-4).toUpperCase()}`;
  for (const letter of lettersFor({ ...input, invoiceNo })) {
    await sql`insert into client_letters (
      id, org_id, client_id, kind, subject, body, amount_inr, status, issued_by
    ) values (
      ${nid("let")}, ${orgId}, ${clientId}, ${letter.kind}, ${letter.subject}, ${letter.body},
      ${letter.amount}, ${"issued"}, ${actorId}
    )`;
  }
}

export async function onboardClientFromLead(
  sql: Sql,
  orgId: string,
  actorId: string,
  leadId: string,
  extras?: { requirements?: string; works?: WorkSeed[] },
): Promise<{ id: string; issued: boolean }> {
  const existing = await sql`select id from clients where org_id = ${orgId} and lead_id = ${leadId} limit 1`;
  if (existing[0]) return { id: String(existing[0].id), issued: false };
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
    { title: "Confirm requirements", requirement: requirements, percent: 10, status: "doing" as const },
    { title: "Delivery", requirement: "Build and review the agreed scope.", percent: 0, status: "todo" as const },
    { title: "Handover", requirement: "Walk the client through what is done.", percent: 0, status: "todo" as const },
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
    amount: asNum(lead[0].value_inr),
  });
  await writeActivity(sql, orgId, actorId, "client", id, "opened", `Opened client ${company || name} and issued the welcome pack`);
  if (owner !== actorId) {
    await notify(sql, orgId, owner, "client", "Client onboarded", company || name, `/clients/${id}`);
  }
  return { id, issued: true };
}

export const addSimpleClient = createServerFn({ method: "POST" })
  .validator((data: { name: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadManage(me.role);
    const name = data.name.trim();
    if (!name) throw new Error("Type the client name.");
    const id = nid("cl");
    await sql`insert into clients (
      id, org_id, name, company, status, requirements, owner_id, notes
    ) values (
      ${id}, ${org.id}, ${name}, ${name}, ${"active"}, ${""}, ${me.id}, ${""}
    )`;
    return { id };
  });

export const createClient = createServerFn({ method: "POST" })
  .validator(
    (data: {
      company: string;
      name: string;
      email?: string;
      phone?: string;
      requirements?: string;
      ownerId?: string;
      amountInr?: number;
      projectName?: string;
    }) => data,
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadManage(me.role);
    const company = data.company.trim();
    const name = data.name.trim();
    if (!company || !name) throw new Error("Company and contact name are required");
    const ownerId = data.ownerId || me.id;
    const owner = await sql`select id from profiles where id = ${ownerId} and org_id = ${org.id} and status = ${"active"}`;
    if (!owner[0]) throw new Error("Choose an active owner");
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
    const works: WorkSeed[] = [
      { title: "Confirm requirements", requirement: requirements, percent: 0, status: "todo", ownerId },
      { title: "Delivery", requirement: "Build and review the agreed scope.", percent: 0, status: "todo", ownerId },
      { title: "Handover", requirement: "Walk the client through what is done.", percent: 0, status: "todo", ownerId },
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
    await insertLetters(sql, org.id, me.id, id, { name, company, requirements, amount });
    let projectId: string | null = null;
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
    if (ownerId !== me.id) {
      await notify(sql, org.id, ownerId, "client", "You own a new client", company, `/clients/${id}`);
    }
    return { id, projectId };
  });

const seeded = new Set<string>();

export async function ensureClientDesk(sql: Sql, orgId: string, actorId: string): Promise<void> {
  try {
    await sql`alter table projects add column if not exists client_id text references clients(id) on delete set null`;
    await sql`
      update projects p set client_id = c.id
      from clients c
      where p.org_id = ${orgId} and p.client_id is null and p.id = ${"seed_prj_hospital"}
        and c.org_id = p.org_id and c.lead_id = ${"ld_hospital"}
    `;
  } catch {
    // The column is added by migration when the server restarts.
  }
  if (seeded.has(orgId)) return;
  try {
    const existing = await sql`select id from clients where org_id = ${orgId} limit 1`;
    if (existing[0]) {
      seeded.add(orgId);
      return;
    }
    const lead = await sql`select id from leads where org_id = ${orgId} and id = ${"ld_hospital"}`;
    if (!lead[0]) return;
    await onboardClientFromLead(sql, orgId, actorId, "ld_hospital", {
      requirements: "Hospital OS is live. Next: keep appointments reliable, finish the patient portal, and expand into two more wards.",
      works: [
        { title: "Appointment API", requirement: "Stable OPD booking with no double slots.", percent: 80, status: "review", ownerId: "seed_hemanth" },
        { title: "Patient portal", requirement: "Ward staff can see visits and records.", percent: 45, status: "doing", ownerId: "seed_ravi" },
        { title: "Ward expansion", requirement: "Same OS in two more wards, with training.", percent: 10, status: "todo", ownerId: "seed_harsha" },
      ],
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
  } catch {
    /* table may not exist until migration */
  }
}

async function progressFor(sql: Sql, orgId: string) {
  const rows = await sql<{ client_id: string; percent: number; status: string }>`
    select client_id, percent, status from client_work where org_id = ${orgId}`;
  const map = new Map<string, { sum: number; n: number; done: number }>();
  for (const r of rows) {
    const cur = map.get(r.client_id) ?? { sum: 0, n: 0, done: 0 };
    cur.sum += Number(r.percent);
    cur.n += 1;
    if (r.status === "done" || Number(r.percent) >= 100) cur.done += 1;
    map.set(r.client_id, cur);
  }
  return map;
}

function requireLeadView(role: string) {
  if (!hasPerm(role as never, "lead.view")) throw new Error("Forbidden");
}
function requireLeadManage(role: string) {
  if (!hasPerm(role as never, "lead.manage")) throw new Error("Forbidden");
}

export const listClients = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadView(me.role);
    await ensureClientDesk(sql, org.id, me.id);
    const rows = await sql`select * from clients where org_id = ${org.id} order by started_at desc`;
    const prog = await progressFor(sql, org.id);
    const letterRows = await sql<{ client_id: string; kind: string }>`select client_id, kind from client_letters where org_id = ${org.id}`;
    const letters = new Map<string, LetterKind[]>();
    for (const row of letterRows) {
      const kind = asLetterKind(row.kind);
      const list = letters.get(row.client_id) ?? [];
      if (!list.includes(kind)) list.push(kind);
      letters.set(row.client_id, list);
    }
    return rows.map((r) => {
      const p = prog.get(String(r.id));
      const progress = p && p.n ? Math.round(p.sum / p.n) : 0;
      const client = mapClient(r, progress, p?.n ?? 0, p?.done ?? 0);
      client.lettersIssued = letters.get(String(r.id)) ?? [];
      return client;
    });
  });

export const getClient = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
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
      sales: sales.map(mapSales),
    };
  });

function mapSales(r: Record<string, unknown>): SalesUpdate {
  return {
    id: asString(r.id),
    leadId: r.lead_id ? asString(r.lead_id) : null,
    clientId: r.client_id ? asString(r.client_id) : null,
    actorId: r.actor_id ? asString(r.actor_id) : null,
    title: asString(r.title),
    body: asString(r.body),
    nextStep: asString(r.next_step),
    metAt: toIso(r.met_at),
    company: asString(r.company),
  };
}

export const saveClient = createServerFn({ method: "POST" })
  .validator((data: { id: string; requirements?: string; status?: string; notes?: string; ownerId?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadManage(me.role);
    const row = await sql`select * from clients where id = ${data.id} and org_id = ${org.id}`;
    if (!row[0]) throw new Error("Not found");
    await sql`update clients set
      requirements = ${data.requirements ?? asString(row[0].requirements)},
      status = ${asClientStatus(data.status ?? row[0].status)},
      notes = ${data.notes ?? asString(row[0].notes)},
      owner_id = ${data.ownerId === undefined ? row[0].owner_id : data.ownerId || null}
      where id = ${data.id}`;
    return { ok: true };
  });

export const addClientWork = createServerFn({ method: "POST" })
  .validator((data: { clientId: string; title: string; requirement?: string; ownerId?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadManage(me.role);
    const client = await sql`select id, company, name from clients where id = ${data.clientId} and org_id = ${org.id}`;
    if (!client[0]) throw new Error("Not found");
    const title = data.title.trim();
    if (!title) throw new Error("Title is required");
    const id = nid("cw");
    await sql`insert into client_work (id, org_id, client_id, title, requirement, owner_id, percent, status, position)
      values (
        ${id}, ${org.id}, ${data.clientId}, ${title}, ${data.requirement?.trim() ?? ""}, ${data.ownerId || me.id},
        ${0}, ${"todo"}, ${99}
      )`;
    if (data.ownerId && data.ownerId !== me.id) {
      await notify(sql, org.id, data.ownerId, "client", "Client work assigned", title, "/my-work");
    }
    return { id };
  });

export const updateClientWork = createServerFn({ method: "POST" })
  .validator((data: { id: string; percent?: number; status?: string; requirement?: string; ownerId?: string; note?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const row = await sql`select * from client_work where id = ${data.id} and org_id = ${org.id}`;
    if (!row[0]) throw new Error("Not found");
    const assigned = row[0].owner_id ? String(row[0].owner_id) === me.id : false;
    if (!hasPerm(me.role, "lead.manage") && !assigned) throw new Error("Forbidden");
    const percent = data.percent === undefined ? asNum(row[0].percent) : Math.max(0, Math.min(100, Math.round(data.percent)));
    let status = asWorkStatus(data.status ?? row[0].status);
    if (percent >= 100) status = "done";
    if (percent > 0 && status === "todo") status = "doing";
    const canReassign = hasPerm(me.role, "lead.manage");
    const ownerId = canReassign ? (data.ownerId === undefined ? row[0].owner_id : data.ownerId || null) : row[0].owner_id;
    const note = data.note === undefined ? asString(row[0].note) : data.note.trim().slice(0, 500);
    await sql`update client_work set
      percent = ${percent},
      status = ${status},
      requirement = ${data.requirement ?? asString(row[0].requirement)},
      owner_id = ${ownerId},
      note = ${note},
      updated_at = now()
      where id = ${data.id}`;
    if (data.note?.trim()) {
      await writeActivity(sql, org.id, me.id, "client", String(row[0].client_id), "progress", `${asString(row[0].title)}: ${note}`);
    }
    try {
      const clientId = String(row[0].client_id);
      const works = await sql<{ percent: number; status: string }>`select percent, status from client_work where client_id = ${clientId}`;
      const allDone = works.length > 0 && works.every((w) => w.status === "done" || Number(w.percent) >= 100);
      const avg = works.length ? Math.round(works.reduce((s, w) => s + Number(w.percent), 0) / works.length) : 0;
      const client = await sql`select owner_id, company, name from clients where id = ${clientId} limit 1`;
      const { dispatchAutomations } = await import("./automations");
      await dispatchAutomations(sql, org.id, me.id, {
        trigger: "client.progress",
        subject: client[0] ? asString(client[0].company) || asString(client[0].name) : "Client",
        href: `/clients/${clientId}`,
        detail: asString(row[0].title),
        clientId,
        ownerId: client[0]?.owner_id ? String(client[0].owner_id) : null,
        assigneeId: ownerId ? String(ownerId) : null,
        percent: avg,
        allDone,
      });
    } catch {
      /* workflow table may be absent */
    }
    return { ok: true };
  });

export const listMyClientWork = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    try {
      const rows = await sql`
        select w.*, c.company, c.name as client_name
        from client_work w
        join clients c on c.id = w.client_id
        where w.org_id = ${org.id} and w.owner_id = ${me.id}
        order by case when w.status = ${"done"} then 1 else 0 end, w.updated_at desc
        limit 24`;
      return rows.map((r) => ({
        ...mapWork(r),
        company: asString(r.company),
        clientName: asString(r.client_name),
      }));
    } catch {
      return [];
    }
  });

export const addClientLetter = createServerFn({ method: "POST" })
  .validator((data: { clientId: string; kind?: string; subject?: string; body: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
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

export const listSalesUpdates = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadView(me.role);
    await ensureClientDesk(sql, org.id, me.id);
    const rows = await sql`
      select s.*, coalesce(c.company, l.company, l.name, '') as company
      from sales_updates s
      left join clients c on c.id = s.client_id
      left join leads l on l.id = s.lead_id
      where s.org_id = ${org.id}
      order by s.met_at desc limit 40`;
    return rows.map(mapSales);
  });

export const addSalesUpdate = createServerFn({ method: "POST" })
  .validator((data: { title: string; body: string; nextStep?: string; leadId?: string; clientId?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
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
      let ownerId: string | null = null;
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
      const { dispatchAutomations } = await import("./automations");
      await dispatchAutomations(sql, org.id, me.id, {
        trigger: "sales.logged",
        subject,
        href,
        detail: title,
        leadId: data.leadId || null,
        clientId: data.clientId || null,
        ownerId,
      });
    } catch {
      /* workflow optional */
    }
    return { id };
  });

export const issueClientPack = createServerFn({ method: "POST" })
  .validator((leadId: string) => leadId)
  .middleware([authMiddleware])
  .handler(async ({ context, data: leadId }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    requireLeadManage(me.role);
    return onboardClientFromLead(sql, org.id, me.id, leadId);
  });

export const listClientWorkFor = createServerFn({ method: "GET" })
  .validator((profileId: string) => profileId)
  .middleware([authMiddleware])
  .handler(async ({ context, data: profileId }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (profileId !== me.id && !hasPerm(me.role, "employee.view")) throw new Error("Forbidden");
    try {
      const rows = await sql`
        select w.*, c.company, c.name as client_name
        from client_work w
        join clients c on c.id = w.client_id
        where w.org_id = ${org.id} and w.owner_id = ${profileId}
        order by w.percent asc, w.title`;
      return rows.map((r) => ({
        ...mapWork(r),
        company: asString(r.company),
        clientName: asString(r.client_name),
      }));
    } catch {
      return [];
    }
  });
