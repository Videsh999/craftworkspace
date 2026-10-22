import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import { canAutomate } from "@/lib/permissions";
import type { AutoAction, AutoCondition, AutoTrigger, Automation, AutomationRun } from "@/lib/types";
import { AUTO_TRIGGERS } from "@/lib/types";
import { nid, toIso } from "@/lib/utils";
import { ensureActor, notify, writeActivity } from "./actor";

type AutoEvent = {
  trigger: AutoTrigger;
  subject: string;
  href: string;
  detail?: string;
  dedupeKey?: string;
  leadId?: string | null;
  clientId?: string | null;
  ownerId?: string | null;
  assigneeId?: string | null;
  stage?: string;
  percent?: number;
  allDone?: boolean;
};

type RuleRow = {
  id: string;
  name: string;
  description: string;
  trigger: string;
  condition_json: string;
  actions_json: string;
  enabled: boolean;
  builtin: boolean;
  updated_at: unknown;
};

const seeded = new Set<string>();

const BUILTINS: {
  id: string;
  name: string;
  description: string;
  trigger: AutoTrigger;
  condition: AutoCondition;
  actions: AutoAction[];
}[] = [
  {
    id: "auto_won",
    name: "Won lead opens the client",
    description: "When a lead is marked won, issue the welcome note, thank-you and invoice, then tell leadership.",
    trigger: "lead.stage",
    condition: { stage: "won" },
    actions: [
      { type: "issue_welcome_pack" },
      {
        type: "notify_leadership",
        title: "Lead won",
        body: "{subject} is on the client desk. Welcome, thank-you and invoice are issued.",
      },
    ],
  },
  {
    id: "auto_handover",
    name: "Handover when the work is done",
    description: "When every piece of client work is finished, mark the client complete, issue a handover note, and tell the owner.",
    trigger: "client.progress",
    condition: { allDone: true },
    actions: [
      { type: "set_client_status", status: "complete" },
      {
        type: "issue_followup",
        subject: "Handover — {subject}",
        body: "Every agreed piece of work for {subject} is done. This handover note was issued automatically so the record shows what finished.",
      },
      { type: "notify_owner", title: "Client work complete", body: "{subject} is ready to hand over." },
    ],
  },
  {
    id: "auto_followup",
    name: "Nudge an overdue follow-up",
    description: "Once a day, tell the owner when a live lead’s follow-up date has passed.",
    trigger: "followup.overdue",
    condition: {},
    actions: [
      {
        type: "notify_owner",
        title: "Follow-up overdue",
        body: "{subject} was due for a follow-up. Open the lead and log what happened.",
      },
    ],
  },
  {
    id: "auto_hire",
    name: "Desk task for a new hire",
    description: "When someone is enrolled, open a setup task for the office. The enrollment notice still goes out on its own.",
    trigger: "employee.enrolled",
    condition: {},
    actions: [{ type: "create_task", title: "Set up the desk for {subject}" }],
  },
  {
    id: "auto_sales",
    name: "Sales note reaches the owner",
    description: "When a meeting note is logged, the owner hears about it if they did not write it.",
    trigger: "sales.logged",
    condition: {},
    actions: [
      { type: "notify_owner", skipActor: true, title: "Sales update", body: "{subject}: {detail}" },
    ],
  },
  {
    id: "auto_draft",
    name: "Draft the follow-up",
    description: "When a sales note is logged on a client, Lance drafts a follow-up from the record and stores it as issued. It is not sent. A note on a lead with no client is left alone.",
    trigger: "sales.logged",
    condition: {},
    actions: [{ type: "draft_followup" }],
  },
  {
    id: "auto_file",
    name: "Client file tells the owner",
    description: "When a file is stored on a client, the owner is told so it does not sit unseen.",
    trigger: "file.uploaded",
    condition: {},
    actions: [
      { type: "notify_owner", skipActor: true, title: "File added", body: "{detail} was added for {subject}." },
    ],
  },
];

function asBool(v: unknown) {
  if (v === false || v === "f" || v === "false" || v === 0) return false;
  return Boolean(v);
}

function asTrigger(v: string): AutoTrigger {
  return (AUTO_TRIGGERS as readonly string[]).includes(v) ? (v as AutoTrigger) : "lead.stage";
}

