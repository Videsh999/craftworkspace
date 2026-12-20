import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import type { Role } from "@/lib/types";
import { nid } from "@/lib/utils";
import { ensureActor, notify } from "./actor";

const ALLOWANCE = {
  casual: 12,
  sick: 8,
  vacation: 10,
  bereavement: 3,
  marriage: 5,
  parental: 10,
  birthday: 1,
  unpaid: 0,
} as const;
type LeaveKind = keyof typeof ALLOWANCE;

export const LEAVE_LABEL: Record<LeaveKind, string> = {
  casual: "Casual",
  sick: "Sick",
  vacation: "Vacation",
  bereavement: "Bereavement",
  marriage: "Marriage",
  parental: "Parental",
  birthday: "Birthday",
  unpaid: "Unpaid",
};

function asKind(value: string): LeaveKind {
  return value in ALLOWANCE ? (value as LeaveKind) : "casual";
}

function dayCount(start: string, end: string) {
  const a = new Date(`${start}T00:00:00Z`).getTime();
  const b = new Date(`${end}T00:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86_400_000) + 1;
}

function canReview(role: Role) {
  return role === "ceo" || role === "founder" || role === "executive_assistant" || role === "manager" || role === "team_lead";
}

async function teamIds(sql: Sql, orgId: string, meId: string, role: Role): Promise<string[] | null> {
  if (role === "ceo" || role === "founder" || role === "executive_assistant") return null;
  const rows = await sql<{ profile_id: string }>`
    select distinct profile_id from (
      select tm2.profile_id
      from team_members tm
      join team_members tm2 on tm2.team_id = tm.team_id
      join teams t on t.id = tm.team_id
      where tm.profile_id = ${meId} and t.org_id = ${orgId}
      union
      select tm.profile_id
      from teams t
      join team_members tm on tm.team_id = t.id
      where t.lead_id = ${meId} and t.org_id = ${orgId}
    ) people`;
  return [meId, ...rows.map((r) => r.profile_id)];
}

export const getSelfService = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const mine = await sql<{ kind: string; starts_on: string; ends_on: string; status: string }>`
      select kind, starts_on::text as starts_on, ends_on::text as ends_on, status
      from leave_requests
      where profile_id = ${me.id} and status in (${"approved"}, ${"pending"}) and starts_on >= date_trunc('year', now())::date`;
    const used: Record<LeaveKind, number> = {
      casual: 0,
      sick: 0,
      vacation: 0,
      bereavement: 0,
      marriage: 0,
      parental: 0,
      birthday: 0,
      unpaid: 0,
    };
    for (const row of mine) {
      const kind = asKind(row.kind);
      used[kind] += dayCount(String(row.starts_on).slice(0, 10), String(row.ends_on).slice(0, 10));
    }
    const requests = await sql`
      select * from leave_requests where profile_id = ${me.id} order by created_at desc limit 20`;
    const ids = await teamIds(sql, org.id, me.id, me.role);
    const queueRows = canReview(me.role)
      ? await sql`
          select l.*, p.display_name from leave_requests l
          join profiles p on p.id = l.profile_id
          where l.org_id = ${org.id} and l.status = ${"pending"}
          order by l.created_at`
      : [];
    const allowed = ids ? new Set(ids) : null;
    return {
      person: {
        id: me.id,
        name: me.displayName,
        email: me.email,
        title: me.title,
        role: me.role,
        code: me.employeeCode,
        phone: me.phone,
        location: me.location,
        emergencyContact: me.emergencyContact,
        dob: me.dob,
      },
      balance: {
        casual: { allowance: ALLOWANCE.casual, used: used.casual, left: ALLOWANCE.casual - used.casual },
        sick: { allowance: ALLOWANCE.sick, used: used.sick, left: ALLOWANCE.sick - used.sick },
        unpaid: { used: used.unpaid },
      },
      requests: requests.map(mapLeave),
      queue: queueRows
        .filter((row) => String(row.profile_id) !== me.id && (!allowed || allowed.has(String(row.profile_id))))
        .map((row) => ({ ...mapLeave(row), name: String(row.display_name) })),
    };
  });

function mapLeave(row: Record<string, unknown>) {
  const starts = String(row.starts_on).slice(0, 10);
  const ends = String(row.ends_on).slice(0, 10);
  return {
    id: String(row.id),
    kind: asKind(String(row.kind)),
    startsOn: starts,
    endsOn: ends,
    days: dayCount(starts, ends),
    reason: String(row.reason ?? ""),
    status: String(row.status),
  };
}

export const requestLeave = createServerFn({ method: "POST" })
  .validator((data: { kind: string; startsOn: string; endsOn: string; reason?: string; notifyIds?: string[] }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const kind = asKind(data.kind);
    const starts = data.startsOn.slice(0, 10);
    const ends = data.endsOn.slice(0, 10);
    const days = dayCount(starts, ends);
    if (days < 1 || days > 21) throw new Error("Choose a period from 1 to 21 days.");
    if (kind === "birthday") {
      if (!me.dob) throw new Error("Add your birthday on Me before you can take this day.");
      const birthday = `${starts.slice(0, 4)}-${me.dob.slice(5, 10)}`;
      if (days !== 1 || starts !== birthday) throw new Error("The birthday day can only be taken on your birthday.");
    }
    if (kind !== "unpaid") {
      const held = await sql<{ starts_on: string; ends_on: string }>`
        select starts_on::text as starts_on, ends_on::text as ends_on
        from leave_requests
        where profile_id = ${me.id} and kind = ${kind} and status in (${"approved"}, ${"pending"}) and starts_on >= date_trunc('year', now())::date`;
      const used = held.reduce((sum, row) => sum + dayCount(String(row.starts_on).slice(0, 10), String(row.ends_on).slice(0, 10)), 0);
      const left = ALLOWANCE[kind] - used;
      if (used + days > ALLOWANCE[kind]) throw new Error(left <= 0 ? `No ${LEAVE_LABEL[kind].toLowerCase()} days left this year.` : `Only ${left} ${LEAVE_LABEL[kind].toLowerCase()} day${left === 1 ? "" : "s"} left this year.`);
    }
    const id = nid("lv");
    await sql`insert into leave_requests (id, org_id, profile_id, kind, starts_on, ends_on, reason) values (
      ${id}, ${org.id}, ${me.id}, ${kind}, ${starts}, ${ends}, ${data.reason?.trim() ?? ""}
    )`;
    const leads = await sql<{ id: string }>`
      select distinct p.id from profiles p
      where p.org_id = ${org.id} and p.status = ${"active"} and p.id != ${me.id}
        and (p.role in (${"ceo"}, ${"founder"}, ${"executive_assistant"}) or p.id = ${me.managerId ?? ""})`;
    const told = new Set(leads.map((lead) => lead.id));
    for (const lead of leads) {
      await notify(sql, org.id, lead.id, "leave", "Leave requested", `${me.displayName} asked for ${days} ${LEAVE_LABEL[kind].toLowerCase()} day${days === 1 ? "" : "s"}.`, "/leave");
    }
    const extras = [...new Set(data.notifyIds ?? [])].filter((id) => id && id !== me.id && !told.has(id));
    if (extras.length) {
      const people = await sql.query<{ id: string }>(
        `select id from profiles where org_id = $1 and id = any($2::text[])`,
        [org.id, extras],
      );
      for (const person of people) {
        await notify(sql, org.id, person.id, "leave", "A teammate asked for leave", `${me.displayName} asked for ${days} day${days === 1 ? "" : "s"} off.`, "/leave");
      }
    }
    return { id };
  });

export const reviewLeave = createServerFn({ method: "POST" })
  .validator((data: { id: string; status: "approved" | "declined" }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canReview(me.role)) throw new Error("You cannot review leave.");
    if (data.status !== "approved" && data.status !== "declined") throw new Error("Choose approve or decline.");
    const rows = await sql`select * from leave_requests where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0]) throw new Error("That request is not in this business.");
    if (String(rows[0].profile_id) === me.id) throw new Error("Someone else has to review your leave.");
    if (String(rows[0].status) !== "pending") throw new Error("This request was already reviewed.");
    const ids = await teamIds(sql, org.id, me.id, me.role);
    if (ids && !ids.includes(String(rows[0].profile_id))) throw new Error("This request is outside your team.");
    await sql`update leave_requests set status = ${data.status}, reviewed_by = ${me.id}, reviewed_at = now() where id = ${data.id}`;
    await notify(
      sql,
      org.id,
      String(rows[0].profile_id),
      "leave",
      data.status === "approved" ? "Leave approved" : "Leave declined",
      `${me.displayName} ${data.status} your ${rows[0].kind} leave.`,
      "/leave",
    );
    return { ok: true as const };
  });
