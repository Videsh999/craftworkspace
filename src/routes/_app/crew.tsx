import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getCrew } from "@/lib/server/life";
import { withCache } from "@/lib/offline";
import { Skeleton } from "@/components/ui/display";
import { EmptyState } from "@/components/marks";

export const Route = createFileRoute("/_app/crew")({ component: CrewPage });

function CrewPage() {
  const crew = useQuery(withCache(["crew"], getCrew));
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <Link to="/" className="text-sm text-muted-foreground">Back</Link>
        <h1 className="mt-1 font-display text-2xl font-semibold">Crew</h1>
      </div>
      {crew.isPending && !crew.data ? <Skeleton className="h-32" /> : null}
      {crew.isError && !crew.data ? <EmptyState title="Could not load your crew" description={crew.error.message} /> : null}
      {crew.data ? (
        <>
          <div className="rounded-2xl border border-border p-4">
            <p className="text-xs tracking-wide text-muted-foreground uppercase">{crew.data.department}</p>
            <p className="mt-1 font-medium">{crew.data.count} {crew.data.count === 1 ? "person" : "people"} with you</p>
          </div>
          {crew.data.people.length === 0 ? (
            <EmptyState title="No one else yet" description="When people join your department or team, they show up here." />
          ) : (
            <ul className="divide-y divide-border">
              {crew.data.people.map((person) => (
                <li key={person.id}>
                  <Link to="/employees/$employeeId" params={{ employeeId: person.id }} className="flex items-center justify-between py-3">
                    <span>
                      <span className="block text-sm font-medium">{person.name}</span>
                      <span className="text-xs text-muted-foreground">{person.title}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{person.inNow ? "In" : "Out"}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </div>
  );
}
