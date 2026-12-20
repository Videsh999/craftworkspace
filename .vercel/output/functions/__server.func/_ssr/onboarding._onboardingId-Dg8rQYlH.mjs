import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { E as ONBOARDING_STATUS_LABEL, H as formatShortDate, I as cn, M as ROLE_LABEL, T as ONBOARDING_CATEGORY_LABEL } from "./utils-BQsWgVP8.mjs";
import { L as Check, r as Video } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, a as Route$5, h as ProgressRail, m as PersonAvatar, p as Badge } from "./router-Cex6epIE.mjs";
import { _ as isExecOffice, g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { i as Textarea, n as Label, r as Select } from "./forms-qnETzSn8.mjs";
import { t as MeetButton } from "./meet-dialog-CL19obTY.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { a as getOnboarding, n as completeOnboarding, p as toggleOnboardingStep, t as cancelOnboarding, u as saveOnboarding } from "./onboarding-CWjff9yP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboarding._onboardingId-Dg8rQYlH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"setup",
	"access",
	"people",
	"rhythm"
];
function OnboardingDetailPage() {
	const { onboardingId } = Route$5.useParams();
	const { me, members } = useWorkspace();
	const qc = useQueryClient();
	const q = useQuery({
		queryKey: ["onboarding", onboardingId],
		queryFn: () => getOnboarding({ data: onboardingId })
	});
	const manage = hasPerm(me.role, "onboarding.manage");
	const toggle = useMutation({
		mutationFn: (data) => toggleOnboardingStep({ data }),
		onSuccess: async () => {
			await qc.invalidateQueries({ queryKey: ["onboarding"] });
			await qc.invalidateQueries({ queryKey: ["onboardings"] });
			await qc.invalidateQueries({ queryKey: ["dashboard"] });
			await qc.invalidateQueries({ queryKey: ["workspace"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const complete = useMutation({
		mutationFn: () => completeOnboarding({ data: onboardingId }),
		onSuccess: async () => {
			toast.success("Onboarding signed off");
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	const cancel = useMutation({
		mutationFn: () => cancelOnboarding({ data: onboardingId }),
		onSuccess: async () => {
			toast.success("Onboarding cancelled");
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Onboarding not found",
		description: "It may have been removed, or you don’t have access."
	});
	const board = q.data;
	const person = members.find((m) => m.id === board.profileId);
	const deskOwners = members.filter((m) => isExecOffice(m.role));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "First two weeks",
				title: board.displayName,
				description: board.title && board.title !== ROLE_LABEL[board.role] ? `${ROLE_LABEL[board.role]} · ${board.title} · desk owned by ${board.ownerName ?? "unassigned"}` : `${ROLE_LABEL[board.role]} · desk owned by ${board.ownerName ?? "unassigned"}`,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						board.kickoffMeetingId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/meetings/$meetingId",
							params: { meetingId: board.kickoffMeetingId },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "secondary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), "Kickoff"]
							})
						}) : person && person.id !== me.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetButton, {
							label: "Kickoff meeting",
							defaultScope: "selected",
							profileIds: [board.profileId, board.ownerId].filter(Boolean),
							title: `Onboarding — ${board.displayName}`
						}) : null,
						manage && board.status === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => complete.mutate(),
							disabled: complete.isPending,
							children: "Sign off"
						}) : null,
						manage && board.status === "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => cancel.mutate(),
							disabled: cancel.isPending,
							children: "Cancel"
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
								children: "Progress"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 font-display text-2xl font-semibold tabular-nums",
								children: [board.progress, "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
								value: board.progress,
								className: "mt-3"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-muted-foreground",
								children: [
									board.stepDone,
									" of ",
									board.stepTotal,
									" steps"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: board.status === "completed" ? "ok" : board.status === "cancelled" ? "muted" : "brand",
									children: ONBOARDING_STATUS_LABEL[board.status]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-xs text-muted-foreground",
								children: ["Due ", formatShortDate(board.dueAt)]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
							children: "Person"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/employees/$employeeId",
							params: { employeeId: board.profileId },
							className: "mt-3 flex items-center gap-3 hover:underline",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, { person: person ?? board }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm",
								children: board.displayName
							})]
						})]
					})
				]
			}),
			CATEGORIES.map((cat) => {
				const steps = board.steps.filter((s) => s.category === cat);
				if (steps.length === 0) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: ONBOARDING_CATEGORY_LABEL[cat]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 divide-y divide-border",
						children: steps.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepRow, {
							step,
							startedAt: board.startedAt,
							busy: toggle.isPending,
							onToggle: (done) => toggle.mutate({
								stepId: step.id,
								done
							})
						}, step.id))
					})]
				}, cat);
			}),
			manage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesForm, {
				id: board.id,
				notes: board.notes,
				ownerId: board.ownerId,
				owners: deskOwners
			}) : board.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Desk notes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 whitespace-pre-wrap text-sm text-muted-foreground",
					children: board.notes
				})]
			}) : null
		]
	});
}
function StepRow({ step, startedAt, busy, onToggle }) {
	const due = new Date(startedAt);
	due.setDate(due.getDate() + step.dueOffsetDays);
	const ownerLabel = step.ownerKind === "self" ? "Executive" : step.ownerKind === "both" ? "Shared" : "Desk";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-start gap-3 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onToggle(!step.done),
				disabled: busy,
				"aria-label": step.done ? `Mark ${step.title} incomplete` : `Complete ${step.title}`,
				className: cn("mt-0.5 grid size-11 shrink-0 place-items-center rounded-full border transition-colors", step.done ? "border-brand bg-brand/15 text-brand" : "border-border text-muted-foreground hover:border-brand/50"),
				children: step.done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: cn("text-sm font-medium", step.done && "text-muted-foreground line-through"),
						children: step.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-sm text-muted-foreground",
						children: step.description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-[11px] text-muted-foreground",
						children: [
							ownerLabel,
							" · day ",
							step.dueOffsetDays,
							" · ",
							formatShortDate(due.toISOString())
						]
					})
				]
			}),
			step.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: step.href,
				className: "mt-2 shrink-0 text-xs text-muted-foreground hover:text-foreground",
				children: "Open"
			}) : null
		]
	});
}
function NotesForm({ id, notes, ownerId, owners }) {
	const qc = useQueryClient();
	const [text, setText] = (0, import_react.useState)(notes);
	const save = useMutation({
		mutationFn: (payload) => saveOnboarding({ data: payload }),
		onSuccess: async () => {
			toast.success("Desk updated");
			await qc.invalidateQueries({ queryKey: ["onboarding"] });
		},
		onError: (e) => toast.error(e.message)
	});
	function onSubmit(e) {
		e.preventDefault();
		save.mutate({
			id,
			notes: text
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
		className: "p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-sm font-semibold",
			children: "Desk notes"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mt-3 space-y-4",
			onSubmit,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: text,
					onChange: (e) => setText(e.target.value),
					placeholder: "Priorities, 30-day goals, follow-through…"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "ownerId",
						children: "Desk owner"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						id: "ownerId",
						value: ownerId ?? "",
						onChange: (e) => save.mutate({
							id,
							ownerId: e.target.value || null
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Unassigned"
						}), owners.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: o.id,
							children: o.displayName
						}, o.id))]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "sm",
					disabled: save.isPending,
					children: "Save notes"
				})
			]
		})]
	});
}
//#endregion
export { OnboardingDetailPage as component };
