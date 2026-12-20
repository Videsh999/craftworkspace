import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { P as Copy, r as Video } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { P as meetingScopesFor, m as canStartMeeting } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { n as DialogContent, r as DialogTrigger, t as Dialog } from "./overlay-d2SFYLJ8.mjs";
import { n as Label, r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { s as updateMeeting, t as createMeeting } from "./meetings-DOExv0St.mjs";
import { n as googleMeetHref, t as GOOGLE_MEET_NEW } from "./meet-u6c1YlFQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/meet-dialog-CL19obTY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SCOPE_LABEL = {
	company: "Everyone",
	department: "Department",
	team: "Team",
	project: "Project",
	selected: "Selected people",
	direct: "Individual"
};
function MeetDialog({ children, defaultScope, departmentId, teamId, projectId, taskId, profileIds, title, open: controlledOpen, onOpenChange }) {
	const { me, members, teams, departments } = useWorkspace();
	const scopes = meetingScopesFor(me.role);
	const [internal, setInternal] = (0, import_react.useState)(false);
	const open = controlledOpen ?? internal;
	const setOpen = onOpenChange ?? setInternal;
	const [scope, setScope] = (0, import_react.useState)(defaultScope && scopes.includes(defaultScope) ? defaultScope : scopes[0] ?? "direct");
	const [dept, setDept] = (0, import_react.useState)(departmentId ?? "");
	const [team, setTeam] = (0, import_react.useState)(teamId ?? "");
	const [project, setProject] = (0, import_react.useState)(projectId ?? "");
	const [picked, setPicked] = (0, import_react.useState)(profileIds ?? []);
	const [step, setStep] = (0, import_react.useState)("form");
	const [meetingId, setMeetingId] = (0, import_react.useState)(null);
	const [meetUrl, setMeetUrl] = (0, import_react.useState)("");
	const [meetingTitle, setMeetingTitle] = (0, import_react.useState)(title ?? "");
	const [when, setWhen] = (0, import_react.useState)("");
	const [linkSaved, setLinkSaved] = (0, import_react.useState)(false);
	const navigate = useNavigate();
	const qc = useQueryClient();
	const create = useMutation({
		mutationFn: (instant) => {
			const href = googleMeetHref(meetUrl);
			if (meetUrl.trim() && !href) throw new Error("Paste a Google Meet link, like https://meet.google.com/abc-defg-hij");
			return createMeeting({ data: {
				title: meetingTitle.trim() || title?.trim() || void 0,
				scope,
				departmentId: scope === "department" ? dept || void 0 : void 0,
				teamId: scope === "team" ? team || void 0 : void 0,
				projectId: scope === "project" ? project || projectId : projectId,
				taskId,
				profileIds: (scope === "direct" || scope === "selected" ? picked.length ? picked : profileIds ?? [] : profileIds ?? []).filter((id) => members.some((person) => person.id === id)),
				startsAt: !instant && when ? new Date(when).toISOString() : void 0,
				meetUrl: href || void 0,
				instant
			} });
		},
		onSuccess: async (res, instant) => {
			setMeetingId(res.id);
			const href = googleMeetHref(meetUrl);
			setLinkSaved(Boolean(href));
			setStep("room");
			toast.success(instant ? "Meeting started" : "Meeting saved");
			if (!href) window.open(GOOGLE_MEET_NEW, "_blank", "noopener");
			await qc.invalidateQueries({ queryKey: ["workspace"] });
			await qc.invalidateQueries({ queryKey: ["meetings"] });
			await qc.invalidateQueries({ queryKey: ["dashboard"] });
		},
		onError: (e) => toast.error(e.message.includes("foreign key") ? "Couldn't add one of the people. Refresh and try again." : e.message)
	});
	const saveUrl = useMutation({
		mutationFn: (url) => updateMeeting({ data: {
			id: meetingId,
			meetUrl: url
		} }),
		onSuccess: () => {
			setLinkSaved(true);
			toast.success("Meet link saved");
		},
		onError: (e) => toast.error(e.message)
	});
	const participants = (0, import_react.useMemo)(() => {
		if (scope === "company") return members.filter((m) => m.status === "active");
		if (scope === "department" && dept) return members.filter((m) => m.departmentId === dept);
		if (scope === "team" && team) {
			const t = teams.find((x) => x.id === team);
			return members.filter((m) => t?.memberIds.includes(m.id));
		}
		if (profileIds?.length) return members.filter((m) => profileIds.includes(m.id) || m.id === me.id);
		if (picked.length) return members.filter((m) => picked.includes(m.id) || m.id === me.id);
		return [me];
	}, [
		scope,
		dept,
		team,
		members,
		teams,
		profileIds,
		picked,
		me
	]);
	if (scopes.length === 0) return children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
	function copyMeet() {
		const href = googleMeetHref(meetUrl);
		if (!href) {
			toast.error("Paste the Google Meet link first. Lance does not create one.");
			return;
		}
		navigator.clipboard.writeText(href);
		toast.success("Meet link copied");
	}
	function shareMeet(kind) {
		const href = googleMeetHref(meetUrl);
		if (!href) {
			toast.error("Paste the Google Meet link before sharing it.");
			return;
		}
		const subject = meetingTitle.trim() || title?.trim() || "Meeting";
		if (kind === "mail") {
			window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(href)}`;
			return;
		}
		window.open(`https://wa.me/?text=${encodeURIComponent(`${subject}\n${href}`)}`, "_blank", "noopener");
	}
	const readyHref = googleMeetHref(meetUrl);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: (v) => {
			setOpen(v);
			if (!v) {
				setStep("form");
				setMeetingId(null);
				setMeetUrl("");
				setWhen("");
				setLinkSaved(false);
			}
		},
		children: [children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children
		}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			title: step === "room" ? "Join meeting" : "Start meeting",
			className: "w-[min(100%-1.5rem,32rem)]",
			children: step === "form" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Lance saves the meeting. Google Meet creates the room. Open Meet, copy the address, and paste it here before you save."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "meet-title",
							children: "Title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "meet-title",
							value: meetingTitle,
							onChange: (e) => setMeetingTitle(e.target.value),
							placeholder: "Client review"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "meet-when",
								children: "When"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "meet-when",
								type: "datetime-local",
								value: when,
								onChange: (e) => setWhen(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Leave this empty to start now."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "scope",
							children: "Who"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
							id: "scope",
							value: scope,
							onChange: (e) => setScope(e.target.value),
							disabled: Boolean(defaultScope) && Boolean(profileIds || teamId || projectId || departmentId),
							children: scopes.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: SCOPE_LABEL[s]
							}, s))
						})]
					}),
					scope === "department" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "dept",
							children: "Department"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							id: "dept",
							value: dept,
							onChange: (e) => setDept(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select…"
							}), departments.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: d.id,
								children: d.name
							}, d.id))]
						})]
					}) : null,
					scope === "team" && !teamId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "team",
							children: "Team"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							id: "team",
							value: team,
							onChange: (e) => setTeam(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select…"
							}), teams.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: t.id,
								children: t.name
							}, t.id))]
						})]
					}) : null,
					(scope === "direct" || scope === "selected") && !profileIds?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "People" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-10 w-full rounded-lg border border-input bg-secondary px-3 text-sm",
								defaultValue: "",
								onChange: (e) => {
									if (e.target.value && !picked.includes(e.target.value)) setPicked((p) => [...p, e.target.value]);
									e.target.value = "";
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Add participant…"
								}), members.filter((m) => m.id !== me.id && m.status === "active" && !picked.includes(m.id)).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: m.id,
									children: m.displayName
								}, m.id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: picked.map((id) => {
									const p = members.find((m) => m.id === id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "rounded-full border border-border px-2 py-0.5 text-xs",
										onClick: () => setPicked((list) => list.filter((x) => x !== id)),
										children: p?.displayName ?? id
									}, id);
								})
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] tracking-wide text-muted-foreground uppercase",
							children: "Participants"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex -space-x-1.5",
							children: participants.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
								person: p,
								size: "sm",
								className: "ring-2 ring-card"
							}, p.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs text-muted-foreground",
							children: [participants.length, " people"]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "meetUrl",
								children: "Google Meet link"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "meetUrl",
								value: meetUrl,
								onChange: (e) => setMeetUrl(e.target.value),
								placeholder: "https://meet.google.com/abc-defg-hij"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs text-brand hover:underline",
								onClick: () => window.open(GOOGLE_MEET_NEW, "_blank", "noopener"),
								children: "Open Google Meet to create the room"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end gap-2 pt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => create.mutate(!when),
							disabled: create.isPending || !canStartMeeting(me.role, scope),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), when ? "Save meeting" : "Start now"]
						})
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: readyHref ? "Everyone uses this Google Meet link. Join, copy, or send it." : "This meeting has no Google Meet link yet. Open Meet, copy the address from the browser, and save it here."
					}),
					readyHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: readyHref,
						target: "_blank",
						rel: "noreferrer",
						className: "break-all text-sm text-brand hover:underline",
						children: readyHref
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => window.open(readyHref || "https://meet.google.com/new", "_blank", "noopener"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), readyHref ? "Join Meet" : "Open Google Meet"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								onClick: copyMeet,
								disabled: !readyHref,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), "Copy Meet link"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: () => shareMeet("mail"),
								disabled: !readyHref,
								children: "Email"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								onClick: () => shareMeet("whatsapp"),
								disabled: !readyHref,
								children: "WhatsApp"
							})
						]
					}),
					!linkSaved ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "meetUrl",
							children: "Google Meet link"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "meetUrl",
								value: meetUrl,
								onChange: (e) => setMeetUrl(e.target.value),
								placeholder: "https://meet.google.com/abc-defg-hij"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								disabled: !googleMeetHref(meetUrl) || !meetingId || saveUrl.isPending,
								onClick: () => {
									const href = googleMeetHref(meetUrl);
									if (!href) return;
									saveUrl.mutate(href);
								},
								children: "Save link"
							})]
						})]
					}) : meetingId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => void navigate({
							to: "/meetings/$meetingId",
							params: { meetingId }
						}),
						children: "Open meeting"
					}) : null
				]
			})
		})]
	});
}
function MeetButton({ label = "Meet", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetDialog, {
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			size: "sm",
			variant: "secondary",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), label]
		})
	});
}
//#endregion
export { MeetDialog as n, MeetButton as t };
