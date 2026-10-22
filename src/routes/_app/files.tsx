import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState, PageHeader, Surface } from "@/components/marks";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/forms";
import { Skeleton } from "@/components/ui/display";
import { useWorkspace } from "@/components/workspace";
import { addFile, getFile, listFiles, listProjects } from "@/lib/server/fns";
import { formatShortDate } from "@/lib/utils";

export const Route = createFileRoute("/_app/files")({ component: FilesPage });

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 650_000) {
      reject(new Error("Keep files under 650 KB so they stay in the company record."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result ?? "");
      const cut = raw.indexOf(",");
      resolve(cut >= 0 ? raw.slice(cut + 1) : raw);
    };
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.readAsDataURL(file);
  });
}

function FilesPage() {
  const { members } = useWorkspace();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [projectId, setProjectId] = useState("");
  const files = useQuery({ queryKey: ["files", q], queryFn: () => listFiles({ data: { q } }) });
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });
  const upload = useMutation({
    mutationFn: (data: { name: string; mime: string; sizeBytes: number; projectId?: string; contentBase64: string }) =>
      addFile({ data }),
    onSuccess: async () => {
      toast.success("File stored");
      await qc.invalidateQueries({ queryKey: ["files"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const download = useMutation({
    mutationFn: (id: string) => getFile({ data: id }),
    onSuccess: (file) => {
      if (!file?.contentBase64) {
        toast.error("This record has a name only — upload it again to store the file.");
        return;
      }
      try {
        const a = document.createElement("a");
        a.href = `data:${file.mime || "application/octet-stream"};base64,${file.contentBase64}`;
        a.download = file.name || "download";
        a.click();
      } catch {
        toast.error("Could not open that file");
      }
    },
    onError: (e: Error) => toast.error(e.message || "File not found"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Library"
        title="Files"
        description="Tech and the rest of the company can upload working files. They are stored with the record, up to 650 KB."
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" className="sm:max-w-xs" />
        <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="sm:max-w-xs">
          <option value="">No project</option>
          {(projects.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-border bg-secondary px-3 text-sm">
          {upload.isPending ? "Uploading…" : "Upload file"}
          <input
            type="file"
            className="hidden"
            disabled={upload.isPending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              void readAsBase64(file)
                .then((contentBase64) =>
                  upload.mutate({
                    name: file.name,
                    mime: file.type || "application/octet-stream",
                    sizeBytes: file.size,
                    projectId: projectId || undefined,
                    contentBase64,
                  }),
                )
                .catch((err: Error) => toast.error(err.message));
            }}
          />
        </label>
      </div>
      {files.isPending ? (
        <Skeleton className="h-64" />
      ) : !files.data?.length ? (
        <EmptyState title="No files" description="Upload a spec, screenshot or export. Anyone signed in can add one." />
      ) : (
        <Surface className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] tracking-wide text-muted-foreground uppercase">
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">By</th>
                <th className="px-4 py-3 font-medium">Size</th>
                <th className="px-4 py-3 font-medium">Added</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {files.data.map((f) => (
                <tr key={f.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">{f.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {projects.data?.find((p) => p.id === f.projectId)?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {members.find((m) => m.id === f.uploadedBy)?.displayName ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground tabular-nums">
                    {f.sizeBytes > 1_000_000 ? `${(f.sizeBytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(f.sizeBytes / 1000))} KB`}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatShortDate(f.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="secondary" disabled={download.isPending} onClick={() => download.mutate(f.id)}>
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Surface>
      )}
    </div>
  );
}
