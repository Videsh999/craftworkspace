import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import { hasPerm } from "@/lib/permissions";
import { BUSINESS_TYPES, type BusinessType, type Role } from "@/lib/types";
import { nid } from "@/lib/utils";
import { ensureActor } from "./actor";
import { isOwnerEmail } from "./owner";
import { withBypass } from "@/lib/tenant";

function asType(value: string): BusinessType {
  return (BUSINESS_TYPES as readonly string[]).includes(value) ? (value as BusinessType) : "software";
}

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return base || "business";
}

async function visibleIds(sql: Sql, orgId: string, meId: string, role: Role): Promise<string[] | null> {
  if (role === "ceo" || role === "founder" || hasPerm(role, "finance.view")) return null;
  if (role === "manager" || role === "team_lead" || role === "executive_assistant") {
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
    return [meId, ...rows.map((r) => r.profile_id).filter((id) => id !== meId)];
  }
  return [meId];
}

const DAY_MINUTES = 8 * 60;
const PAY_DAYS = 26;
const OT_MULTIPLIER = 2;

function splitOvertime(days: { minutes: number }[]) {
  let regularMinutes = 0;
  let overtimeMinutes = 0;
  for (const day of days) {
    const minutes = Math.max(0, Math.round(Number(day.minutes) || 0));
    const extra = Math.max(0, minutes - DAY_MINUTES);
    overtimeMinutes += extra;
    regularMinutes += minutes - extra;
  }
  return { regularMinutes, overtimeMinutes };
}

function overtimeAmount(monthlyPay: number, overtimeMinutes: number) {
  if (monthlyPay <= 0 || overtimeMinutes <= 0) return 0;
  const hourly = monthlyPay / PAY_DAYS / (DAY_MINUTES / 60);
  return Math.round((overtimeMinutes / 60) * hourly * OT_MULTIPLIER);
}

async function monthDaysByPerson(sql: Sql, orgId: string) {
  const rows = await sql<{ profile_id: string; minutes: number }>`
    select profile_id,
      coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as minutes
    from attendance
    where org_id = ${orgId} and clock_in >= date_trunc('month', now())
    group by profile_id, to_char(clock_in, 'YYYY-MM-DD')`;
  const byPerson = new Map<string, { minutes: number }[]>();
  for (const row of rows) {
    const id = String(row.profile_id);
    const days = byPerson.get(id) ?? [];
    days.push({ minutes: Number(row.minutes) });
    byPerson.set(id, days);
  }
  return byPerson;
}

export const listBusinesses = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me } = await ensureActor(context.userId);
    if (!isOwnerEmail(me.email)) throw new Error("Only the super admin can open the platform.");
    const rows = await withBypass(() => {
      return sql<{
      id: string;
      name: string;
      slug: string;
      business_type: string;
      city: string;
      created_at: unknown;
      people: number;
      owner_name: string | null;
      owner_email: string | null;
    }>`
      select o.id, o.name, o.slug, o.business_type, o.city, o.created_at,
        (select count(*)::int from profiles p where p.org_id = o.id) as people,
        (select p.display_name from profiles p where p.org_id = o.id and p.role = ${"ceo"} order by p.created_at limit 1) as owner_name,
        (select p.email from profiles p where p.org_id = o.id and p.role = ${"ceo"} order by p.created_at limit 1) as owner_email
      from organizations o
      order by o.created_at`;
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      businessType: asType(r.business_type),
      city: r.city ?? "",
      people: Number(r.people ?? 0),
      ownerName: r.owner_name ?? "",
      ownerEmail: r.owner_email ?? "",
      createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
    }));
  });

