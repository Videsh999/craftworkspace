import { o as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { C as useRouter, _ as lazyRouteComponent, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as createServerFn } from "./ssr.mjs";
import { r as CONNECTOR_TOKEN_READY_EVENT } from "./types-CObftWNY.mjs";
import { L as string, N as number, P as object, R as union, j as literal } from "../_libs/@better-auth/core+[...].mjs";
import { n as auth } from "./server--SiGgJwb.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { I as cn, W as initials, a as AVATAR_CLASS } from "./utils-BQsWgVP8.mjs";
import { o as TriangleAlert } from "../_libs/lucide-react.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { i as Viewport, n as Scrollbar, r as Thumb, t as Root } from "../_libs/radix-ui__react-scroll-area.mjs";
import { i as Trigger, n as List, r as Root2, t as Content } from "../_libs/radix-ui__react-tabs.mjs";
import { a as Trigger$1, i as Root3, n as Portal, r as Provider, t as Content2 } from "../_libs/@radix-ui/react-tooltip+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-Cex6epIE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RELOAD_KEY = "lance-chunk-reload";
function rawMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string") return error;
	return "";
}
function isChunkLoadError(error) {
	const message = rawMessage(error);
	return message.includes("Failed to fetch dynamically imported module") || message.includes("Importing a module script failed") || message.includes("error loading dynamically imported module") || message.includes("Unable to preload CSS");
}
function storageGet(key) {
	try {
		return sessionStorage.getItem(key);
	} catch {
		return "blocked";
	}
}
function storageSet(key, value) {
	try {
		sessionStorage.setItem(key, value);
	} catch {}
}
function storageRemove(key) {
	try {
		sessionStorage.removeItem(key);
	} catch {}
}
async function clearStaleClients() {
	try {
		if ("serviceWorker" in navigator) {
			const regs = await navigator.serviceWorker.getRegistrations();
			await Promise.all(regs.map((reg) => reg.unregister()));
		}
	} catch {}
	try {
		if ("caches" in window) {
			const keys = await caches.keys();
			await Promise.all(keys.map((key) => caches.delete(key)));
		}
	} catch {}
}
function moduleUrls(error) {
	return rawMessage(error).match(/https?:\/\/[^)\s'"]+/g) ?? [];
}
async function refreshFailedModules(urls) {
	await Promise.all(urls.map((url) => fetch(url, {
		cache: "reload",
		credentials: "omit"
	}).catch(() => void 0)));
}
function reloadWorkspace() {
	const url = new URL(window.location.href);
	url.searchParams.set("updated", String(Date.now()));
	window.location.replace(url.toString());
}
async function recoverFromChunk(error) {
	await clearStaleClients();
	await refreshFailedModules(moduleUrls(error));
	reloadWorkspace();
}
/** Runs before React, so a failed chunk still reloads once. */
var CHUNK_BOOT_SCRIPT = `(function(){
  var key=${JSON.stringify(RELOAD_KEY)};
  var failed=false;
  function stale(msg){
    msg=String(msg||"");
    return msg.indexOf("dynamically imported module")!==-1||msg.indexOf("Importing a module script failed")!==-1||msg.indexOf("error loading dynamically imported module")!==-1||msg.indexOf("Unable to preload CSS")!==-1;
  }
  function already(){
    try{ return sessionStorage.getItem(key)==="1"; }catch(e){ return new URL(location.href).searchParams.has("updated"); }
  }
  function recover(msg){
    if(already()) return;
    try{ sessionStorage.setItem(key,"1"); }catch(e){}
    var urls=String(msg||"").match(/https?:\\/\\/[^)\\s'"]+/g)||[];
    var pending=urls.map(function(url){ return fetch(url,{cache:"reload",credentials:"omit"}).catch(function(){}); });
    Promise.all(pending).then(function(){
      var url=new URL(location.href);
      url.searchParams.set("updated",String(Date.now()));
      location.replace(url.toString());
    });
  }
  window.addEventListener("vite:preloadError",function(e){
    failed=true;
    if(already()) return;
    if(e&&e.preventDefault) e.preventDefault();
    var payload=e&&(e.payload||e.detail);
    recover(payload&&(payload.message||payload));
  });
  window.addEventListener("unhandledrejection",function(e){
    var reason=e&&e.reason;
    var msg=reason&&(reason.message||reason);
    if(!stale(msg)) return;
    failed=true;
    if(already()) return;
    if(e.preventDefault) e.preventDefault();
    recover(msg);
  });
  window.addEventListener("load",function(){
    if(failed) return;
    try{ sessionStorage.removeItem(key); }catch(e){}
  });
})();`;
function AppErrorComponent({ error }) {
	const stale = isChunkLoadError(error);
	const [reloading, setReloading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!stale) return;
		if (storageGet(RELOAD_KEY)) return;
		storageSet(RELOAD_KEY, "1");
		setReloading(true);
		recoverFromChunk(error).catch(() => setReloading(false));
	}, [stale]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: reloading ? "Reloading Lance" : stale ? "Lance was updated" : "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm text-zinc-500 dark:text-zinc-400",
				children: reloading ? "Loading the latest workspace." : stale ? "Please reload the workspace." : "An unexpected error occurred. Try reloading the page."
			}),
			!reloading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-2 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900",
				onClick: () => {
					storageRemove(RELOAD_KEY);
					setReloading(true);
					recoverFromChunk(error).catch(() => setReloading(false));
				},
				children: stale ? "Reload Lance" : "Reload"
			}) : null
		]
	});
}
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var STORAGE = {
	theme: "lance-theme",
	accent: "lance-accent",
	density: "lance-density"
};
function readStored() {
	if (typeof window === "undefined") return {
		theme: "dark",
		accent: "teal",
		density: "comfortable"
	};
	try {
		const theme = localStorage.getItem(STORAGE.theme) || "dark";
		const accent = localStorage.getItem(STORAGE.accent) || "teal";
		const density = localStorage.getItem(STORAGE.density) || "comfortable";
		return {
			theme: [
				"light",
				"dark",
				"system"
			].includes(theme) ? theme : "dark",
			accent: [
				"teal",
				"ink",
				"dusk",
				"sand"
			].includes(accent) ? accent : "teal",
			density: density === "compact" ? "compact" : "comfortable"
		};
	} catch {
		return {
			theme: "dark",
			accent: "teal",
			density: "comfortable"
		};
	}
}
function resolvedMode(theme) {
	if (theme === "system" && typeof window !== "undefined") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	return theme === "light" ? "light" : "dark";
}
function applyAppearance(next) {
	if (typeof document === "undefined") return;
	const mode = resolvedMode(next.theme);
	document.documentElement.classList.toggle("dark", mode === "dark");
	document.documentElement.dataset.theme = mode;
	document.documentElement.dataset.accent = next.accent;
	document.documentElement.dataset.density = next.density;
	try {
		localStorage.setItem(STORAGE.theme, next.theme);
		localStorage.setItem(STORAGE.accent, next.accent);
		localStorage.setItem(STORAGE.density, next.density);
	} catch {}
}
var THEME_BOOT_SCRIPT = `(function(){try{var t=localStorage.getItem("lance-theme")||"dark";var a=localStorage.getItem("lance-accent")||"teal";var d=localStorage.getItem("lance-density")||"comfortable";var mode=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):(t==="light"?"light":"dark");document.documentElement.classList.toggle("dark",mode==="dark");document.documentElement.dataset.theme=mode;document.documentElement.dataset.accent=a;document.documentElement.dataset.density=d;}catch(e){document.documentElement.classList.add("dark");}})();`;
var Ctx = (0, import_react.createContext)(null);
function ThemeProvider({ children, initial, onPersist }) {
	const [value, setValue] = (0, import_react.useState)(() => ({
		...readStored(),
		...initial
	}));
	const resolved = resolvedMode(value.theme);
	(0, import_react.useEffect)(() => {
		applyAppearance(value);
	}, [value]);
	(0, import_react.useEffect)(() => {
		if (value.theme !== "system") return;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = () => applyAppearance(value);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, [value]);
	const api = (0, import_react.useMemo)(() => ({
		...value,
		resolved,
		setTheme: (theme) => {
			setValue((v) => {
				const next = {
					...v,
					theme
				};
				onPersist?.(next);
				return next;
			});
		},
		setAccent: (accent) => {
			setValue((v) => {
				const next = {
					...v,
					accent
				};
				onPersist?.(next);
				return next;
			});
		},
		setDensity: (density) => {
			setValue((v) => {
				const next = {
					...v,
					density
				};
				onPersist?.(next);
				return next;
			});
		},
		hydrate: (next) => {
			setValue(next);
		}
	}), [
		value,
		resolved,
		onPersist
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ctx.Provider, {
		value: api,
		children
	});
}
function useTheme() {
	const ctx = (0, import_react.useContext)(Ctx);
	if (!ctx) throw new Error("useTheme requires ThemeProvider");
	return ctx;
}
function useThemeOptional() {
	return (0, import_react.useContext)(Ctx);
}
function ThemedToaster() {
	const theme = useThemeOptional();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		theme: theme?.resolved === "light" ? "light" : "dark",
		position: "bottom-right",
		richColors: false
	});
}
function Badge({ className, tone = "muted", children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide", {
			muted: "bg-accent text-muted-foreground",
			brand: "bg-brand/15 text-brand",
			ok: "bg-ok/15 text-ok",
			warn: "bg-warn/15 text-warn",
			danger: "bg-danger/15 text-danger",
			info: "bg-info/15 text-info"
		}[tone], className),
		children
	});
}
function PersonAvatar({ person, size = "md", className }) {
	const sizes = {
		sm: "size-6 text-[9px]",
		md: "size-8 text-[10px]",
		lg: "size-10 text-xs"
	};
	const name = person?.displayName ?? "?";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		title: name,
		className: cn("inline-grid shrink-0 place-items-center rounded-full font-semibold text-primary-foreground", AVATAR_CLASS[person?.avatarKey ?? "slate"] ?? "bg-zinc-600", sizes[size], className),
		children: initials(name)
	});
}
function ProgressRail({ value, className }) {
	const v = Math.max(0, Math.min(100, value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("progress-bar h-1.5 overflow-hidden rounded-full", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-full bg-brand transition-[width] duration-500 ease-out",
			style: { width: `${v}%` }
		})
	});
}
function Skeleton({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: cn("animate-pulse rounded-lg bg-accent", className) });
}
function ScrollArea({ className, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Root, {
		className: cn("overflow-hidden", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Viewport, {
			className: "h-full w-full",
			children
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scrollbar, {
			orientation: "vertical",
			className: "flex w-2 touch-none p-0.5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, { className: "relative flex-1 rounded-full bg-foreground/15" })
		})]
	});
}
var Tabs = Root2;
var TabsList = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
	className: cn("inline-flex h-10 items-center gap-1 rounded-xl bg-secondary p-1", className),
	...props
});
var TabsTrigger = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger, {
	className: cn("inline-flex h-8 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors duration-150 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-soft", className),
	...props
});
var TabsContent = Content;
function TooltipProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Provider, {
		delayDuration: 250,
		children
	});
}
function Tip({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Root3, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger$1, {
		asChild: true,
		children
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
		sideOffset: 6,
		className: "z-50 rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-soft",
		children: label
	}) })] });
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
var styles_default = "/assets/styles-ebHSxzZB.css";
var APP_NAME = "Lance Workspace";
var fetchSessionUser = createServerFn({ method: "GET" }).handler(createSsrRpc("2c4985e96c199268f7f639534cb5e8e31d6b19d43286bf77416413db60ffde26"));
var Route$40 = createRootRoute({
	beforeLoad: async () => ({ sessionUser: await fetchSessionUser() }),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#12110f"
			},
			{
				name: "description",
				content: "Lance Workspace — the internal operating system for people, clients, projects and work."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Syne:wght@500;600;700;800&display=swap"
			}
		]
	}),
	component: RootDocument
});
function RootDocument() {
	const [queryClient] = (0, import_react.useState)(() => new QueryClient({ defaultOptions: { queries: {
		staleTime: 8e3,
		refetchOnWindowFocus: false,
		retry: 1
	} } }));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: THEME_BOOT_SCRIPT } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: CHUNK_BOOT_SCRIPT } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "min-h-dvh bg-background text-foreground antialiased",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
					client: queryClient,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TooltipProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemedToaster, {})] })
				}) }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	});
}
var $$splitComponentImporter$38 = () => import("../_app-BWw6s_cz.mjs");
var Route$39 = createFileRoute("/_app")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./login-CyMZ14g_.mjs");
var Route$38 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("../_app-BZ3PPbZZ.mjs");
var Route$37 = createFileRoute("/_app/")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./admin-DCOtf5kl.mjs");
var Route$36 = createFileRoute("/_app/admin")({ component: lazyRouteComponent($$splitComponentImporter$35, "component") });
var $$splitComponentImporter$34 = () => import("./ai-P-JJeBIZ.mjs");
var Route$35 = createFileRoute("/_app/ai")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./analytics-TKYFXHkf.mjs");
var Route$34 = createFileRoute("/_app/analytics")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./calendar-B8XBhU6v.mjs");
var Route$33 = createFileRoute("/_app/calendar")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./chat-mBU5Uihh.mjs");
var Route$32 = createFileRoute("/_app/chat")({
	validateSearch: (search) => ({ channel: typeof search.channel === "string" ? search.channel : void 0 }),
	component: lazyRouteComponent($$splitComponentImporter$31, "component")
});
var $$splitComponentImporter$30 = () => import("./clients-Db4sx14P.mjs");
var Route$31 = createFileRoute("/_app/clients")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./employees-DpPtN-tZ.mjs");
var Route$30 = createFileRoute("/_app/employees")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./files-hiMPan42.mjs");
var Route$29 = createFileRoute("/_app/files")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./finance-u-yw-brr.mjs");
var Route$28 = createFileRoute("/_app/finance")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./inbox-CikQ7X_A.mjs");
var Route$27 = createFileRoute("/_app/inbox")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./leads-CGC9WaA3.mjs");
var Route$26 = createFileRoute("/_app/leads")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./meetings-fRbuAD63.mjs");
var Route$25 = createFileRoute("/_app/meetings")({ component: lazyRouteComponent($$splitComponentImporter$24, "component") });
var $$splitComponentImporter$23 = () => import("./my-work-F1RsxA_F.mjs");
var Route$24 = createFileRoute("/_app/my-work")({ component: lazyRouteComponent($$splitComponentImporter$23, "component") });
var $$splitComponentImporter$22 = () => import("./onboarding-B3rBVfmy.mjs");
var Route$23 = createFileRoute("/_app/onboarding")({ component: lazyRouteComponent($$splitComponentImporter$22, "component") });
var $$splitComponentImporter$21 = () => import("./projects-CvQjeXIt.mjs");
var Route$22 = createFileRoute("/_app/projects")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./sales-pkL-tXmk.mjs");
var Route$21 = createFileRoute("/_app/sales")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./settings-Bkuu4znw.mjs");
var Route$20 = createFileRoute("/_app/settings")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./tasks-LYYOjsMl.mjs");
var Route$19 = createFileRoute("/_app/tasks")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./teams-CBjKx3Q1.mjs");
var Route$18 = createFileRoute("/_app/teams")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./workflows-Dj6HdeRT.mjs");
var Route$17 = createFileRoute("/_app/workflows")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./invite._token-L-cZTCO6.mjs");
var Route$16 = createFileRoute("/invite/$token")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./clients.index-DIxd8RBm.mjs");
var Route$15 = createFileRoute("/_app/clients/")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./clients._clientId-DzXKhAd-.mjs");
var Route$14 = createFileRoute("/_app/clients/$clientId")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./employees.index-DHLY1SIY.mjs");
var Route$13 = createFileRoute("/_app/employees/")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./employees._employeeId-BLTE0UQq.mjs");
var Route$12 = createFileRoute("/_app/employees/$employeeId")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./employees.new-CAXYKgj1.mjs");
var Route$11 = createFileRoute("/_app/employees/new")({
	validateSearch: (search) => ({
		department: typeof search.department === "string" ? search.department : "",
		role: typeof search.role === "string" ? search.role : ""
	}),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./leads.index-CU-nYPyI.mjs");
var Route$10 = createFileRoute("/_app/leads/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./leads._leadId-Di-xWCJB.mjs");
var Route$9 = createFileRoute("/_app/leads/$leadId")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./meetings.index-e_Pnp5RY.mjs");
var Route$8 = createFileRoute("/_app/meetings/")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./meetings._meetingId-BZuoAAD4.mjs");
var Route$7 = createFileRoute("/_app/meetings/$meetingId")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./onboarding.index-CsnNkvzp.mjs");
var Route$6 = createFileRoute("/_app/onboarding/")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./onboarding._onboardingId-Dg8rQYlH.mjs");
var Route$5 = createFileRoute("/_app/onboarding/$onboardingId")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./projects.index-B8oeI4Oc.mjs");
var Route$4 = createFileRoute("/_app/projects/")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./projects._projectId-DGc_YAMY.mjs");
var Route$3 = createFileRoute("/_app/projects/$projectId")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./tasks.index-COHM_WBU.mjs");
var Route$2 = createFileRoute("/_app/tasks/")({
	validateSearch: (search) => {
		const focus = typeof search.focus === "string" ? search.focus : "";
		return { focus: focus === "overdue" || focus === "review" || focus === "blocked" || focus === "today" || focus === "mine" ? focus : "" };
	},
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./tasks._taskId-Cadubi1O.mjs");
var Route$1 = createFileRoute("/_app/tasks/$taskId")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var Route = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var AppRoute = Route$39.update({
	id: "/_app",
	getParentRoute: () => Route$40
});
var LoginRoute = Route$38.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$40
});
var AppIndexRoute = Route$37.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppRoute
});
var AppAdminRoute = Route$36.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => AppRoute
});
var AppAiRoute = Route$35.update({
	id: "/ai",
	path: "/ai",
	getParentRoute: () => AppRoute
});
var AppAnalyticsRoute = Route$34.update({
	id: "/analytics",
	path: "/analytics",
	getParentRoute: () => AppRoute
});
var AppCalendarRoute = Route$33.update({
	id: "/calendar",
	path: "/calendar",
	getParentRoute: () => AppRoute
});
var AppChatRoute = Route$32.update({
	id: "/chat",
	path: "/chat",
	getParentRoute: () => AppRoute
});
var AppClientsRoute = Route$31.update({
	id: "/clients",
	path: "/clients",
	getParentRoute: () => AppRoute
});
var AppEmployeesRoute = Route$30.update({
	id: "/employees",
	path: "/employees",
	getParentRoute: () => AppRoute
});
var AppFilesRoute = Route$29.update({
	id: "/files",
	path: "/files",
	getParentRoute: () => AppRoute
});
var AppFinanceRoute = Route$28.update({
	id: "/finance",
	path: "/finance",
	getParentRoute: () => AppRoute
});
var AppInboxRoute = Route$27.update({
	id: "/inbox",
	path: "/inbox",
	getParentRoute: () => AppRoute
});
var AppLeadsRoute = Route$26.update({
	id: "/leads",
	path: "/leads",
	getParentRoute: () => AppRoute
});
var AppMeetingsRoute = Route$25.update({
	id: "/meetings",
	path: "/meetings",
	getParentRoute: () => AppRoute
});
var AppMyWorkRoute = Route$24.update({
	id: "/my-work",
	path: "/my-work",
	getParentRoute: () => AppRoute
});
var AppOnboardingRoute = Route$23.update({
	id: "/onboarding",
	path: "/onboarding",
	getParentRoute: () => AppRoute
});
var AppProjectsRoute = Route$22.update({
	id: "/projects",
	path: "/projects",
	getParentRoute: () => AppRoute
});
var AppSalesRoute = Route$21.update({
	id: "/sales",
	path: "/sales",
	getParentRoute: () => AppRoute
});
var AppSettingsRoute = Route$20.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AppRoute
});
var AppTasksRoute = Route$19.update({
	id: "/tasks",
	path: "/tasks",
	getParentRoute: () => AppRoute
});
var AppTeamsRoute = Route$18.update({
	id: "/teams",
	path: "/teams",
	getParentRoute: () => AppRoute
});
var AppWorkflowsRoute = Route$17.update({
	id: "/workflows",
	path: "/workflows",
	getParentRoute: () => AppRoute
});
var InviteTokenRoute = Route$16.update({
	id: "/invite/$token",
	path: "/invite/$token",
	getParentRoute: () => Route$40
});
var AppClientsIndexRoute = Route$15.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppClientsRoute
});
var AppClientsClientIdRoute = Route$14.update({
	id: "/$clientId",
	path: "/$clientId",
	getParentRoute: () => AppClientsRoute
});
var AppEmployeesIndexRoute = Route$13.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppEmployeesRoute
});
var AppEmployeesEmployeeIdRoute = Route$12.update({
	id: "/$employeeId",
	path: "/$employeeId",
	getParentRoute: () => AppEmployeesRoute
});
var AppEmployeesNewRoute = Route$11.update({
	id: "/new",
	path: "/new",
	getParentRoute: () => AppEmployeesRoute
});
var AppLeadsIndexRoute = Route$10.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppLeadsRoute
});
var AppLeadsLeadIdRoute = Route$9.update({
	id: "/$leadId",
	path: "/$leadId",
	getParentRoute: () => AppLeadsRoute
});
var AppMeetingsIndexRoute = Route$8.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppMeetingsRoute
});
var AppMeetingsMeetingIdRoute = Route$7.update({
	id: "/$meetingId",
	path: "/$meetingId",
	getParentRoute: () => AppMeetingsRoute
});
var AppOnboardingIndexRoute = Route$6.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppOnboardingRoute
});
var AppOnboardingOnboardingIdRoute = Route$5.update({
	id: "/$onboardingId",
	path: "/$onboardingId",
	getParentRoute: () => AppOnboardingRoute
});
var AppProjectsIndexRoute = Route$4.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppProjectsRoute
});
var AppProjectsProjectIdRoute = Route$3.update({
	id: "/$projectId",
	path: "/$projectId",
	getParentRoute: () => AppProjectsRoute
});
var AppTasksIndexRoute = Route$2.update({
	id: "/",
	path: "/",
	getParentRoute: () => AppTasksRoute
});
var AppTasksTaskIdRoute = Route$1.update({
	id: "/$taskId",
	path: "/$taskId",
	getParentRoute: () => AppTasksRoute
});
var ApiAuthSplatRoute = Route.update({
	id: "/api/auth/$",
	path: "/api/auth/$",
	getParentRoute: () => Route$40
});
var AppClientsRouteChildren = {
	AppClientsClientIdRoute,
	AppClientsIndexRoute
};
var AppClientsRouteWithChildren = AppClientsRoute._addFileChildren(AppClientsRouteChildren);
var AppEmployeesRouteChildren = {
	AppEmployeesEmployeeIdRoute,
	AppEmployeesNewRoute,
	AppEmployeesIndexRoute
};
var AppEmployeesRouteWithChildren = AppEmployeesRoute._addFileChildren(AppEmployeesRouteChildren);
var AppLeadsRouteChildren = {
	AppLeadsLeadIdRoute,
	AppLeadsIndexRoute
};
var AppLeadsRouteWithChildren = AppLeadsRoute._addFileChildren(AppLeadsRouteChildren);
var AppMeetingsRouteChildren = {
	AppMeetingsMeetingIdRoute,
	AppMeetingsIndexRoute
};
var AppMeetingsRouteWithChildren = AppMeetingsRoute._addFileChildren(AppMeetingsRouteChildren);
var AppOnboardingRouteChildren = {
	AppOnboardingOnboardingIdRoute,
	AppOnboardingIndexRoute
};
var AppOnboardingRouteWithChildren = AppOnboardingRoute._addFileChildren(AppOnboardingRouteChildren);
var AppProjectsRouteChildren = {
	AppProjectsProjectIdRoute,
	AppProjectsIndexRoute
};
var AppProjectsRouteWithChildren = AppProjectsRoute._addFileChildren(AppProjectsRouteChildren);
var AppTasksRouteChildren = {
	AppTasksTaskIdRoute,
	AppTasksIndexRoute
};
var AppRouteChildren = {
	AppAdminRoute,
	AppAiRoute,
	AppAnalyticsRoute,
	AppCalendarRoute,
	AppChatRoute,
	AppClientsRoute: AppClientsRouteWithChildren,
	AppEmployeesRoute: AppEmployeesRouteWithChildren,
	AppFilesRoute,
	AppFinanceRoute,
	AppInboxRoute,
	AppLeadsRoute: AppLeadsRouteWithChildren,
	AppMeetingsRoute: AppMeetingsRouteWithChildren,
	AppMyWorkRoute,
	AppOnboardingRoute: AppOnboardingRouteWithChildren,
	AppProjectsRoute: AppProjectsRouteWithChildren,
	AppSalesRoute,
	AppSettingsRoute,
	AppTasksRoute: AppTasksRoute._addFileChildren(AppTasksRouteChildren),
	AppTeamsRoute,
	AppWorkflowsRoute,
	AppIndexRoute
};
var rootRouteChildren = {
	AppRoute: AppRoute._addFileChildren(AppRouteChildren),
	LoginRoute,
	InviteTokenRoute,
	ApiAuthSplatRoute
};
var routeTree = Route$40._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { useTheme as C, Tip as S, Skeleton as _, Route$5 as a, TabsList as b, Route$11 as c, Route$16 as d, Route$32 as f, ScrollArea as g, ProgressRail as h, Route$3 as i, Route$12 as l, PersonAvatar as m, Route$1 as n, Route$7 as o, Badge as p, Route$2 as r, Route$9 as s, router_exports as t, Route$14 as u, Tabs as v, useThemeOptional as w, TabsTrigger as x, TabsContent as y };