function parseCondition(raw: string): AutoCondition {
  try {
    const v = JSON.parse(raw) as AutoCondition;
    if (!v || typeof v !== "object") return {};
    return {
      stage: typeof v.stage === "string" ? v.stage : undefined,
      allDone: v.allDone === true ? true : undefined,
      percentAtLeast: typeof v.percentAtLeast === "number" ? v.percentAtLeast : undefined,
    };
  } catch {
    return {};
  }
}

function parseActions(raw: string): AutoAction[] {
  try {
    const v = JSON.parse(raw) as AutoAction[];
    if (!Array.isArray(v)) return [];
    return v.filter((a) => a && typeof a === "object" && typeof a.type === "string");
  } catch {
    return [];
  }
}

function fill(template: string | undefined, event: AutoEvent, fallback: string) {
  return (template?.trim() || fallback)
    .replaceAll("{subject}", event.subject || "this record")
    .replaceAll("{detail}", event.detail || "")
    .replaceAll("{stage}", event.stage || "");
}

function matches(condition: AutoCondition, event: AutoEvent) {
  if (condition.stage && event.stage !== condition.stage) return false;
  if (condition.allDone && !event.allDone) return false;
  if (typeof condition.percentAtLeast === "number" && (event.percent ?? 0) < condition.percentAtLeast) return false;
  return true;
}

function dedupeFor(ruleId: string, condition: AutoCondition, trigger: AutoTrigger, event: AutoEvent): string | null {
  if (condition.allDone && event.clientId) return `${ruleId}:${event.clientId}:complete`;
  if (typeof condition.percentAtLeast === "number" && event.clientId) return `${ruleId}:${event.clientId}:pct:${condition.percentAtLeast}`;
  if (trigger === "lead.stage" && event.leadId) return `${ruleId}:${event.leadId}:${event.stage ?? ""}`;
  if (trigger === "followup.overdue" && event.leadId) return `${ruleId}:${event.leadId}:${event.dedupeKey ?? ""}`;
  if (trigger === "employee.enrolled" && event.dedupeKey) return `${ruleId}:${event.dedupeKey}`;
  return null;
}

async function claim(sql: Sql, ruleId: string, key: string | null) {
  if (!key) return true;
  const rows = await sql`insert into automation_dedupe (automation_id, dedupe_key) values (${ruleId}, ${key}) on conflict do nothing returning automation_id`;
  return Boolean(rows[0]);
}

async function release(sql: Sql, ruleId: string, key: string | null) {
  if (!key) return;
  await sql`delete from automation_dedupe where automation_id = ${ruleId} and dedupe_key = ${key}`;
}

export async function ensureAutomationSeed(sql: Sql, orgId: string, actorId: string) {
  if (seeded.has(orgId)) return;
  try {
    for (const rule of BUILTINS) {
      await sql`insert into automations (
        id, org_id, name, description, trigger, condition_json, actions_json, enabled, builtin, created_by
      ) values (
        ${rule.id}, ${orgId}, ${rule.name}, ${rule.description}, ${rule.trigger},
        ${JSON.stringify(rule.condition)}, ${JSON.stringify(rule.actions)}, ${true}, ${true}, ${actorId}
      ) on conflict (id) do nothing`;
    }
    seeded.add(orgId);
  } catch {
    /* table arrives with the next migration load */
  }
}