export const createBusiness = createServerFn({ method: "POST" })
  .validator((data: { name: string; businessType: string; city?: string; ownerName?: string; ownerEmail?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me } = await ensureActor(context.userId);
    if (!isOwnerEmail(me.email)) throw new Error("Only the super admin can open a new portal.");
    return withBypass(async () => {
    const name = data.name.trim();
    const ownerName = data.ownerName?.trim() ?? "";
    const ownerEmail = data.ownerEmail?.trim().toLowerCase() ?? "";
    const city = data.city?.trim() ?? "";
    if (!name) throw new Error("Name the business.");
    const kind = asType(data.businessType);
    let slug = slugify(name);
    for (let n = 2; (await sql`select id from organizations where slug = ${slug} limit 1`)[0]; n += 1) {
      slug = `${slugify(name)}-${n}`;
    }
    const orgId = nid("org");
    await sql`insert into organizations (id, name, slug, business_type, city) values (${orgId}, ${name}, ${slug}, ${kind}, ${city})`;
    const ownEmail = ownerEmail && ownerEmail !== (me.email ?? "").toLowerCase();
    if (ownEmail) {
      if (!ownerName || !ownerEmail.includes("@")) throw new Error("The owner needs a name and an email.");
      const taken = await sql`select id from profiles where lower(coalesce(email, '')) = ${ownerEmail} or lower(coalesce(work_email, '')) = ${ownerEmail} limit 1`;
      if (taken[0]) throw new Error("That email already belongs to someone. Leave the email empty to keep this business on your account.");
      const profileId = nid("prf");
      const code = `TX-${String(Date.now()).slice(-4)}`;
      await sql`insert into profiles (
        id, org_id, email, work_email, display_name, title, role, avatar_key, employee_code, status, location
      ) values (
        ${profileId}, ${orgId}, ${ownerEmail}, ${ownerEmail}, ${ownerName}, ${"Owner"}, ${"ceo"}, ${"mist"},
        ${code}, ${"invited"}, ${city}
      )`;
    }
    const desks =
      kind === "restaurant"
        ? [
            ["Floor", "Captains, tables and the bill book."],
            ["Kitchen", "The pass and the line."],
          ]
        : kind === "salon"
          ? [
              ["Front desk", "Bookings and the chair book."],
              ["Stylists", "Services on the floor."],
            ]
          : [
              ["Delivery", "The work this business ships."],
              ["Office", "People, pay and the day."],
            ];
    for (const [desk, about] of desks) {
      await sql`insert into departments (id, org_id, name, description) values (${nid("dep")}, ${orgId}, ${desk}, ${about})`;
    }
    await sql`insert into branches (id, org_id, name, code, address, status)
      values (${"br_main_" + orgId}, ${orgId}, ${"Main"}, ${"MAIN"}, ${city}, ${"active"})`;
    return { id: orgId, slug };
    });
  });

export const getBusinessDesk = createServerFn({ method: "GET" })
  .validator((orgId: string) => orgId)
  .middleware([authMiddleware])
  .handler(async ({ context, data: orgId }) => {
    const { sql, me } = await ensureActor(context.userId);
    if (!isOwnerEmail(me.email)) throw new Error("Only the super admin can open a portal.");
    return withBypass(async () => {
    const orgRows = await sql`select * from organizations where id = ${orgId} limit 1`;
    if (!orgRows[0]) throw new Error("That business is not here.");
    const people = await sql<{
      id: string;
      display_name: string;
      title: string;
      role: string;
      status: string;
      email: string | null;
    }>`select id, display_name, title, role, status, email from profiles where org_id = ${orgId} order by display_name`;
    const onShift = await sql<{ display_name: string; clock_in: unknown }>`
      select p.display_name, a.clock_in from attendance a
      join profiles p on p.id = a.profile_id
      where a.org_id = ${orgId} and a.clock_out is null
      order by a.clock_in`;
    const payroll = await sql<{ payroll: number }>`select coalesce(sum(monthly_pay), 0)::int as payroll from pay_profiles where org_id = ${orgId}`;
    const paid = await sql<{ paid: number }>`
      select coalesce(sum(amount), 0)::int as paid from pay_entries
      where org_id = ${orgId} and paid_on >= date_trunc('month', now())::date`;
    const floor = await sql<{ total: number }>`
      select coalesce(sum(amount), 0)::int as total from floor_sales
      where org_id = ${orgId} and sold_at >= date_trunc('day', now())`;
    const byPerson = await monthDaysByPerson(sql, orgId);
    const salaries = await sql<{ profile_id: string; monthly_pay: number }>`
      select profile_id, monthly_pay from pay_profiles where org_id = ${orgId}`;
    let overtimePay = 0;
    for (const salary of salaries) {
      const split = splitOvertime(byPerson.get(String(salary.profile_id)) ?? []);
      overtimePay += overtimeAmount(Number(salary.monthly_pay), split.overtimeMinutes);
    }
    const monthly = Number(payroll[0]?.payroll ?? 0);
    const paidNow = Number(paid[0]?.paid ?? 0);
    return {
      id: String(orgRows[0].id),
      name: String(orgRows[0].name),
      businessType: asType(String(orgRows[0].business_type ?? "software")),
      city: String(orgRows[0].city ?? ""),
      people: people.map((p) => ({
        id: p.id,
        name: p.display_name,
        title: p.title,
        role: p.role,
        status: p.status,
        email: p.email ?? "",
      })),
      onShift: onShift.map((row) => ({
        name: row.display_name,
        since: new Date(String(row.clock_in)).toISOString(),
      })),
      monthlyPay: monthly,
      paidThisMonth: paidNow,
      remaining: monthly + overtimePay - paidNow,
      floorToday: Number(floor[0]?.total ?? 0),
    };
    });
  });

