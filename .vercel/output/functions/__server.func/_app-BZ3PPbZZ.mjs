import { o as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "./_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate, J as relativeTime, R as firstName, U as greetingForHour, s as CLIENT_STATUS_LABEL } from "./_ssr/utils-BQsWgVP8.mjs";
import { r as Video } from "./_libs/lucide-react.mjs";
import { n as useQuery, t as useMutation } from "./_libs/tanstack__react-query.mjs";
import { _ as Skeleton, h as ProgressRail, m as PersonAvatar } from "./_ssr/router-Cex6epIE.mjs";
import { _ as isExecOffice, g as hasPerm } from "./_ssr/actor-B-sPx1E6.mjs";
import { h as getDashboard, o as askLanceAi, t as Button } from "./_ssr/button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./_ssr/workspace-DfvbB2lq.mjs";
import { d as listMyClientWork, u as listClients } from "./_ssr/clients-C65HSoh8.mjs";
import { t as AssignWorkDialog } from "./_ssr/assign-work-BrCI1gNI.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./_ssr/marks-_PwfjVw9.mjs";
import { t as readRecent } from "./_ssr/recent-BJHn7GbG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_app-BZ3PPbZZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DashboardPage() {
	const { me, members } = useWorkspace();
	const dash = useQuery({
		queryKey: ["dashboard"],
		queryFn: () => getDashboard(),
		refetchInterval: 2e4
	});
	const [recent, setRecent] = (0, import_react.useState)([]);
	const hour = (/* @__PURE__ */ new Date()).getHours();
	(0, import_react.useEffect)(() => {
		setRecent(readRecent());
	}, []);
	if (dash.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-72" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" })
			]
		})]
	});
	if (!dash.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Dashboard unavailable",
		description: "Refresh to load your workspace."
	});
	const d = dash.data;
	const executive = isExecOffice(me.role);
	const ops = me.role === "manager" || me.role === "team_lead";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Today",
				title: `${greetingForHour(hour)}, ${firstName(me.displayName)}`,
				description: me.role === "employee" ? "One next step. Then the work that is yours." : "What needs you, then who can take the rest.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleActions, { role: me.role })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefing, {
				data: d,
				executive,
				ops,
				live: dash.isFetching ? "Updating…" : `Updated ${relativeTime(new Date(dash.dataUpdatedAt).toISOString())}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(15rem,0.85fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextStep, {
							overdue: d.stats.overdue,
							dueToday: d.stats.dueToday,
							review: d.stats.pendingReview,
							calls: d.commercial?.overdueFollowups ?? 0,
							blocked: d.stats.blocked,
							canAssign: hasPerm(me.role, "task.assign"),
							canReview: executive || ops,
							canCalls: hasPerm(me.role, "lead.view")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatLink, {
									label: "On you",
									value: d.stats.myActive,
									focus: "mine"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatLink, {
									label: "Due today",
									value: d.stats.dueToday,
									focus: "today"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatLink, {
									label: "In review",
									value: d.stats.pendingReview,
									focus: "review"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatLink, {
									label: "Blocked",
									value: d.stats.blocked,
									focus: "blocked",
									alert: true
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: executive || ops ? `${d.movement.thisWeek} finished this week · ${d.movement.lastWeek} last week` : d.movement.thisWeek === 1 ? "You finished 1 task this week" : `You finished ${d.movement.thisWeek} tasks this week`
						}),
						d.upcoming.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-sm font-medium",
							children: "On the clock"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.upcoming.slice(0, 5).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClockRow, { item }) }, `${item.type}-${item.id}`))
						})] }) : null,
						d.blockedWork.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Blocked"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/tasks",
								search: { focus: "blocked" },
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "All blocked"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.blockedWork.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/tasks/$taskId",
								params: { taskId: row.id },
								className: "block py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-baseline justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate text-sm",
										children: row.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "shrink-0 text-xs text-danger",
										children: blockedFor(row.since)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 block truncate text-xs text-muted-foreground",
									children: row.reason || "No reason recorded"
								})]
							}) }, row.id))
						})] }) : null,
						d.overdueTasks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Late"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/tasks",
								search: { focus: "overdue" },
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "All overdue"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.overdueTasks.slice(0, 5).map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/tasks/$taskId",
								params: { taskId: task.id },
								className: "flex items-baseline justify-between gap-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-sm",
									children: task.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-danger",
									children: task.dueDate ? formatShortDate(task.dueDate) : "Late"
								})]
							}) }, task.id))
						})] }) : null,
						d.atRisk.length > 0 && (executive || ops) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-sm font-medium",
							children: "Projects that need a look"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.atRisk.map((project) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-baseline justify-between gap-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/projects/$projectId",
									params: { projectId: project.id },
									className: "truncate text-sm hover:underline",
									children: project.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-muted-foreground",
									children: project.reason
								})]
							}, project.id))
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-sm font-medium",
							children: "What changed"
						}), d.recentActivity.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Nothing new yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: groupActivity(d.recentActivity).slice(0, 6).map((row) => {
								const actor = members.find((m) => m.id === row.actorId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-3 py-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, {
										person: actor,
										size: "sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm",
											children: [row.count > 1 ? `${row.count} × ` : "", row.summary]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: relativeTime(row.createdAt)
										})]
									})]
								}, row.summary);
							})
						})] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [
						hasPerm(me.role, "task.assign") && d.workload.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Team"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "Assign"
							}) })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.workload.slice(0, 6).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/employees/$employeeId",
								params: { employeeId: row.profileId },
								className: "flex items-baseline justify-between gap-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-sm",
									children: row.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "shrink-0 text-xs text-muted-foreground",
									children: [
										row.active,
										" open",
										row.overdue ? ` · ${row.overdue} late` : ""
									]
								})]
							}) }, row.profileId))
						})] }) : null,
						d.meetingsToday.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Meetings"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/meetings",
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "All"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.meetingsToday.map((meeting) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/meetings/$meetingId",
								params: { meetingId: meeting.id },
								className: "flex items-center gap-2 py-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: meeting.title
								})]
							}) }, meeting.id))
						})] }) : null,
						recent.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-2 text-sm font-medium",
							children: "Continue"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: recent.slice(0, 4).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentLink, { item }) }, `${item.kind}-${item.id}`))
						})] }) : null,
						d.commercial && d.commercial.followups.length > 0 && hasPerm(me.role, "lead.view") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-2 flex items-baseline justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-sm font-medium",
								children: "Calls"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/leads",
								className: "text-xs text-muted-foreground hover:text-foreground",
								children: "Pipeline"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: d.commercial.followups.slice(0, 5).map((row) => {
								const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
								const overdue = Boolean(row.nextFollowUp && row.nextFollowUp < today);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/leads/$leadId",
									params: { leadId: row.id },
									className: "flex items-baseline justify-between gap-3 py-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate text-sm",
										children: row.company || row.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 text-xs ${overdue ? "text-danger" : "text-muted-foreground"}`,
										children: overdue ? "Late" : formatShortDate(row.nextFollowUp)
									})]
								}) }, row.id);
							})
						})] }) : null
					]
				})]
			}),
			d.myOnboarding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "max-w-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Your first two weeks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/onboarding/$onboardingId",
							params: { onboardingId: d.myOnboarding.id },
							className: "text-xs text-muted-foreground hover:text-foreground",
							children: "Open checklist"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							d.myOnboarding.stepDone,
							" of ",
							d.myOnboarding.stepTotal,
							" steps",
							d.myOnboarding.dueAt ? ` · due ${formatShortDate(d.myOnboarding.dueAt)}` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, {
						value: d.myOnboarding.progress,
						className: "mt-2"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClientPulse, {})
		]
	});
}
function blockedFor(iso) {
	const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
	if (days <= 0) return "since today";
	if (days === 1) return "for 1 day";
	return `for ${days} days`;
}
function ClockRow({ item }) {
	const label = item.type === "meeting" ? "Meeting" : item.type === "milestone" ? "Milestone" : "Due";
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex items-baseline justify-between gap-3 py-2.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate text-sm",
			children: item.title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "shrink-0 text-xs text-muted-foreground",
			children: [
				label,
				" · ",
				formatShortDate(item.dueDate)
			]
		})]
	});
	if (item.type === "task") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/tasks/$taskId",
		params: { taskId: item.id },
		children: body
	});
	if (item.type === "meeting") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/meetings/$meetingId",
		params: { meetingId: item.id },
		children: body
	});
	return body;
}
function Briefing({ data, executive, ops, live }) {
	const lead = executive || ops;
	const sentences = [];
	if (lead) {
		const parts = [
			data.stats.overdue ? `${data.stats.overdue} late` : "",
			data.stats.blocked ? `${data.stats.blocked} blocked` : "",
			data.stats.pendingReview ? `${data.stats.pendingReview} waiting for review` : ""
		].filter(Boolean);
		sentences.push(parts.length ? `${parts.join(", ")}.` : "Nothing is late, blocked, or waiting for review.");
		sentences.push(`${data.movement.thisWeek} finished this week, ${data.movement.lastWeek} last week.`);
		if (data.atRisk[0]) sentences.push(`${data.atRisk[0].name} needs a look: ${data.atRisk[0].reason}.`);
	} else {
		sentences.push(data.stats.myActive ? `${data.stats.myActive} tasks are on you.` : "Nothing is assigned to you right now.");
		if (data.stats.overdue) sentences.push(`${data.stats.overdue} ${data.stats.overdue === 1 ? "is" : "are"} late.`);
	}
	const block = data.blockedWork[0];
	if (block) sentences.push(`${block.title} has been blocked ${blockedFor(block.since)}${block.reason ? `: ${block.reason}` : ""}.`);
	const [note, setNote] = (0, import_react.useState)(null);
	const explain = useMutation({
		mutationFn: () => askLanceAi({ data: { prompt: `Explain only these live workspace facts. Do not invent numbers, people, or projects.\n${sentences.join("\n")}` } }),
		onSuccess: (res) => {
			setNote(res.ok ? res.text : res.error.includes("not available") ? "Lance AI is not connected. The briefing above is still calculated from the records." : res.error);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-border bg-card px-5 py-5 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-medium",
					children: "Live briefing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: live
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-3xl text-sm leading-6",
				children: sentences.join(" ")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [
					data.stats.overdue > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tasks",
						search: { focus: "overdue" },
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent",
						children: "Open overdue"
					}) : null,
					data.stats.blocked > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tasks",
						search: { focus: "blocked" },
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent",
						children: "View blockers"
					}) : null,
					lead && data.stats.pendingReview > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tasks",
						search: { focus: "review" },
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent",
						children: "Review queue"
					}) : null,
					lead && data.atRisk[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/projects/$projectId",
						params: { projectId: data.atRisk[0].id },
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent",
						children: "Open project"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: explain.isPending,
						onClick: () => explain.mutate(),
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent disabled:opacity-50",
						children: explain.isPending ? "Asking Lance…" : "Explain with Lance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/analytics",
						className: "rounded-full border border-border px-3 py-1 text-xs hover:bg-accent",
						children: "Analytics"
					})
				]
			}),
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 whitespace-pre-wrap text-sm text-muted-foreground",
				children: note
			}) : null
		]
	});
}
function StatLink({ label, value, focus, alert }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/tasks",
		search: { focus },
		className: "rounded-2xl border border-border bg-card px-4 py-4 shadow-soft transition-colors hover:border-brand/40",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-medium text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-2 font-display text-3xl font-semibold tabular-nums tracking-tight ${alert && value > 0 ? "text-danger" : ""}`,
			children: value
		})]
	});
}
function groupActivity(items) {
	const groups = [];
	for (const item of items) {
		const found = groups.find((row) => row.summary === item.summary);
		if (found) found.count += 1;
		else groups.push({
			summary: item.summary,
			count: 1,
			createdAt: item.createdAt,
			actorId: item.actorId
		});
	}
	return groups.map((row) => row.count > 1 && /nudge an overdue follow-up/i.test(row.summary) ? {
		...row,
		summary: `${row.count} follow-ups nudged`,
		count: 1
	} : row);
}
function RecentLink({ item }) {
	const className = "flex items-baseline justify-between gap-3 py-2.5";
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "truncate text-sm",
		children: item.title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "shrink-0 text-xs capitalize text-muted-foreground",
		children: item.kind
	})] });
	if (item.kind === "task") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/tasks/$taskId",
		params: { taskId: item.id },
		className,
		children: body
	});
	if (item.kind === "project") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/projects/$projectId",
		params: { projectId: item.id },
		className,
		children: body
	});
	if (item.kind === "person") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/employees/$employeeId",
		params: { employeeId: item.id },
		className,
		children: body
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/clients/$clientId",
		params: { clientId: item.id },
		className,
		children: body
	});
}
function ClientPulse() {
	const { me } = useWorkspace();
	const canClients = hasPerm(me.role, "lead.view");
	const clients = useQuery({
		queryKey: ["clients"],
		queryFn: () => listClients(),
		enabled: canClients
	});
	const mine = useQuery({
		queryKey: ["my-client-work"],
		queryFn: () => listMyClientWork()
	});
	const rows = clients.data ?? [];
	const work = mine.data ?? [];
	if (!canClients && work.length === 0 && !mine.isPending) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [canClients ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
			className: "p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-base font-semibold",
					children: "Clients"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/clients",
					className: "text-xs text-muted-foreground hover:text-foreground",
					children: "All clients"
				})]
			}), clients.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16" }) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Win a lead and the welcome pack issues immediately."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-4",
				children: rows.slice(0, 4).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/clients/$clientId",
					params: { clientId: c.id },
					className: "block",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-1.5 flex items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate text-sm",
								children: c.company || c.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "shrink-0 text-xs text-muted-foreground",
								children: [
									CLIENT_STATUS_LABEL[c.status],
									" · ",
									c.progress,
									"%"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: c.progress }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 line-clamp-1 text-[11px] text-muted-foreground",
							children: c.requirements
						})
					]
				}) }, c.id))
			})]
		}) : null, work.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
			className: "p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-base font-semibold",
					children: "Your client work"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/my-work",
					className: "text-xs text-muted-foreground hover:text-foreground",
					children: "Update progress"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-4",
				children: work.slice(0, 4).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1.5 flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-sm",
							children: w.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-xs tabular-nums text-muted-foreground",
							children: [w.percent, "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: w.percent }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[11px] text-muted-foreground",
						children: w.company || w.clientName
					})
				] }, w.id))
			})]
		}) : null]
	});
}
function RoleActions({ role }) {
	if (hasPerm(role, "task.assign")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Assign work" }) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/my-work",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Update my work" })
	});
}
function NextStep({ overdue, dueToday, review, calls, blocked, canAssign, canReview, canCalls }) {
	if (overdue > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: overdue === 1 ? "1 piece of work is late" : `${overdue} pieces of work are late`,
		body: "Update it, or hand it to someone who can.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/tasks",
			search: { focus: "overdue" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Open overdue" })
		})
	});
	if (canReview && review > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: review === 1 ? "1 update is waiting on you" : `${review} updates are waiting on you`,
		body: "Someone finished a step and needs a yes or a change.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/tasks",
			search: { focus: "review" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Review" })
		})
	});
	if (canCalls && calls > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: calls === 1 ? "1 follow-up is late" : `${calls} follow-ups are late`,
		body: "Open the lead and note what was said. No amount is shown here.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/leads",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Open calls" })
		})
	});
	if (dueToday > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: dueToday === 1 ? "1 thing is due today" : `${dueToday} things are due today`,
		body: "Start with yours. A short note is enough when you move it.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/tasks",
			search: { focus: "today" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Open today's work" })
		})
	});
	if (blocked > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: blocked === 1 ? "1 piece of work is blocked" : `${blocked} pieces of work are blocked`,
		body: "The reason is on the task. Clear it, or say what is still in the way.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/tasks",
			search: { focus: "blocked" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "See blocked work" })
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Focus, {
		title: "Nothing needs you right now",
		body: canAssign ? "Assign the next piece of work so someone can pick it up." : "New work will show up on My Work.",
		action: canAssign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Assign work" }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/my-work",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "secondary",
				children: "My work"
			})
		})
	});
}
function Focus({ title, body, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 rounded-2xl border border-brand/25 bg-card px-5 py-5 shadow-soft sm:flex-row sm:items-end sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] font-medium tracking-[0.14em] text-brand uppercase",
				children: "Your focus"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-2 font-display text-xl font-semibold tracking-tight",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-xl text-sm leading-6 text-muted-foreground",
				children: body
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "shrink-0",
			children: action
		})]
	});
}
//#endregion
export { DashboardPage as component };