export async function dispatchAutomations(
  sql: Sql,
  orgId: string,
  actorId: string,
  event: AutoEvent,
): Promise<{ handled: boolean; clientId?: string; issued?: boolean }> {
  let handled = false;
  let clientId: string | undefined;
  let issued = false;
  let rules: RuleRow[] = [];
  try {
    rules = await sql<RuleRow>`select * from automations where org_id = ${orgId} and trigger = ${event.trigger}`;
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
    const fresh = await claim(sql, rule.id, key);
    if (!fresh) continue;
    try {
      const lines: string[] = [];
      let pack = false;
      for (const action of parseActions(rule.actions_json)) {
        if (action.type === "issue_welcome_pack") {
          if (pack || !event.leadId || (event.stage && event.stage !== "won")) continue;
          pack = true;
          const { onboardClientFromLead } = await import("./clients");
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
          const people = await sql<{ id: string }>`select id from profiles where org_id = ${orgId} and status = ${"active"} and role in ('ceo','founder','executive_assistant')`;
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
          const due = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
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
          const status = ["onboarding", "active", "paused", "complete"].includes(action.status) ? action.status : "active";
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
  return { handled, clientId, issued };
}

export async function sweepFollowUps(sql: Sql, orgId: string, actorId: string) {
  try {
    const live = await sql`select id from automations where org_id = ${orgId} and trigger = ${"followup.overdue"} and enabled = true limit 1`;
    if (!live[0]) return;
    const today = new Date().toISOString().slice(0, 10);
    const leads = await sql<{ id: string; name: string; company: string; owner_id: string | null }>`
      select id, name, company, owner_id from leads
      where org_id = ${orgId} and stage not in ('won','lost') and next_follow_up is not null and next_follow_up < ${today}
      order by next_follow_up asc limit 12`;
    for (const lead of leads) {
      await dispatchAutomations(sql, orgId, actorId, {
        trigger: "followup.overdue",
        subject: lead.company || lead.name,
        href: `/leads/${lead.id}`,
        detail: lead.name,
        dedupeKey: today,
        leadId: lead.id,
        ownerId: lead.owner_id,
      });
    }
  } catch {
    /* leads or automations not ready */
  }
}

async function draftFollowup(sql: Sql, orgId: string, actorId: string, event: AutoEvent) {
  let clientId = event.clientId ?? null;
  if (clientId) {
    const own = await sql`select id from clients where id = ${clientId} and org_id = ${orgId}`;
    if (!own[0]) clientId = null;
  }
  if (!clientId && event.leadId) {
    const linked = await sql`select id from clients where org_id = ${orgId} and lead_id = ${event.leadId} limit 1`;
    clientId = linked[0] ? String(linked[0].id) : null;
  }
  if (!clientId) return null;

  const client = await sql<{ name: string; company: string; status: string; requirements: string; notes: string; lead_id: string | null }>`
    select name, company, status, requirements, notes, lead_id from clients where id = ${clientId} and org_id = ${orgId}`;
  if (!client[0]) return "Follow-up was not drafted: the client is not in this company";
  const row = client[0];
  const work = await sql<{ title: string; requirement: string; percent: number; status: string }>`
    select title, requirement, percent, status from client_work where client_id = ${clientId} and org_id = ${orgId} order by position`;
  const updates = await sql<{ title: string; body: string; next_step: string }>`
    select title, body, next_step from sales_updates where client_id = ${clientId} and org_id = ${orgId} order by met_at desc limit 3`;
  const activities = row.lead_id
    ? await sql<{ kind: string; body: string }>`
        select kind, body from lead_activities where lead_id = ${row.lead_id} and org_id = ${orgId} order by created_at desc limit 3`
    : [];

  const company = row.company || row.name || event.subject;
  const facts = {
    company,
    contact: row.name,
    status: row.status,
    requirements: row.requirements,
    notes: row.notes,
    work: work.map((item) => ({ title: item.title, requirement: item.requirement, percent: item.percent, status: item.status })),
    recentSalesNotes: updates.map((item) => ({ title: item.title, body: item.body, nextStep: item.next_step })),
    recentLeadNotes: activities.map((item) => ({ kind: item.kind, body: item.body })),
    event: { trigger: event.trigger, subject: event.subject, detail: event.detail ?? "", stage: event.stage ?? "" },
  };

  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return "Follow-up was not drafted: Lance AI is not available. No note was stored.";

  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model: "grok-4.5",
      max_tokens: 500,
      messages: [
        {
          role: "system",
          content:
            "You draft an internal follow-up note for one client. Use only the facts given. Do not invent meetings, prices, dates, promises, or people. Do not mention money. Do not say the note was emailed or delivered. Write two short paragraphs in plain text. No subject line. No sign-off.",
        },
        { role: "user", content: JSON.stringify(facts) },
      ],
    }),
  });
  if (!res.ok) return `Follow-up was not drafted: Lance AI is unavailable (${res.status}). No note was stored.`;
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = (body.choices?.[0]?.message?.content ?? "").replace(/^```[\w]*\n?|```$/g, "").trim().slice(0, 4000);
  if (!text) return "Follow-up was not drafted: Lance AI returned nothing. No note was stored.";

  const subject = `Follow-up — ${company}`.slice(0, 180);
  await sql`insert into client_letters (
    id, org_id, client_id, kind, subject, body, status, issued_by
  ) values (
    ${nid("let")}, ${orgId}, ${clientId}, ${"follow_up"}, ${subject}, ${text}, ${"issued"}, ${actorId}
  )`;
  return `Drafted a follow-up note for ${company}. It is issued, not sent.`;
}

function mapRule(row: RuleRow, runs: AutomationRun[]): Automation {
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
    lastRun: mine[0]
      ? { summary: mine[0].summary, status: mine[0].status, subject: mine[0].subject, createdAt: mine[0].createdAt }
      : null,
  };
}

