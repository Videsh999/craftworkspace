import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate } from "./utils-BQsWgVP8.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, h as ProgressRail, m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { T as listProjects, t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { t as Input } from "./forms-qnETzSn8.mjs";
import { t as CreateProjectDialog } from "./create-dialogs-DHFonI7t.mjs";
import { n as PageHeader, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/projects.index-B8oeI4Oc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProjectsPage() {
	const { members, me } = useWorkspace();
	const q = useQuery({
		queryKey: ["projects"],
		queryFn: () => listProjects()
	});
	const [query, setQuery] = (0, import_react.useState)("");
	const [view, setView] = (0, import_react.useState)("list");
	(0, import_react.useEffect)(() => {
		const saved = localStorage.getItem("lance-projects-view");
		if (saved === "grid" || saved === "list") setView(saved);
	}, []);
	const rows = (0, import_react.useMemo)(() => {
		const all = q.data ?? [];
		const needle = query.trim().toLowerCase();
		if (!needle) return all;
		return all.filter((project) => project.name.toLowerCase().includes(needle) || project.description.toLowerCase().includes(needle));
	}, [q.data, query]);
	const summary = (0, import_react.useMemo)(() => {
		const all = q.data ?? [];
		return {
			active: all.filter((project) => project.status === "active").length,
			planning: all.filter((project) => project.status === "planning").length,
			attention: all.filter((project) => project.taskOverdue > 0 || project.taskBlocked > 0).length,
			completed: all.filter((project) => project.status === "completed").length
		};
	}, [q.data]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Delivery",
			title: "Projects",
			description: "Active work, counted from the tasks on each project.",
			actions: hasPerm(me.role, "project.create") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateProjectDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "New project" }) }) : null
		}), q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40" }) : !q.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No projects yet",
			description: "Create the first project. Tasks, files, and meetings hang off it."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
						label: "Active",
						value: summary.active
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
						label: "Planning",
						value: summary.planning
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
						label: "Need attention",
						value: summary.attention
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, {
						label: "Completed",
						value: summary.completed
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: query,
					onChange: (event) => setQuery(event.target.value),
					placeholder: "Search projects",
					className: "sm:max-w-xs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 sm:ml-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: view === "list" ? "default" : "secondary",
						onClick: () => {
							setView("list");
							localStorage.setItem("lance-projects-view", "list");
						},
						children: "List"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: view === "grid" ? "default" : "secondary",
						onClick: () => {
							setView("grid");
							localStorage.setItem("lance-projects-view", "grid");
						},
						children: "Grid"
					})]
				})]
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No projects match",
				description: "Try another name."
			}) : view === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-border",
				children: rows.map((project) => {
					const owner = members.find((member) => member.id === project.ownerId);
					const open = project.taskTotal - project.taskDone;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/projects/$projectId",
						params: { projectId: project.id },
						className: "grid gap-2 py-3 sm:grid-cols-[minmax(0,1.4fr)_8rem_7rem_6rem] sm:items-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block truncate text-sm font-medium",
									children: project.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block truncate text-xs text-muted-foreground",
									children: [
										owner?.displayName ?? "No project lead",
										" · ",
										project.status.replace("_", " "),
										project.dueDate ? ` · due ${formatShortDate(project.dueDate)}` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted-foreground",
								children: [
									project.progress,
									"% · ",
									open,
									" open"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: healthOf(project)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: project.progress })
						]
					}) }, project.id);
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: rows.map((project) => {
					const owner = members.find((member) => member.id === project.ownerId);
					const open = project.taskTotal - project.taskDone;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/projects/$projectId",
						params: { projectId: project.id },
						className: "rounded-2xl border border-border bg-card p-4 shadow-soft hover:bg-accent/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium tracking-tight",
									children: project.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs capitalize text-muted-foreground",
									children: project.status.replace("_", " ")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									owner?.displayName ?? "No project lead",
									" · ",
									open,
									" open · ",
									healthOf(project)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
									person: owner,
									size: "sm"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs tabular-nums text-muted-foreground",
									children: [project.progress, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
								value: project.progress,
								className: "mt-2"
							})
						]
					}, project.id);
				})
			})
		] })]
	});
}
function healthOf(project) {
	if (project.status === "completed") return "Completed";
	if (project.taskBlocked > 0) return project.taskBlocked === 1 ? "Blocked · 1 task" : `Blocked · ${project.taskBlocked} tasks`;
	if (project.taskOverdue > 0) return project.taskOverdue === 1 ? "At risk · 1 overdue" : `At risk · ${project.taskOverdue} overdue`;
	return "On track";
}
function Summary({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-3 py-3 sm:border-l sm:first:border-l-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-2xl font-semibold tabular-nums",
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		})]
	});
}
//#endregion
export { ProjectsPage as component };
