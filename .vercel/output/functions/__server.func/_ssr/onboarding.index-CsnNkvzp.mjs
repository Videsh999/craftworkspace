import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { E as ONBOARDING_STATUS_LABEL, H as formatShortDate, M as ROLE_LABEL } from "./utils-BQsWgVP8.mjs";
import { F as ClipboardCheck } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, h as ProgressRail, m as PersonAvatar, p as Badge } from "./router-Cex6epIE.mjs";
import { d as canEnroll, g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { s as listOnboardings } from "./onboarding-CWjff9yP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/onboarding.index-CsnNkvzp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OnboardingDeskPage() {
	const { me } = useWorkspace();
	const [status, setStatus] = (0, import_react.useState)("open");
	const q = useQuery({
		queryKey: ["onboardings", status],
		queryFn: () => listOnboardings({ data: { status } })
	});
	const manage = hasPerm(me.role, "onboarding.manage");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Executive office",
				title: "Onboarding",
				description: "First two weeks for founders and the executive assistant — owned by the desk, visible to the Founder & CEO.",
				actions: canEnroll(me.role) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/employees/new",
					search: {
						department: "",
						role: ""
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						children: "Add employee"
					})
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 overflow-x-auto no-scrollbar",
				children: [
					"open",
					"completed",
					"cancelled",
					"all"
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStatus(s),
					className: `h-9 shrink-0 rounded-full px-3 text-sm ${status === s ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`,
					children: s === "all" ? "All" : ONBOARDING_STATUS_LABEL[s]
				}, s))
			}),
			q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }) : (q.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: status === "open" ? "No open executive onboardings" : "Nothing in this view",
				description: manage ? "Enroll a founder or executive assistant and a 14-day checklist opens on this desk automatically." : "When leadership enrolls you, your first-week checklist will land here."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3",
				children: (q.data ?? []).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OnboardingCard, { row }, row.id))
			})
		]
	});
}
function OnboardingCard({ row }) {
	const tone = row.status === "completed" ? "ok" : row.status === "cancelled" ? "muted" : row.progress === 0 ? "warn" : "brand";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/onboarding/$onboardingId",
		params: { onboardingId: row.id },
		className: "block",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
			className: "p-5 transition-colors hover:bg-accent/30",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
						person: row,
						size: "lg"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: row.displayName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone,
									children: ONBOARDING_STATUS_LABEL[row.status]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-sm text-muted-foreground",
								children: row.title && row.title !== ROLE_LABEL[row.role] ? `${ROLE_LABEL[row.role]} · ${row.title}` : ROLE_LABEL[row.role]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									"Desk: ",
									row.ownerName ?? "Unassigned",
									row.dueAt ? ` · due ${formatShortDate(row.dueAt)}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
									value: row.progress,
									className: "flex-1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs tabular-nums text-muted-foreground",
									children: [
										row.stepDone,
										"/",
										row.stepTotal
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "size-4 shrink-0 text-muted-foreground" })
				]
			})
		})
	}) });
}
//#endregion
export { OnboardingDeskPage as component };
