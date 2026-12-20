import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate, I as cn, c as CLIENT_WORK_LABEL, l as CLIENT_WORK_STATUSES, z as formatHours } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, h as ProgressRail } from "./router-Cex6epIE.mjs";
import { f as canManageWork, g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { B as updateTask, D as listTimeEntries, E as listTasks, a as addTimeEntry, t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { d as listMyClientWork, h as updateClientWork } from "./clients-C65HSoh8.mjs";
import { i as Textarea } from "./forms-qnETzSn8.mjs";
import { t as AssignWorkDialog } from "./assign-work-BrCI1gNI.mjs";
import { a as StatusBadge, i as StatCard, n as PageHeader, o as Surface, r as PriorityBadge } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/my-work-F1RsxA_F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	0,
	25,
	50,
	75,
	100
];
function MyWorkPage() {
	const { me } = useWorkspace();
	const tasks = useQuery({
		queryKey: ["tasks", "mine"],
		queryFn: () => listTasks({ data: { mine: true } })
	});
	const time = useQuery({
		queryKey: ["time"],
		queryFn: () => listTimeEntries()
	});
	const clientWork = useQuery({
		queryKey: ["my-client-work"],
		queryFn: () => listMyClientWork()
	});
	const mine = tasks.data ?? [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const open = mine.filter((t) => t.status !== "completed" && t.status !== "backlog").sort((a, b) => rank(a, today) - rank(b, today));
	const done = mine.filter((t) => t.status === "completed");
	const overdue = open.filter((t) => t.dueDate && t.dueDate < today);
	const weekMinutes = (time.data ?? []).filter((e) => Date.now() - new Date(e.startedAt).getTime() < 6048e5).reduce((s, e) => s + e.minutes, 0);
	const canAssign = hasPerm(me.role, "task.assign");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Today",
				title: "My work",
				description: "Move your work. A short note is enough.",
				actions: canAssign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Assign work" }) }) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Open",
						value: open.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Overdue",
						value: overdue.length,
						tone: overdue.length ? "danger" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "This week",
						value: formatHours(weekMinutes),
						hint: "Time you logged"
					})
				]
			}),
			clientWork.isPending || (clientWork.data ?? []).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-semibold",
					children: "Client work"
				}), clientWork.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: (clientWork.data ?? []).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientUpdate, { work: w }, w.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-8",
				children: [tasks.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40" }) : open.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
					className: "p-5 text-sm text-muted-foreground",
					children: "Nothing is waiting on you."
				}) : SECTIONS.map((section) => {
					const rows = open.filter((t) => bucket(t, today) === section.id);
					if (rows.length === 0) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-semibold",
							children: section.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: section.hint
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-3",
							children: rows.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaskUpdate, {
								task: t,
								today
							}, t.id))
						})]
					}, section.id);
				}), done.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-semibold",
						children: "Completed"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-border rounded-2xl border border-border bg-card px-4",
						children: done.slice(0, 8).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/tasks/$taskId",
								params: { taskId: t.id },
								className: "truncate text-sm",
								children: t.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: t.status })]
						}, t.id))
					})]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Time"
				}), (time.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Log time from a task when you work on it."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 divide-y divide-border",
					children: (time.data ?? []).slice(0, 6).map((e) => {
						const task = mine.find((t) => t.id === e.taskId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: task?.title ?? e.note ?? "Unlinked"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "shrink-0 text-xs text-muted-foreground",
								children: [
									formatHours(e.minutes),
									" · ",
									formatShortDate(e.startedAt)
								]
							})]
						}, e.id);
					})
				})]
			})
		]
	});
}
var SECTIONS = [
	{
		id: "now",
		title: "Now",
		hint: "Late, in progress, or sent back."
	},
	{
		id: "today",
		title: "Today",
		hint: "Due before the day ends."
	},
	{
		id: "upcoming",
		title: "Upcoming",
		hint: "Committed, not due today."
	},
	{
		id: "waiting",
		title: "Waiting",
		hint: "With a reviewer."
	},
	{
		id: "blocked",
		title: "Blocked",
		hint: "Cannot move until the reason is cleared."
	}
];
function bucket(task, today) {
	if (task.status === "blocked" || task.blocked) return "blocked";
	if (task.status === "in_review") return "waiting";
	if (task.dueDate && task.dueDate < today || task.status === "in_progress" || task.status === "changes_requested") return "now";
	if (task.dueDate === today) return "today";
	return "upcoming";
}
function rank(task, today) {
	if (task.dueDate && task.dueDate < today) return 0;
	if (task.status === "in_progress" || task.status === "changes_requested") return 1;
	if (task.status === "blocked") return 2;
	if (task.status === "in_review") return 3;
	return 4;
}
function movesFor(status, canReview) {
	if (status === "todo" || status === "backlog") return [{
		label: "Start",
		status: "in_progress"
	}];
	if (status === "in_progress") return [
		{
			label: "Send for review",
			status: "in_review"
		},
		{
			label: "Done",
			status: "completed"
		},
		{
			label: "I'm blocked",
			status: "blocked"
		}
	];
	if (status === "blocked") return [{
		label: "Resume",
		status: "in_progress"
	}];
	if (status === "in_review") return canReview ? [{
		label: "Approve",
		status: "completed"
	}, {
		label: "Ask for changes",
		status: "changes_requested"
	}] : [{
		label: "Done",
		status: "completed"
	}, {
		label: "Keep working",
		status: "in_progress"
	}];
	if (status === "changes_requested") return [{
		label: "Start again",
		status: "in_progress"
	}, {
		label: "Done",
		status: "completed"
	}];
	return [];
}
function TaskUpdate({ task, today }) {
	const qc = useQueryClient();
	const { me } = useWorkspace();
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)(task.blockedReason);
	const [minutes, setMinutes] = (0, import_react.useState)(0);
	const late = Boolean(task.dueDate && task.dueDate < today);
	const moves = movesFor(task.status, canManageWork(me.role));
	const save = useMutation({
		mutationFn: async (next) => {
			await updateTask({ data: {
				id: task.id,
				status: next.status,
				note: next.note?.trim() || void 0,
				blockedReason: next.status === "blocked" ? next.reason?.trim() : void 0
			} });
			if (next.minutes && next.minutes > 0) await addTimeEntry({ data: {
				taskId: task.id,
				minutes: next.minutes,
				note: next.note?.trim() || void 0
			} });
		},
		onSuccess: async () => {
			toast.success("Saved");
			setNote("");
			setMinutes(0);
			setPanel(null);
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-2xl bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/tasks/$taskId",
				params: { taskId: task.id },
				className: "font-medium hover:underline",
				children: task.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: task.status }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriorityBadge, { priority: task.priority }),
					task.dueDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: cn("text-xs", late ? "text-danger" : "text-muted-foreground"),
						children: [
							late ? "Late" : "Due",
							" ",
							formatShortDate(task.dueDate)
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [moves.map((move, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: i === 0 ? "default" : "secondary",
					disabled: save.isPending,
					onClick: () => {
						if (move.status === "blocked") {
							setPanel("block");
							return;
						}
						save.mutate({ status: move.status });
					},
					children: move.label
				}, move.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					onClick: () => setPanel((p) => p === "note" ? null : "note"),
					children: "Add a note"
				})]
			}),
			panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3 border-t border-border pt-4",
				children: [
					panel === "block" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: reason,
						onChange: (e) => setReason(e.target.value),
						placeholder: "What is in the way?",
						className: "min-h-16"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						value: note,
						onChange: (e) => setNote(e.target.value),
						placeholder: "What changed?",
						className: "min-h-16"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							0,
							15,
							30,
							60
						].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMinutes(m),
							className: cn("h-9 rounded-full px-3 text-sm", minutes === m ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"),
							children: m === 0 ? "No time" : `${m}m`
						}, m))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: save.isPending || panel === "block" && !reason.trim() || panel === "note" && !note.trim() && minutes === 0,
						onClick: () => save.mutate({
							status: panel === "block" ? "blocked" : task.status,
							note,
							reason,
							minutes
						}),
						children: save.isPending ? "Saving…" : "Save"
					})
				]
			}) : null
		]
	});
}
function ClientUpdate({ work }) {
	const { me } = useWorkspace();
	const qc = useQueryClient();
	const [percent, setPercent] = (0, import_react.useState)(work.percent);
	const [status, setStatus] = (0, import_react.useState)(work.status);
	const [note, setNote] = (0, import_react.useState)(work.note ?? "");
	const canOpen = hasPerm(me.role, "lead.view");
	const save = useMutation({
		mutationFn: () => updateClientWork({ data: {
			id: work.id,
			percent,
			status: percent >= 100 ? "done" : status,
			note
		} }),
		onSuccess: async () => {
			toast.success("Client progress saved");
			await qc.invalidateQueries({ queryKey: ["my-client-work"] });
			await qc.invalidateQueries({ queryKey: ["clients"] });
		},
		onError: (e) => toast.error(e.message)
	});
	function pickPercent(n) {
		setPercent(n);
		if (n >= 100) setStatus("done");
		else if (n === 0) setStatus("todo");
		else if (status === "todo" || status === "done") setStatus("doing");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-2xl border border-border bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: work.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: work.company || work.clientName
				})]
			}),
			work.requirement ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: work.requirement
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
					value: percent,
					className: "min-w-0 flex-1"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "w-10 text-right text-sm tabular-nums",
					children: [percent, "%"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: STEPS.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => pickPercent(n),
					className: cn("h-9 rounded-full px-3 text-sm", percent === n ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"),
					children: [n, "%"]
				}, n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: CLIENT_WORK_STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						setStatus(s);
						if (s === "done") setPercent(100);
					},
					className: cn("h-9 rounded-full px-3 text-sm", status === s ? "bg-brand text-brand-foreground" : "bg-secondary text-secondary-foreground"),
					children: CLIENT_WORK_LABEL[s]
				}, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: note,
				onChange: (e) => setNote(e.target.value),
				placeholder: "Latest update for the client desk",
				className: "mt-3 min-h-16"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center justify-between gap-3",
				children: [canOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/clients/$clientId",
					params: { clientId: work.clientId },
					className: "text-xs text-muted-foreground hover:text-foreground",
					children: "Open client"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					disabled: save.isPending,
					onClick: () => save.mutate(),
					children: save.isPending ? "Saving…" : "Save"
				})]
			})
		]
	});
}
//#endregion
export { MyWorkPage as component };
