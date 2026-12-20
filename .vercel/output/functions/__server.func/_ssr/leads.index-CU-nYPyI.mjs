import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate, I as cn, S as LEAD_TEMP_LABEL, V as formatInrCompact, b as LEAD_STAGE_LABEL } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, m as PersonAvatar, p as Badge } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { t as Input } from "./forms-qnETzSn8.mjs";
import { i as StatCard, n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { d as updateLead, u as listLeads } from "./commercial-DENZ1OcU.mjs";
import { t as CreateLeadDialog } from "./commercial-dialogs-B_ScOwhC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads.index-CU-nYPyI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OPEN_STAGES = [
	"new",
	"contacted",
	"qualified",
	"proposal",
	"negotiation"
];
function todayIso() {
	return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
}
function followState(lead) {
	const today = todayIso();
	if (!lead.nextFollowUp || lead.stage === "won" || lead.stage === "lost") return "none";
	if (lead.nextFollowUp < today) return "overdue";
	if (lead.nextFollowUp === today) return "today";
	return "soon";
}
function tempTone(t) {
	if (t === "hot") return "danger";
	if (t === "warm") return "warn";
	return "muted";
}
function LeadsPage() {
	const { me, members } = useWorkspace();
	const canView = hasPerm(me.role, "lead.view");
	const [q, setQ] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const leadsQ = useQuery({
		queryKey: ["leads"],
		queryFn: () => listLeads({ data: {} }),
		enabled: canView
	});
	const canManage = hasPerm(me.role, "lead.manage");
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Leads are for the commercial desk",
		description: "Managers, founders and the executive office can follow the pipeline here."
	});
	const leads = leadsQ.data ?? [];
	const filtered = (0, import_react.useMemo)(() => {
		const term = q.trim().toLowerCase();
		return leads.filter((l) => {
			if (filter === "mine" && l.ownerId !== me.id) return false;
			if (filter === "overdue" && followState(l) !== "overdue") return false;
			if (filter === "hot" && l.temperature !== "hot") return false;
			if (!term) return true;
			return [
				l.name,
				l.company,
				l.email,
				l.industry,
				l.city
			].some((v) => (v ?? "").toLowerCase().includes(term));
		});
	}, [
		leads,
		filter,
		q,
		me.id
	]);
	const open = leads.filter((l) => l.stage !== "won" && l.stage !== "lost");
	const pipeline = open.reduce((s, l) => s + l.valueInr, 0);
	const overdue = open.filter((l) => followState(l) === "overdue");
	const dueToday = open.filter((l) => followState(l) === "today");
	const won = leads.filter((l) => l.stage === "won");
	const lost = leads.filter((l) => l.stage === "lost");
	const winRate = won.length + lost.length > 0 ? Math.round(won.length / (won.length + lost.length) * 100) : 0;
	const followQueue = [...open].filter((l) => l.nextFollowUp).sort((a, b) => (a.nextFollowUp ?? "").localeCompare(b.nextFollowUp ?? "")).slice(0, 8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Commercial",
				title: "Leads",
				description: "Every live conversation — follow-ups, temperature and deal value, owned by someone on the desk.",
				actions: canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateLeadDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					children: "New lead"
				}) }) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Open pipeline",
						value: formatInrCompact(pipeline),
						hint: `${open.length} live deals`,
						tone: "brand"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Follow-ups today",
						value: dueToday.length,
						hint: overdue.length ? `${overdue.length} overdue` : "On time",
						tone: overdue.length ? "danger" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Won",
						value: won.length,
						hint: won.length ? formatInrCompact(won.reduce((s, l) => s + l.valueInr, 0)) : "No closes yet",
						tone: "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Win rate",
						value: `${winRate}%`,
						hint: `${lost.length} lost`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Hot",
						value: open.filter((l) => l.temperature === "hot").length,
						hint: "Need a next move"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Search name, company, city…",
					className: "sm:max-w-xs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto no-scrollbar",
					children: [
						["all", "All"],
						["mine", "Mine"],
						["overdue", "Overdue"],
						["hot", "Hot"]
					].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFilter(k),
						className: cn("h-9 shrink-0 rounded-full px-3 text-sm", filter === k ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"),
						children: label
					}, k))
				})]
			}),
			followQueue.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase",
						children: "Follow-up queue"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-base font-semibold",
						children: "Who needs a call"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: [
							overdue.length,
							" overdue · ",
							dueToday.length,
							" today"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: followQueue.map((lead) => {
						const owner = members.find((m) => m.id === lead.ownerId);
						const state = followState(lead);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/leads/$leadId",
							params: { leadId: lead.id },
							className: "flex items-center gap-3 py-2.5 hover:bg-accent/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
									person: owner,
									size: "sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm",
										children: lead.company || lead.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-[11px] text-muted-foreground",
										children: [
											lead.name,
											" · ",
											LEAD_STAGE_LABEL[lead.stage]
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden text-xs tabular-nums text-muted-foreground sm:block",
									children: formatInrCompact(lead.valueInr)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: state === "overdue" ? "danger" : state === "today" ? "warn" : "muted",
									children: state === "overdue" ? "Overdue" : formatShortDate(lead.nextFollowUp)
								})
							]
						}) }, lead.id);
					})
				})]
			}) : null,
			leadsQ.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-80" }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: leads.length === 0 ? "No leads yet" : "Nothing in this view",
				description: canManage ? "Open a lead from inbound, referral or a partner intro." : "Leads owned by the commercial desk will land here."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadBoard, {
				leads: filtered,
				canManage
			})
		]
	});
}
function LeadBoard({ leads, canManage }) {
	const qc = useQueryClient();
	const { members } = useWorkspace();
	const [over, setOver] = (0, import_react.useState)(null);
	const mut = useMutation({
		mutationFn: (data) => updateLead({ data }),
		onSuccess: async (r) => {
			if (r.issued) toast.success("Client opened. Welcome, thank-you and invoice issued.");
			await qc.invalidateQueries({ queryKey: ["leads"] });
			await qc.invalidateQueries({ queryKey: ["dashboard"] });
			await qc.invalidateQueries({ queryKey: ["workspace"] });
			await qc.invalidateQueries({ queryKey: ["finance"] });
			await qc.invalidateQueries({ queryKey: ["clients"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const columns = [
		...OPEN_STAGES,
		"won",
		"lost"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex gap-3 overflow-x-auto pb-4",
		children: columns.map((stage) => {
			const col = leads.filter((l) => l.stage === stage);
			const value = col.reduce((s, l) => s + l.valueInr, 0);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				onDragOver: (e) => {
					if (!canManage) return;
					e.preventDefault();
					setOver(stage);
				},
				onDrop: (e) => {
					e.preventDefault();
					const id = e.dataTransfer.getData("text/lead-id");
					const lead = leads.find((l) => l.id === id);
					if (id && lead && canManage && lead.stage !== stage) mut.mutate({
						id,
						name: lead.name,
						stage
					});
					setOver(null);
				},
				onDragLeave: () => setOver((s) => s === stage ? null : s),
				className: cn("flex w-72 shrink-0 flex-col rounded-2xl border border-border bg-secondary/60 p-2", over === stage && "border-brand/40 bg-brand/5"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "flex items-start justify-between gap-2 px-2 py-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-medium tracking-wide text-muted-foreground uppercase",
						children: LEAD_STAGE_LABEL[stage]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 text-[11px] tabular-nums text-muted-foreground",
						children: [
							col.length,
							" · ",
							value ? formatInrCompact(value) : "—"
						]
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-col gap-2",
					children: col.map((lead) => {
						const owner = members.find((m) => m.id === lead.ownerId);
						const state = followState(lead);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/leads/$leadId",
							params: { leadId: lead.id },
							draggable: canManage,
							onDragStart: (e) => {
								e.dataTransfer.setData("text/lead-id", lead.id);
								e.dataTransfer.effectAllowed = "move";
							},
							className: "rounded-xl border border-border bg-card p-3 shadow-soft transition-transform duration-150 hover:-translate-y-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm leading-snug font-medium",
										children: lead.company || lead.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: tempTone(lead.temperature),
										children: LEAD_TEMP_LABEL[lead.temperature]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 truncate text-[11px] text-muted-foreground",
									children: [lead.name, lead.title ? ` · ${lead.title}` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs tabular-nums",
										children: formatInrCompact(lead.valueInr)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] tabular-nums text-muted-foreground",
										children: lead.score
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
										person: owner,
										size: "sm"
									}), state !== "none" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("text-[11px]", state === "overdue" ? "text-danger" : state === "today" ? "text-warn" : "text-muted-foreground"),
										children: state === "overdue" ? "Overdue" : formatShortDate(lead.nextFollowUp)
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-muted-foreground",
										children: "No follow-up"
									})]
								})
							]
						}, lead.id);
					})
				})]
			}, stage);
		})
	});
}
//#endregion
export { LeadsPage as component };