export const getMyDesk = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const open = await sql<{ id: string; clock_in: unknown }>`
      select id, clock_in from attendance where profile_id = ${me.id} and clock_out is null order by clock_in desc limit 1`;
    const minutes = await sql<{ m: number }>`
      select coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as m
      from attendance
      where profile_id = ${me.id} and clock_in >= date_trunc('month', now())`;
    const pay = await sql<{ monthly_pay: number }>`select monthly_pay from pay_profiles where profile_id = ${me.id}`;
    const paid = await sql<{ s: number }>`
      select coalesce(sum(amount), 0)::int as s from pay_entries
      where profile_id = ${me.id} and paid_on >= date_trunc('month', now())::date`;
    const work = await sql<{ done: number; total: number }>`
      select count(*) filter (where status = ${"completed"})::int as done, count(*)::int as total
      from tasks
      where org_id = ${org.id} and assignee_id = ${me.id} and parent_id is null
        and created_at >= date_trunc('month', now())`;
    const days = await sql<{ day: string; minutes: number }>`
      select to_char(clock_in, 'YYYY-MM-DD') as day,
        coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as minutes
      from attendance
      where profile_id = ${me.id} and clock_in >= now() - interval '6 days'
      group by 1
      order by 1`;
    const monthDays = await sql<{ minutes: number }>`
      select coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as minutes
      from attendance
      where profile_id = ${me.id} and clock_in >= date_trunc('month', now())
      group by to_char(clock_in, 'YYYY-MM-DD')`;
    const monthly = Number(pay[0]?.monthly_pay ?? 0);
    const paidNow = Number(paid[0]?.s ?? 0);
    const total = Number(work[0]?.total ?? 0);
    const done = Number(work[0]?.done ?? 0);
    const monthMinutes = Number(minutes[0]?.m ?? 0);
    const split = splitOvertime(monthDays);
    const extraPay = overtimeAmount(monthly, split.overtimeMinutes);
    return {
      businessType: org.businessType,
      role: me.role,
      clockedIn: Boolean(open[0]),
      clockInAt: open[0] ? new Date(String(open[0].clock_in)).toISOString() : null,
      monthMinutes,
      regularMinutes: split.regularMinutes,
      overtimeMinutes: split.overtimeMinutes,
      overtimePay: extraPay,
      monthlyPay: monthly,
      paidThisMonth: paidNow,
      remaining: monthly + extraPay - paidNow,
      performance: total === 0 ? null : Math.round((done / total) * 100),
      completed: done,
      assigned: total,
      week: days.map((d) => ({ day: d.day, minutes: Number(d.minutes) })),
    };
  });

export const clockIn = createServerFn({ method: "POST" })
  .validator((data: { note?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const open = await sql`select id from attendance where profile_id = ${me.id} and clock_out is null limit 1`;
    if (open[0]) throw new Error("You are already clocked in.");
    await sql`insert into attendance (id, org_id, profile_id, note) values (${nid("att")}, ${org.id}, ${me.id}, ${data.note?.trim() ?? ""})`;
    return { ok: true as const };
  });

export const clockOut = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me } = await ensureActor(context.userId);
    const open = await sql<{ id: string }>`select id from attendance where profile_id = ${me.id} and clock_out is null order by clock_in desc limit 1`;
    if (!open[0]) throw new Error("You are not clocked in.");
    await sql`update attendance set clock_out = now() where id = ${open[0].id}`;
    return { ok: true as const };
  });

