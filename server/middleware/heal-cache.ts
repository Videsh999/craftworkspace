/**
 * A browser that saved a failed script keeps that failure for a year.
 * The first document after this generation tells the browser to drop that
 * cache, then later documents leave it alone.
 */
const GENERATION = "3";
const COOKIE = `lance-assets=${GENERATION}`;

interface HealEvent {
  url: URL;
  req: { method?: string; headers: Headers };
}

export default async function healCacheMiddleware(
  event: HealEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const path = event.url.pathname;
  if (path.startsWith("/assets/") || path.startsWith("/api/") || path.startsWith("/__grok/")) return next();

  const result = await next();
  if (!(result instanceof Response)) return result;
  const type = result.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return result;
  const cookie = event.req.headers.get("cookie") ?? "";
  if (cookie.includes(COOKIE)) return result;

  const headers = new Headers(result.headers);
  headers.delete("content-length");
  headers.set("clear-site-data", '"cache"');
  headers.append("set-cookie", `${COOKIE}; Path=/; Max-Age=604800; SameSite=Lax`);
  return new Response(result.body, { status: result.status, statusText: result.statusText, headers });
}
