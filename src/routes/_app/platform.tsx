import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/display";
import { Input, Label, Select } from "@/components/ui/forms";
import { useWorkspace } from "@/components/workspace";
import { isOwnerEmail } from "@/lib/server/owner";
import { createBusiness, getBusinessDesk, listBusinesses } from "@/lib/server/platform";
import { BUSINESS_TYPES, BUSINESS_TYPE_LABEL, ROLE_LABEL, type Role } from "@/lib/types";
import { formatInr } from "@/lib/utils";

export const Route = createFileRoute("/_app/platform")({ component: PlatformPage });

function PlatformPage() {
  const { me } = useWorkspace();
  const qc = useQueryClient();
  const allowed = isOwnerEmail(me.email);
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useQuery({ queryKey: ["businesses"], queryFn: () => listBusinesses(), enabled: allowed });
  const desk = useQuery({ queryKey: ["business-desk", openId], queryFn: () => getBusinessDesk({ data: openId! }), enabled: allowed && Boolean(openId) });
  const create = useMutation({
    mutationFn: (data: { name: string; businessType: string; city: string; ownerName: string; ownerEmail: string }) =>
      createBusiness({ data }),
    onSuccess: async () => {
      toast.success("Portal opened. The owner signs in with that email.");
      await qc.invalidateQueries({ queryKey: ["businesses"] });
    },
    onError: (err) => toast.error(err.message),
  });

  if (!allowed) {
    return (
      <EmptyState
        title="Platform is for the super admin"
        description="Each business owner runs their own portal. Only the super admin opens a new one."
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform"
        title="Businesses"
        description="Open a portal for a restaurant, a salon, a software company or a startup. The owner you name signs in with that email and becomes the admin of that business. They enroll their own CEO, managers and employees."
      />
      <Surface className="p-5">
        <h2 className="font-display text-base font-semibold">Open a portal</h2>
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const fd = new FormData(event.currentTarget);
            create.mutate({
              name: String(fd.get("name") ?? ""),
              businessType: String(fd.get("businessType") ?? "restaurant"),
              city: String(fd.get("city") ?? ""),
              ownerName: String(fd.get("ownerName") ?? ""),
              ownerEmail: String(fd.get("ownerEmail") ?? ""),
            });
            event.currentTarget.reset();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="biz-name">Business</Label>
            <Input id="biz-name" name="name" required placeholder="Spice House" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-type">Kind</Label>
            <Select id="biz-type" name="businessType" defaultValue="restaurant">
              {BUSINESS_TYPES.map((kind) => (
                <option key={kind} value={kind}>
                  {BUSINESS_TYPE_LABEL[kind]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-city">City</Label>
            <Input id="biz-city" name="city" placeholder="Bengaluru" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-owner">Owner</Label>
            <Input id="biz-owner" name="ownerName" required placeholder="Anita Rao" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="biz-email">Owner email</Label>
            <Input id="biz-email" name="ownerEmail" type="email" required placeholder="anita@spicehouse.com" />
          </div>
          <Button type="submit" disabled={create.isPending} className="sm:col-span-2 sm:w-fit">
            Open portal
          </Button>
        </form>
      </Surface>
      {list.isPending ? <Skeleton className="h-40" /> : null}
      {list.isError ? <EmptyState title="Could not load businesses" description={list.error.message} /> : null}
      <div className="grid gap-3">
        {list.data?.map((biz) => (
          <Surface key={biz.id} className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold">{biz.name}</h2>
                <Badge tone="muted">{BUSINESS_TYPE_LABEL[biz.businessType]}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {biz.ownerName || "No owner"} · {biz.ownerEmail || "No email"}
                {biz.city ? ` · ${biz.city}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-sm text-muted-foreground">{biz.people} people</p>
              <Button size="sm" variant={openId === biz.id ? "secondary" : "default"} onClick={() => setOpenId(openId === biz.id ? null : biz.id)}>
                {openId === biz.id ? "Close" : "Open"}
              </Button>
            </div>
          </Surface>
        ))}
      </div>
      {desk.isPending && openId ? <Skeleton className="h-40" /> : null}
      {desk.isError ? <EmptyState title="Could not open that portal" description={desk.error.message} /> : null}
      {desk.data && openId ? (
        <Surface className="space-y-4 p-5">
          <div>
            <h2 className="font-display text-base font-semibold">{desk.data.name}</h2>
            <p className="text-sm text-muted-foreground">
              {BUSINESS_TYPE_LABEL[desk.data.businessType]}
              {desk.data.city ? ` · ${desk.data.city}` : ""}. The owner signs in with their own email. This view is yours, as super admin.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">On shift now</p>
              <p className="font-medium">{desk.data.onShift.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Still to give this month</p>
              <p className="font-medium">{formatInr(Math.max(0, desk.data.remaining))}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Logged today</p>
              <p className="font-medium">{formatInr(desk.data.floorToday)}</p>
            </div>
          </div>
          {desk.data.onShift.length > 0 ? (
            <p className="text-sm text-muted-foreground">On shift: {desk.data.onShift.map((row) => row.name).join(", ")}</p>
          ) : (
            <p className="text-sm text-muted-foreground">Nobody is clocked in.</p>
          )}
          <ul className="divide-y divide-border">
            {desk.data.people.map((person) => (
              <li key={person.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>
                  {person.name}
                  <span className="text-muted-foreground"> · {person.title}</span>
                </span>
                <span className="text-muted-foreground">
                  {ROLE_LABEL[person.role as Role] ?? person.role}
                  {person.status === "invited" ? " · waiting to sign in" : ""}
                </span>
              </li>
            ))}
          </ul>
        </Surface>
      ) : null}
    </div>
  );
}
