import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { I as cn, L as dayKey } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton } from "./router-Cex6epIE.mjs";
import { B as updateTask, t as Button, x as listEvents } from "./button-D0Fer5Z9.mjs";
import { o as rescheduleEvent, s as updateMeeting } from "./meetings-DOExv0St.mjs";
import { n as PageHeader, o as Surface } from "./marks-_PwfjVw9.mjs";
import { a as startOfMonth, c as startOfWeek, i as endOfWeek, l as addMonths, n as isSameMonth, o as eachDayOfInterval, r as format, s as endOfMonth, t as subMonths, u as addDays } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/calendar-B8XBhU6v.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var dragged = null;
function droppedItem() {
	const item = dragged;
	dragged = null;
	return item;
}
function placedOn(value) {
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? value.slice(0, 10) : dayKey(parsed);
}
function shiftToDay(iso, day) {
	const start = new Date(iso);
	const [year, month, date] = day.split("-").map(Number);
	start.setFullYear(year, (month ?? 1) - 1, date);
	return start.toISOString();
}
function CalendarPage() {
	const q = useQuery({
		queryKey: ["events"],
		queryFn: () => listEvents()
	});
	const qc = useQueryClient();
	const [cursor, setCursor] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const [selected, setSelected] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const [mode, setMode] = (0, import_react.useState)("month");
	const [over, setOver] = (0, import_react.useState)(null);
	const move = useMutation({
		mutationFn: async ({ item, day }) => {
			if (item.kind === "deadline") {
				await updateTask({ data: {
					id: item.id,
					dueDate: day
				} });
				return;
			}
			const meeting = q.data?.meetings.find((row) => row.id === item.id);
			if (meeting) {
				await updateMeeting({ data: {
					id: meeting.id,
					startsAt: shiftToDay(meeting.startsAt, day)
				} });
				return;
			}
			const event = q.data?.events.find((row) => row.id === item.id);
			if (!event) throw new Error("That item cannot be moved");
			await rescheduleEvent({ data: {
				id: event.id,
				startsAt: shiftToDay(event.startsAt, day)
			} });
		},
		onSuccess: async () => {
			toast.success("Schedule updated");
			await qc.invalidateQueries({ queryKey: ["events"] });
			await qc.invalidateQueries({ queryKey: ["meetings"] });
			await qc.invalidateQueries({ queryKey: ["tasks"] });
		},
		onError: (error) => toast.error(error.message)
	});
	const days = (0, import_react.useMemo)(() => {
		if (mode === "agenda") return eachDayOfInterval({
			start: startOfWeek(cursor, { weekStartsOn: 1 }),
			end: endOfWeek(cursor, { weekStartsOn: 1 })
		});
		if (mode === "week") return eachDayOfInterval({
			start: startOfWeek(cursor, { weekStartsOn: 1 }),
			end: endOfWeek(cursor, { weekStartsOn: 1 })
		});
		return eachDayOfInterval({
			start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
			end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 })
		});
	}, [cursor, mode]);
	const itemsByDay = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		const push = (key, item) => {
			const list = map.get(key) ?? [];
			if (list.some((row) => row.id === item.id)) return;
			list.push(item);
			map.set(key, list);
		};
		const seenMeetings = /* @__PURE__ */ new Set();
		for (const meeting of q.data?.meetings ?? []) {
			seenMeetings.add(meeting.id);
			push(dayKey(new Date(meeting.startsAt)), {
				id: meeting.id,
				title: meeting.title,
				kind: "meeting",
				href: `/meetings/${meeting.id}`,
				time: format(new Date(meeting.startsAt), "HH:mm"),
				movable: true
			});
		}
		for (const event of q.data?.events ?? []) {
			if (event.meetingId && seenMeetings.has(event.meetingId)) continue;
			const id = event.meetingId ?? event.id;
			push(dayKey(new Date(event.startsAt)), {
				id,
				title: event.title,
				kind: event.type === "meeting" || event.meetingId ? "meeting" : "event",
				href: event.meetingId ? `/meetings/${event.meetingId}` : event.projectId ? `/projects/${event.projectId}` : void 0,
				time: format(new Date(event.startsAt), "HH:mm"),
				movable: true
			});
		}
		for (const deadline of q.data?.deadlines ?? []) push(placedOn(String(deadline.date)), {
			id: deadline.id,
			title: deadline.title,
			kind: "deadline",
			href: `/tasks/${deadline.id}`,
			movable: true
		});
		for (const list of map.values()) list.sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
		return map;
	}, [q.data]);
	const selectedItems = itemsByDay.get(dayKey(selected)) ?? [];
	const heading = mode === "month" ? format(cursor, "MMMM yyyy") : `Week of ${format(startOfWeek(cursor, { weekStartsOn: 1 }), "d MMM")}`;
	function beginDrag(event, item) {
		dragged = item;
		event.dataTransfer.setData("text/plain", item.id);
		event.dataTransfer.effectAllowed = "move";
		event.stopPropagation();
	}
	function shift(dir) {
		if (mode === "month") setCursor(dir < 0 ? subMonths(cursor, 1) : addMonths(cursor, 1));
		else setCursor(addDays(cursor, dir * 7));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Schedule",
			title: "Calendar",
			description: "Drag a meeting or a due date onto another day. The time stays the same.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => shift(-1),
						children: "Previous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => {
							const now = /* @__PURE__ */ new Date();
							setCursor(now);
							setSelected(now);
						},
						children: "Today"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => shift(1),
						children: "Next"
					}),
					[
						"month",
						"week",
						"agenda"
					].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: mode === value ? "default" : "secondary",
						onClick: () => setMode(value),
						children: value === "month" ? "Month" : value === "week" ? "Week" : "Agenda"
					}, value))
				]
			})
		}), q.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-96" }) : mode === "month" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
				className: "p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 pb-3 text-sm font-medium",
						children: heading
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground",
						children: [
							"Mon",
							"Tue",
							"Wed",
							"Thu",
							"Fri",
							"Sat",
							"Sun"
						].map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "py-1",
							children: day
						}, day))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-7 gap-1",
						children: days.map((day) => {
							const key = dayKey(day);
							const items = itemsByDay.get(key) ?? [];
							const isToday = key === dayKey(/* @__PURE__ */ new Date());
							const isSelected = key === dayKey(selected);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								onClick: () => setSelected(day),
								onDragOver: (event) => {
									event.preventDefault();
									setOver(key);
								},
								onDragLeave: () => setOver((current) => current === key ? null : current),
								onDrop: (event) => {
									event.preventDefault();
									setOver(null);
									const item = droppedItem();
									if (!item || items.some((row) => row.id === item.id)) return;
									move.mutate({
										item,
										day: key
									});
								},
								className: cn("min-h-24 rounded-xl border border-transparent p-1.5 text-left hover:bg-accent/40", !isSameMonth(day, cursor) && "opacity-40", isToday && "border-brand/40", isSelected && "bg-accent", over === key && "border-brand"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs tabular-nums",
									children: format(day, "d")
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1 space-y-1",
									children: [items.slice(0, 3).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										draggable: item.movable,
										onDragStart: (event) => beginDrag(event, item),
										className: cn("truncate text-[10px] text-muted-foreground", item.movable && "cursor-grab"),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: item.kind === "deadline" ? "text-danger" : "text-foreground",
												children: item.kind === "deadline" ? "Due" : item.time
											}),
											" ",
											item.title
										]
									}, item.id)), items.length > 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-muted-foreground",
										children: ["+", items.length - 3]
									}) : null]
								})]
							}, key);
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayList, {
				day: selected,
				items: selectedItems,
				over: over === dayKey(selected),
				onDragOver: () => setOver(dayKey(selected)),
				onDrop: (item) => move.mutate({
					item,
					day: dayKey(selected)
				})
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: heading
			}), days.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayList, {
				day,
				items: itemsByDay.get(dayKey(day)) ?? [],
				over: over === dayKey(day),
				onDragOver: () => setOver(dayKey(day)),
				onDrop: (item) => move.mutate({
					item,
					day: dayKey(day)
				})
			}, dayKey(day)))]
		})]
	});
}
function DayList({ day, items, over, onDragOver, onDrop }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Surface, {
		className: cn("p-4", over && "border-brand"),
		onDragOver: (event) => {
			event.preventDefault();
			onDragOver?.();
		},
		onDrop: (event) => {
			event.preventDefault();
			const item = droppedItem();
			if (!item || !onDrop || items.some((row) => row.id === item.id)) return;
			onDrop(item);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-sm font-medium",
			children: format(day, "EEEE d MMMM")
		}), items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-sm text-muted-foreground",
			children: "Nothing scheduled. Drop a meeting or a due date here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 space-y-3",
			children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				draggable: item.movable,
				onDragStart: (event) => {
					dragged = item;
					event.dataTransfer.setData("text/plain", item.id);
					event.dataTransfer.effectAllowed = "move";
					event.stopPropagation();
				},
				className: cn("text-sm", item.movable && "cursor-grab"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: item.kind === "deadline" ? "Due" : item.kind === "meeting" ? `Meeting${item.time ? ` · ${item.time}` : ""}` : item.time ?? "Event"
				}), item.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: item.href,
					draggable: false,
					className: "hover:underline",
					children: item.title
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: item.title })]
			}, item.id))
		})]
	});
}
//#endregion
export { CalendarPage as component };
