import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { addDays, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek, subMonths } from "date-fns";
import { useMemo, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/display";
import { listEvents, rescheduleEvent, updateMeeting, updateTask } from "@/lib/server/fns";
import { cn, dayKey } from "@/lib/utils";

export const Route = createFileRoute("/_app/calendar")({ component: CalendarPage });

type Item = { id: string; title: string; kind: "meeting" | "deadline" | "event"; href?: string; time?: string; movable: boolean };

let dragged: Item | null = null;

function droppedItem() {
  const item = dragged;
  dragged = null;
  return item;
}

function placedOn(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value.slice(0, 10) : dayKey(parsed);
}

function shiftToDay(iso: string, day: string) {
  const start = new Date(iso);
  const [year, month, date] = day.split("-").map(Number);
  start.setFullYear(year, (month ?? 1) - 1, date);
  return start.toISOString();
}

function CalendarPage() {
  const q = useQuery({ queryKey: ["events"], queryFn: () => listEvents() });
  const qc = useQueryClient();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [mode, setMode] = useState<"month" | "week" | "agenda">("month");
  const [over, setOver] = useState<string | null>(null);
  const move = useMutation({
    mutationFn: async ({ item, day }: { item: Item; day: string }) => {
      if (item.kind === "deadline") {
        await updateTask({ data: { id: item.id, dueDate: day } });
        return;
      }
      const meeting = q.data?.meetings.find((row) => row.id === item.id);
      if (meeting) {
        await updateMeeting({ data: { id: meeting.id, startsAt: shiftToDay(meeting.startsAt, day) } });
        return;
      }
      const event = q.data?.events.find((row) => row.id === item.id);
      if (!event) throw new Error("That item cannot be moved");
      await rescheduleEvent({ data: { id: event.id, startsAt: shiftToDay(event.startsAt, day) } });
    },
    onSuccess: async () => {
      toast.success("Schedule updated");
      await qc.invalidateQueries({ queryKey: ["events"] });
      await qc.invalidateQueries({ queryKey: ["meetings"] });
      await qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const days = useMemo(() => {
    if (mode === "agenda") {
      return eachDayOfInterval({ start: startOfWeek(cursor, { weekStartsOn: 1 }), end: endOfWeek(cursor, { weekStartsOn: 1 }) });
    }
    if (mode === "week") {
      return eachDayOfInterval({ start: startOfWeek(cursor, { weekStartsOn: 1 }), end: endOfWeek(cursor, { weekStartsOn: 1 }) });
    }
    return eachDayOfInterval({
      start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
      end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
    });
  }, [cursor, mode]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, Item[]>();
    const push = (key: string, item: Item) => {
      const list = map.get(key) ?? [];
      if (list.some((row) => row.id === item.id)) return;
      list.push(item);
      map.set(key, list);
    };
    const seenMeetings = new Set<string>();
    for (const meeting of q.data?.meetings ?? []) {
      seenMeetings.add(meeting.id);
      push(dayKey(new Date(meeting.startsAt)), {
        id: meeting.id,
        title: meeting.title,
        kind: "meeting",
        href: `/meetings/${meeting.id}`,
        time: format(new Date(meeting.startsAt), "HH:mm"),
        movable: true,
      });
    }
    for (const event of q.data?.events ?? []) {
      if (event.meetingId && seenMeetings.has(event.meetingId)) continue;
      const id = event.meetingId ?? event.id;
      push(dayKey(new Date(event.startsAt)), {
        id,
        title: event.title,
        kind: event.type === "meeting" || event.meetingId ? "meeting" : "event",
        href: event.meetingId ? `/meetings/${event.meetingId}` : event.projectId ? `/projects/${event.projectId}` : undefined,
        time: format(new Date(event.startsAt), "HH:mm"),
        movable: true,
      });
    }
    for (const deadline of q.data?.deadlines ?? []) {
      push(placedOn(String(deadline.date)), {
        id: deadline.id,
        title: deadline.title,
        kind: "deadline",
        href: `/tasks/${deadline.id}`,
        movable: true,
      });
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.time ?? "99:99").localeCompare(b.time ?? "99:99"));
    }
    return map;
  }, [q.data]);

  const selectedItems = itemsByDay.get(dayKey(selected)) ?? [];
  const heading = mode === "month" ? format(cursor, "MMMM yyyy") : `Week of ${format(startOfWeek(cursor, { weekStartsOn: 1 }), "d MMM")}`;

  function beginDrag(event: DragEvent, item: Item) {
    dragged = item;
    event.dataTransfer.setData("text/plain", item.id);
    event.dataTransfer.effectAllowed = "move";
    event.stopPropagation();
  }

  function shift(dir: -1 | 1) {
    if (mode === "month") setCursor(dir < 0 ? subMonths(cursor, 1) : addMonths(cursor, 1));
    else setCursor(addDays(cursor, dir * 7));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Schedule"
        title="Calendar"
        description="Drag a meeting or a due date onto another day. The time stays the same."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => shift(-1)}>
              Previous
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const now = new Date();
                setCursor(now);
                setSelected(now);
              }}
            >
              Today
            </Button>
            <Button size="sm" variant="secondary" onClick={() => shift(1)}>
              Next
            </Button>
            {(["month", "week", "agenda"] as const).map((value) => (
              <Button key={value} size="sm" variant={mode === value ? "default" : "secondary"} onClick={() => setMode(value)}>
                {value === "month" ? "Month" : value === "week" ? "Week" : "Agenda"}
              </Button>
            ))}
          </div>
        }
      />
      {q.isPending ? (
        <Skeleton className="h-96" />
      ) : mode === "month" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <Surface className="p-3">
            <p className="px-2 pb-3 text-sm font-medium">{heading}</p>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const key = dayKey(day);
                const items = itemsByDay.get(key) ?? [];
                const isToday = key === dayKey(new Date());
                const isSelected = key === dayKey(selected);
                return (
                  <div
                    key={key}
                    onClick={() => setSelected(day)}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setOver(key);
                    }}
                    onDragLeave={() => setOver((current) => (current === key ? null : current))}
                    onDrop={(event) => {
                      event.preventDefault();
                      setOver(null);
                      const item = droppedItem();
                      if (!item || items.some((row) => row.id === item.id)) return;
                      move.mutate({ item, day: key });
                    }}
                    className={cn(
                      "min-h-24 rounded-xl border border-transparent p-1.5 text-left hover:bg-accent/40",
                      !isSameMonth(day, cursor) && "opacity-40",
                      isToday && "border-brand/40",
                      isSelected && "bg-accent",
                      over === key && "border-brand",
                    )}
                  >
                    <span className="text-xs tabular-nums">{format(day, "d")}</span>
                    <div className="mt-1 space-y-1">
                      {items.slice(0, 3).map((item) => (
                        <p
                          key={item.id}
                          draggable={item.movable}
                          onDragStart={(event) => beginDrag(event, item)}
                          className={cn("truncate text-[10px] text-muted-foreground", item.movable && "cursor-grab")}
                        >
                          <span className={item.kind === "deadline" ? "text-danger" : "text-foreground"}>{item.kind === "deadline" ? "Due" : item.time}</span>{" "}
                          {item.title}
                        </p>
                      ))}
                      {items.length > 3 ? <p className="text-[10px] text-muted-foreground">+{items.length - 3}</p> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </Surface>
          <DayList
            day={selected}
            items={selectedItems}
            over={over === dayKey(selected)}
            onDragOver={() => setOver(dayKey(selected))}
            onDrop={(item) => move.mutate({ item, day: dayKey(selected) })}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium">{heading}</p>
          {days.map((day) => (
            <DayList
              key={dayKey(day)}
              day={day}
              items={itemsByDay.get(dayKey(day)) ?? []}
              over={over === dayKey(day)}
              onDragOver={() => setOver(dayKey(day))}
              onDrop={(item) => move.mutate({ item, day: dayKey(day) })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DayList({
  day,
  items,
  over,
  onDragOver,
  onDrop,
}: {
  day: Date;
  items: Item[];
  over?: boolean;
  onDragOver?: () => void;
  onDrop?: (item: Item) => void;
}) {
  return (
    <Surface
      className={cn("p-4", over && "border-brand")}
      onDragOver={(event) => {
        event.preventDefault();
        onDragOver?.();
      }}
      onDrop={(event) => {
        event.preventDefault();
        const item = droppedItem();
        if (!item || !onDrop || items.some((row) => row.id === item.id)) return;
        onDrop(item);
      }}
    >
      <h2 className="text-sm font-medium">{format(day, "EEEE d MMMM")}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Nothing scheduled. Drop a meeting or a due date here.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              draggable={item.movable}
              onDragStart={(event) => {
                dragged = item;
                event.dataTransfer.setData("text/plain", item.id);
                event.dataTransfer.effectAllowed = "move";
                event.stopPropagation();
              }}
              className={cn("text-sm", item.movable && "cursor-grab")}
            >
              <p className="text-xs text-muted-foreground">{item.kind === "deadline" ? "Due" : item.kind === "meeting" ? `Meeting${item.time ? ` · ${item.time}` : ""}` : item.time ?? "Event"}</p>
              {item.href ? (
                <a href={item.href} draggable={false} className="hover:underline">
                  {item.title}
                </a>
              ) : (
                <p>{item.title}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Surface>
  );
}
