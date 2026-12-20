import type { ErrorComponentProps } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

const RELOAD_KEY = "lance-chunk-reload";

function rawMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string") return error;
  return "";
}

export function isChunkLoadError(error: unknown): boolean {
  const message = rawMessage(error);
  return (
    message.includes("Failed to fetch dynamically imported module") ||
    message.includes("Importing a module script failed") ||
    message.includes("error loading dynamically imported module") ||
    message.includes("Unable to preload CSS")
  );
}

function storageGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return "blocked";
  }
}

function storageSet(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Storage can throw in private windows. Recovery still reloads once.
  }
}

function storageRemove(key: string) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}

async function clearStaleClients() {
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((reg) => reg.unregister()));
    }
  } catch {
    // A missing worker must not block recovery.
  }
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch {
    // Cache Storage is optional.
  }
}

function moduleUrls(error: unknown): string[] {
  return rawMessage(error).match(/https?:\/\/[^)\s'"]+/g) ?? [];
}

async function refreshFailedModules(urls: string[]) {
  await Promise.all(
    urls.map((url) => fetch(url, { cache: "reload", credentials: "omit" }).catch(() => undefined)),
  );
}

function reloadWorkspace() {
  const url = new URL(window.location.href);
  url.searchParams.set("updated", String(Date.now()));
  window.location.replace(url.toString());
}

async function recoverFromChunk(error: unknown) {
  await clearStaleClients();
  await refreshFailedModules(moduleUrls(error));
  reloadWorkspace();
}

/** Runs before React, so a failed chunk still reloads once. */
export const CHUNK_BOOT_SCRIPT = `(function(){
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

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const stale = isChunkLoadError(error);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (!stale) return;
    if (storageGet(RELOAD_KEY)) return;
    storageSet(RELOAD_KEY, "1");
    setReloading(true);
    void recoverFromChunk(error).catch(() => setReloading(false));
  }, [stale]);

  const title = stale ? "Craft was updated" : "Something went wrong";
  const detail = stale
    ? "Please reload the workspace."
    : "An unexpected error occurred. Try reloading the page.";

  return (
    <main
      className={
        "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center " +
        "bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50"
      }
    >
      <span className="text-red-500" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="text-lg font-semibold">{reloading ? "Reloading Craft" : title}</h1>
      <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">
        {reloading ? "Loading the latest workspace." : detail}
      </p>
      {!reloading ? (
        <button
          type="button"
          className="mt-2 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
          onClick={() => {
            storageRemove(RELOAD_KEY);
            setReloading(true);
            void recoverFromChunk(error).catch(() => setReloading(false));
          }}
        >
          {stale ? "Reload Craft" : "Reload"}
        </button>
      ) : null}
    </main>
  );
}

