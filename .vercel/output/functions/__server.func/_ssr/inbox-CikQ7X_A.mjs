import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { I as cn, J as relativeTime, q as parseAppHref } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton } from "./router-Cex6epIE.mjs";
import { O as markNotificationsRead, t as Button, w as listNotifications } from "./button-D0Fer5Z9.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inbox-CikQ7X_A.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function InboxPage() {
	const qc = useQueryClient();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const q = useQuery({
		queryKey: ["notifications"],
		queryFn: () => listNotifications()
	});
	const mark = useMutation({
		mutationFn: (id) => markNotificationsRead({ data: id }),
		onSuccess: () => qc.invalidateQueries()
	});
	const rows = (q.data ?? []).filter((n) => FILTERS.find((f) => f.id === filter)?.match(n.type) ?? true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Alerts",
				title: "Inbox",
				description: "What happened, why it matters, and where to go next.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					size: "sm",
					onClick: () => mark.mutate(void 0),
					children: "Mark all read"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1 overflow-x-auto",
				children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(f.id),
					className: cn("h-8 shrink-0 rounded-full px-3 text-sm", filter === f.id ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"),
					children: f.label
				}, f.id))
			}),
			q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Nothing in this list",
				description: "When work needs you, it will land here."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
				className: "divide-y divide-border",
				children: rows.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoticeLink, {
					href: n.href,
					onOpen: () => {
						if (!n.read) mark.mutate(n.id);
					},
					className: cn("block px-4 py-3 transition-colors hover:bg-accent/50", !n.read && "bg-brand/5"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: n.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: n.body
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-[11px] text-muted-foreground",
							children: relativeTime(n.createdAt)
						})]
					})
				}, n.id))
			})
		]
	});
}
var FILTERS = [
	{
		id: "all",
		label: "All",
		match: (_type) => true
	},
	{
		id: "assignments",
		label: "Assignments",
		match: (type) => type === "task" || type === "employee"
	},
	{
		id: "reviews",
		label: "Reviews",
		match: (type) => type === "review" || type === "approved" || type === "changes"
	},
	{
		id: "clients",
		label: "Clients",
		match: (type) => type === "client"
	},
	{
		id: "sales",
		label: "Sales",
		match: (type) => type === "sales" || type === "lead"
	},
	{
		id: "files",
		label: "Files",
		match: (type) => type === "file"
	},
	{
		id: "announcements",
		label: "Announcements",
		match: (type) => type === "announce"
	}
];
function NoticeLink({ href, onOpen, className, children }) {
	const parsed = parseAppHref(href);
	const props = {
		onClick: onOpen,
		className
	};
	if (parsed.kind === "task") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/tasks/$taskId",
		params: { taskId: parsed.id },
		...props,
		children
	});
	if (parsed.kind === "project") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/projects/$projectId",
		params: { projectId: parsed.id },
		...props,
		children
	});
	if (parsed.kind === "employee") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/employees/$employeeId",
		params: { employeeId: parsed.id },
		...props,
		children
	});
	if (parsed.kind === "chat") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/chat",
		search: { channel: parsed.channel },
		...props,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/",
		...props,
		children
	});
}
//#endregion
export { InboxPage as component };
