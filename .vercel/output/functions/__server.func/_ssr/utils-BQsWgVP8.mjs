import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-BQsWgVP8.js
var ROLES = [
	"ceo",
	"founder",
	"executive_assistant",
	"manager",
	"team_lead",
	"employee"
];
var TASK_STATUSES = [
	"backlog",
	"todo",
	"in_progress",
	"in_review",
	"changes_requested",
	"completed",
	"blocked"
];
var PRIORITIES = [
	"urgent",
	"high",
	"medium",
	"low"
];
var PROJECT_STATUSES = [
	"planning",
	"active",
	"on_hold",
	"completed"
];
var EMPLOYMENT_TYPES = [
	"full_time",
	"part_time",
	"contract",
	"intern"
];
var ACCENTS = [
	"teal",
	"ink",
	"dusk",
	"sand"
];
var LEAD_STAGES = [
	"new",
	"contacted",
	"qualified",
	"proposal",
	"negotiation",
	"won",
	"lost"
];
var LEAD_SOURCES = [
	"inbound",
	"referral",
	"outbound",
	"website",
	"partner",
	"event"
];
var LEAD_TEMPS = [
	"hot",
	"warm",
	"cold"
];
var LEAD_ACTIVITY_KINDS = [
	"note",
	"call",
	"email",
	"meet",
	"whatsapp",
	"follow_up"
];
var REVENUE_CATEGORIES = [
	"project",
	"retainer",
	"license",
	"support",
	"other"
];
var EXPENSE_CATEGORIES = [
	"payroll",
	"tools",
	"cloud",
	"vendors",
	"office",
	"travel",
	"marketing",
	"tax",
	"other"
];
var STATUS_LABEL = {
	backlog: "Backlog",
	todo: "Todo",
	in_progress: "In Progress",
	in_review: "In Review",
	changes_requested: "Changes Requested",
	completed: "Completed",
	blocked: "Blocked"
};
var PRIORITY_LABEL = {
	urgent: "Urgent",
	high: "High",
	medium: "Medium",
	low: "Low"
};
var ROLE_LABEL = {
	ceo: "CEO",
	founder: "Founder / Director",
	executive_assistant: "Executive Assistant",
	manager: "Manager",
	team_lead: "Team Lead",
	employee: "Employee"
};
var LEAD_STAGE_LABEL = {
	new: "New",
	contacted: "Contacted",
	qualified: "Qualified",
	proposal: "Proposal",
	negotiation: "Negotiation",
	won: "Won",
	lost: "Lost"
};
var LEAD_SOURCE_LABEL = {
	inbound: "Inbound",
	referral: "Referral",
	outbound: "Outbound",
	website: "Website",
	partner: "Partner",
	event: "Event"
};
var LEAD_TEMP_LABEL = {
	hot: "Hot",
	warm: "Warm",
	cold: "Cold"
};
var LEAD_ACTIVITY_LABEL = {
	note: "Note",
	call: "Call",
	email: "Email",
	meet: "Meeting",
	whatsapp: "WhatsApp",
	follow_up: "Follow-up"
};
var FINANCE_KIND_LABEL = {
	revenue: "Revenue",
	expense: "Cost"
};
var FINANCE_CATEGORY_LABEL = {
	project: "Project",
	retainer: "Retainer",
	license: "License",
	support: "Support",
	payroll: "Payroll",
	tools: "Tools",
	cloud: "Cloud",
	vendors: "Vendors",
	office: "Office",
	travel: "Travel",
	marketing: "Marketing",
	tax: "Tax",
	other: "Other"
};
var CLIENT_STATUSES = [
	"onboarding",
	"active",
	"paused",
	"complete"
];
var CLIENT_WORK_STATUSES = [
	"todo",
	"doing",
	"review",
	"done"
];
var LETTER_KINDS = [
	"welcome",
	"thanks",
	"invoice",
	"follow_up"
];
var CLIENT_STATUS_LABEL = {
	onboarding: "Onboarding",
	active: "Active",
	paused: "Paused",
	complete: "Complete"
};
var CLIENT_WORK_LABEL = {
	todo: "To do",
	doing: "In progress",
	review: "In review",
	done: "Done"
};
var LETTER_KIND_LABEL = {
	welcome: "Welcome note",
	thanks: "Thank-you note",
	invoice: "Invoice",
	follow_up: "Follow-up"
};
var AUTO_TRIGGERS = [
	"lead.stage",
	"client.progress",
	"followup.overdue",
	"employee.enrolled",
	"sales.logged",
	"file.uploaded"
];
var AUTO_TRIGGER_LABEL = {
	"lead.stage": "A lead changes stage",
	"client.progress": "Client work moves",
	"followup.overdue": "A follow-up is overdue",
	"employee.enrolled": "Someone is enrolled",
	"sales.logged": "A sales note is logged",
	"file.uploaded": "A file is added to a client"
};
var ONBOARDING_STATUS_LABEL = {
	open: "Open",
	completed: "Complete",
	cancelled: "Cancelled"
};
var ONBOARDING_CATEGORY_LABEL = {
	setup: "Setup",
	access: "Access",
	people: "People",
	rhythm: "Rhythm"
};
var EMPLOYMENT_LABEL = {
	full_time: "Full-time",
	part_time: "Part-time",
	contract: "Contract",
	intern: "Intern"
};
var ACCENT_LABEL = {
	teal: "Teal",
	ink: "Ink",
	dusk: "Dusk",
	sand: "Sand"
};
var AVATAR_CLASS = {
	slate: "bg-slate-500",
	stone: "bg-stone-500",
	zinc: "bg-zinc-500",
	mist: "bg-teal-800",
	dusk: "bg-sky-900",
	sand: "bg-stone-600",
	pine: "bg-emerald-900",
	ink: "bg-zinc-700"
};
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function nid(prefix) {
	return `${prefix}_${(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().replace(/-/g, "") : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`).slice(0, 16)}`;
}
function initials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
function firstName(name) {
	return name.trim().split(/\s+/)[0] || name;
}
function greetingForHour(hour) {
	if (hour < 12) return "Good morning";
	if (hour < 17) return "Good afternoon";
	return "Good evening";
}
function formatHours(minutes) {
	const h = Math.floor(minutes / 60);
	const m = minutes % 60;
	if (h === 0) return `${m}m`;
	if (m === 0) return `${h}h`;
	return `${h}h ${m}m`;
}
function formatInr(amount) {
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0
	}).format(Math.round(amount));
}
function formatInrCompact(amount) {
	const sign = amount < 0 ? "−" : "";
	const abs = Math.abs(Math.round(amount));
	if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(abs >= 1e8 ? 0 : 1)} Cr`;
	if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(1)} L`;
	return formatInr(amount);
}
function formatShortDate(iso) {
	if (!iso) return "—";
	const d = iso.length <= 10 ? /* @__PURE__ */ new Date(`${iso}T00:00:00`) : new Date(iso);
	if (Number.isNaN(d.getTime())) return "—";
	return d.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric"
	});
}
function dayKey(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(base, days) {
	const d = new Date(base);
	d.setDate(d.getDate() + days);
	return d;
}
function toIso(value) {
	if (value instanceof Date) return value.toISOString();
	if (typeof value === "string") return value;
	return "";
}
function relativeTime(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	const diff = Date.now() - d.getTime();
	const mins = Math.round(diff / 6e4);
	if (mins < 1) return "just now";
	if (mins < 60) return `${mins}m ago`;
	const hours = Math.round(mins / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.round(hours / 24);
	if (days < 7) return `${days}d ago`;
	return formatShortDate(iso);
}
function isOnline(lastSeenAt) {
	if (!lastSeenAt) return false;
	return Date.now() - new Date(lastSeenAt).getTime() < 48e4;
}
function parseAppHref(href) {
	if (!href || href === "/") return { kind: "home" };
	const [path, query] = href.split("?");
	const parts = (path ?? "").split("/").filter(Boolean);
	if (parts[0] === "tasks" && parts[1]) return {
		kind: "task",
		id: parts[1]
	};
	if (parts[0] === "projects" && parts[1]) return {
		kind: "project",
		id: parts[1]
	};
	if (parts[0] === "employees" && parts[1]) return {
		kind: "employee",
		id: parts[1]
	};
	if (parts[0] === "chat") return {
		kind: "chat",
		channel: new URLSearchParams(query ?? "").get("channel") ?? void 0
	};
	return {
		kind: "other",
		href
	};
}
//#endregion
export { REVENUE_CATEGORIES as A, formatInr as B, LETTER_KINDS as C, PRIORITIES as D, ONBOARDING_STATUS_LABEL as E, addDays as F, isOnline as G, formatShortDate as H, cn as I, relativeTime as J, nid as K, dayKey as L, ROLE_LABEL as M, STATUS_LABEL as N, PRIORITY_LABEL as O, TASK_STATUSES as P, firstName as R, LEAD_TEMP_LABEL as S, ONBOARDING_CATEGORY_LABEL as T, greetingForHour as U, formatInrCompact as V, initials as W, toIso as Y, LEAD_SOURCES as _, AVATAR_CLASS as a, LEAD_STAGE_LABEL as b, CLIENT_WORK_LABEL as c, EMPLOYMENT_TYPES as d, EXPENSE_CATEGORIES as f, LEAD_ACTIVITY_LABEL as g, LEAD_ACTIVITY_KINDS as h, AUTO_TRIGGER_LABEL as i, ROLES as j, PROJECT_STATUSES as k, CLIENT_WORK_STATUSES as l, FINANCE_KIND_LABEL as m, ACCENT_LABEL as n, CLIENT_STATUSES as o, FINANCE_CATEGORY_LABEL as p, parseAppHref as q, AUTO_TRIGGERS as r, CLIENT_STATUS_LABEL as s, ACCENTS as t, EMPLOYMENT_LABEL as u, LEAD_SOURCE_LABEL as v, LETTER_KIND_LABEL as w, LEAD_TEMPS as x, LEAD_STAGES as y, formatHours as z };
