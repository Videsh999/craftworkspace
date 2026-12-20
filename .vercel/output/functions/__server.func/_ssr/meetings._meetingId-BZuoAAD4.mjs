import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate, J as relativeTime } from "./utils-BQsWgVP8.mjs";
import { P as Copy, r as Video } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton, m as PersonAvatar, o as Route$7 } from "./router-Cex6epIE.mjs";
import { _ as isExecOffice, f as canManageWork } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as Label, t as Input } from "./forms-qnETzSn8.mjs";
import { c as useCalendarMeetLink, n as getMeeting, s as updateMeeting } from "./meetings-DOExv0St.mjs";
import { n as googleMeetHref } from "./meet-u6c1YlFQ.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meetings._meetingId-BZuoAAD4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MeetingDetailPage() {
	const { meetingId } = Route$7.useParams();
	const { members, me } = useWorkspace();
	const qc = useQueryClient();
	const q = useQuery({
		queryKey: ["meeting", meetingId],
		queryFn: () => getMeeting({ data: meetingId })
	});
	const [url, setUrl] = (0, import_react.useState)("");
	const shown = url || (q.data ? googleMeetHref(q.data.meeting.meetUrl ?? "") : "");
	const fromCalendar = useMutation({
		mutationFn: () => useCalendarMeetLink({ data: { id: meetingId } }),
		onSuccess: async (res) => {
			setUrl(res.meetUrl);
			toast.success("Meet link taken from Google Calendar");
			await qc.invalidateQueries({ queryKey: ["meeting", meetingId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const save = useMutation({
		mutationFn: (data) => updateMeeting({ data: {
			id: meetingId,
			...data
		} }),
		onSuccess: async () => {
			toast.success("Updated");
			await qc.invalidateQueries({ queryKey: ["meeting", meetingId] });
			await qc.invalidateQueries({ queryKey: ["meetings"] });
		},
		onError: (e) => toast.error(e.message)
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" });
	if (!q.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Meeting not found",
		description: "It may have been cancelled."
	});
	const { meeting, participants } = q.data;
	const organizer = members.find((m) => m.id === meeting.organizerId);
	const canEdit = meeting.organizerId === me.id || isExecOffice(me.role) || canManageWork(me.role);
	const meetHref = googleMeetHref(meeting.meetUrl ?? "");
	function copyMeet() {
		if (!meetHref) {
			toast.error("There is no Google Meet URL on this meeting yet.");
			return;
		}
		navigator.clipboard.writeText(meetHref);
		toast.success("Meet link copied");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: meeting.scope,
			title: meeting.title,
			description: meeting.description || `${organizer?.displayName ?? "Organizer"} · ${formatShortDate(meeting.startsAt)}`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => window.open(meetHref, "_blank", "noopener"),
						disabled: !meetHref,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), meetHref ? "Join Meet" : "No Meet link yet"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "secondary",
						onClick: copyMeet,
						disabled: !meetHref,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), "Copy Meet link"]
					}),
					canEdit && meeting.status !== "ended" && meeting.status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => save.mutate({ status: "ended" }),
						children: "End"
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "space-y-4 p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "grid gap-3 text-sm sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 capitalize",
								children: meeting.status
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Starts"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1",
								children: relativeTime(meeting.startsAt)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Organizer"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1",
								children: organizer?.displayName ?? "—"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Provider"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1",
								children: "Google Meet"
							})] })
						]
					}),
					meetHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: meetHref,
						target: "_blank",
						rel: "noreferrer",
						className: "break-all text-sm text-brand hover:underline",
						children: meetHref
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No Google Meet link yet. Open meet.google.com, copy the room address, and paste it here so everyone joins the same call."
					}),
					canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "url",
							children: "Meet URL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "url",
									value: shown,
									onChange: (e) => setUrl(e.target.value),
									placeholder: "https://meet.google.com/abc-defg-hij",
									className: "min-w-0 flex-1"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "secondary",
									disabled: !googleMeetHref(shown) || save.isPending,
									onClick: () => {
										const href = googleMeetHref(shown);
										if (!href) {
											toast.error("Paste a Google Meet link, like https://meet.google.com/abc-defg-hij");
											return;
										}
										save.mutate({ meetUrl: href });
									},
									children: "Save"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "secondary",
									disabled: fromCalendar.isPending,
									onClick: () => fromCalendar.mutate(),
									children: "Use Calendar link"
								})
							]
						})]
					}) : null,
					meeting.projectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/projects/$projectId",
						params: { projectId: meeting.projectId },
						className: "text-sm text-brand hover:underline",
						children: "Open project"
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Participants"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2",
					children: participants.map((p) => {
						const person = members.find((m) => m.id === p.profile_id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
								person,
								size: "sm"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm",
									children: person?.displayName ?? p.profile_id
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-muted-foreground",
									children: [
										p.role,
										" · ",
										p.rsvp
									]
								})]
							})]
						}, p.profile_id);
					})
				})]
			})]
		})]
	});
}
//#endregion
export { MeetingDetailPage as component };
