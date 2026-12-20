import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { s as CLIENT_STATUS_LABEL, w as LETTER_KIND_LABEL } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, h as ProgressRail, p as Badge } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as DialogContent, t as Dialog } from "./overlay-d2SFYLJ8.mjs";
import { a as createClient, u as listClients } from "./clients-C65HSoh8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { i as StatCard, n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clients.index-DIxd8RBm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function statusTone(status) {
	if (status === "active") return "ok";
	if (status === "onboarding") return "brand";
	if (status === "paused") return "warn";
	return "muted";
}
var PACK = [
	"welcome",
	"thanks",
	"invoice"
];
function ClientsPage() {
	const { me } = useWorkspace();
	const canView = hasPerm(me.role, "lead.view");
	const canAdd = hasPerm(me.role, "lead.manage");
	const q = useQuery({
		queryKey: ["clients"],
		queryFn: () => listClients(),
		enabled: canView
	});
	const [query, setQuery] = (0, import_react.useState)("");
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Clients are on the commercial desk",
		description: "Founders, the executive office and managers follow client work here. Assigned work still shows on My Work."
	});
	const rows = (q.data ?? []).filter((c) => {
		return `${c.company} ${c.name} ${c.requirements}`.toLowerCase().includes(query.trim().toLowerCase());
	});
	const all = q.data ?? [];
	const onboarding = all.filter((c) => c.status === "onboarding").length;
	const avg = all.length ? Math.round(all.reduce((s, c) => s + c.progress, 0) / all.length) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Desk",
				title: "Clients",
				description: "Requirements, how far the work is, and the welcome pack issued the moment they come on.",
				actions: canAdd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddClientDialog, {}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Clients",
						value: all.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Onboarding",
						value: onboarding,
						tone: onboarding ? "brand" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Average done",
						value: `${avg}%`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				value: query,
				onChange: (e) => setQuery(e.target.value),
				placeholder: "Search clients",
				"aria-label": "Search clients"
			}),
			q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: all.length === 0 ? "No clients yet" : "No clients match",
				description: all.length === 0 ? "Add a client to open the desk, the first three pieces of work, and the welcome pack." : "Try another name or requirement.",
				action: canAdd && all.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddClientDialog, {}) : void 0
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 lg:grid-cols-2",
				children: rows.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/clients/$clientId",
					params: { clientId: c.id },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "h-full p-5 transition-colors hover:bg-accent/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-display text-base font-semibold",
										children: c.company || c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm text-muted-foreground",
										children: c.name
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: statusTone(c.status),
									children: CLIENT_STATUS_LABEL[c.status]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									c.workDone,
									"/",
									c.workTotal,
									" pieces done"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tabular-nums",
									children: [c.progress, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
								value: c.progress,
								className: "mt-2"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 line-clamp-2 text-sm text-muted-foreground",
								children: c.requirements || "Requirements not written yet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap gap-1.5",
								children: PACK.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: c.lettersIssued.includes(kind) ? "ok" : "muted",
									children: c.lettersIssued.includes(kind) ? `${LETTER_KIND_LABEL[kind]} issued` : LETTER_KIND_LABEL[kind]
								}, kind))
							})
						]
					})
				}, c.id))
			})
		]
	});
}
function AddClientDialog() {
	const { me, members } = useWorkspace();
	const canProject = hasPerm(me.role, "project.create");
	const navigate = useNavigate();
	const qc = useQueryClient();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [step, setStep] = (0, import_react.useState)(0);
	const [company, setCompany] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [requirements, setRequirements] = (0, import_react.useState)("");
	const [ownerId, setOwnerId] = (0, import_react.useState)(me.id);
	const [amount, setAmount] = (0, import_react.useState)("");
	const [projectName, setProjectName] = (0, import_react.useState)("");
	const people = members.filter((m) => m.status === "active");
	const create = useMutation({
		mutationFn: () => createClient({ data: {
			company,
			name,
			email,
			phone,
			requirements,
			ownerId,
			amountInr: amount ? Number(amount) : 0,
			projectName: canProject ? projectName : ""
		} }),
		onSuccess: async (res) => {
			toast.success(res.projectId ? "Client and project created" : "Client created");
			setOpen(false);
			setStep(0);
			await qc.invalidateQueries({ queryKey: ["clients"] });
			await navigate({
				to: "/clients/$clientId",
				params: { clientId: res.id }
			});
		},
		onError: (e) => toast.error(e.message)
	});
	const owner = people.find((m) => m.id === ownerId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: (next) => {
			setOpen(next);
			if (!next) setStep(0);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			onClick: () => setOpen(true),
			children: "Add client"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			title: step === 0 ? "Company" : step === 1 ? "Relationship owner" : "Review",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: step === 0 ? "Who the client is, and what we are taking on." : step === 1 ? "Who looks after this relationship." : "This opens the desk, three pieces of work, and the welcome pack."
				}),
				step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-company",
							children: "Company"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "client-company",
							value: company,
							onChange: (e) => setCompany(e.target.value),
							className: "mt-1"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-name",
							children: "Primary contact"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "client-name",
							value: name,
							onChange: (e) => setName(e.target.value),
							className: "mt-1"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "client-email",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "client-email",
								type: "email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								className: "mt-1"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "client-phone",
								children: "Phone"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "client-phone",
								value: phone,
								onChange: (e) => setPhone(e.target.value),
								className: "mt-1"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-req",
							children: "Requirements"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "client-req",
							value: requirements,
							onChange: (e) => setRequirements(e.target.value),
							className: "mt-1"
						})] })
					]
				}) : null,
				step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-owner",
							title: "The Lance team member responsible for this client relationship.",
							children: "Relationship owner"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "client-owner",
							value: ownerId,
							onChange: (e) => setOwnerId(e.target.value),
							className: "mt-1",
							children: people.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: m.id,
								children: m.displayName
							}, m.id))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-amount",
							children: "Invoice amount, INR"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "client-amount",
							inputMode: "numeric",
							value: amount,
							onChange: (e) => setAmount(e.target.value),
							className: "mt-1",
							placeholder: "0 if not confirmed"
						})] }),
						canProject ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "client-project",
							children: "Project name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "client-project",
							value: projectName,
							onChange: (e) => setProjectName(e.target.value),
							className: "mt-1",
							placeholder: "Optional"
						})] }) : null
					]
				}) : null,
				step === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-4 space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Company"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: company })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Contact"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: name })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Relationship owner"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: owner?.displayName ?? "You" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Project"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: projectName.trim() || "None yet" })]
						})
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex justify-end gap-2",
					children: [step > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "secondary",
						onClick: () => setStep((n) => n - 1),
						children: "Back"
					}) : null, step < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => {
							if (step === 0 && (!company.trim() || !name.trim())) {
								toast.error("Company and contact name are required");
								return;
							}
							setStep((n) => n + 1);
						},
						children: "Continue"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: create.isPending,
						onClick: () => create.mutate(),
						children: create.isPending ? "Creating…" : "Create client"
					})]
				})
			]
		})]
	});
}
//#endregion
export { ClientsPage as component };
