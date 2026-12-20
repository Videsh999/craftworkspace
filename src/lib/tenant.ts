import { AsyncLocalStorage } from "node:async_hooks";

export type TenantScope = { orgId: string; bypass: boolean };

const tenantStore = new AsyncLocalStorage<TenantScope>();

/** The scope for this request. Missing scope fails closed: no business rows. */
export function currentTenant(): TenantScope {
  return tenantStore.getStore() ?? { orgId: "", bypass: false };
}

/** Open a fail-closed scope around one server call. */
export function openTenantScope<T>(fn: () => Promise<T>): Promise<T> {
  return tenantStore.run({ orgId: "", bypass: false }, fn);
}

/** Pin later queries in this request to one business. */
export function bindTenant(orgId: string) {
  const scope = tenantStore.getStore();
  if (!scope) return;
  scope.orgId = orgId;
  scope.bypass = false;
}

/**
 * Read across businesses. Used only while resolving who is signed in,
 * while looking up an invitation token, and for the super-admin desk.
 * Restores the previous scope afterwards.
 */
export async function withBypass<T>(fn: () => Promise<T>): Promise<T> {
  const current = tenantStore.getStore();
  if (!current) return tenantStore.run({ orgId: "", bypass: true }, fn);
  const previous = { orgId: current.orgId, bypass: current.bypass };
  current.bypass = true;
  current.orgId = "";
  try {
    return await fn();
  } finally {
    current.orgId = previous.orgId;
    current.bypass = previous.bypass;
  }
}

/** Lookup queries that have to find which business this login belongs to. */
export function bindBypass() {
  const scope = tenantStore.getStore();
  if (!scope) return;
  scope.bypass = true;
  scope.orgId = "";
}
