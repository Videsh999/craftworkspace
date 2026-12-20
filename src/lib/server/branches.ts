import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import { hasPerm } from "@/lib/permissions";
import type { Role } from "@/lib/types";
import { nid } from "@/lib/utils";
import { ensureActor, writeAudit } from "./actor";

function canManage(role: Role) {
  return hasPerm(role, "employee.update");
}

async function branchInOrg(sql: Sql, orgId: string, id: string) {
  const rows = await sql`select * from branches where id = ${id} and org_id = ${orgId}`;
  return rows[0] ?? null;
}

export const listBranches = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, org } = await ensureActor(context.userId);
    const rows = await sql<{
      id: string;
      name: string;
      code: string;
      address: string;
      phone: string;
      email: string;
      status: string;
      manager_id: string | null;
      manager_name: string | null;
      people: number;
      present: number;
      leave_pending: number;
    }>`
      select b.id, b.name, b.code, b.address, b.phone, b.email, b.status, b.manager_id,
        m.display_name as manager_name,
        (select count(*)::int from profiles p where p.branch_id = b.id and p.status != 'disabled') as people,
        (select count(distinct a.profile_id)::int from attendance a
          join profiles p on p.id = a.profile_id
          where p.branch_id = b.id and a.clock_out is null) as present,
        (select count(*)::int from leave_requests l
          join profiles p on p.id = l.profile_id
          where p.branch_id = b.id and l.status = 'pending') as leave_pending
      from branches b
      left join profiles m on m.id = b.manager_id
      where b.org_id = ${org.id}
      order by b.name`;
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      address: row.address ?? "",
      phone: row.phone ?? "",
      email: row.email ?? "",
      status: row.status,
      managerId: row.manager_id,
      managerName: row.manager_name,
      people: Number(row.people ?? 0),
      present: Number(row.present ?? 0),
      leavePending: Number(row.leave_pending ?? 0),
    }));
  });

export const saveBranch = createServerFn({ method: "POST" })
  .validator((data: {
    id?: string;
    name: string;
    code: string;
    address?: string;
    phone?: string;
    email?: string;
    status?: string;
    managerId?: string | null;
  }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canManage(me.role)) throw new Error("You cannot change branches.");
    const name = data.name.trim();
    const code = data.code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12);
    if (!name || !code) throw new Error("A branch needs a name and a code.");
    const status = data.status === "inactive" ? "inactive" : "active";
    if (data.managerId) {
      const manager = await sql`select id from profiles where id = ${data.managerId} and org_id = ${org.id} and status = ${"active"}`;
      if (!manager[0]) throw new Error("That manager is not in this business.");
    }
    const duplicate = await sql`select id from branches where org_id = ${org.id} and code = ${code} and id != ${data.id ?? ""}`;
    if (duplicate[0]) throw new Error("That branch code is already used.");
    if (data.id) {
      const current = await branchInOrg(sql, org.id, data.id);
      if (!current) throw new Error("That branch is not in this business.");
      await sql`update branches set
        name = ${name}, code = ${code}, address = ${data.address?.trim() ?? ""},
        phone = ${data.phone?.trim() ?? ""}, email = ${data.email?.trim() ?? ""},
        status = ${status}, manager_id = ${data.managerId || null}
        where id = ${data.id}`;
      await writeAudit(sql, org.id, me.id, "branch.updated", "branch", data.id, `Updated ${name}`);
      return { id: data.id };
    }
    const id = nid("br");
    await sql`insert into branches (id, org_id, name, code, address, phone, email, status, manager_id)
      values (${id}, ${org.id}, ${name}, ${code}, ${data.address?.trim() ?? ""}, ${data.phone?.trim() ?? ""}, ${data.email?.trim() ?? ""}, ${status}, ${data.managerId || null})`;
    await writeAudit(sql, org.id, me.id, "branch.created", "branch", id, `Opened ${name}`);
    return { id };
  });

