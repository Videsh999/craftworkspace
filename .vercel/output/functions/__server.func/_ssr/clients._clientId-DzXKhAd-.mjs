import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as formatInr, J as relativeTime, c as CLIENT_WORK_LABEL, l as CLIENT_WORK_STATUSES, o as CLIENT_STATUSES, s as CLIENT_STATUS_LABEL, w as LETTER_KIND_LABEL } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, h as ProgressRail, m as PersonAvatar, p as Badge, u as Route$14 } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { h as updateClientWork, m as saveClient, n as addClientWork, r as addSalesUpdate, s as getClient, t as addClientLetter } from "./clients-C65HSoh8.mjs";
import { i as Textarea, n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/clients._clientId-DzXKhAd-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function clientHealth(client, works) {
	const review = works.filter((work) => work.status === "review").length;
	if (client.workTotal > 0 && client.progress >= 100) return {
		label: "Healthy",
		reason: "Every piece of work on this desk is done."
	};
	if (review > 0) return {
		label: "Needs attention",
		reason: review === 1 ? "1 piece is waiting for review." : `${review} pieces are waiting for review.`
	};
	if (client.status === "onboarding") return {
		label: "Onboarding",
		reason: "The welcome pack is issued. The first pieces of work are still open."
	};
	if (client.progress < 40) return {
		label: "At risk",
		reason: `Only ${client.progress}% of the agreed work is done.`
	};
	return {
		label: "Healthy",
		reason: `${client.progress}% of the agreed work is done, and nothing is waiting for review.`
	};
}
function ClientPage() {
	const { clientId } = Route$14.useParams();
	const { me, members } = useWorkspace();
	const qc = useQueryClient();
	const canView = hasPerm(me.role, "lead.view");
	const canManage = hasPerm(me.role, "lead.manage");
	const q = useQuery({
		queryKey: ["client", clientId],
		queryFn: () => getClient({ data: clientId }),
		enabled: canView
	});
	const refresh = async () => {
		await qc.invalidateQueries({ queryKey: ["client", clientId] });
		await qc.invalidateQueries({ queryKey: ["clients"] });
		await qc.invalidateQueries({ queryKey: ["my-client-work"] });
		await qc.invalidateQueries({ queryKey: ["sales"] });
	};
	const save = useMutation({
		mutationFn: saveClient,
		onSuccess: async () => {
			toast.success("Client updated");
			await refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const addWork = useMutation({
		mutationFn: addClientWork,
		onSuccess: async () => {
			toast.success("Work added");
			await refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const updateWork = useMutation({
		mutationFn: updateClientWork,
		onSuccess: async () => {
			toast.success("Progress saved");
			await refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const letter = useMutation({
		mutationFn: addClientLetter,
		onSuccess: async () => {
			toast.success("Follow-up issued");
			await refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	const sales = useMutation({
		mutationFn: addSalesUpdate,
		onSuccess: async () => {
			toast.success("Sales note saved");
			await refresh();
		},
		onError: (e) => toast.error(e.message)
	});
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "No access",
		description: "The client desk is for the commercial office."
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Client not found",
		description: "They may have been removed."
	});
	const { client, works, letters, sales: notes } = q.data;
	const people = members.filter((m) => m.status !== "disabled");
	function onRecord(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		save.mutate({ data: {
			id: client.id,
			requirements: String(fd.get("requirements") ?? ""),
			status: String(fd.get("status") ?? client.status),
			notes: String(fd.get("notes") ?? ""),
			ownerId: String(fd.get("ownerId") ?? "")
		} });
	}
	function onWork(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		addWork.mutate({ data: {
			clientId: client.id,
			title: String(fd.get("title") ?? ""),
			requirement: String(fd.get("requirement") ?? ""),
			ownerId: String(fd.get("ownerId") ?? "")
		} });
		e.currentTarget.reset();
	}
	function onFollow(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		letter.mutate({ data: {
			clientId: client.id,
			kind: "follow_up",
			body: String(fd.get("body") ?? "")
		} });
		e.currentTarget.reset();
	}
	function onMeet(e) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget);
		sales.mutate({ data: {
			clientId: client.id,
			leadId: client.leadId ?? void 0,
			title: String(fd.get("title") ?? ""),
			body: String(fd.get("body") ?? ""),
			nextStep: String(fd.get("nextStep") ?? "")
		} });
		e.currentTarget.reset();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: CLIENT_STATUS_LABEL[client.status],
				title: client.company || client.name,
				description: `${client.name}${client.email ? ` · ${client.email}` : ""}`,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/clients",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							children: "All clients"
						})
					}), client.leadId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/leads/$leadId",
						params: { leadId: client.leadId },
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							children: "Lead"
						})
					}) : null]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: clientHealth(client, works).label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-muted-foreground",
							children: [
								client.workDone,
								"/",
								client.workTotal,
								" · ",
								client.progress,
								"%"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: client.progress }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: clientHealth(client, works).reason
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[1.15fr_0.85fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold",
							children: "Requirements and status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-3",
							onSubmit: onRecord,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "requirements",
										children: "What the client needs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "requirements",
										name: "requirements",
										defaultValue: client.requirements,
										readOnly: !canManage
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "status",
											children: "Status"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
											id: "status",
											name: "status",
											defaultValue: client.status,
											disabled: !canManage,
											children: CLIENT_STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s,
												children: CLIENT_STATUS_LABEL[s]
											}, s))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "ownerId",
											title: "The Lance team member responsible for this client relationship.",
											children: "Relationship owner"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											id: "ownerId",
											name: "ownerId",
											defaultValue: client.ownerId ?? "",
											disabled: !canManage,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Unassigned"
											}), people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: p.id,
												children: p.displayName
											}, p.id))]
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "notes",
										children: "Internal notes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "notes",
										name: "notes",
										defaultValue: client.notes,
										readOnly: !canManage
									})]
								}),
								canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "submit",
										size: "sm",
										disabled: save.isPending,
										children: "Save record"
									})
								}) : null
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold",
								children: "Work and how far it is"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 space-y-4",
								children: works.map((w) => {
									const owner = members.find((m) => m.id === w.ownerId);
									const canEdit = canManage || w.ownerId === me.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "rounded-xl border border-border p-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mb-2 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-medium",
													children: w.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													tone: w.percent >= 100 ? "ok" : w.percent > 0 ? "brand" : "muted",
													children: [w.percent, "%"]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: w.percent }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
												className: "mt-3 space-y-2",
												onSubmit: (e) => {
													e.preventDefault();
													const fd = new FormData(e.currentTarget);
													updateWork.mutate({ data: {
														id: w.id,
														percent: Number(fd.get("percent") || 0),
														status: String(fd.get("status") || w.status),
														requirement: String(fd.get("requirement") ?? ""),
														ownerId: String(fd.get("ownerId") ?? ""),
														note: String(fd.get("note") ?? "")
													} });
												},
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														name: "requirement",
														defaultValue: w.requirement,
														readOnly: !canEdit,
														className: "min-h-16"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
														name: "note",
														defaultValue: w.note,
														readOnly: !canEdit,
														placeholder: "Latest update",
														className: "min-h-16"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "grid gap-2 sm:grid-cols-3",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
																name: "percent",
																type: "number",
																min: 0,
																max: 100,
																defaultValue: w.percent,
																readOnly: !canEdit
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
																name: "status",
																defaultValue: w.status,
																disabled: !canEdit,
																children: CLIENT_WORK_STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: s,
																	children: CLIENT_WORK_LABEL[s]
																}, s))
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
																name: "ownerId",
																"aria-label": "Assigned to",
																defaultValue: w.ownerId ?? "",
																disabled: !canManage,
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: "",
																	children: "Unassigned"
																}), people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
																	value: p.id,
																	children: p.displayName
																}, p.id))]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "flex items-center gap-2 text-xs text-muted-foreground",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
																person: owner,
																size: "sm"
															}), owner?.displayName ?? "Unassigned"]
														}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
															type: "submit",
															size: "sm",
															variant: "secondary",
															disabled: updateWork.isPending,
															children: "Save"
														}) : null]
													})
												]
											})
										]
									}, w.id);
								})
							}),
							canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-5 space-y-2 border-t border-border pt-4",
								onSubmit: onWork,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: "Add a piece of work"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										name: "title",
										required: true,
										placeholder: "What is being built"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										name: "requirement",
										placeholder: "The requirement, in the client’s words",
										className: "min-h-16"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
										name: "ownerId",
										"aria-label": "Assigned to",
										defaultValue: me.id,
										children: people.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: p.id,
											children: p.displayName
										}, p.id))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "submit",
											size: "sm",
											disabled: addWork.isPending,
											children: "Add work"
										})
									})
								]
							}) : null
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold",
								children: "Notes issued"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Welcome, thank-you and invoice are issued the moment onboarding starts. Copy or open mail — Lance does not send email from the server."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-4 space-y-4",
								children: letters.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LetterCard, {
									subject: note.subject,
									body: note.body,
									kind: note.kind,
									email: client.email,
									amount: note.amountInr
								}, note.id))
							}),
							canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-5 space-y-2 border-t border-border pt-4",
								onSubmit: onFollow,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "follow",
										children: "Immediate follow-up"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "follow",
										name: "body",
										required: true,
										placeholder: "What we promised on the call, and the next date."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "submit",
											size: "sm",
											disabled: letter.isPending,
											children: "Issue follow-up"
										})
									})
								]
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base font-semibold",
								children: "Sales meetings"
							}),
							notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: "No meeting notes yet."
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 space-y-3",
								children: notes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: n.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-muted-foreground",
											children: n.body
										}),
										n.nextStep ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs text-muted-foreground",
											children: ["Next: ", n.nextStep]
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-muted-foreground",
											children: relativeTime(n.metAt)
										})
									]
								}, n.id))
							}),
							canManage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-4 space-y-2",
								onSubmit: onMeet,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										name: "title",
										required: true,
										placeholder: "Meeting title"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										name: "body",
										required: true,
										placeholder: "What was said",
										className: "min-h-16"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										name: "nextStep",
										placeholder: "Next step"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "submit",
											size: "sm",
											variant: "secondary",
											disabled: sales.isPending,
											children: "Log meeting"
										})
									})
								]
							}) : null
						]
					})]
				})]
			})
		]
	});
}
function LetterCard({ subject, body, kind, email, amount }) {
	const [open, setOpen] = (0, import_react.useState)(kind === "welcome" || kind === "invoice");
	const href = `mailto:${email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-xl border border-border p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex w-full items-start justify-between gap-2 text-left",
				onClick: () => setOpen((v) => !v),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm font-medium",
					children: subject
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[11px] text-muted-foreground",
					children: [
						LETTER_KIND_LABEL[kind],
						" · Issued",
						amount ? ` · ${formatInr(amount)}` : ""
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					tone: "ok",
					children: "Issued"
				})]
			}),
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "mt-3 whitespace-pre-wrap font-sans text-sm text-muted-foreground",
				children: body
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "secondary",
					onClick: () => {
						navigator.clipboard.writeText(`${subject}\n\n${body}`).then(() => toast.success("Copied"), () => toast.error("Could not copy"));
					},
					children: "Copy"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						size: "sm",
						children: "Open in mail"
					})
				})]
			})
		]
	});
}
//#endregion
export { ClientPage as component };
