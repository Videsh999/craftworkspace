import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Sql } from "@/lib/db";
import type { Role } from "@/lib/types";
import { nid } from "@/lib/utils";
import { ensureActor, notify } from "./actor";
import { LEAVE_LABEL } from "./self";

const FIXED_HOLIDAYS = [
  ["01-01", "New Year's Day"],
  ["01-26", "Republic Day"],
  ["05-01", "Labour Day"],
  ["08-15", "Independence Day"],
  ["10-02", "Gandhi Jayanti"],
  ["12-25", "Christmas"],
] as const;

const CLAIM_CATEGORIES = ["device", "travel", "phone", "meals", "other"] as const;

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
  return [meId, ...rows.map((row) => row.profile_id)];
}

async function ensureHolidays(sql: Sql, orgId: string) {
  const existing = await sql<{ c: number }>`select count(*)::int as c from holidays where org_id = ${orgId}`;
  if (Number(existing[0]?.c ?? 0) > 0) return;
  const year = new Date().getFullYear();
  for (const [monthDay, name] of FIXED_HOLIDAYS) {
    await sql`insert into holidays (id, org_id, name, observed_on) values (
      ${nid("hol")}, ${orgId}, ${name}, ${`${year}-${monthDay}`}
    ) on conflict do nothing`;
  }
}

export const getDay = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    await ensureHolidays(sql, org.id);
    const open = await sql<{ clock_in: unknown }>`
      select clock_in from attendance where profile_id = ${me.id} and clock_out is null order by clock_in desc limit 1`;
    const today = await sql<{ m: number }>`
      select coalesce(sum(extract(epoch from (coalesce(clock_out, now()) - clock_in)) / 60), 0)::int as m
      from attendance where profile_id = ${me.id} and clock_in::date = current_date`;
    const people = await sql<{ id: string; display_name: string; dob: string }>`
      select id, display_name, dob::text as dob from profiles
      where org_id = ${org.id} and status != ${"disabled"} and dob is not null`;
    const now = new Date();
    const upcoming = people
      .map((person) => {
        const parts = String(person.dob).slice(0, 10).split("-");
        const month = Number(parts[1]);
        const day = Number(parts[2]);
        if (!month || !day) return null;
        const next = new Date(now.getFullYear(), month - 1, day);
        if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) next.setFullYear(next.getFullYear() + 1);
        const away = Math.round((next.getTime() - now.getTime()) / 86_400_000);
        if (away > 21) return null;
        return { id: person.id, name: person.display_name, on: next.toISOString().slice(0, 10), away };
      })
      .filter((row): row is { id: string; name: string; on: string; away: number } => Boolean(row))
      .sort((a, b) => a.away - b.away)
      .slice(0, 8);
    const notices = await sql<{ id: string; title: string; body: string }>`
      select id, title, body from announcements where org_id = ${org.id} order by created_at desc limit 3`;
    const holiday = await sql<{ name: string; observed_on: string }>`
      select name, observed_on::text as observed_on from holidays
      where org_id = ${org.id} and observed_on >= current_date
      order by observed_on limit 1`;
    const minePending = await sql<{ c: number }>`
      select (
        (select count(*) from leave_requests where profile_id = ${me.id} and status = 'pending')
        + (select count(*) from wfh_requests where profile_id = ${me.id} and status = 'pending')
        + (select count(*) from expense_claims where profile_id = ${me.id} and status = 'pending')
      )::int as c`;
    return {
      clockedIn: Boolean(open[0]),
      clockInAt: open[0] ? new Date(String(open[0].clock_in)).toISOString() : null,
      todayMinutes: Number(today[0]?.m ?? 0),
      birthdays: upcoming,
      notices: notices.map((row) => ({ id: row.id, title: row.title, body: row.body })),
      nextHoliday: holiday[0] ? { name: holiday[0].name, on: String(holiday[0].observed_on).slice(0, 10) } : null,
      pendingMine: Number(minePending[0]?.c ?? 0),
    };
  });

