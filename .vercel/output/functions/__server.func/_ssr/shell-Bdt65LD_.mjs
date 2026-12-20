import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useNavigate, b as Link, g as Outlet, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { I as cn, M as ROLE_LABEL, R as firstName } from "./utils-BQsWgVP8.mjs";
import { A as Handshake, B as Building2, C as Moon, D as LayoutDashboard, E as Menu, F as ClipboardCheck, H as Bot, I as ChevronDown, M as Files, O as IndianRupee, R as ChartNoAxesCombined, S as NotebookPen, T as MessageSquare, U as Bell, V as Briefcase, _ as Search, a as UserPlus, c as Timer, d as Sun, g as Settings, h as Shield, i as Users, j as FolderKanban, k as Inbox, m as Sparkles, n as Workflow, p as SquareCheckBig, r as Video, u as Target, w as Monitor, y as Plus, z as CalendarDays } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as useTheme, S as Tip, m as PersonAvatar } from "./router-Cex6epIE.mjs";
import { _ as isExecOffice, d as canEnroll, g as hasPerm, m as canStartMeeting, u as canAutomate } from "./actor-B-sPx1E6.mjs";
import { F as stopTimer, M as searchAll, t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace, n as UserButton } from "./workspace-DfvbB2lq.mjs";
import { a as DropdownMenuContent, i as DropdownMenu, o as DropdownMenuItem, s as DropdownMenuTrigger } from "./overlay-d2SFYLJ8.mjs";
import { t as AssignWorkDialog } from "./assign-work-BrCI1gNI.mjs";
import { n as CreateTaskDialog } from "./create-dialogs-DHFonI7t.mjs";
import { n as MeetDialog } from "./meet-dialog-CL19obTY.mjs";
import { t as _e } from "../_libs/cmdk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shell-Bdt65LD_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CommandPalette({ open, onOpenChange, onCreateTask, onAssign, onStartMeeting }) {
	const navigate = useNavigate();
	const { me } = useWorkspace();
	const [q, setQ] = (0, import_react.useState)("");
	const [recent, setRecent] = (0, import_react.useState)([]);
	const results = useQuery({
		queryKey: ["search", q],
		queryFn: () => searchAll({ data: q }),
		enabled: open && q.trim().length > 0
	});
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem("lance-recent-search");
			if (raw) setRecent(JSON.parse(raw));
		} catch {}
	}, [open]);
	function remember(term) {
		const next = [term, ...recent.filter((r) => r !== term)].slice(0, 5);
		setRecent(next);
		try {
			localStorage.setItem("lance-recent-search", JSON.stringify(next));
		} catch {}
	}
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				onOpenChange(!open);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onOpenChange]);
	function go(href) {
		if (q.trim()) remember(q.trim());
		onOpenChange(false);
		setQ("");
		navigate({ to: href });
	}
	const searching = q.trim().length > 0;
	const grouped = /* @__PURE__ */ new Map();
	for (const hit of results.data ?? []) {
		const list = grouped.get(hit.kind) ?? [];
		list.push(hit);
		grouped.set(hit.kind, list);
	}
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[70]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "absolute inset-0 bg-background/70",
			"aria-label": "Close search",
			onClick: () => onOpenChange(false)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative mx-auto mt-[12vh] w-[min(100%-1.5rem,36rem)] overflow-hidden rounded-2xl border border-border bg-popover shadow-soft",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e, {
				className: "text-foreground",
				shouldFilter: q.trim().length === 0,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 border-b border-border px-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 text-muted-foreground" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Input, {
							value: q,
							onValueChange: setQ,
							placeholder: "Search people, projects, tasks, leads, meetings…",
							className: "h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
							className: "rounded-md border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground",
							children: "ESC"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.List, {
					className: "max-h-80 overflow-y-auto p-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Empty, {
							className: "px-3 py-8 text-center text-sm text-muted-foreground",
							children: results.isPending ? "Searching…" : searching ? "Nothing matches that search." : "Type to search people, work, clients, and files."
						}),
						!searching && recent.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Group, {
							heading: "Recent",
							className: "mb-2 text-[11px] text-muted-foreground",
							children: recent.map((term) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
								icon: Search,
								label: term,
								onSelect: () => setQ(term)
							}, term))
						}) : null,
						!searching ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Group, {
							heading: "Go to",
							className: "mb-2 text-[11px] text-muted-foreground",
							children: [
								hasPerm(me.role, "task.assign") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Plus,
									label: "Assign work",
									onSelect: () => {
										onOpenChange(false);
										onAssign?.();
									}
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Plus,
									label: "Create task",
									onSelect: () => {
										onOpenChange(false);
										onCreateTask();
									}
								}),
								canEnroll(me.role) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: UserPlus,
									label: "Add employee",
									onSelect: () => go("/employees/new")
								}) : null,
								hasPerm(me.role, "project.create") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: FolderKanban,
									label: "Create project",
									onSelect: () => go("/projects")
								}) : null,
								canStartMeeting(me.role, "direct") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Video,
									label: "Start meeting",
									onSelect: () => {
										onOpenChange(false);
										onStartMeeting?.();
									}
								}) : null,
								canStartMeeting(me.role, "team") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Video,
									label: "Meet team",
									onSelect: () => {
										onOpenChange(false);
										onStartMeeting?.();
									}
								}) : null,
								canStartMeeting(me.role, "project") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Video,
									label: "Meet project",
									onSelect: () => {
										onOpenChange(false);
										onStartMeeting?.();
									}
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: LayoutDashboard,
									label: "Dashboard",
									onSelect: () => go("/")
								}),
								hasPerm(me.role, "lead.view") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Handshake,
									label: "Clients",
									onSelect: () => go("/clients")
								}) : null,
								hasPerm(me.role, "lead.view") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Target,
									label: "Leads",
									onSelect: () => go("/leads")
								}) : null,
								hasPerm(me.role, "lead.view") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: NotebookPen,
									label: "Sales notes",
									onSelect: () => go("/sales")
								}) : null,
								canAutomate(me.role) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Workflow,
									label: "Workflows",
									onSelect: () => go("/workflows")
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Users,
									label: "Employees",
									onSelect: () => go("/employees")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Briefcase,
									label: "My work",
									onSelect: () => go("/my-work")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Files,
									label: "Files",
									onSelect: () => go("/files")
								}),
								hasPerm(me.role, "lead.manage") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Plus,
									label: "New lead",
									onSelect: () => go("/leads")
								}) : null,
								hasPerm(me.role, "finance.view") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: IndianRupee,
									label: "Finance",
									onSelect: () => go("/finance")
								}) : null,
								isExecOffice(me.role) || hasPerm(me.role, "onboarding.manage") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: ClipboardCheck,
									label: "Executive onboarding",
									onSelect: () => go("/onboarding")
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: FolderKanban,
									label: "Projects",
									onSelect: () => go("/projects")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: SquareCheckBig,
									label: "Tasks",
									onSelect: () => go("/tasks")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: MessageSquare,
									label: "Chat",
									onSelect: () => go("/chat")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Video,
									label: "Meetings",
									onSelect: () => go("/meetings")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: CalendarDays,
									label: "Calendar",
									onSelect: () => go("/calendar")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Bell,
									label: "Inbox",
									onSelect: () => go("/inbox")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Sparkles,
									label: "Lance AI",
									onSelect: () => go("/ai")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
									icon: Settings,
									label: "Appearance",
									onSelect: () => go("/settings")
								})
							]
						}) : null,
						searching ? [...grouped.entries()].map(([kind, hits]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(_e.Group, {
							heading: kind,
							className: "text-[11px] text-muted-foreground",
							children: hits.map((hit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Item, {
								value: `${hit.kind} ${hit.title} ${hit.subtitle}`,
								onSelect: () => go(hit.href),
								className: "cmdk-item flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 flex-1 truncate",
									children: hit.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-xs text-muted-foreground",
									children: hit.subtitle
								})]
							}, `${hit.kind}-${hit.id}`))
						}, kind)) : null
					]
				})]
			})
		})]
	});
}
function Item({ icon: Icon, label, onSelect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(_e.Item, {
		value: label,
		onSelect,
		className: cn("cmdk-item flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 text-muted-foreground" }), label]
	});
}
function ThemeSwitcher() {
	const { theme, setTheme, resolved } = useTheme();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tip, {
		label: "Appearance",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground",
				"aria-label": "Change theme",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(resolved === "light" ? Sun : Moon, { className: "size-4" })
			})
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent, {
		align: "end",
		children: [
			{
				id: "light",
				label: "Light",
				icon: Sun
			},
			{
				id: "dark",
				label: "Dark",
				icon: Moon
			},
			{
				id: "system",
				label: "System",
				icon: Monitor
			}
		].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuItem, {
			onSelect: () => setTheme(opt.id),
			className: cn(theme === opt.id && "bg-accent"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(opt.icon, { className: "size-4" }), opt.label]
		}, opt.id))
	})] });
}
function AppShell() {
	const { me, org, unreadNotifications, runningTimer, liveMeetingCount, openOnboardingCount, overdueFollowUps } = useWorkspace();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [cmdOpen, setCmdOpen] = (0, import_react.useState)(false);
	const [taskOpen, setTaskOpen] = (0, import_react.useState)(false);
	const [assignOpen, setAssignOpen] = (0, import_react.useState)(false);
	const [meetOpen, setMeetOpen] = (0, import_react.useState)(false);
	const [mobileNav, setMobileNav] = (0, import_react.useState)(false);
	const qc = useQueryClient();
	const stop = useMutation({
		mutationFn: () => stopTimer(),
		onSuccess: async (r) => {
			toast.success(r.ok ? `Logged ${r.minutes}m` : "No timer running");
			await qc.invalidateQueries();
		}
	});
	(0, import_react.useEffect)(() => {
		setMobileNav(false);
	}, [pathname]);
	const showOnboarding = isExecOffice(me.role) || openOnboardingCount > 0;
	const commercial = hasPerm(me.role, "lead.view");
	const canAssign = hasPerm(me.role, "task.assign");
	const groups = [
		{
			label: "Today",
			items: [{
				to: "/",
				label: "Home",
				icon: LayoutDashboard
			}, {
				to: "/my-work",
				label: "My Work",
				icon: Briefcase
			}]
		},
		...commercial ? [{
			label: "Clients",
			items: [
				{
					to: "/clients",
					label: "Clients",
					icon: Handshake
				},
				{
					to: "/leads",
					label: "Leads",
					icon: Target
				},
				{
					to: "/sales",
					label: "Sales",
					icon: NotebookPen
				}
			]
		}] : [],
		{
			label: "Delivery",
			items: [
				{
					to: "/tasks",
					label: "Tasks",
					icon: SquareCheckBig
				},
				{
					to: "/projects",
					label: "Projects",
					icon: FolderKanban
				},
				{
					to: "/files",
					label: "Files",
					icon: Files
				},
				{
					to: "/meetings",
					label: "Meetings",
					icon: Video
				}
			]
		},
		{
			label: "People",
			items: [
				{
					to: "/employees",
					label: "Employees",
					icon: Users
				},
				...canAutomate(me.role) ? [{
					to: "/workflows",
					label: "Workflows",
					icon: Workflow
				}] : [],
				{
					to: "/teams",
					label: "Teams",
					icon: Building2
				},
				...showOnboarding ? [{
					to: "/onboarding",
					label: "Onboarding",
					icon: ClipboardCheck
				}] : []
			]
		},
		{
			label: "Office",
			items: [
				{
					to: "/chat",
					label: "Chat",
					icon: MessageSquare
				},
				{
					to: "/inbox",
					label: "Inbox",
					icon: Inbox
				},
				{
					to: "/calendar",
					label: "Calendar",
					icon: CalendarDays
				},
				...hasPerm(me.role, "finance.view") ? [{
					to: "/finance",
					label: "Finance",
					icon: IndianRupee
				}] : [],
				...hasPerm(me.role, "employee.update") || hasPerm(me.role, "admin.audit_logs") ? [{
					to: "/admin",
					label: "Admin",
					icon: Shield
				}] : [],
				{
					to: "/analytics",
					label: "Analytics",
					icon: ChartNoAxesCombined
				},
				{
					to: "/ai",
					label: "Lance AI",
					icon: Bot
				}
			]
		}
	];
	const [closedNav, setClosedNav] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem("lance-nav");
			if (raw) setClosedNav(JSON.parse(raw));
		} catch {}
	}, []);
	const nav = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "flex flex-col gap-1 px-2 pb-4",
		children: groups.map((group) => {
			const open = group.items.some((item) => item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)) || !closedNav.includes(group.label);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "flex h-8 w-full items-center justify-between px-3 text-xs font-medium text-muted-foreground",
				onClick: () => setClosedNav((current) => {
					const next = current.includes(group.label) ? current.filter((label) => label !== group.label) : [...current, group.label];
					localStorage.setItem("lance-nav", JSON.stringify(next));
					return next;
				}),
				children: [group.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: cn("size-3 transition-transform", open ? "" : "-rotate-90") })]
			}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-col gap-0.5",
				children: group.items.map((item) => {
					const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
					const Icon = item.icon;
					const badge = item.to === "/inbox" && unreadNotifications > 0 ? unreadNotifications : item.to === "/meetings" && liveMeetingCount > 0 ? liveMeetingCount : item.to === "/onboarding" && openOnboardingCount > 0 ? openOnboardingCount : item.to === "/leads" && overdueFollowUps > 0 ? overdueFollowUps : 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: item.to,
						className: cn("flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150", active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-4 w-0.5 rounded-full", active ? "bg-brand" : "bg-transparent") }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex-1",
								children: item.label
							}),
							badge ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-foreground tabular-nums",
								children: badge
							}) : null
						]
					}, item.to);
				})
			}) : null] }, group.label);
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh overflow-x-clip bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-border bg-sidebar md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-16 items-center gap-2 px-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-sm font-semibold tracking-tight",
								children: org.name
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto no-scrollbar",
						children: nav
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-border p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, { person: me }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: firstName(me.displayName)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-muted-foreground",
									children: ROLE_LABEL[me.role]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/settings",
							className: cn("flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground", pathname.startsWith("/settings") && "bg-accent text-foreground"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }), "Settings"]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 md:pl-56",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-[70] flex h-16 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMobileNav(false);
							setCmdOpen(true);
						},
						className: "flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-secondary/80 px-3 text-sm text-muted-foreground hover:text-foreground md:max-w-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate max-sm:sr-only",
							children: "Search"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex items-center gap-1",
						children: [
							runningTimer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tip, {
								label: "Stop timer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => stop.mutate(),
									className: "flex h-9 items-center gap-1.5 rounded-full bg-brand/15 px-3 text-xs font-medium text-brand",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Timer, { className: "size-3.5" }), "Tracking"]
								})
							}) : null,
							canAssign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "hidden sm:inline-flex",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Assign"]
							}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateTaskDialog, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "hidden sm:inline-flex",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Add"]
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MeetDialog, {
								open: meetOpen,
								onOpenChange: setMeetOpen,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon-sm",
									variant: "ghost",
									className: "hidden sm:inline-flex",
									"aria-label": "Meet",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeSwitcher, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/inbox",
								className: "relative hidden size-10 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground sm:grid",
								"aria-label": "Inbox",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-4" }), unreadNotifications > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-1.5 right-1.5 size-2 rounded-full bg-brand" }) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center pl-1 [&_img]:hidden [&_span.grid.h-8]:hidden [&_span.text-sm.font-medium]:hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "md:hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonAvatar, { person: me })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {})]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "px-3 py-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-8 md:pb-10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "page-enter mx-auto max-w-6xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
					})
				})]
			}),
			mobileNav ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "fixed inset-x-0 top-0 z-30 bg-black/50 md:hidden bottom-[calc(3.5rem+env(safe-area-inset-bottom))]",
				"aria-label": "Close menu",
				onClick: () => setMobileNav(false)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-x-0 top-16 z-40 overflow-y-auto overscroll-contain border-b border-border bg-background px-2 py-3 md:hidden bottom-[calc(3.5rem+env(safe-area-inset-bottom))]",
				children: nav
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "mobile-tabs fixed inset-x-0 bottom-0 z-[60] grid grid-cols-5 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileTab, {
						to: "/",
						icon: LayoutDashboard,
						label: "Home",
						active: pathname === "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileTab, {
						to: "/my-work",
						icon: Briefcase,
						label: "Work",
						active: pathname.startsWith("/my-work")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileTab, {
						to: "/inbox",
						icon: Inbox,
						label: "Inbox",
						active: pathname.startsWith("/inbox"),
						badge: unreadNotifications
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setMobileNav(false);
							setCmdOpen(true);
						},
						className: "mobile-tabs flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-5" }), "Search"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMobileNav((open) => !open),
						"aria-expanded": mobileNav,
						"aria-label": "More",
						className: cn("mobile-tabs flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", mobileNav ? "text-foreground" : "text-muted-foreground"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" }), "More"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandPalette, {
				open: cmdOpen,
				onOpenChange: setCmdOpen,
				onCreateTask: () => setTaskOpen(true),
				onAssign: () => setAssignOpen(true),
				onStartMeeting: () => setMeetOpen(true)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreateTaskDialog, {
				open: taskOpen,
				onOpenChange: setTaskOpen
			}),
			canAssign ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssignWorkDialog, {
				open: assignOpen,
				onOpenChange: setAssignOpen
			}) : null
		]
	});
}
function MobileTab({ to, icon: Icon, label, active, badge = 0 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("mobile-tabs relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", active ? "text-foreground" : "text-muted-foreground"),
		children: [
			active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand" }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" }),
			label,
			badge > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-2 right-1/4 size-1.5 rounded-full bg-brand" }) : null
		]
	});
}
function LogoMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 24 24",
			className: "size-4",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				fill: "currentColor",
				d: "M5 4h4v12h10v4H5z"
			})
		})
	});
}
//#endregion
export { LogoMark as n, AppShell as t };
