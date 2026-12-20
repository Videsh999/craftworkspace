import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as formatInr, H as formatShortDate, J as relativeTime, S as LEAD_TEMP_LABEL, b as LEAD_STAGE_LABEL, g as LEAD_ACTIVITY_LABEL, h as LEAD_ACTIVITY_KINDS, m as FINANCE_KIND_LABEL, p as FINANCE_CATEGORY_LABEL, v as LEAD_SOURCE_LABEL, x as LEAD_TEMPS, y as LEAD_STAGES } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, h as ProgressRail, m as PersonAvatar, p as Badge, s as Route$9 } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { c as issueClientPack } from "./clients-C65HSoh8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { c as getLead, d as updateLead, t as addLeadActivity } from "./commercial-DENZ1OcU.mjs";
import { n as PostFinanceDialog } from "./commercial-dialogs-B_ScOwhC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads._leadId-Di-xWCJB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function stageTone(stage) {
	if (stage === "won") return "ok";
	if (stage === "lost") return "danger";
	if (stage === "negotiation" || stage === "proposal") return "warn";
	if (stage === "qualified") return "brand";
	if (stage === "contacted") return "info";
	return "muted";
}
function LeadDetailPage() {
	const { leadId } = Route$9.useParams();
	const { me, members } = useWorkspace();
	const qc = useQueryClient();
	const canView = hasPerm(me.role, "lead.view");
	const q = useQuery({
		queryKey: ["lead", leadId],
		queryFn: () => getLead({ data: leadId }),
		enabled: canView
	});
	const canManage = hasPerm(me.role, "lead.manage");
	const canMoney = hasPerm(me.role, "finance.manage");
	const [lostOpen, setLostOpen] = (0, import_react.useState)(false);
	const save = useMutation({
		mutationFn: (data) => updateLead({ data }),
		onSuccess: async (r) => {
			toast.success(r.issued ? "Client opened. Welcome, thank-you and invoice issued." : "Lead updated");
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	const activity = useMutation({
		mutationFn: (data) => addLeadActivity({ data }),
		onSuccess: async () => {
			toast.success("Follow-up logged");
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "No access",
		description: "Leads are visible to the commercial desk."
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Lead not found",
		description: "It may have been removed, or you don’t have access."
	});
	const { lead, activities, money, clientId } = q.data;
	const owner = members.find((m) => m.id === lead.ownerId);
	const owners = members.filter((m) => m.status === "active" && [
		"ceo",
		"founder",
		"executive_assistant",
		"manager"
	].includes(m.role));
	const billed = money.filter((e) => e.kind === "revenue").reduce((s, e) => s + e.amountInr, 0);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const overdue = Boolean(lead.nextFollowUp && lead.nextFollowUp < today && lead.stage !== "won" && lead.stage !== "lost");
	function onMeta(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		save.mutate({
			id: lead.id,
			name: String(fd.get("name") ?? lead.name),
			company: String(fd.get("company") ?? lead.company),
			email: String(fd.get("email") ?? "") || void 0,
			phone: String(fd.get("phone") ?? "") || void 0,
			title: String(fd.get("title") ?? ""),
			source: String(fd.get("source") || lead.source),
			stage: String(fd.get("stage") || lead.stage),
			temperature: String(fd.get("temperature") || lead.temperature),
			valueInr: Number(fd.get("valueInr") || 0),
			ownerId: String(fd.get("ownerId") || "") || void 0,
			nextFollowUp: String(fd.get("nextFollowUp") || "") || void 0,
			city: String(fd.get("city") ?? "") || void 0,
			industry: String(fd.get("industry") ?? "") || void 0,
			notes: String(fd.get("notes") ?? "")
		});
	}
	function onFollow(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		const body = String(fd.get("body") ?? "");
		activity.mutate({
			leadId: lead.id,
			kind: String(fd.get("kind") || "follow_up"),
			body,
			nextFollowUp: String(fd.get("nextFollowUp") || "") || void 0
		});
		e.currentTarget.reset();
	}
	function onLost(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		save.mutate({
			id: lead.id,
			name: lead.name,
			stage: "lost",
			lostReason: String(fd.get("lostReason") ?? "")
		});
		setLostOpen(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: LEAD_SOURCE_LABEL[lead.source],
				title: lead.company || lead.name,
				description: `${lead.name}${lead.title ? ` · ${lead.title}` : ""}${lead.city ? ` · ${lead.city}` : ""}`,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/leads",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								children: "Pipeline"
							})
						}),
						clientId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/clients/$clientId",
							params: { clientId },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								children: "Client desk"
							})
						}) : canManage && lead.stage === "won" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => issueClientPack({ data: lead.id }).then(async (r) => {
								toast.success(r.issued ? "Welcome, thank-you and invoice issued." : "Client already open");
								await qc.invalidateQueries();
							}, (e) => toast.error(e.message)),
							children: "Issue welcome pack"
						}) : null,
						canManage && lead.stage !== "won" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => save.mutate({
								id: lead.id,
								name: lead.name,
								stage: "won"
							}),
							disabled: save.isPending,
							children: "Mark won"
						}) : null,
						canManage && lead.stage !== "lost" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							onClick: () => setLostOpen((v) => !v),
							children: "Lost"
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: stageTone(lead.stage),
						children: LEAD_STAGE_LABEL[lead.stage]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: lead.temperature === "hot" ? "danger" : lead.temperature === "warm" ? "warn" : "muted",
						children: LEAD_TEMP_LABEL[lead.temperature]
					}),
					overdue ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: "danger",
						children: "Follow-up overdue"
					}) : null,
					lead.lostReason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: "danger",
						children: lead.lostReason
					}) : null
				]
			}),
			lostOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Why did this stall?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-3 flex flex-col gap-3 sm:flex-row",
					onSubmit: onLost,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						name: "lostReason",
						required: true,
						placeholder: "Chose incumbent, budget, timing…",
						className: "flex-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "secondary",
						size: "sm",
						children: "Record loss"
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
							children: "Deal value"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-display text-2xl font-semibold tabular-nums",
							children: formatInr(lead.valueInr)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
								children: "Score"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-display text-2xl font-semibold tabular-nums",
								children: lead.score
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
								value: lead.score,
								className: "mt-3"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
								children: "Billed"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 font-display text-2xl font-semibold tabular-nums",
								children: formatInr(billed)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-[11px] text-muted-foreground",
								children: [money.length, " entries"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase",
							children: "Assigned to"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, { person: owner }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: owner?.displayName ?? "Unassigned"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[1.2fr_0.8fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold",
								children: "Log a follow-up"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "What happened, and when you will next speak. Overdue dates sit on the pipeline until you move them."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-4 space-y-3",
								onSubmit: onFollow,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid gap-3 sm:grid-cols-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "kind",
												children: "Type"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
												id: "kind",
												name: "kind",
												defaultValue: "follow_up",
												children: LEAD_ACTIVITY_KINDS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: k,
													children: LEAD_ACTIVITY_LABEL[k]
												}, k))
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "next",
												children: "Next follow-up"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "next",
												name: "nextFollowUp",
												type: "date",
												defaultValue: lead.nextFollowUp ?? ""
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "body",
											children: "What happened"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
											id: "body",
											name: "body",
											required: true,
											placeholder: "Called Sameer. Legal wants SLA language by Friday."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "submit",
											size: "sm",
											disabled: activity.isPending,
											children: activity.isPending ? "Saving…" : "Log follow-up"
										})
									})
								]
							})
						]
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold",
							children: "Activity"
						}), activities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted-foreground",
							children: "No notes yet. The first call starts the record."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-4",
							children: activities.map((a) => {
								const actor = members.find((m) => m.id === a.actorId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
										person: actor,
										size: "sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-baseline gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sm",
														children: actor?.displayName ?? "Someone"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
														tone: "muted",
														children: LEAD_ACTIVITY_LABEL[a.kind]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] text-muted-foreground",
														children: relativeTime(a.createdAt)
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-sm text-muted-foreground",
												children: a.body
											}),
											a.nextFollowUp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1 text-[11px] text-muted-foreground",
												children: ["Next ", formatShortDate(a.nextFollowUp)]
											}) : null
										]
									})]
								}, a.id);
							})
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold",
							children: "Record"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-3",
							onSubmit: onMeta,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "name",
										children: "Contact"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "name",
										name: "name",
										defaultValue: lead.name,
										required: true,
										readOnly: !canManage
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "company",
										children: "Company"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "company",
										name: "company",
										defaultValue: lead.company,
										readOnly: !canManage
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "email",
												children: "Email"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "email",
												name: "email",
												type: "email",
												defaultValue: lead.email ?? "",
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "phone",
												children: "Phone"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "phone",
												name: "phone",
												defaultValue: lead.phone ?? "",
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "title",
												children: "Title"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "title",
												name: "title",
												defaultValue: lead.title,
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "valueInr",
												children: "Value (₹)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "valueInr",
												name: "valueInr",
												type: "number",
												min: 0,
												defaultValue: lead.valueInr,
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "stage",
												children: "Stage"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
												id: "stage",
												name: "stage",
												defaultValue: lead.stage,
												disabled: !canManage,
												children: LEAD_STAGES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: s,
													children: LEAD_STAGE_LABEL[s]
												}, s))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "temperature",
												children: "Temperature"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
												id: "temperature",
												name: "temperature",
												defaultValue: lead.temperature,
												disabled: !canManage,
												children: LEAD_TEMPS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: s,
													children: LEAD_TEMP_LABEL[s]
												}, s))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "ownerId",
												children: "Assigned to"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
												id: "ownerId",
												name: "ownerId",
												defaultValue: lead.ownerId ?? me.id,
												disabled: !canManage,
												children: owners.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: p.id,
													children: p.displayName
												}, p.id))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "nextFollowUp",
												children: "Next follow-up"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "nextFollowUp",
												name: "nextFollowUp",
												type: "date",
												defaultValue: lead.nextFollowUp ?? "",
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "city",
												children: "City"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "city",
												name: "city",
												defaultValue: lead.city ?? "",
												readOnly: !canManage
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "industry",
												children: "Industry"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												id: "industry",
												name: "industry",
												defaultValue: lead.industry ?? "",
												readOnly: !canManage
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "notes",
										children: "Notes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "notes",
										name: "notes",
										defaultValue: lead.notes,
										readOnly: !canManage
									})]
								}),
								canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "submit",
										size: "sm",
										variant: "secondary",
										disabled: save.isPending,
										children: "Save record"
									})
								}) : null
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold",
								children: "Money"
							}), canMoney ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostFinanceDialog, {
								defaultKind: "revenue",
								leadId: lead.id,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "secondary",
									children: "Post"
								})
							}) : null]
						}), money.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Nothing billed against this lead yet. Marking a deal won posts the value as project revenue."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: money.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm",
										children: e.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-muted-foreground",
										children: [
											FINANCE_KIND_LABEL[e.kind],
											" · ",
											FINANCE_CATEGORY_LABEL[e.category] ?? e.category,
											" · ",
											formatShortDate(e.entryDate)
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `text-sm tabular-nums ${e.kind === "revenue" ? "text-ok" : "text-foreground"}`,
									children: [e.kind === "revenue" ? "+" : "−", formatInr(e.amountInr)]
								})]
							}, e.id))
						})]
					})]
				})]
			})
		]
	});
}
//#endregion
export { LeadDetailPage as component };