export const getBranch = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
    const { sql, org } = await ensureActor(context.userId);
    const branch = await branchInOrg(sql, org.id, id);
    if (!branch) return null;
    const people = await sql<{
      id: string;
      display_name: string;
      title: string;
      role: string;
      status: string;
      employee_code: string | null;
      clock_in: unknown;
    }>`
      select p.id, p.display_name, p.title, p.role, p.status, p.employee_code, a.clock_in
      from profiles p
      left join attendance a on a.profile_id = p.id and a.clock_out is null
      where p.branch_id = ${id} and p.org_id = ${org.id}
      order by p.display_name`;
    const leave = await sql<{ id: string; display_name: string; kind: string; starts_on: string; ends_on: string; status: string }>`
      select l.id, p.display_name, l.kind, l.starts_on::text as starts_on, l.ends_on::text as ends_on, l.status
      from leave_requests l
      join profiles p on p.id = l.profile_id
      where p.branch_id = ${id} and l.org_id = ${org.id}
      order by l.starts_on desc
      limit 40`;
    const transfers = await sql<{
      id: string;
      display_name: string;
      from_name: string | null;
      to_name: string;
      transferred_on: string;
      authorizer: string | null;
      note: string;
    }>`
      select t.id, p.display_name, fb.name as from_name, tb.name as to_name,
        t.transferred_on::text as transferred_on, a.display_name as authorizer, t.note
      from branch_transfers t
      join profiles p on p.id = t.profile_id
      join branches tb on tb.id = t.to_branch_id
      left join branches fb on fb.id = t.from_branch_id
      left join profiles a on a.id = t.authorized_by
      where t.org_id = ${org.id} and (t.from_branch_id = ${id} or t.to_branch_id = ${id})
      order by t.transferred_on desc, t.created_at desc
      limit 30`;
    return {
      id: String(branch.id),
      name: String(branch.name),
      code: String(branch.code),
      address: String(branch.address ?? ""),
      phone: String(branch.phone ?? ""),
      email: String(branch.email ?? ""),
      status: String(branch.status),
      managerId: branch.manager_id ? String(branch.manager_id) : null,
      people: people.map((person) => ({
        id: person.id,
        name: person.display_name,
        title: person.title,
        role: person.role,
        status: person.status,
        code: person.employee_code,
        onShift: Boolean(person.clock_in),
      })),
      leave: leave.map((row) => ({
        id: row.id,
        name: row.display_name,
        kind: row.kind,
        startsOn: String(row.starts_on).slice(0, 10),
        endsOn: String(row.ends_on).slice(0, 10),
        status: row.status,
      })),
      transfers: transfers.map((row) => ({
        id: row.id,
        name: row.display_name,
        from: row.from_name,
        to: row.to_name,
        on: String(row.transferred_on).slice(0, 10),
        by: row.authorizer,
        note: row.note,
      })),
    };
  });

export const transferEmployee = createServerFn({ method: "POST" })
  .validator((data: { profileId: string; branchId: string; note?: string; on?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canManage(me.role)) throw new Error("You cannot transfer people.");
    const person = await sql`select id, display_name, branch_id from profiles where id = ${data.profileId} and org_id = ${org.id}`;
    if (!person[0]) throw new Error("That person is not in this business.");
    const next = await branchInOrg(sql, org.id, data.branchId);
    if (!next) throw new Error("That branch is not in this business.");
    if (String(next.status) !== "active") throw new Error("That branch is not active.");
    if (String(person[0].branch_id ?? "") === data.branchId) throw new Error("They are already at that branch.");
    const on = (data.on ?? new Date().toISOString().slice(0, 10)).slice(0, 10);
    await sql`update profiles set branch_id = ${data.branchId} where id = ${data.profileId} and org_id = ${org.id}`;
    const id = nid("bt");
    await sql`insert into branch_transfers (id, org_id, profile_id, from_branch_id, to_branch_id, transferred_on, authorized_by, note)
      values (${id}, ${org.id}, ${data.profileId}, ${person[0].branch_id ?? null}, ${data.branchId}, ${on}, ${me.id}, ${data.note?.trim() ?? ""})`;
    await writeAudit(sql, org.id, me.id, "branch.transfer", "profile", data.profileId, `${person[0].display_name} moved to ${next.name}`);
    return { id };
  });

const ALLOWANCE: Record<string, number> = {
  casual: 12,
  sick: 8,
  vacation: 10,
  bereavement: 3,
  marriage: 5,
  parental: 10,
  birthday: 1,
  unpaid: 0,
};

