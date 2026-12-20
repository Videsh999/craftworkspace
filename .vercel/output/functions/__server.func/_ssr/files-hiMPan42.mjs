import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { H as formatShortDate } from "./utils-BQsWgVP8.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as Skeleton } from "./router-Cex6epIE.mjs";
import { S as listFiles, T as listProjects, g as getFile, i as addFile, t as Button } from "./button-D0Fer5Z9.mjs";
import { a as useWorkspace } from "./workspace-DfvbB2lq.mjs";
import { r as Select, t as Input } from "./forms-qnETzSn8.mjs";
import { n as PageHeader, o as Surface, t as EmptyState } from "./marks-_PwfjVw9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/files-hiMPan42.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function readAsBase64(file) {
	return new Promise((resolve, reject) => {
		if (file.size > 65e4) {
			reject(/* @__PURE__ */ new Error("Keep files under 650 KB so they stay in the company record."));
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			const raw = String(reader.result ?? "");
			const cut = raw.indexOf(",");
			resolve(cut >= 0 ? raw.slice(cut + 1) : raw);
		};
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read that file"));
		reader.readAsDataURL(file);
	});
}
function FilesPage() {
	const { members } = useWorkspace();
	const qc = useQueryClient();
	const [q, setQ] = (0, import_react.useState)("");
	const [projectId, setProjectId] = (0, import_react.useState)("");
	const files = useQuery({
		queryKey: ["files", q],
		queryFn: () => listFiles({ data: { q } })
	});
	const projects = useQuery({
		queryKey: ["projects"],
		queryFn: () => listProjects()
	});
	const upload = useMutation({
		mutationFn: (data) => addFile({ data }),
		onSuccess: async () => {
			toast.success("File stored");
			await qc.invalidateQueries({ queryKey: ["files"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const download = useMutation({
		mutationFn: (id) => getFile({ data: id }),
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
		onError: (e) => toast.error(e.message || "File not found")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Library",
				title: "Files",
				description: "Tech and the rest of the company can upload working files. They are stored with the record, up to 650 KB."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 sm:flex-row sm:items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search files",
						className: "sm:max-w-xs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: projectId,
						onChange: (e) => setProjectId(e.target.value),
						className: "sm:max-w-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "No project"
						}), (projects.data ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: p.id,
							children: p.name
						}, p.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex h-10 cursor-pointer items-center rounded-lg border border-border bg-secondary px-3 text-sm",
						children: [upload.isPending ? "Uploading…" : "Upload file", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							className: "hidden",
							disabled: upload.isPending,
							onChange: (e) => {
								const file = e.target.files?.[0];
								e.target.value = "";
								if (!file) return;
								readAsBase64(file).then((contentBase64) => upload.mutate({
									name: file.name,
									mime: file.type || "application/octet-stream",
									sizeBytes: file.size,
									projectId: projectId || void 0,
									contentBase64
								})).catch((err) => toast.error(err.message));
							}
						})]
					})
				]
			}),
			files.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-64" }) : !files.data?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No files",
				description: "Upload a spec, screenshot or export. Anyone signed in can add one."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Surface, {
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
									children: "Name"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Project"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "By"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Size"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 font-medium",
									children: "Added"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-3 font-medium" })
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: files.data.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border last:border-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3",
								children: f.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground",
								children: projects.data?.find((p) => p.id === f.projectId)?.name ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground",
								children: members.find((m) => m.id === f.uploadedBy)?.displayName ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground tabular-nums",
								children: f.sizeBytes > 1e6 ? `${(f.sizeBytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(f.sizeBytes / 1e3))} KB`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-muted-foreground",
								children: formatShortDate(f.createdAt)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "secondary",
									disabled: download.isPending,
									onClick: () => download.mutate(f.id),
									children: "Download"
								})
							})
						]
					}, f.id)) })]
				})
			})
		]
	});
}
//#endregion
export { FilesPage as component };
