import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { B as formatInr, H as formatShortDate, V as formatInrCompact, m as FINANCE_KIND_LABEL, p as FINANCE_CATEGORY_LABEL } from "./utils-BQsWgVP8.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as Skeleton, h as ProgressRail } from "./router-Cex6epIE.mjs";
import { g as hasPerm } from "./actor-B-sPx1E6.mjs";
import { t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { i as StatCard, n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
import { a as Bar, c as Legend, i as CartesianGrid, n as YAxis, o as ResponsiveContainer, r as XAxis, s as Tooltip, t as BarChart } from "../_libs/recharts+[...].mjs";
import { s as getFinanceBoard } from "./commercial-DENZ1OcU.mjs";
import { n as PostFinanceDialog } from "./commercial-dialogs-B_ScOwhC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finance-u-yw-brr.js
var import_jsx_runtime = require_jsx_runtime();
function monthLabel(ym) {
	const [y, m] = ym.split("-");
	return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}
function FinancePage() {
	const { me } = useWorkspace();
	const canView = hasPerm(me.role, "finance.view");
	const q = useQuery({
		queryKey: ["finance"],
		queryFn: () => getFinanceBoard(),
		enabled: canView
	});
	const canPost = hasPerm(me.role, "finance.manage");
	if (!canView) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Company money is executive",
		description: "The Founder, CEO and executive assistant see revenue, cost and profit here."
	});
	if (q.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" });
	if (!q.data?.brief) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Finance unavailable",
		description: "Company money is visible to the Founder, CEO and executive assistant."
	});
	const { brief, entries, byMonth, byCategory, byLead } = q.data;
	const chart = byMonth.map((r) => ({
		month: monthLabel(r.month),
		Revenue: r.revenue,
		Cost: r.cost,
		Profit: r.profit
	}));
	const costTotal = byCategory.filter((c) => c.kind === "expense").reduce((s, c) => s + c.amount, 0);
	const revTotal = byCategory.filter((c) => c.kind === "revenue").reduce((s, c) => s + c.amount, 0);
	const payroll = byCategory.find((c) => c.kind === "expense" && c.category === "payroll")?.amount ?? 0;
	const coverage = payroll > 0 ? Math.round(brief.pipelineWeighted / payroll * 10) / 10 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Company money",
				title: "Finance",
				description: "What came in, what it cost, and what is left. Pipeline is weighted by stage — not hope.",
				actions: canPost ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostFinanceDialog, {
						defaultKind: "revenue",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "secondary",
							children: "Post revenue"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PostFinanceDialog, {
						defaultKind: "expense",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							children: "Post cost"
						})
					})]
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Revenue YTD",
						value: formatInrCompact(brief.revenueYtd),
						hint: `This month ${formatInrCompact(brief.revenueMonth)}`,
						tone: "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Cost YTD",
						value: formatInrCompact(brief.costYtd),
						hint: `This month ${formatInrCompact(brief.costMonth)}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Profit YTD",
						value: formatInrCompact(brief.profitYtd),
						hint: `${brief.marginPct}% margin`,
						tone: brief.profitYtd >= 0 ? "ok" : "danger"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "This month",
						value: formatInrCompact(brief.profitMonth),
						hint: brief.profitMonth >= 0 ? "In the black" : "Spend ahead of billing",
						tone: brief.profitMonth >= 0 ? "ok" : "danger"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Open pipeline",
						value: formatInrCompact(brief.pipelineOpen),
						hint: `${brief.openLeads} live deals`,
						tone: "brand"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Weighted forecast",
						value: formatInrCompact(brief.pipelineWeighted),
						hint: "Stage-weighted, not face value"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Payroll cover",
						value: coverage ? `${coverage}×` : "—",
						hint: coverage ? "Weighted pipeline vs latest payroll" : "No payroll posted"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-[1.4fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "Revenue, cost, profit"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-64",
						children: chart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-12 text-center text-sm text-muted-foreground",
							children: "Post the first entry to see the year."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
							width: "100%",
							height: "100%",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
								data: chart,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
										stroke: "color-mix(in oklab, var(--color-border) 80%, transparent)",
										vertical: false
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
										dataKey: "month",
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
										tick: {
											fill: "var(--color-muted-foreground)",
											fontSize: 11
										},
										tickFormatter: (v) => v >= 1e5 ? `${Math.round(v / 1e5)}L` : `${Math.round(v / 1e3)}k`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
										formatter: (v) => formatInr(Number(v ?? 0)),
										contentStyle: {
											background: "var(--color-popover)",
											border: "1px solid var(--color-border)",
											borderRadius: 12
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "Revenue",
										fill: "var(--color-ok)",
										radius: [
											6,
											6,
											0,
											0
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "Cost",
										fill: "var(--color-danger)",
										radius: [
											6,
											6,
											0,
											0
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
										dataKey: "Profit",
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
					className: "p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-sm font-semibold",
							children: "Where the money goes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-3",
							children: byCategory.filter((c) => c.kind === "expense").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: FINANCE_CATEGORY_LABEL[c.category] ?? c.category }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums text-muted-foreground",
									children: formatInrCompact(c.amount)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: costTotal ? Math.round(c.amount / costTotal * 100) : 0 })] }, `${c.kind}-${c.category}`))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-6 font-display text-sm font-semibold",
							children: "Where it comes from"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-3",
							children: byCategory.filter((c) => c.kind === "revenue").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-1 flex justify-between text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: FINANCE_CATEGORY_LABEL[c.category] ?? c.category }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tabular-nums text-muted-foreground",
									children: formatInrCompact(c.amount)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressRail, { value: revTotal ? Math.round(c.amount / revTotal * 100) : 0 })] }, `${c.kind}-${c.category}`))
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-sm font-semibold",
							children: "Revenue by client"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/leads",
							className: "text-xs text-muted-foreground hover:text-foreground",
							children: "Pipeline"
						})]
					}), byLead.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Won deals post here when they bill."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y divide-border",
						children: byLead.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/leads/$leadId",
								params: { leadId: row.leadId },
								className: "text-sm hover:underline",
								children: row.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm tabular-nums",
								children: formatInr(row.amount)
							})]
						}, row.leadId))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
					className: "p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-sm font-semibold",
						children: "This month"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-4 grid grid-cols-2 gap-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "In"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 tabular-nums text-ok",
								children: formatInr(brief.revenueMonth)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Out"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 tabular-nums",
								children: formatInr(brief.costMonth)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Won this month"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 tabular-nums",
								children: brief.wonMonth
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-[11px] tracking-wide text-muted-foreground uppercase",
								children: "Overdue follow-ups"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 tabular-nums text-danger",
								children: brief.overdueFollowups
							})] })
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-[11px] tracking-wide text-muted-foreground uppercase",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Entry"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Kind"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Category"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium text-right",
									children: "Amount"
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: entries.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border last:border-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground whitespace-nowrap",
								children: formatShortDate(e.entryDate)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: e.title }), e.vendor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-muted-foreground",
									children: e.vendor
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 capitalize text-muted-foreground",
								children: FINANCE_KIND_LABEL[e.kind]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground",
								children: FINANCE_CATEGORY_LABEL[e.category] ?? e.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: `px-4 py-3 text-right tabular-nums ${e.kind === "revenue" ? "text-ok" : ""}`,
								children: [e.kind === "revenue" ? "+" : "−", formatInr(e.amountInr)]
							})
						]
					}, e.id)) })]
				})
			})
		]
	});
}
//#endregion
export { FinancePage as component };