export const getLeaveBook = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me } = await ensureActor(context.userId);
    const rows = await sql<{ kind: string; starts_on: string; ends_on: string }>`
      select kind, starts_on::text as starts_on, ends_on::text as ends_on
      from leave_requests
      where profile_id = ${me.id} and status in (${"approved"}, ${"pending"}) and starts_on >= date_trunc('year', now())::date`;
    const used: Record<string, number> = {};
    for (const row of rows) {
      used[row.kind] = (used[row.kind] ?? 0) + dayCount(String(row.starts_on).slice(0, 10), String(row.ends_on).slice(0, 10));
    }
    const types = (Object.keys(LEAVE_LABEL) as (keyof typeof LEAVE_LABEL)[]).map((id) => {
      const allowance = id === "unpaid" ? null : id === "casual" ? 12 : id === "sick" ? 8 : id === "vacation" ? 10 : id === "bereavement" ? 3 : id === "marriage" ? 5 : id === "parental" ? 10 : 1;
      const spent = used[id] ?? 0;
      const left = allowance === null ? null : allowance - spent;
      let reason = "";
      if (id === "birthday" && !me.dob) reason = "Add your birthday on Me. This day stays closed until then.";
      else if (left !== null && left <= 0) reason = "Nothing left this year.";
      return {
        id,
        label: LEAVE_LABEL[id],
        allowance,
        used: spent,
        left,
        available: id === "unpaid" || (left !== null && left > 0 && !(id === "birthday" && !me.dob)),
        reason,
      };
    });
    return { types, dob: me.dob };
  });

export const requestAway = createServerFn({ method: "POST" })
  .validator((data: { startsOn: string; endsOn: string; reason: string; notifyIds?: string[] }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const starts = data.startsOn.slice(0, 10);
    const ends = data.endsOn.slice(0, 10);
    const days = dayCount(starts, ends);
    const reason = data.reason.trim();
    if (days < 1 || days > 21) throw new Error("Choose a period from 1 to 21 days.");
    if (!reason) throw new Error("Say why you need to work away.");
    const id = nid("wfh");
    await sql`insert into wfh_requests (id, org_id, profile_id, starts_on, ends_on, reason) values (
      ${id}, ${org.id}, ${me.id}, ${starts}, ${ends}, ${reason}
    )`;
    const leads = await sql<{ id: string }>`
      select id from profiles where org_id = ${org.id} and status = ${"active"} and id != ${me.id}
        and role in (${"ceo"}, ${"founder"}, ${"manager"}, ${"team_lead"})`;
    for (const lead of leads) {
      await notify(sql, org.id, lead.id, "wfh", "Away day requested", `${me.displayName} asked to work away for ${days} day${days === 1 ? "" : "s"}.`, "/wfh");
    }
    return { id };
  });

export const listAway = createServerFn({ method: "GET" })
  .validator((data: { startsOn?: string; endsOn?: string } | undefined) => data ?? {})
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const mine = await sql`select * from wfh_requests where profile_id = ${me.id} order by created_at desc limit 20`;
    const ids = await teamIds(sql, org.id, me.id, me.role);
    const queueRows = canReview(me.role)
      ? await sql`select w.*, p.display_name from wfh_requests w join profiles p on p.id = w.profile_id where w.org_id = ${org.id} and w.status = ${"pending"} order by w.created_at`
      : [];
    const allowed = ids ? new Set(ids) : null;
    let overlap: { name: string }[] = [];
    if (data.startsOn && data.endsOn) {
      const rows = await sql<{ display_name: string }>`
        select p.display_name from wfh_requests w
        join profiles p on p.id = w.profile_id
        where w.org_id = ${org.id} and w.status = ${"approved"} and w.profile_id != ${me.id}
          and w.starts_on <= ${data.endsOn.slice(0, 10)} and w.ends_on >= ${data.startsOn.slice(0, 10)}`;
      overlap = rows.map((row) => ({ name: row.display_name }));
    }
    const mapRow = (row: Record<string, unknown>) => {
      const starts = String(row.starts_on).slice(0, 10);
      const ends = String(row.ends_on).slice(0, 10);
      return { id: String(row.id), startsOn: starts, endsOn: ends, days: dayCount(starts, ends), reason: String(row.reason ?? ""), status: String(row.status) };
    };
    return {
      mine: mine.map(mapRow),
      overlap,
      queue: queueRows
        .filter((row) => String(row.profile_id) !== me.id && (!allowed || allowed.has(String(row.profile_id))))
        .map((row) => ({ ...mapRow(row), name: String(row.display_name) })),
    };
  });

