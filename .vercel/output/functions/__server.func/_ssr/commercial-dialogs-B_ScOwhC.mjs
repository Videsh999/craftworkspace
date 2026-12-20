import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { A as REVENUE_CATEGORIES, S as LEAD_TEMP_LABEL, _ as LEAD_SOURCES, b as LEAD_STAGE_LABEL, f as EXPENSE_CATEGORIES, p as FINANCE_CATEGORY_LABEL, v as LEAD_SOURCE_LABEL, x as LEAD_TEMPS, y as LEAD_STAGES } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./overlay-d2SFYLJ8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { a as createLead, i as createFinance } from "./commercial-DENZ1OcU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/commercial-dialogs-B_ScOwhC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CreateLeadDialog({ children }) {
	const { members, me } = useWorkspace();
	const qc = useQueryClient();
	const navigate = useNavigate();
	const [open, setOpen] = (0, import_react.useState)(false);
	const owners = members.filter((m) => m.status === "active" && [
		"ceo",
		"founder",
		"executive_assistant",
		"manager"
	].includes(m.role));
	const mut = useMutation({
		mutationFn: (payload) => createLead({ data: payload }),
		onSuccess: async (res) => {
			toast.success("Lead opened");
			setOpen(false);
			await qc.invalidateQueries();
			if (res.id) await navigate({
				to: "/leads/$leadId",
				params: { leadId: res.id }
			});
		},
		onError: (e) => toast.error(e.message)
	});
	function onSubmit(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		mut.mutate({
			name: String(fd.get("name") ?? ""),
			company: String(fd.get("company") ?? ""),
			email: String(fd.get("email") ?? "") || void 0,
			phone: String(fd.get("phone") ?? "") || void 0,
			title: String(fd.get("title") ?? ""),
			source: String(fd.get("source") || "inbound"),
			stage: String(fd.get("stage") || "new"),
			temperature: String(fd.get("temperature") || "warm"),
			valueInr: Number(fd.get("valueInr") || 0),
			ownerId: String(fd.get("ownerId") || me.id),
			nextFollowUp: String(fd.get("nextFollowUp") || "") || void 0,
			city: String(fd.get("city") ?? "") || void 0,
			industry: String(fd.get("industry") ?? "") || void 0,
			notes: String(fd.get("notes") ?? "")
		});
	}
	if (!hasPerm(me.role, "lead.manage")) return children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			title: "New lead",
			className: "w-[min(100%-1.5rem,36rem)]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 grid gap-3 sm:grid-cols-2",
				onSubmit,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-name",
							children: "Contact"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-name",
							name: "name",
							required: true,
							placeholder: "Priya Menon",
							autoFocus: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-company",
							children: "Company"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-company",
							name: "company",
							placeholder: "Coastal Estates"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-email",
							children: "Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-email",
							name: "email",
							type: "email",
							placeholder: "hello@company.com"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-phone",
							children: "Phone"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-phone",
							name: "phone",
							placeholder: "+91 …"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-title",
							children: "Title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-title",
							name: "title",
							placeholder: "Head of Sales"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-value",
							children: "Deal value (₹)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-value",
							name: "valueInr",
							type: "number",
							min: 0,
							step: 1e3,
							placeholder: "480000"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-source",
							children: "Source"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "lead-source",
							name: "source",
							defaultValue: "inbound",
							children: LEAD_SOURCES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: LEAD_SOURCE_LABEL[s]
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-stage",
							children: "Stage"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "lead-stage",
							name: "stage",
							defaultValue: "new",
							children: LEAD_STAGES.filter((s) => s !== "won" && s !== "lost").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: LEAD_STAGE_LABEL[s]
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-temp",
							children: "Temperature"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "lead-temp",
							name: "temperature",
							defaultValue: "warm",
							children: LEAD_TEMPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: LEAD_TEMP_LABEL[s]
							}, s))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-owner",
							children: "Assigned to"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "lead-owner",
							name: "ownerId",
							defaultValue: me.id,
							children: owners.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: p.id,
								children: p.displayName
							}, p.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-follow",
							children: "Next follow-up"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-follow",
							name: "nextFollowUp",
							type: "date"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-city",
							children: "City"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-city",
							name: "city",
							placeholder: "Bengaluru"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-industry",
							children: "Industry"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "lead-industry",
							name: "industry",
							placeholder: "Healthcare"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "lead-notes",
							children: "Notes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "lead-notes",
							name: "notes",
							placeholder: "What they need, timeline, politics"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2 flex justify-end gap-2 pt-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: mut.isPending,
							children: mut.isPending ? "Opening…" : "Open lead"
						})
					})
				]
			})
		})]
	});
}
function PostFinanceDialog({ children, defaultKind = "expense", leadId }) {
	const { me } = useWorkspace();
	const qc = useQueryClient();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [kind, setKind] = (0, import_react.useState)(defaultKind);
	const cats = kind === "revenue" ? REVENUE_CATEGORIES : EXPENSE_CATEGORIES;
	const mut = useMutation({
		mutationFn: (payload) => createFinance({ data: payload }),
		onSuccess: async () => {
			toast.success(kind === "revenue" ? "Revenue posted" : "Cost posted");
			setOpen(false);
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	function onSubmit(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		mut.mutate({
			kind,
			category: String(fd.get("category") || "other"),
			amountInr: Number(fd.get("amountInr") || 0),
			entryDate: String(fd.get("entryDate") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)),
			title: String(fd.get("title") ?? ""),
			notes: String(fd.get("notes") ?? ""),
			vendor: String(fd.get("vendor") ?? "") || void 0,
			leadId: leadId || void 0,
			status: "posted"
		});
	}
	if (!hasPerm(me.role, "finance.manage")) return children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: (v) => {
			setOpen(v);
			if (v) setKind(defaultKind);
		},
		children: [children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			title: kind === "revenue" ? "Post revenue" : "Post a cost",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 space-y-3",
				onSubmit,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1",
						children: ["revenue", "expense"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setKind(k),
							className: `h-9 rounded-lg text-sm ${kind === k ? "bg-card text-foreground shadow-soft" : "text-muted-foreground"}`,
							children: k === "revenue" ? "Revenue" : "Cost"
						}, k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "fin-title",
							children: "Title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "fin-title",
							name: "title",
							required: true,
							placeholder: kind === "revenue" ? "Milestone invoice" : "Payroll, tools, vendor",
							autoFocus: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "fin-amount",
									children: "Amount (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "fin-amount",
									name: "amountInr",
									type: "number",
									min: 1,
									step: 100,
									required: true,
									placeholder: "45000"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "fin-date",
									children: "Date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "fin-date",
									name: "entryDate",
									type: "date",
									required: true,
									defaultValue: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "fin-cat",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
									id: "fin-cat",
									name: "category",
									defaultValue: cats[0],
									children: cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: FINANCE_CATEGORY_LABEL[c] ?? c
									}, c))
								}, kind)]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "fin-vendor",
									children: "Vendor / client"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "fin-vendor",
									name: "vendor",
									placeholder: "Optional"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "fin-notes",
							children: "Notes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "fin-notes",
							name: "notes",
							placeholder: "Invoice number, period, context"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end pt-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: mut.isPending,
							children: mut.isPending ? "Posting…" : "Post"
						})
					})
				]
			})
		})]
	});
}
//#endregion
export { PostFinanceDialog as n, CreateLeadDialog as t };
