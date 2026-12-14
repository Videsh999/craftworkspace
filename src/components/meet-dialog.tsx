import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Copy, Video } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { createMeeting, updateMeeting } from "@/lib/server/fns";
import { GOOGLE_MEET_NEW, googleMeetHref } from "@/lib/meet";
import { canStartMeeting, meetingScopesFor, type MeetingScope } from "@/lib/permissions";
import { Button } from "./ui/button";
import { Input, Label, Select } from "./ui/forms";
import { Dialog, DialogContent, DialogTrigger } from "./ui/overlay";
import { PersonAvatar } from "./ui/display";
import { useWorkspace } from "./workspace";

const SCOPE_LABEL: Record<MeetingScope, string> = {
  company: "Everyone",
  department: "Department",
  team: "Team",
  project: "Project",
  selected: "Selected people",
  direct: "Individual",
};

export function MeetDialog({
  children,
  defaultScope,
  departmentId,
  teamId,
  projectId,
  taskId,
  profileIds,
  title,
  open: controlledOpen,
  onOpenChange,
}: {
  children?: ReactNode;
  defaultScope?: MeetingScope;
  departmentId?: string;
  teamId?: string;
  projectId?: string;
  taskId?: string;
  profileIds?: string[];
  title?: string;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
}) {
  const { me, members, teams, departments } = useWorkspace();
  const scopes = meetingScopesFor(me.role);
  const [internal, setInternal] = useState(false);
  const open = controlledOpen ?? internal;
  const setOpen = onOpenChange ?? setInternal;
  const initialScope =
    defaultScope && scopes.includes(defaultScope) ? defaultScope : scopes.includes("selected") ? "selected" : scopes[0] ?? "direct";
  const [scope, setScope] = useState<MeetingScope>(initialScope);
  const [dept, setDept] = useState(departmentId ?? "");
  const [team, setTeam] = useState(teamId ?? "");
  const [project, setProject] = useState(projectId ?? "");
  const [picked, setPicked] = useState<string[]>(profileIds ?? []);
  const [step, setStep] = useState<"form" | "room">("form");
  const [meetingId, setMeetingId] = useState<string | null>(null);
  const [meetUrl, setMeetUrl] = useState("");
  const [meetingTitle, setMeetingTitle] = useState(title ?? "");
  const [when, setWhen] = useState("");
  const [peopleQuery, setPeopleQuery] = useState("");
  const [linkSaved, setLinkSaved] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: () => {
      const href = googleMeetHref(meetUrl);
      if (!meetingTitle.trim()) throw new Error("Add a title");
      if (meetUrl.trim() && !href) throw new Error("Paste a Google Meet link, like https://meet.google.com/abc-defg-hij");
      const starts = when ? new Date(when) : null;
      const future = Boolean(starts && !Number.isNaN(starts.getTime()) && starts.getTime() > Date.now() + 60_000);
      return createMeeting({
        data: {
          title: meetingTitle.trim(),
          scope,
          departmentId: scope === "department" ? dept || undefined : undefined,
          teamId: scope === "team" ? team || undefined : undefined,
          projectId: scope === "project" ? project || projectId : projectId,
          taskId,
          profileIds: (scope === "direct" || scope === "selected" ? (picked.length ? picked : profileIds ?? []) : profileIds ?? []).filter((id) =>
            members.some((person) => person.id === id),
          ),
          startsAt: future && starts ? starts.toISOString() : undefined,
          meetUrl: href || undefined,
          instant: !future,
        },
      });
    },
    onSuccess: async (res) => {
      const href = googleMeetHref(meetUrl);
      const future = Boolean(when && new Date(when).getTime() > Date.now() + 60_000);
      setMeetingId(res.id);
      setLinkSaved(Boolean(href));
      setStep("room");
      toast.success(future ? "Meeting scheduled" : "Meeting started");
      await qc.invalidateQueries({ queryKey: ["workspace"] });
      await qc.invalidateQueries({ queryKey: ["meetings"] });
      await qc.invalidateQueries({ queryKey: ["dashboard"] });
      await qc.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (e: Error) => toast.error(e.message.includes("foreign key") ? "Couldn't add one of the people. Refresh and try again." : e.message),
  });

  const saveUrl = useMutation({
    mutationFn: (url: string) => updateMeeting({ data: { id: meetingId!, meetUrl: url } }),
    onSuccess: () => {
      setLinkSaved(true);
      toast.success("Meet link saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const readyHref = googleMeetHref(meetUrl);

  function copyMeet() {
    const href = googleMeetHref(meetUrl);
    if (!href) {
      toast.error("Paste the Google Meet link first. TronX does not create one.");
      return;
    }
    void navigator.clipboard.writeText(href);
    toast.success("Meet link copied");
  }

  function shareMeet(kind: "mail" | "whatsapp") {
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

  if (scopes.length === 0) return children ? <>{children}</> : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) {
          setStep("form");
          setMeetingId(null);
          setMeetUrl("");
          setWhen("");
          setLinkSaved(false);
          setPeopleQuery("");
        }
      }}
    >
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent title={step === "room" ? "Join meeting" : "Start meeting"} className="max-h-[min(100%-2rem,40rem)] w-[min(100%-1.5rem,32rem)] overflow-y-auto">
        {step === "form" ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              TronX saves the meeting. Google Meet creates the room. Open Meet, copy the address, and paste it here before you save.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="meet-title">Title</Label>
              <Input id="meet-title" value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} placeholder="Client review" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="meet-when">When</Label>
              <Input id="meet-when" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
              <p className="text-xs text-muted-foreground">Leave this empty to start now.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scope">Who</Label>
              <Select
                id="scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as MeetingScope)}
                disabled={Boolean(defaultScope) && Boolean(profileIds || teamId || projectId || departmentId)}
              >
                {scopes.map((s) => (
                  <option key={s} value={s}>
                    {SCOPE_LABEL[s]}
                  </option>
                ))}
              </Select>
            </div>
            {scope === "department" ? (
              <div className="space-y-1.5">
                <Label htmlFor="dept">Department</Label>
                <Select id="dept" value={dept} onChange={(e) => setDept(e.target.value)}>
                  <option value="">Select…</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}
            {scope === "team" && !teamId ? (
              <div className="space-y-1.5">
                <Label htmlFor="team">Team</Label>
                <Select id="team" value={team} onChange={(e) => setTeam(e.target.value)}>
                  <option value="">Select…</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}
            {(scope === "direct" || scope === "selected") && !profileIds?.length ? (
              <PeoplePicker
                meId={me.id}
                members={members}
                picked={picked}
                query={peopleQuery}
                onQuery={setPeopleQuery}
                onToggle={(id) =>
                  setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))
                }
              />
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="meetUrl">Google Meet link</Label>
              <Input
                id="meetUrl"
                value={meetUrl}
                onChange={(e) => setMeetUrl(e.target.value)}
                placeholder="https://meet.google.com/abc-defg-hij"
              />
              <button type="button" className="text-xs text-brand hover:underline" onClick={() => window.open(GOOGLE_MEET_NEW, "_blank", "noopener")}>
                Open Google Meet to create the room
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button onClick={() => create.mutate()} disabled={create.isPending || !canStartMeeting(me.role, scope)}>
                <Video className="size-4" />
                {when && new Date(when).getTime() > Date.now() + 60_000 ? "Schedule meeting" : "Start meeting"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              {readyHref
                ? "Everyone uses this Google Meet link. Join, copy, or send it."
                : "This meeting has no Google Meet link yet. Open Meet, copy the address from the browser, and save it here."}
            </p>
            {readyHref ? (
              <a href={readyHref} target="_blank" rel="noreferrer" className="break-all text-sm text-brand hover:underline">
                {readyHref}
              </a>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => window.open(readyHref || GOOGLE_MEET_NEW, "_blank", "noopener")}>
                <Video className="size-4" />
                {readyHref ? "Join Meet" : "Open Google Meet"}
              </Button>
              <Button variant="secondary" onClick={copyMeet} disabled={!readyHref}>
                <Copy className="size-4" />
                Copy Meet link
              </Button>
              <Button variant="secondary" onClick={() => shareMeet("mail")} disabled={!readyHref}>
                Email
              </Button>
              <Button variant="secondary" onClick={() => shareMeet("whatsapp")} disabled={!readyHref}>
                WhatsApp
              </Button>
            </div>
            {!linkSaved ? (
            <div className="space-y-1.5">
              <Label htmlFor="meetUrl">Google Meet link</Label>
              <div className="flex gap-2">
                <Input
                  id="meetUrl"
                  value={meetUrl}
                  onChange={(e) => setMeetUrl(e.target.value)}
                  placeholder="https://meet.google.com/abc-defg-hij"
                />
                <Button
                  variant="secondary"
                  disabled={!googleMeetHref(meetUrl) || !meetingId || saveUrl.isPending}
                  onClick={() => {
                    const href = googleMeetHref(meetUrl);
                    if (!href) return;
                    saveUrl.mutate(href);
                  }}
                >
                  Save link
                </Button>
              </div>
            </div>
            ) : meetingId ? (
              <Button variant="ghost" onClick={() => void navigate({ to: "/meetings/$meetingId", params: { meetingId } })}>
                Open meeting
              </Button>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PeoplePicker({
  meId,
  members,
  picked,
  query,
  onQuery,
  onToggle,
}: {
  meId: string;
  members: { id: string; displayName: string; email: string | null; status: string; avatarKey: string }[];
  picked: string[];
  query: string;
  onQuery: (value: string) => void;
  onToggle: (id: string) => void;
}) {
  const needle = query.trim().toLowerCase();
  const people = members.filter((person) => {
    if (person.id === meId || person.status !== "active") return false;
    if (!needle) return true;
    return person.displayName.toLowerCase().includes(needle) || (person.email ?? "").toLowerCase().includes(needle);
  });
  const selected = picked.map((id) => members.find((person) => person.id === id)).filter((person) => person != null);

  return (
    <div className="space-y-2">
      <Label htmlFor="people-search">People</Label>
      <Input id="people-search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search people…" />
      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {selected.map((person) => (
            <button
              key={person.id}
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary py-0.5 pr-2 pl-0.5 text-xs"
              onClick={() => onToggle(person.id)}
            >
              <PersonAvatar person={person} size="sm" />
              {person.displayName}
              <span className="text-muted-foreground">×</span>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">No one selected yet. You are the organizer.</p>
      )}
      <ul className="max-h-40 space-y-0.5 overflow-y-auto rounded-lg border border-border p-1">
        {people.length === 0 ? (
          <li className="px-2 py-3 text-xs text-muted-foreground">No matching people.</li>
        ) : (
          people.map((person) => {
            const on = picked.includes(person.id);
            return (
              <li key={person.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
                  onClick={() => onToggle(person.id)}
                  aria-pressed={on}
                >
                  <span
                    className={
                      "grid size-4 shrink-0 place-items-center rounded border text-[10px] " +
                      (on ? "border-brand bg-brand text-primary-foreground" : "border-border")
                    }
                    aria-hidden="true"
                  >
                    {on ? "✓" : ""}
                  </span>
                  <PersonAvatar person={person} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{person.displayName}</span>
                    {person.email ? <span className="block truncate text-[11px] text-muted-foreground">{person.email}</span> : null}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

export function MeetButton({
  label = "Meet",
  ...props
}: {
  label?: string;
} & Omit<Parameters<typeof MeetDialog>[0], "children">) {
  return (
    <MeetDialog {...props}>
      <Button size="sm" variant="secondary">
        <Video className="size-4" />
        {label}
      </Button>
    </MeetDialog>
  );
}
