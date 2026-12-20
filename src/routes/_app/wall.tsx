import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { listWall, toggleWallLike, writeWall } from "@/lib/server/life";
import { runOrQueue, SAVED_ON_PHONE, withCache } from "@/lib/offline";
import { useWorkspace } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { PersonAvatar, Skeleton } from "@/components/ui/display";
import { Label, Select, Textarea } from "@/components/ui/forms";
import { EmptyState } from "@/components/marks";
import { relativeTime } from "@/lib/utils";

export const Route = createFileRoute("/_app/wall")({ component: WallPage });

function WallPage() {
  const { members, me } = useWorkspace();
  const wall = useQuery(withCache(["wall"], listWall));
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [praiseId, setPraiseId] = useState("");
  const [open, setOpen] = useState(false);
  const post = useMutation({
    mutationFn: () => {
      const data = { body, praiseId: praiseId || undefined };
      return runOrQueue("wall", data, () => writeWall({ data }));
    },
    onSuccess: async (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        setBody("");
        setOpen(false);
        return;
      }
      toast.success("Posted");
      setBody("");
      setPraiseId("");
      setOpen(false);
      await qc.invalidateQueries({ queryKey: ["wall"] });
    },
    onError: (err) => toast.error(err.message),
  });
  const like = useMutation({
    mutationFn: (postId: string) => runOrQueue("like", { postId }, () => toggleWallLike({ data: { postId } })),
    onSuccess: (res) => {
      if (res.queued) {
        toast.success(SAVED_ON_PHONE);
        return;
      }
      void qc.invalidateQueries({ queryKey: ["wall"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Wall</h1>
        <Button size="sm" onClick={() => setOpen((value) => !value)}>{open ? "Close" : "Write"}</Button>
      </div>
      {open ? (
        <form
          className="space-y-3 rounded-2xl border border-border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            post.mutate();
          }}
        >
          <div>
            <Label htmlFor="wall-body">Note</Label>
            <Textarea id="wall-body" value={body} onChange={(event) => setBody(event.target.value)} placeholder="What should the company see?" />
          </div>
          <div>
            <Label htmlFor="wall-praise">About someone, optional</Label>
            <Select id="wall-praise" value={praiseId} onChange={(event) => setPraiseId(event.target.value)}>
              <option value="">No one in particular</option>
              {members.filter((person) => person.id !== me.id).map((person) => (
                <option key={person.id} value={person.id}>{person.displayName}</option>
              ))}
            </Select>
          </div>
          <Button type="submit" disabled={post.isPending}>Post</Button>
        </form>
      ) : null}
      {wall.isPending && !wall.data ? <Skeleton className="h-40" /> : null}
      {wall.isError && !wall.data ? <EmptyState title="Could not open the wall" description={wall.error.message} /> : null}
      {wall.data && wall.data.length === 0 ? <EmptyState title="The wall is quiet" description="The first note sets the tone. Keep it about the work." /> : null}
      <ul className="space-y-4">
        {wall.data?.map((item) => (
          <li key={item.id} className="rounded-2xl border border-border p-4">
            <div className="flex items-center gap-2">
              <PersonAvatar person={members.find((person) => person.id === item.authorId) ?? me} />
              <div>
                <p className="text-sm font-medium">{item.authorName}{item.praiseName ? ` on ${item.praiseName}` : ""}</p>
                <p className="text-xs text-muted-foreground">{relativeTime(item.at)}</p>
              </div>
            </div>
            <p className="mt-3 text-sm whitespace-pre-wrap">{item.body}</p>
            <button type="button" className="mt-3 text-sm text-muted-foreground" onClick={() => like.mutate(item.id)}>
              {item.liked ? "Liked" : "Like"} · {item.likes}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