export const listAttendance = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const ids = await visibleIds(sql, org.id, me.id, me.role);
    const rows = await sql`
      select a.*, p.display_name
      from attendance a
      join profiles p on p.id = a.profile_id
      where a.org_id = ${org.id}
      order by a.clock_in desc
      limit 200`;
    const allowed = ids ? new Set(ids) : null;
    return rows
      .filter((r) => !allowed || allowed.has(String(r.profile_id)))
      .slice(0, 80)
      .map((r) => ({
      id: String(r.id),
      name: String(r.display_name),
      profileId: String(r.profile_id),
      clockIn: new Date(String(r.clock_in)).toISOString(),
      clockOut: r.clock_out ? new Date(String(r.clock_out)).toISOString() : null,
      note: String(r.note ?? ""),
      mine: String(r.profile_id) === me.id,
    }));
  });

export const listOvertime = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const ids = await visibleIds(sql, org.id, me.id, me.role);
    const allowed = ids ? new Set(ids) : null;
    const everyone = await sql<{ id: string; display_name: string; title: string }>`
      select id, display_name, title from profiles where org_id = ${org.id} and status != ${"disabled"} order by display_name`;
    const people = everyone.filter((person) => !allowed || allowed.has(String(person.id)));
    const dayMap = await monthDaysByPerson(sql, org.id);
    const salaryRows = await sql<{ profile_id: string; monthly_pay: number }>`
      select profile_id, monthly_pay from pay_profiles where org_id = ${org.id}`;
    const salaryMap = new Map(salaryRows.map((row) => [String(row.profile_id), Number(row.monthly_pay)]));
    const roster = people.map((person) => {
      const id = String(person.id);
      const split = splitOvertime(dayMap.get(id) ?? []);
      const monthlyPay = salaryMap.get(id) ?? 0;
      return {
        id,
        name: person.display_name,
        title: person.title,
        monthlyPay,
        regularMinutes: split.regularMinutes,
        overtimeMinutes: split.overtimeMinutes,
        overtimePay: overtimeAmount(monthlyPay, split.overtimeMinutes),
        mine: id === me.id,
      };
    });
    return {
      people: roster,
      totals: {
        people: roster.length,
        regularMinutes: roster.reduce((sum, person) => sum + person.regularMinutes, 0),
        overtimeMinutes: roster.reduce((sum, person) => sum + person.overtimeMinutes, 0),
        overtimePay: roster.reduce((sum, person) => sum + person.overtimePay, 0),
      },
    };
  });

export const calculateOvertime = createServerFn({ method: "POST" })
  .validator((data: { profileIds: string[] }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const wanted = [...new Set((data.profileIds ?? []).map((id) => id.trim()).filter(Boolean))];
    if (wanted.length < 2) throw new Error("Choose at least two people.");
    const ids = await visibleIds(sql, org.id, me.id, me.role);
    const allowed = ids ? new Set(ids) : null;
    if (wanted.some((id) => allowed && !allowed.has(id))) throw new Error("One of those people is outside your view.");
    const everyone = await sql<{ id: string; display_name: string; title: string }>`
      select id, display_name, title from profiles where org_id = ${org.id} and status != ${"disabled"}`;
    const known = new Set(everyone.map((person) => String(person.id)));
    if (wanted.some((id) => !known.has(id))) throw new Error("One of those people is not in this business.");
    const dayMap = await monthDaysByPerson(sql, org.id);
    const salaryRows = await sql<{ profile_id: string; monthly_pay: number }>`
      select profile_id, monthly_pay from pay_profiles where org_id = ${org.id}`;
    const salaryMap = new Map(salaryRows.map((row) => [String(row.profile_id), Number(row.monthly_pay)]));
    const people = everyone.filter((person) => wanted.includes(String(person.id)));
    const roster = people
      .map((person) => {
        const id = String(person.id);
        const split = splitOvertime(dayMap.get(id) ?? []);
        const monthlyPay = salaryMap.get(id) ?? 0;
        return {
          id,
          name: person.display_name,
          title: person.title,
          monthlyPay,
          regularMinutes: split.regularMinutes,
          overtimeMinutes: split.overtimeMinutes,
          overtimePay: overtimeAmount(monthlyPay, split.overtimeMinutes),
        };
      })
      .sort((a, b) => b.overtimeMinutes - a.overtimeMinutes || a.name.localeCompare(b.name));
    return {
      people: roster,
      totals: {
        people: roster.length,
        regularMinutes: roster.reduce((sum, person) => sum + person.regularMinutes, 0),
        overtimeMinutes: roster.reduce((sum, person) => sum + person.overtimeMinutes, 0),
        overtimePay: roster.reduce((sum, person) => sum + person.overtimePay, 0),
      },
    };
  });