export const reviewAway = createServerFn({ method: "POST" })
  .validator((data: { id: string; status: "approved" | "declined" }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canReview(me.role)) throw new Error("You cannot review away days.");
    const rows = await sql`select * from wfh_requests where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0] || String(rows[0].status) !== "pending") throw new Error("That request is not waiting.");
    if (String(rows[0].profile_id) === me.id) throw new Error("Someone else has to review your request.");
    const ids = await teamIds(sql, org.id, me.id, me.role);
    if (ids && !ids.includes(String(rows[0].profile_id))) throw new Error("This request is outside your team.");
    await sql`update wfh_requests set status = ${data.status}, reviewed_by = ${me.id}, reviewed_at = now() where id = ${data.id}`;
    await notify(sql, org.id, String(rows[0].profile_id), "wfh", data.status === "approved" ? "Away day approved" : "Away day declined", `${me.displayName} ${data.status} your away days.`, "/wfh");
    return { ok: true as const };
  });

export const listClaims = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const mine = await sql`select * from expense_claims where profile_id = ${me.id} order by created_at desc limit 30`;
    const ids = await teamIds(sql, org.id, me.id, me.role);
    const queueRows = canReview(me.role)
      ? await sql`select e.*, p.display_name from expense_claims e join profiles p on p.id = e.profile_id where e.org_id = ${org.id} and e.status = ${"pending"} order by e.created_at`
      : [];
    const allowed = ids ? new Set(ids) : null;
    const mapRow = (row: Record<string, unknown>) => ({
      id: String(row.id),
      category: String(row.category),
      amount: Number(row.amount),
      note: String(row.note ?? ""),
      spentOn: String(row.spent_on).slice(0, 10),
      status: String(row.status),
    });
    return {
      mine: mine.map(mapRow),
      queue: queueRows
        .filter((row) => String(row.profile_id) !== me.id && (!allowed || allowed.has(String(row.profile_id))))
        .map((row) => ({ ...mapRow(row), name: String(row.display_name) })),
    };
  });

export const createClaim = createServerFn({ method: "POST" })
  .validator((data: { category: string; amount: number; note?: string; spentOn: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const category = (CLAIM_CATEGORIES as readonly string[]).includes(data.category) ? data.category : "";
    const amount = Math.round(Number(data.amount) || 0);
    const spentOn = data.spentOn.slice(0, 10);
    if (!category) throw new Error("Choose what the money was for.");
    if (amount < 1 || amount > 200_000) throw new Error("Enter an amount between ₹1 and ₹2,00,000.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(spentOn)) throw new Error("Choose the day you spent it.");
    const id = nid("exp");
    await sql`insert into expense_claims (id, org_id, profile_id, category, amount, note, spent_on) values (
      ${id}, ${org.id}, ${me.id}, ${category}, ${amount}, ${data.note?.trim() ?? ""}, ${spentOn}
    )`;
    const leads = await sql<{ id: string }>`
      select id from profiles where org_id = ${org.id} and status = ${"active"} and id != ${me.id}
        and role in (${"ceo"}, ${"founder"}, ${"manager"})`;
    for (const lead of leads) {
      await notify(sql, org.id, lead.id, "expense", "Claim waiting", `${me.displayName} claimed ₹${amount.toLocaleString("en-IN")}.`, "/expenses");
    }
    return { id };
  });

export const reviewClaim = createServerFn({ method: "POST" })
  .validator((data: { id: string; status: "approved" | "declined" }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (!canReview(me.role)) throw new Error("You cannot review claims.");
    const rows = await sql`select * from expense_claims where id = ${data.id} and org_id = ${org.id}`;
    if (!rows[0] || String(rows[0].status) !== "pending") throw new Error("That claim is not waiting.");
    if (String(rows[0].profile_id) === me.id) throw new Error("Someone else has to review your claim.");
    const ids = await teamIds(sql, org.id, me.id, me.role);
    if (ids && !ids.includes(String(rows[0].profile_id))) throw new Error("This claim is outside your team.");
    await sql`update expense_claims set status = ${data.status}, reviewed_by = ${me.id}, reviewed_at = now() where id = ${data.id}`;
    await notify(sql, org.id, String(rows[0].profile_id), "expense", data.status === "approved" ? "Claim approved" : "Claim declined", `${me.displayName} ${data.status} your claim.`, "/expenses");
    return { ok: true as const };
  });

export const listPayslips = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me } = await ensureActor(context.userId);
    const salary = await sql<{ monthly_pay: number }>`select monthly_pay from pay_profiles where profile_id = ${me.id}`;
    const rows = await sql<{ id: string; amount: number; note: string; paid_on: string }>`
      select id, amount, note, paid_on::text as paid_on from pay_entries
      where profile_id = ${me.id}
      order by paid_on desc limit 36`;
    return {
      name: me.displayName,
      title: me.title,
      monthlyPay: Number(salary[0]?.monthly_pay ?? 0),
      slips: rows.map((row) => ({
        id: row.id,
        amount: Number(row.amount),
        note: row.note ?? "",
        paidOn: String(row.paid_on).slice(0, 10),
      })),
    };
  });

export const listHolidays = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    await ensureHolidays(sql, org.id);
    const rows = await sql<{ id: string; name: string; observed_on: string }>`
      select id, name, observed_on::text as observed_on from holidays where org_id = ${org.id} order by observed_on`;
    return {
      canAdd: me.role === "ceo" || me.role === "founder",
      days: rows.map((row) => ({ id: row.id, name: row.name, on: String(row.observed_on).slice(0, 10) })),
    };
  });

export const addHoliday = createServerFn({ method: "POST" })
  .validator((data: { name: string; on: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    if (me.role !== "ceo" && me.role !== "founder") throw new Error("Only leadership can add a holiday.");
    const name = data.name.trim();
    const on = data.on.slice(0, 10);
    if (!name) throw new Error("Name the holiday.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(on)) throw new Error("Choose a date.");
    await sql`insert into holidays (id, org_id, name, observed_on) values (${nid("hol")}, ${org.id}, ${name}, ${on})`;
    return { ok: true as const };
  });

export const listWall = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const posts = await sql<{
      id: string;
      body: string;
      created_at: string;
      author_id: string;
      author_name: string;
      praise_name: string | null;
    }>`
      select w.id, w.body, w.created_at::text as created_at, w.author_id, a.display_name as author_name, p.display_name as praise_name
      from wall_posts w
      join profiles a on a.id = w.author_id
      left join profiles p on p.id = w.praise_id
      where w.org_id = ${org.id}
      order by w.created_at desc limit 40`;
    const reactions = posts.length
      ? await sql.query<{ post_id: string; profile_id: string }>(
          `select post_id, profile_id from wall_reactions where post_id = any($1::text[])`,
          [posts.map((post) => post.id)],
        )
      : [];
    const byPost = new Map<string, string[]>();
    for (const reaction of reactions) {
      const list = byPost.get(reaction.post_id) ?? [];
      list.push(reaction.profile_id);
      byPost.set(reaction.post_id, list);
    }
    return posts.map((post) => {
      const who = byPost.get(post.id) ?? [];
      return {
        id: post.id,
        body: post.body,
        at: post.created_at,
        authorId: post.author_id,
        authorName: post.author_name,
        praiseName: post.praise_name,
        likes: who.length,
        liked: who.includes(me.id),
        mine: post.author_id === me.id,
      };
    });
  });

export const writeWall = createServerFn({ method: "POST" })
  .validator((data: { body: string; praiseId?: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const body = data.body.trim();
    if (body.length < 2) throw new Error("Write something first.");
    if (body.length > 800) throw new Error("Keep it under 800 characters.");
    let praiseId: string | null = null;
    if (data.praiseId) {
      const person = await sql`select id from profiles where id = ${data.praiseId} and org_id = ${org.id}`;
      if (!person[0]) throw new Error("That person is not in this business.");
      praiseId = data.praiseId;
    }
    const id = nid("wall");
    await sql`insert into wall_posts (id, org_id, author_id, body, praise_id) values (${id}, ${org.id}, ${me.id}, ${body}, ${praiseId})`;
    if (praiseId && praiseId !== me.id) {
      await notify(sql, org.id, praiseId, "wall", "You were mentioned", `${me.displayName} wrote about you on the wall.`, "/wall");
    }
    return { id };
  });

export const toggleWallLike = createServerFn({ method: "POST" })
  .validator((data: { postId: string }) => data)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const post = await sql`select id from wall_posts where id = ${data.postId} and org_id = ${org.id}`;
    if (!post[0]) throw new Error("That note is gone.");
    const existing = await sql`select profile_id from wall_reactions where post_id = ${data.postId} and profile_id = ${me.id}`;
    if (existing[0]) await sql`delete from wall_reactions where post_id = ${data.postId} and profile_id = ${me.id}`;
    else await sql`insert into wall_reactions (post_id, profile_id) values (${data.postId}, ${me.id})`;
    return { ok: true as const };
  });

export const getCrew = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { sql, me, org } = await ensureActor(context.userId);
    const department = me.departmentId
      ? await sql<{ name: string }>`select name from departments where id = ${me.departmentId} and org_id = ${org.id}`
      : [];
    const people = await sql<{ id: string; display_name: string; title: string; department_id: string | null; team_id: string | null }>`
      select id, display_name, title, department_id, team_id from profiles
      where org_id = ${org.id} and status != ${"disabled"}
      order by display_name`;
    const same = people.filter((person) => {
      if (person.id === me.id) return false;
      if (me.departmentId && person.department_id === me.departmentId) return true;
      if (me.teamId && person.team_id === me.teamId) return true;
      return !me.departmentId && !me.teamId;
    });
    const open = await sql<{ profile_id: string }>`select profile_id from attendance where org_id = ${org.id} and clock_out is null`;
    const inNow = new Set(open.map((row) => row.profile_id));
    return {
      department: department[0]?.name ?? "Your company",
      count: same.length,
      people: same.map((person) => ({
        id: person.id,
        name: person.display_name,
        title: person.title,
        inNow: inNow.has(person.id),
      })),
    };
  });
