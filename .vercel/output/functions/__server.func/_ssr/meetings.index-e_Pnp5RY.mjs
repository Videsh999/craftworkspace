import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate, J as relativeTime } from "./utils-BQsWgVP8.mjs";
import { r as Video } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { i as listMeetings } from "./meetings-DOExv0St.mjs";
import { n as googleMeetHref } from "./meet-u6c1YlFQ.mjs";
import { n as MeetDialog } from "./meet-dialog-CL19obTY.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meetings.index-e_Pnp5RY.js
var import_jsx_runtime = require_jsx_runtime();
function MeetingsPage() {
	const { members } = useWorkspace();
	const q = useQuery({
		queryKey: ["meetings"],
		queryFn: () => listMeetings(),
		refetchInterval: 15e3
	});
	const live = (q.data ?? []).filter((m) => m.status === "live");
	const upcoming = (q.data ?? []).filter((m) => m.status === "scheduled");
	const past = (q.data ?? []).filter((m) => m.status === "ended" || m.status === "cancelled");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Communication",
			title: "Meetings",
			description: "Save who is meeting, then paste the Google Meet room so everyone joins the same call.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), "Start meeting"] }) })
		}), q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }) : (q.data ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No meetings yet",
			description: "Start an instant meeting from here, a team, a project, or someone’s profile."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				live.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Live now"
					}), live.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetingCard, {
						meeting: m,
						members
					}, m.id))]
				}) : null,
				upcoming.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Upcoming"
					}), upcoming.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetingCard, {
						meeting: m,
						members
					}, m.id))]
				}) : null,
				past.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Earlier"
					}), past.slice(0, 12).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetingCard, {
						meeting: m,
						members
					}, m.id))]
				}) : null
			]
		})]
	});
}
function MeetingCard({ meeting, members }) {
	const organizer = members.find((m) => m.id === meeting.organizerId);
	const meetHref = googleMeetHref(meeting.meetUrl ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
		className: "flex items-center gap-4 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					meetHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: meetHref,
						target: "_blank",
						rel: "noreferrer",
						className: "block truncate text-sm font-medium text-brand hover:underline",
						children: meeting.title
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/meetings/$meetingId",
						params: { meetingId: meeting.id },
						className: "block truncate text-sm font-medium hover:underline",
						children: meeting.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							meeting.scope,
							" · ",
							organizer?.displayName ?? "Organizer",
							" · ",
							formatShortDate(meeting.startsAt),
							" · ",
							relativeTime(meeting.startsAt)
						]
					}),
					meetHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: meetHref,
						target: "_blank",
						rel: "noreferrer",
						className: "mt-1 block truncate text-xs text-brand hover:underline",
						children: meetHref.replace(/^https:\/\//, "")
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/meetings/$meetingId",
						params: { meetingId: meeting.id },
						className: "mt-1 block text-xs text-muted-foreground hover:underline",
						children: "Add Meet link"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden items-center -space-x-1.5 sm:flex",
				children: meeting.participantIds.slice(0, 5).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
					person: members.find((m) => m.id === id),
					size: "sm",
					className: "ring-2 ring-card"
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/meetings/$meetingId",
				params: { meetingId: meeting.id },
				className: "shrink-0 text-xs text-muted-foreground hover:underline",
				children: "Details"
			})
		]
	});
}
//#endregion
export { MeetingsPage as component };