export const listPay = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const ids = await visibleIds(sql, org.id, me.id, me.role);
    const allowed = ids ? new Set(ids) : null;
    const everyone = await sql`select id, display_name, title, role from profiles where org_id = ${org.id} and status != ${"disabled"} order by display_name`;
    const people = everyone.filter((person) => !allowed || allowed.has(String(person.id)));
    const dayMap = await monthDaysByPerson(sql, org.id);
    const salaryRows = await sql<{ profile_id: string; monthly_pay: number }>`
      select profile_id, monthly_pay from pay_profiles where org_id = ${org.id}`;
    const salaryMap = new Map(salaryRows.map((row) => [String(row.profile_id), Number(row.monthly_pay)]));
    const paidRows = await sql<{ profile_id: string; s: number }>`
      select profile_id, coalesce(sum(amount), 0)::int as s from pay_entries
      where org_id = ${org.id} and paid_on >= date_trunc('month', now())::date
      group by profile_id`;
    const paidMap = new Map(paidRows.map((row) => [String(row.profile_id), Number(row.s)]));
    const workRows = await sql<{ assignee_id: string; done: number; total: number }>`
      select assignee_id,
        count(*) filter (where status = ${"completed"})::int as done,
        count(*)::int as total
      from tasks
      where org_id = ${org.id} and parent_id is null and created_at >= date_trunc('month', now())
      group by assignee_id`;
    const workMap = new Map(workRows.map((row) => [String(row.assignee_id), { done: Number(row.done), total: Number(row.total) }]));
    const minuteRows = await sql<{ profile_id: string; m: number }>`
      select profile_id,
        coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as m
      from attendance
      where org_id = ${org.id} and clock_in >= date_trunc('month', now())
      group by profile_id`;
    const minuteMap = new Map(minuteRows.map((row) => [String(row.profile_id), Number(row.m)]));
    const weekRows = await sql<{ profile_id: string; day: string; minutes: number }>`
      select profile_id, to_char(clock_in, 'YYYY-MM-DD') as day,
        coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as minutes
      from attendance
      where org_id = ${org.id} and clock_in >= now() - interval '6 days'
      group by profile_id, 2
      order by 2`;
    const weekMap = new Map<string, { day: string; minutes: number }[]>();
    for (const row of weekRows) {
      const id = String(row.profile_id);
      const list = weekMap.get(id) ?? [];
      list.push({ day: String(row.day).slice(5), minutes: Number(row.minutes) });
      weekMap.set(id, list);
    }
    const result = people.map((person) => {
      const id = String(person.id);
      const monthly = salaryMap.get(id) ?? 0;
      const paidNow = paidMap.get(id) ?? 0;
      const work = workMap.get(id);
      const total = work?.total ?? 0;
      const done = work?.done ?? 0;
      const split = splitOvertime(dayMap.get(id) ?? []);
      const extraPay = overtimeAmount(monthly, split.overtimeMinutes);
      return {
        id,
        name: String(person.display_name),
        title: String(person.title),
        role: String(person.role),
        monthlyPay: monthly,
        paidThisMonth: paidNow,
        overtimePay: extraPay,
        remaining: monthly + extraPay - paidNow,
        monthMinutes: minuteMap.get(id) ?? 0,
        regularMinutes: split.regularMinutes,
        overtimeMinutes: split.overtimeMinutes,
        performance: total === 0 ? null : Math.round((done / total) * 100),
        completed: done,
        assigned: total,
        week: weekMap.get(id) ?? [],
        mine: id === me.id,
      };
    });
    const entryRows = await sql`
      select e.*, p.display_name from pay_entries e
      join profiles p on p.id = e.profile_id
      where e.org_id = ${org.id}
      order by e.paid_on desc, e.created_at desc limit 80`;
    const entries = entryRows.filter((r) => !allowed || allowed.has(String(r.profile_id))).slice(0, 30);
    return {
      canManage: hasPerm(me.role, "finance.manage"),
      people: result,
      entries: entries.map((r) => ({
        id: String(r.id),
        name: String(r.display_name),
        amount: Number(r.amount),
        note: String(r.note ?? ""),
        paidOn: String(r.paid_on).slice(0, 10),
      })),
    };
  });