function dayCount(starts: string, ends: string) {
  const a = new Date(`${starts.slice(0, 10)}T00:00:00Z`).getTime();
  const b = new Date(`${ends.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 0;
  return Math.round((b - a) / 86400000) + 1;
}

export const getPersonRecord = createServerFn({ method: "GET" })
  .validator((profileId: string) => profileId)
  .middleware([authMiddleware])
  .handler(async ({ context, data: profileId }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const person = await sql`select id, display_name, branch_id from profiles where id = ${profileId} and org_id = ${org.id}`;
    if (!person[0]) return null;
    const branch = person[0].branch_id
      ? await sql`select id, name, code from branches where id = ${String(person[0].branch_id)} and org_id = ${org.id}`
      : [];
    const punches = await sql<{ clock_in: unknown; clock_out: unknown; note: string }>`
      select clock_in, clock_out, note from attendance
      where profile_id = ${profileId} and org_id = ${org.id}
        and clock_in >= date_trunc('month', now())
      order by clock_in desc`;
    let minutes = 0;
    let overtime = 0;
    const attendance = punches.map((row) => {
      const start = new Date(String(row.clock_in)).getTime();
      const end = row.clock_out ? new Date(String(row.clock_out)).getTime() : Date.now();
      const span = Math.max(0, Math.round((end - start) / 60000));
      const extra = Math.max(0, span - 480);
      minutes += span;
      overtime += extra;
      return {
        inAt: new Date(String(row.clock_in)).toISOString(),
        outAt: row.clock_out ? new Date(String(row.clock_out)).toISOString() : null,
        minutes: span,
        overtime: extra,
        note: row.note ?? "",
      };
    });
    const leaveRows = await sql<{ kind: string; starts_on: string; ends_on: string; status: string; reason: string }>`
      select kind, starts_on::text as starts_on, ends_on::text as ends_on, status, reason
      from leave_requests
      where profile_id = ${profileId} and org_id = ${org.id}
      order by starts_on desc
      limit 40`;
    const used: Record<string, number> = {};
    for (const row of leaveRows) {
      if (row.status !== "approved" && row.status !== "pending") continue;
      used[row.kind] = (used[row.kind] ?? 0) + dayCount(row.starts_on, row.ends_on);
    }
    const canSeePay = me.id === profileId || hasPerm(me.role, "finance.manage");
    let pay: {
      monthly: number;
      overtimePay: number;
      entries: { amount: number; note: string; paidOn: string }[];
    } | null = null;
    if (canSeePay) {
      const salary = await sql<{ monthly_pay: number }>`select monthly_pay from pay_profiles where profile_id = ${profileId} and org_id = ${org.id}`;
      const monthly = Number(salary[0]?.monthly_pay ?? 0);
      const hourly = monthly > 0 ? monthly / 26 / 8 : 0;
      const entries = await sql<{ amount: number; note: string; paid_on: string }>`
        select amount, note, paid_on::text as paid_on from pay_entries
        where profile_id = ${profileId} and org_id = ${org.id}
        order by paid_on desc limit 24`;
      pay = {
        monthly,
        overtimePay: Math.round((overtime / 60) * hourly * 2),
        entries: entries.map((row) => ({
          amount: Number(row.amount),
          note: row.note ?? "",
          paidOn: String(row.paid_on).slice(0, 10),
        })),
      };
    }
    return {
      branch: branch[0] ? { id: String(branch[0].id), name: String(branch[0].name), code: String(branch[0].code) } : null,
      attendance,
      summary: { minutes, overtime, days: attendance.length },
      leave: {
        balances: Object.entries(ALLOWANCE).map(([kind, total]) => ({
          kind,
          total,
          used: used[kind] ?? 0,
          left: kind === "unpaid" ? null : Math.max(0, total - (used[kind] ?? 0)),
        })),
        requests: leaveRows.map((row) => ({
          kind: row.kind,
          startsOn: String(row.starts_on).slice(0, 10),
          endsOn: String(row.ends_on).slice(0, 10),
          status: row.status,
          reason: row.reason ?? "",
        })),
      },
      pay,
    };
  });

export const getOrgChart = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, org } = await ensureActor(context.userId);
    const people = await sql<{
      id: string;
      display_name: string;
      title: string;
      role: string;
      manager_id: string | null;
      department_id: string | null;
      department_name: string | null;
      branch_name: string | null;
    }>`
      select p.id, p.display_name, p.title, p.role, p.manager_id, p.department_id,
        d.name as department_name, b.name as branch_name
      from profiles p
      left join departments d on d.id = p.department_id
      left join branches b on b.id = p.branch_id
      where p.org_id = ${org.id} and p.status != ${"disabled"}
      order by p.display_name`;
    return people.map((person) => ({
      id: person.id,
      name: person.display_name,
      title: person.title,
      role: person.role,
      managerId: person.manager_id,
      departmentId: person.department_id,
      department: person.department_name,
      branch: person.branch_name,
    }));
  });

export const setReportingManager = createServerFn({ method: "POST" })
  .validator((data: { profileId: string; managerId: string | null }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canManage(me.role)) throw new Error("You cannot change reporting lines.");
    if (data.managerId === data.profileId) throw new Error("A person cannot report to themselves.");
    const person = await sql`select id, display_name, manager_id from profiles where id = ${data.profileId} and org_id = ${org.id}`;
    if (!person[0]) throw new Error("That person is not in this business.");
    if (data.managerId) {
      const manager = await sql`select id, manager_id from profiles where id = ${data.managerId} and org_id = ${org.id} and status = ${"active"}`;
      if (!manager[0]) throw new Error("That manager is not in this business.");
      let cursor: string | null = data.managerId;
      const seen = new Set<string>();
      while (cursor) {
        if (cursor === data.profileId) throw new Error("That would make a reporting loop.");
        if (seen.has(cursor)) break;
        seen.add(cursor);
        const currentId: string = cursor;
        const above = await sql`select manager_id from profiles where id = ${currentId} and org_id = ${org.id}`;
        const parent = above[0]?.manager_id;
        cursor = parent ? String(parent) : null;
      }
    }
    await sql`update profiles set manager_id = ${data.managerId} where id = ${data.profileId} and org_id = ${org.id}`;
    await writeAudit(
      sql,
      org.id,
      me.id,
      "profile.manager",
      "profile",
      data.profileId,
      `${person[0].display_name} now reports to ${data.managerId ? "a manager" : "nobody"}`,
    );
    return { ok: true as const };
  });
