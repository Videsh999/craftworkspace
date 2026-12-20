import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { J as relativeTime, b as LEAD_STAGE_LABEL, i as AUTO_TRIGGER_LABEL, r as AUTO_TRIGGERS, y as LEAD_STAGES } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, p as Badge } from "./router-Cex6epIE.mjs";
import { u as canAutomate } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as DialogContent, t as Dialog } from "./overlay-d2SFYLJ8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { i as StatCard, n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { a as listAutomations, n as deleteAutomation, o as saveAutomation, s as setAutomationEnabled } from "./automations-D86qkjAs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/workflows-Dj6HdeRT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function actionLine(action) {
	if (action.type === "issue_welcome_pack") return "Issue welcome, thank-you and invoice";
	if (action.type === "notify_owner") return "Tell the relationship owner";
	if (action.type === "notify_leadership") return "Tell leadership";
	if (action.type === "create_task") return "Open a task";
	if (action.type === "set_client_status") return "Mark the client complete";
	if (action.type === "issue_followup") return "Issue a follow-up note";
	if (action.type === "draft_followup") return "Draft a follow-up note";
	return "Take the next step";
}
function whenLine(rule) {
	if (rule.trigger === "lead.stage") return `A lead moves to ${LEAD_STAGE_LABEL[rule.condition.stage] ?? rule.condition.stage ?? "a stage"}`;
	if (rule.trigger === "client.progress" && rule.condition.allDone) return "Every piece of client work is done";
	if (rule.trigger === "client.progress") return `Client work reaches ${rule.condition.percentAtLeast ?? 0}%`;
	return AUTO_TRIGGER_LABEL[rule.trigger];
}
function WorkflowsPage() {
	const { me } = useWorkspace();
	const qc = useQueryClient();
	const allowed = canAutomate(me.role);
	const q = useQuery({
		queryKey: ["workflows"],
		queryFn: () => listAutomations(),
		enabled: allowed
	});
	const [open, setOpen] = (0, import_react.useState)(false);
	const toggle = useMutation({
		mutationFn: (data) => setAutomationEnabled({ data }),
		onSuccess: async () => {
			await qc.invalidateQueries({ queryKey: ["workflows"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => deleteAutomation({ data: id }),
		onSuccess: async () => {
			toast.success("Workflow removed");
			await qc.invalidateQueries({ queryKey: ["workflows"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const create = useMutation({
		mutationFn: (data) => saveAutomation({ data }),
		onSuccess: async () => {
			toast.success("Workflow is live");
			setOpen(false);
			await qc.invalidateQueries({ queryKey: ["workflows"] });
		},
		onError: (e) => toast.error(e.message)
	});
	if (!allowed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Workflows are for the office",
		description: "Founders, the CEO, the assistant and managers can run company rules."
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Workflows unavailable",
		description: "Refresh and try again."
	});
	const rules = q.data.automations;
	const runs = q.data.runs;
	const live = rules.filter((r) => r.enabled).length;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const ranToday = runs.filter((r) => r.createdAt.slice(0, 10) === today).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Automation",
				title: "Workflows",
				description: "Rules that run when the company moves. A drafted follow-up is stored as issued. Nothing here sends email.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					onClick: () => setOpen(true),
					children: "New workflow"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Live rules",
						value: live,
						hint: `${rules.length} on the desk`,
						tone: "brand"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Ran today",
						value: ranToday,
						hint: "Including the morning sweep"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Recent runs",
						value: runs.length,
						hint: "Latest forty kept in view"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "secondary",
					disabled: create.isPending,
					onClick: () => create.mutate({
						name: "Lost lead tells leadership",
						description: "When a lead is marked lost, leadership hears why the pipeline moved.",
						trigger: "lead.stage",
						stage: "lost",
						actions: ["notify_leadership"]
					}),
					children: "Add lost-lead rule"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "secondary",
					disabled: create.isPending,
					onClick: () => create.mutate({
						name: "Work at 80% tells the relationship owner",
						description: "When a client’s average progress crosses 80%, the relationship owner is told to look before handover.",
						trigger: "client.progress",
						percentAtLeast: 80,
						actions: ["notify_owner"]
					}),
					children: "Add 80% rule"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: rules.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-start justify-between gap-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display text-base font-semibold",
											children: rule.name
										}),
										rule.builtin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											tone: "muted",
											children: "Built in"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											tone: "brand",
											children: "Custom"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											tone: rule.enabled ? "ok" : "warn",
											children: rule.enabled ? "Live" : "Paused"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: rule.description
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "mt-4 space-y-3 border-l border-border pl-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase",
								children: "When"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: whenLine(rule)
							})] }), rule.actions.map((action, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase",
								children: "Then"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: actionLine(action)
							})] }, `${rule.id}-${action.type}-${i}`))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4 text-xs text-muted-foreground",
							children: [rule.lastRun ? `Last run ${relativeTime(rule.lastRun.createdAt)} · ${rule.lastRun.summary}` : "Has not run yet", rule.runCount ? ` · ${rule.runCount} total` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								disabled: toggle.isPending,
								onClick: () => toggle.mutate({
									id: rule.id,
									enabled: !rule.enabled
								}),
								children: rule.enabled ? "Pause" : "Turn on"
							}), rule.builtin ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								disabled: remove.isPending,
								onClick: () => remove.mutate(rule.id),
								children: "Remove"
							})]
						})
					]
				}, rule.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-base font-semibold",
					children: "Run history"
				}), runs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: "Nothing has fired yet. Overdue follow-ups are checked when you open Lance. Mark a lead won, or finish a client’s work, and the run lands here."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 divide-y divide-border",
					children: runs.map((run) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm",
										children: run.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										tone: run.status === "ok" ? "ok" : "danger",
										children: run.status === "ok" ? "Ran" : "Failed"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: run.summary
								}),
								run.subject ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted-foreground",
									children: run.subject
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: relativeTime(run.createdAt)
							}), run.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: run.href,
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "Open"
							}) : null]
						})]
					}, run.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewWorkflowDialog, {
				open,
				onOpenChange: setOpen,
				pending: create.isPending,
				onCreate: (data) => create.mutate(data)
			})
		]
	});
}
function NewWorkflowDialog({ open, onOpenChange, pending, onCreate }) {
	const [trigger, setTrigger] = (0, import_react.useState)("lead.stage");
	const [actions, setActions] = (0, import_react.useState)(["notify_leadership"]);
	function toggleAction(key) {
		setActions((cur) => cur.includes(key) ? cur.filter((a) => a !== key) : [...cur, key]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			title: "New workflow",
			className: "max-h-[min(100%-2rem,40rem)] overflow-y-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					const fd = new FormData(e.currentTarget);
					onCreate({
						name: String(fd.get("name") ?? ""),
						description: String(fd.get("description") ?? ""),
						trigger,
						stage: String(fd.get("stage") ?? ""),
						allDone: fd.get("allDone") === "on",
						percentAtLeast: Number(fd.get("percent") || 80),
						actions,
						taskTitle: String(fd.get("taskTitle") ?? ""),
						noteBody: String(fd.get("noteBody") ?? "")
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-name",
							children: "Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "wf-name",
							name: "name",
							required: true,
							placeholder: "Proposal tells the account manager"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-desc",
							children: "What it is for"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "wf-desc",
							name: "description",
							placeholder: "Optional. Shown on the card."
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-trigger",
							children: "When"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "wf-trigger",
							value: trigger,
							onChange: (e) => setTrigger(e.target.value),
							children: AUTO_TRIGGERS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t,
								children: AUTO_TRIGGER_LABEL[t]
							}, t))
						})]
					}),
					trigger === "lead.stage" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-stage",
							children: "Stage"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "wf-stage",
							name: "stage",
							defaultValue: "proposal",
							children: LEAD_STAGES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: LEAD_STAGE_LABEL[s]
							}, s))
						})]
					}) : null,
					trigger === "client.progress" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								name: "allDone",
								className: "size-4"
							}), "Only when everything is done"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "wf-pct",
								children: "Or percent at least"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "wf-pct",
								name: "percent",
								type: "number",
								min: 1,
								max: 100,
								defaultValue: 80
							})]
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-medium",
							children: "Then"
						}), [
							["notify_owner", "Tell the relationship owner"],
							["notify_leadership", "Tell leadership"],
							["create_task", "Open a task"],
							["issue_followup", "Issue a follow-up note"],
							["draft_followup", "Draft a follow-up note"],
							["set_client_status", "Mark the client complete"],
							["issue_welcome_pack", "Issue the welcome pack"]
						].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "size-4",
								checked: actions.includes(key),
								onChange: () => toggleAction(key)
							}), label]
						}, key))]
					}),
					actions.includes("create_task") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-task",
							children: "Task title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "wf-task",
							name: "taskTitle",
							placeholder: "Follow up — {subject}"
						})]
					}) : null,
					actions.includes("issue_followup") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "wf-note",
							children: "Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "wf-note",
							name: "noteBody",
							placeholder: "Use {subject} for the company name."
						})]
					}) : null,
					actions.includes("draft_followup") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Lance AI writes the note from the client record — work, requirements, and recent notes. No prices. It is stored as issued, not emailed. If there is no client yet, this step does nothing. If AI is unavailable, no note is stored and the run says why."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "secondary",
							size: "sm",
							onClick: () => onOpenChange(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "sm",
							disabled: pending || actions.length === 0,
							children: pending ? "Saving…" : "Turn it on"
						})]
					})
				]
			})
		})
	});
}
//#endregion
export { WorkflowsPage as component };
