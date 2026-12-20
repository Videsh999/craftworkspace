import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { J as relativeTime } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { f as listSalesUpdates, r as addSalesUpdate, u as listClients } from "./clients-C65HSoh8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { u as listLeads } from "./commercial-DENZ1OcU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sales-pkL-tXmk.js
var import_jsx_runtime = require_jsx_runtime();
function SalesPage() {
	const { me, members } = useWorkspace();
	const qc = useQueryClient();
	const canView = hasPerm(me.role, "lead.view");
	const canManage = hasPerm(me.role, "lead.manage");
	const notes = useQuery({
		queryKey: ["sales"],
		queryFn: () => listSalesUpdates(),
		enabled: canView
	});
	const clients = useQuery({
		queryKey: ["clients"],
		queryFn: () => listClients(),
		enabled: canView
	});
	const leads = useQuery({
		queryKey: ["leads"],
		queryFn: () => listLeads({ data: {} }),
		enabled: canView
	});
	const add = useMutation({
		mutationFn: addSalesUpdate,
		onSuccess: async () => {
			toast.success("Meeting note saved");
			await qc.invalidateQueries({ queryKey: ["sales"] });
		},
		onError: (e) => toast.error(e.message)
	});
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Sales notes are for the commercial desk",
		description: "Ask a founder or manager if you need a client update."
	});
	function onSubmit(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		add.mutate({ data: {
			title: String(fd.get("title") ?? ""),
			body: String(fd.get("body") ?? ""),
			nextStep: String(fd.get("nextStep") ?? ""),
			clientId: String(fd.get("clientId") || "") || void 0,
			leadId: String(fd.get("leadId") || "") || void 0
		} });
		e.currentTarget.reset();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Meetings",
				title: "Sales updates",
				description: "What was said with a client or lead, and the next step. No money on this page."
			}),
			canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-base font-semibold",
					children: "Log a meeting"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 space-y-3",
					onSubmit,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "title",
								children: "Title"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "title",
								name: "title",
								required: true,
								placeholder: "Aarogya ward review"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "clientId",
									children: "Client"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									id: "clientId",
									name: "clientId",
									defaultValue: "",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "None"
									}), (clients.data ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.id,
										children: c.company || c.name
									}, c.id))]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "leadId",
									children: "Lead"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									id: "leadId",
									name: "leadId",
									defaultValue: "",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "None"
									}), (leads.data ?? []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: l.id,
										children: l.company || l.name
									}, l.id))]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "body",
								children: "What was said"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "body",
								name: "body",
								required: true,
								placeholder: "They confirmed the portal review with the nursing lead."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "next",
								children: "Next step"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "next",
								name: "nextStep",
								placeholder: "Send screenshots before Friday"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								size: "sm",
								disabled: add.isPending,
								children: "Save update"
							})
						})
					]
				})]
			}) : null,
			notes.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-48" }) : !(notes.data ?? []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No sales notes yet",
				description: "Log the first client or lead meeting above."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: (notes.data ?? []).map((n) => {
					const actor = members.find((m) => m.id === n.actorId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-base font-semibold",
									children: n.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: relativeTime(n.metAt)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: n.body
							}),
							n.nextStep ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm",
								children: ["Next: ", n.nextStep]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-xs text-muted-foreground",
								children: [
									actor?.displayName ?? "Someone",
									n.company ? ` · ${n.company}` : "",
									n.clientId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										" ",
										"· ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/clients/$clientId",
											params: { clientId: n.clientId },
											className: "hover:underline",
											children: "Client"
										})
									] }) : null,
									n.leadId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										" ",
										"· ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/leads/$leadId",
											params: { leadId: n.leadId },
											className: "hover:underline",
											children: "Lead"
										})
									] }) : null
								]
							})
						]
					}) }, n.id);
				})
			})
		]
	});
}
//#endregion
export { SalesPage as component };
