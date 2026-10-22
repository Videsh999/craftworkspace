const STATIC_FILE = /\.(?:js|mjs|css|map|wasm|json|txt|svg|png|jpe?g|webp|gif|ico|woff2?|data)$/i;

export function isStaticFilePath(pathname) {
  const path = String(pathname ?? "");
  if (!path.startsWith("/") || path.startsWith("/api/") || path.startsWith("/__grok/")) return false;
  return STATIC_FILE.test(path);
}

export function contentTypeFor(pathname) {
  const path = String(pathname ?? "");
  if (/\.css$/i.test(path)) return "text/css; charset=utf-8";
  if (/\.(?:js|mjs)$/i.test(path)) return "text/javascript; charset=utf-8";
  if (/\.json$/i.test(path)) return "application/json; charset=utf-8";
  if (/\.svg$/i.test(path)) return "image/svg+xml";
  if (/\.wasm$/i.test(path)) return "application/wasm";
  return "text/plain; charset=utf-8";
}

export function missingFileResponse(pathname) {
  const path = String(pathname ?? "");
  const type = contentTypeFor(path);
  const body = type.startsWith("text/javascript") || type.startsWith("text/css") ? "/* missing file */" : "missing file\n";
  return new Response(body, {
    status: 404,
    headers: {
      "content-type": type,
      "cache-control": "no-store",
      "cdn-cache-control": "no-store",
      "vercel-cdn-cache-control": "no-store",
      "x-lance-missing-file": "1",
    },
  });
}

export function responseLooksMissing(result) {
  if (!(result instanceof Response)) return true;
  if (result.status >= 400) return true;
  const type = result.headers.get("content-type") ?? "";
  return type.includes("text/html");
}