export const setSalary = createServerFn({ method: "POST" })
  .validator((data: { profileId: string; monthlyPay: number }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!hasPerm(me.role, "finance.manage")) throw new Error("Only leadership can set pay.");
    const person = await sql`select id from profiles where id = ${data.profileId} and org_id = ${org.id}`;
    if (!person[0]) throw new Error("That person is not in this business.");
    const amount = Math.max(0, Math.round(Number(data.monthlyPay) || 0));
    await sql`
      insert into pay_profiles (profile_id, org_id, monthly_pay) values (${data.profileId}, ${org.id}, ${amount})
      on conflict (profile_id) do update set monthly_pay = ${amount}`;
    return { ok: true as const };
  });

export const recordPay = createServerFn({ method: "POST" })
  .validator((data: { profileId: string; amount: number; note?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!hasPerm(me.role, "finance.manage")) throw new Error("Only leadership can record a payment.");
    const person = await sql`select id from profiles where id = ${data.profileId} and org_id = ${org.id}`;
    if (!person[0]) throw new Error("That person is not in this business.");
    const amount = Math.round(Number(data.amount) || 0);
    if (amount <= 0) throw new Error("Enter the amount you paid.");
    await sql`insert into pay_entries (id, org_id, profile_id, amount, note, created_by) values (
      ${nid("pay")}, ${org.id}, ${data.profileId}, ${amount}, ${data.note?.trim() ?? ""}, ${me.id}
    )`;
    return { ok: true as const };
  });

export const listFloor = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const ids = await visibleIds(sql, org.id, me.id, me.role);
    const allowed = ids ? new Set(ids) : null;
    const rows = (
      await sql`
        select s.*, p.display_name from floor_sales s
        join profiles p on p.id = s.profile_id
        where s.org_id = ${org.id} and s.sold_at >= date_trunc('day', now())
        order by s.sold_at desc limit 200`
    ).filter((r) => !allowed || allowed.has(String(r.profile_id)));
    const byPerson = new Map<string, { name: string; amount: number; count: number }>();
    let total = 0;
    const sales = rows.map((r) => {
      const amount = Number(r.amount);
      total += amount;
      const id = String(r.profile_id);
      const cur = byPerson.get(id) ?? { name: String(r.display_name), amount: 0, count: 0 };
      cur.amount += amount;
      cur.count += 1;
      byPerson.set(id, cur);
      return {
        id: String(r.id),
        name: String(r.display_name),
        label: String(r.label),
        kind: String(r.kind),
        amount,
        soldAt: new Date(String(r.sold_at)).toISOString(),
      };
    });
    return {
      businessType: org.businessType,
      total,
      sales,
      byPerson: [...byPerson.values()].sort((a, b) => b.amount - a.amount),
    };
  });

export const logFloorSale = createServerFn({ method: "POST" })
  .validator((data: { label: string; amount: number; kind?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (org.businessType !== "restaurant" && org.businessType !== "salon") {
      throw new Error("The floor book is for restaurants and salons.");
    }
    const label = data.label.trim();
    const amount = Math.round(Number(data.amount) || 0);
    if (!label) throw new Error("Name the table, guest or service.");
    if (amount < 0) throw new Error("Amount cannot be negative.");
    const kind = data.kind === "service" || data.kind === "order" ? data.kind : "bill";
    await sql`insert into floor_sales (id, org_id, profile_id, label, amount, kind) values (
      ${nid("flr")}, ${org.id}, ${me.id}, ${label}, ${amount}, ${kind}
    )`;
    return { ok: true as const };
  });
