import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { D as PRIORITIES, I as cn, O as PRIORITY_LABEL } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { T as listProjects, h as getDashboard, l as createTask, t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./overlay-d2SFYLJ8.mjs";
import { n as addClientWork, u as listClients } from "./clients-C65HSoh8.mjs";
import { i as Textarea, n as Label, t as Input } from "./forms-qnETzSn8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assign-work-BrCI1gNI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AssignWorkDialog({ children, open: controlledOpen, onOpenChange, defaultAssigneeId }) {
	const { members, me } = useWorkspace();
	const canClient = hasPerm(me.role, "lead.manage");
	const [internalOpen, setInternalOpen] = (0, import_react.useState)(false);
	const open = controlledOpen ?? internalOpen;
	const setOpen = onOpenChange ?? setInternalOpen;
	const projects = useQuery({
		queryKey: ["projects"],
		queryFn: () => listProjects(),
		enabled: open
	}).data ?? [];
	const load = useQuery({
		queryKey: ["dashboard"],
		queryFn: () => getDashboard(),
		enabled: open
	});
	const clientsQuery = useQuery({
		queryKey: ["clients"],
		queryFn: () => listClients(),
		enabled: canClient
	});
	const clients = clientsQuery.data ?? [];
	const firstClientId = clientsQuery.data?.[0]?.id ?? "";
	const qc = useQueryClient();
	const [kind, setKind] = (0, import_react.useState)("task");
	const [who, setWho] = (0, import_react.useState)(defaultAssigneeId ?? "");
	const [title, setTitle] = (0, import_react.useState)("");
	const [detail, setDetail] = (0, import_react.useState)("");
	const [priority, setPriority] = (0, import_react.useState)("medium");
	const [due, setDue] = (0, import_react.useState)("");
	const [projectId, setProjectId] = (0, import_react.useState)("");
	const [clientId, setClientId] = (0, import_react.useState)("");
	const people = members.filter((m) => m.status === "active");
	const openById = new Map((load.data?.workload ?? []).map((row) => [row.profileId, row.active]));
	const lateById = new Map((load.data?.workload ?? []).map((row) => [row.profileId, row.overdue]));
	const ranked = [...people].sort((a, b) => (openById.get(a.id) ?? 0) - (openById.get(b.id) ?? 0) || a.displayName.localeCompare(b.displayName));
	const suggested = new Set(ranked.slice(0, 2).map((person) => person.id));
	const chosen = people.find((person) => person.id === who);
	const wasOpen = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (open && !wasOpen.current) {
			setKind("task");
			setWho(defaultAssigneeId ?? "");
			setTitle("");
			setDetail("");
			setPriority("medium");
			setDue("");
			setProjectId("");
			setClientId(firstClientId);
		}
		wasOpen.current = open;
	}, [
		open,
		defaultAssigneeId,
		firstClientId
	]);
	(0, import_react.useEffect)(() => {
		if (open && !clientId && firstClientId) setClientId(firstClientId);
	}, [
		open,
		clientId,
		firstClientId
	]);
	const assignTask = useMutation({
		mutationFn: () => createTask({ data: {
			title,
			description: detail,
			assigneeId: who,
			priority,
			dueDate: due || void 0,
			projectId: projectId || void 0,
			status: "todo"
		} }),
		onSuccess: async () => {
			const name = people.find((p) => p.id === who)?.displayName ?? "them";
			toast.success(`Assigned to ${name}`);
			setOpen(false);
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	const assignClient = useMutation({
		mutationFn: () => addClientWork({ data: {
			clientId,
			title,
			requirement: detail,
			ownerId: who
		} }),
		onSuccess: async () => {
			const name = people.find((p) => p.id === who)?.displayName ?? "them";
			toast.success(`Client work assigned to ${name}`);
			setOpen(false);
			await qc.invalidateQueries();
		},
		onError: (e) => toast.error(e.message)
	});
	const pending = assignTask.isPending || assignClient.isPending;
	const clientReady = kind === "task" || Boolean(clientId) && clients.length > 0;
	function submit() {
		if (!title.trim()) {
			toast.error("Name the work");
			return;
		}
		if (!who) {
			toast.error("Choose who will do it");
			return;
		}
		if (kind === "client") assignClient.mutate();
		else assignTask.mutate();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			title: "Assign work",
			className: "max-h-[min(100%-2rem,40rem)] overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "They will see it on My Work and can update status, progress and notes."
				}),
				canClient ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid grid-cols-2 rounded-full bg-secondary p-1",
					children: [["task", "Task"], ["client", "Client work"]].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setKind(id),
						className: cn("h-9 rounded-full text-sm", kind === id ? "bg-card text-foreground shadow-soft" : "text-muted-foreground"),
						children: label
					}, id))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "assign-title",
								children: "What"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "assign-title",
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: kind === "client" ? "Patient portal screens" : "What needs to be done?",
								autoFocus: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "assign-detail",
								children: kind === "client" ? "Requirement" : "Context"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "assign-detail",
								value: detail,
								onChange: (e) => setDetail(e.target.value),
								placeholder: "What done looks like",
								className: "min-h-16"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Who" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Suggested means fewer open tasks. Nothing is assigned until you confirm."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "max-h-44 space-y-1 overflow-y-auto pr-1",
									children: ranked.map((p) => {
										const on = who === p.id;
										const openCount = openById.get(p.id) ?? 0;
										const lateCount = lateById.get(p.id) ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setWho(p.id),
											className: cn("flex h-11 w-full items-center gap-3 rounded-xl px-2 text-left text-sm", on ? "bg-primary text-primary-foreground" : "hover:bg-accent"),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
													person: p,
													size: "sm"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "min-w-0 flex-1 truncate",
													children: p.displayName
												}),
												suggested.has(p.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: cn("text-[11px]", on ? "text-primary-foreground/80" : "text-muted-foreground"),
													children: "Suggested"
												}) : null,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: cn("text-xs tabular-nums", on ? "text-primary-foreground/70" : "text-muted-foreground"),
													children: [
														openCount,
														" open",
														lateCount ? ` · ${lateCount} late` : ""
													]
												})
											]
										}, p.id);
									})
								})
							]
						}),
						kind === "client" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "assign-client",
								children: "Client"
							}), clients.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No clients yet. Win a lead or open the client desk first."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "assign-client",
								value: clientId,
								onChange: (e) => setClientId(e.target.value),
								className: "h-11 w-full rounded-xl border border-input bg-secondary px-3 text-sm",
								children: clients.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c.id,
									children: c.company || c.name
								}, c.id))
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "assign-project",
									children: "Project"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									id: "assign-project",
									value: projectId,
									onChange: (e) => setProjectId(e.target.value),
									className: "h-11 w-full rounded-xl border border-input bg-secondary px-3 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "None"
									}), projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: p.id,
										children: p.name
									}, p.id))]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "assign-due",
									children: "Due"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "assign-due",
									type: "date",
									value: due,
									onChange: (e) => setDue(e.target.value),
									className: "h-11"
								})]
							})]
						}),
						kind === "task" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Priority" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: PRIORITIES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setPriority(p),
									className: cn("h-9 rounded-full px-3 text-sm", priority === p ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"),
									children: PRIORITY_LABEL[p]
								}, p))
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							className: "h-11 w-full",
							disabled: pending || !clientReady,
							onClick: submit,
							children: pending ? "Assigning…" : chosen ? `Assign to ${chosen.displayName.split(" ")[0]}` : "Assign"
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { AssignWorkDialog as t };
