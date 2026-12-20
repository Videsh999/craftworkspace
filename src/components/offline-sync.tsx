import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { flushOutbox, offlineSnapshot, persistQueryCache, subscribeOffline } from "@/lib/offline";

export function OfflineSync() {
  const qc = useQueryClient();
  const snap = useSyncExternalStore(subscribeOffline, offlineSnapshot, () => ({ offline: false, waiting: 0, flushing: false }));

  useEffect(() => {
    const cache = qc.getQueryCache();
    let timer = 0;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        persistQueryCache(
          cache.getAll().map((query) => ({
            key: query.queryKey,
            data: query.state.data,
            updated: query.state.dataUpdatedAt,
          })),
        );
      }, 400);
    };
    const unsub = cache.subscribe(save);
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, [qc]);

  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const send = () => {
      void flushOutbox().then((result) => {
        if (result.sent > 0) {
          toast.success(result.sent === 1 ? "Sent 1 saved action" : `Sent ${result.sent} saved actions`);
          void qc.invalidateQueries();
        }
        if (result.error) toast.error(result.error);
      });
    };
    window.addEventListener("online", send);
    send();
    return () => window.removeEventListener("online", send);
  }, [qc]);

  if (!snap.offline && !snap.flushing) return null;
  return (
    <div className="fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-50 rounded-full border border-border bg-card px-3 py-2 text-center text-xs text-muted-foreground shadow-sm md:bottom-4">
      {snap.flushing ? "Sending what you saved…" : snap.waiting > 0 ? `Offline · ${snap.waiting} waiting to send` : "Offline · showing the last saved desk"}
    </div>
  );
}
