import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { J as relativeTime, N as STATUS_LABEL, z as formatHours } from "./utils-BQsWgVP8.mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, h as ProgressRail } from "./router-Cex6epIE.mjs";
import { o as askLanceAi, p as getAnalytics, t as Button } from "./button-D0Fer5Z9.mjs";
import { i as StatCard, n as PageHeader, o as Surface } from "./marks-_PwfjVw9.mjs";
import { a as Bar, i as CartesianGrid, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as BarChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics-TKYFXHkf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function scoreBand(score) {
	if (score >= 80) return "Steady";
	if (score >= 50) return "Needs attention";
	return "Piling up";
}
function AnalyticsPage() {
	const q = useQuery({
		queryKey: ["analytics"],
		queryFn: () => getAnalytics(),
		refetchInterval: 15e3
	});
	const [insight, setInsight] = (0, import_react.useState)(null);
	const explain = useMutation({
		mutationFn: (prompt) => askLanceAi({ data: { prompt } }),
		onSuccess: (res) => {
			setInsight(res.ok ? res.text : res.error.includes("not available") ? "Lance AI is not connected. The points above are still calculated from the records." : res.error);
		}
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data) return null;
	const { byStatus, byProject, workload, teamScore, trend, mine, role } = q.data;
	const statusData = byStatus.map((s) => ({
		name: STATUS_LABEL[s.status] ?? s.status,
		count: s.c
	}));
	const notes = insightNotes(q.data);
	const updated = q.dataUpdatedAt ? relativeTime(new Date(q.dataUpdatedAt).toISOString()) : "just now";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: role === "ceo" || role === "founder" || role === "executive_assistant" ? "Company" : role === "manager" || role === "team_lead" ? "Team" : "Personal",
				title: "Analytics",
				description: "Numbers refresh while this page is open. Insights are calculated from those numbers."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: q.isFetching ? "Updating…" : `Updated ${updated}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-sm font-semibold",
							children: "Insights"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							disabled: explain.isPending,
							onClick: () => explain.mutate(`Explain only these analytics facts. Do not invent numbers or people. If a fact is missing, say so.\n${notes.map((note) => note.text).join("\n")}`),
							children: explain.isPending ? "Asking Lance…" : "Explain with Lance"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2",
						children: notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm",
							children: note.projectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/projects/$projectId",
								params: { projectId: note.projectId },
								className: "hover:underline",
								children: note.text
							}) : note.personId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/employees/$employeeId",
								params: { employeeId: note.personId },
								className: "hover:underline",
								children: note.text
							}) : note.text
						}, note.text))
					}),
					insight ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 whitespace-pre-wrap text-sm text-muted-foreground",
						children: insight
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "My active",
						value: mine.active
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "My completed",
						value: mine.completed,
						tone: "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "My overdue",
						value: mine.overdue,
						tone: mine.overdue ? "danger" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "My time",
						value: formatHours(mine.minutes)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Completion this week"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-56",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: trend,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										stroke: "rgb(242 242 243 / 0.06)",
										vertical: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "date",
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										},
										tickFormatter: (v) => v.slice(5)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										allowDecimals: false,
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "var(--color-popover)",
										border: "1px solid var(--color-border)",
										borderRadius: 12
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "completed",
										fill: "var(--color-brand)",
										radius: [
											6,
											6,
											0,
											0
										]
									})
								]
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "By status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-56",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: statusData,
								layout: "vertical",
								margin: { left: 24 },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										stroke: "rgb(242 242 243 / 0.06)",
										horizontal: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										type: "number",
										allowDecimals: false,
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										type: "category",
										dataKey: "name",
										width: 110,
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { contentStyle: {
										background: "var(--color-popover)",
										border: "1px solid var(--color-border)",
										borderRadius: 12
									} }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "count",
										fill: "var(--color-info)",
										radius: [
											0,
											6,
											6,
											0
										]
									})
								]
							})
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-sm font-semibold",
					children: "Project velocity"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-4",
					children: byProject.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1 flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground tabular-nums",
							children: [
								p.done,
								"/",
								p.total,
								" · ",
								formatHours(p.minutes)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: p.total ? Math.round(p.done / p.total * 100) : 0 })] }, p.id))
				})]
			}),
			role !== "employee" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "overflow-x-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-border px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-sm font-semibold",
							children: "Work score"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm tabular-nums",
							children: teamScore === null ? "No open work" : `${teamScore} · ${scoreBand(teamScore)}`
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-2xl text-xs text-muted-foreground",
						children: "Urgent work counts as 4, high as 3, medium as 2, and low as 1. The score is 70% of that weight still on time, and 30% of that weight not blocked. The team figure uses the combined weight, not an average of people."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-[11px] tracking-wide text-muted-foreground uppercase",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Employee"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Score"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "On time"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Clear"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Weight"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Active"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Late"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Blocked"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Completed"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Time"
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: workload.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border last:border-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3",
								children: w.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.score === null ? "—" : `${w.score} · ${scoreBand(w.score)}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.onTime === null ? "—" : `${w.onTime}%`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.clear === null ? "—" : `${w.clear}%`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.weight
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.active
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.overdue
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.blocked
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: w.completed
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 tabular-nums",
								children: formatHours(w.minutes)
							})
						]
					}, w.id)) })]
				})]
			}) : null
		]
	});
}
function insightNotes(data) {
	const notes = [];
	const recent = data.trend.slice(-3).reduce((sum, day) => sum + day.completed, 0);
	const earlier = data.trend.slice(0, -3).reduce((sum, day) => sum + day.completed, 0);
	if (data.trend.length >= 6) notes.push({ text: recent === earlier ? `${recent} tasks finished in the last 3 days, the same pace as the days before.` : `${recent} tasks finished in the last 3 days, ${recent > earlier ? "more" : "fewer"} than the ${earlier} before that.` });
	const slow = [...data.byProject].filter((project) => project.total > 0).sort((a, b) => a.done / a.total - b.done / b.total)[0];
	if (slow && slow.done / slow.total < .4) notes.push({
		text: `${slow.name} is ${Math.round(slow.done / slow.total * 100)}% complete, ${slow.done} of ${slow.total}.`,
		projectId: slow.id
	});
	if (data.role !== "employee" && data.teamScore !== null) {
		notes.push({ text: `The team work score is ${data.teamScore}. Urgent work counts more than low-priority work.` });
		const weakest = [...data.workload].filter((row) => row.score !== null).sort((a, b) => (a.score ?? 0) - (b.score ?? 0))[0];
		if (weakest && weakest.score !== null && weakest.score < 80) notes.push({
			text: `${weakest.name} is at ${weakest.score}, with ${weakest.active} open.`,
			personId: weakest.id
		});
	} else if (data.mine.overdue > 0) notes.push({ text: `You have ${data.mine.overdue} late ${data.mine.overdue === 1 ? "task" : "tasks"}.` });
	if (notes.length === 0) notes.push({ text: "Nothing in the current numbers needs attention." });
	return notes;
}
//#endregion
export { AnalyticsPage as component };