export const listAutomations = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canAutomate(me.role)) throw new Error("Forbidden");
    await ensureAutomationSeed(sql, org.id, me.id);
    const rules = await sql<RuleRow>`select * from automations where org_id = ${org.id} order by builtin desc, name`;
    const rawRuns = await sql`
      select r.*, a.name as automation_name
      from automation_runs r
      join automations a on a.id = r.automation_id
      where r.org_id = ${org.id}
      order by r.created_at desc limit 40`;
    const runs: AutomationRun[] = rawRuns.map((r) => ({
      id: String(r.id),
      automationId: String(r.automation_id),
      name: String(r.automation_name ?? "Workflow"),
      status: String(r.status),
      summary: String(r.summary ?? ""),
      subject: String(r.subject ?? ""),
      href: String(r.href ?? ""),
      createdAt: toIso(r.created_at),
    }));
    const counts = await sql<{ automation_id: string; c: number }>`
      select automation_id, count(*)::int as c from automation_runs where org_id = ${org.id} group by automation_id`;
    const countMap = new Map(counts.map((c) => [c.automation_id, Number(c.c)]));
    const automations = rules.map((row) => {
      const mapped = mapRule(row, runs);
      mapped.runCount = countMap.get(row.id) ?? mapped.runCount;
      return mapped;
    });
    return { automations, runs };
  });

const ACTION_KEYS = ["notify_owner", "notify_leadership", "create_task", "set_client_status", "issue_followup", "issue_welcome_pack", "draft_followup"] as const;

export const saveAutomation = createServerFn({ method: "POST" })
  .validator((data: {
    name: string;
    description?: string;
    trigger: string;
    stage?: string;
    allDone?: boolean;
    percentAtLeast?: number;
    actions: string[];
    taskTitle?: string;
    noteBody?: string;
  }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canAutomate(me.role)) throw new Error("Forbidden");
    const name = data.name.trim();
    if (!name) throw new Error("Name the workflow");
    const trigger = asTrigger(data.trigger);
    const picked = data.actions.filter((a) => (ACTION_KEYS as readonly string[]).includes(a));
    if (!picked.length) throw new Error("Choose at least one action");
    const dup = await sql`select id from automations where org_id = ${org.id} and lower(name) = ${name.toLowerCase()} limit 1`;
    if (dup[0]) throw new Error("A workflow with that name already exists");
    const condition: AutoCondition = {};
    if (trigger === "lead.stage") {
      const stage = data.stage?.trim();
      if (!stage) throw new Error("Choose the stage");
      condition.stage = stage;
    }
    if (trigger === "client.progress") {
      if (data.allDone) condition.allDone = true;
      else {
        const pct = Math.max(1, Math.min(100, Math.round(data.percentAtLeast ?? 80)));
        condition.percentAtLeast = pct;
      }
    }
    const actions: AutoAction[] = picked.map((key) => {
      if (key === "notify_owner") return { type: "notify_owner", skipActor: trigger === "sales.logged" || trigger === "file.uploaded", title: name, body: "{subject}. {detail}" };
      if (key === "notify_leadership") return { type: "notify_leadership", title: name, body: "{subject}" };
      if (key === "create_task") return { type: "create_task", title: data.taskTitle?.trim() || `Follow up — {subject}` };
      if (key === "set_client_status") return { type: "set_client_status", status: "complete" };
      if (key === "issue_followup") return { type: "issue_followup", subject: `Note — {subject}`, body: data.noteBody?.trim() || "Issued by a Lance workflow for {subject}." };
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

export const setAutomationEnabled = createServerFn({ method: "POST" })
  .validator((data: { id: string; enabled: boolean }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canAutomate(me.role)) throw new Error("Forbidden");
    const row = await sql`select id from automations where id = ${data.id} and org_id = ${org.id}`;
    if (!row[0]) throw new Error("Not found");
    await sql`update automations set enabled = ${data.enabled}, updated_at = now() where id = ${data.id}`;
    return { ok: true };
  });

export const deleteAutomation = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canAutomate(me.role)) throw new Error("Forbidden");
    const row = await sql`select builtin from automations where id = ${id} and org_id = ${org.id}`;
    if (!row[0]) throw new Error("Not found");
    if (row[0].builtin) throw new Error("Built-in workflows can be paused, not removed.");
    await sql`delete from automations where id = ${id}`;
    return { ok: true };
  });
