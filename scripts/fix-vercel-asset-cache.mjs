/**
 * Nitro stamps `Cache-Control: public, max-age=31536000, immutable` on every
 * `/assets/*` request before the file lookup. A missing chunk then falls
 * through to the HTML app and that error is cached for a year.
 *
 * Long cache is applied only after a filesystem hit. A miss is a short 404.
 * The server fallback stays in the filesystem phase. Vercel rejects a miss
 * route that has a destination without `check: true`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

function cacheHeader(route) {
  const headers = route?.headers ?? {};
  return String(headers["cache-control"] ?? headers["Cache-Control"] ?? "");
}

function drop(route) {
  const src = String(route.src ?? "");
  if (route.handle === "hit" || route.handle === "miss" || route.handle === "error") return true;
  if (route.dest === "/__missing-asset.txt") return true;
  if (src.includes("(?!assets/") && route.continue === true) return true;
  if (src.includes("assets") && (cacheHeader(route).includes("31536000") || route.status === 404)) return true;
  return false;
}

function isServerFallback(route) {
  return String(route?.dest ?? "").includes("__server");
}

/** Mirrors the Vercel route validator that rejected this deploy. */
export function assertVercelRoutes(routes) {
  const errors = [];
  const handling = [];
  routes.forEach((route, index) => {
    if (route.handle && !route.src) {
      if (handling.includes(route.handle)) errors.push(`Route at index ${index} duplicates handle: ${route.handle}`);
      handling.push(route.handle);
      return;
    }
    if (!route.src) {
      errors.push(`Route at index ${index} must define either src or source`);
      return;
    }
    const phase = handling.at(-1);
    if (phase === "hit") {
      if (route.dest) errors.push(`Route at index ${index} cannot define dest after handle: hit`);
      if (route.status) errors.push(`Route at index ${index} cannot define status after handle: hit`);
      if (!route.continue) errors.push(`Route at index ${index} must define continue: true after handle: hit`);
    } else if (phase === "miss") {
      if (route.dest && route.check !== true) {
        errors.push(`Route at index ${index} must define check: true after handle: miss`);
      } else if (!route.dest && !route.continue) {
        errors.push(`Route at index ${index} must define continue: true after handle: miss`);
      }
    }
  });
  const filesystemAt = routes.findIndex((route) => route.handle === "filesystem");
  const serverAt = routes.findIndex(isServerFallback);
  const hitAt = routes.findIndex((route) => route.handle === "hit");
  if (filesystemAt < 0 || serverAt < 0 || serverAt !== filesystemAt + 1) {
    errors.push("the application fallback must stay immediately after handle: filesystem");
  }
  if (hitAt >= 0 && serverAt > hitAt) errors.push("the application fallback must not move into a later phase");
  if (errors.length) throw new Error(errors.join("\n"));
}

/** @param {string} outputDir `.vercel/output` */
export function patchVercelAssetCache(outputDir) {
  const configPath = join(outputDir, "config.json");
  if (!existsSync(configPath)) {
    throw new Error(`fix-vercel-asset-cache: no Vercel config at ${configPath}`);
  }
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  const routes = Array.isArray(config.routes) ? config.routes : [];
  const kept = routes.filter((route) => !drop(route));
  const serverAt = kept.findIndex(isServerFallback);
  const server = serverAt >= 0 ? kept.splice(serverAt, 1)[0] : { src: "/(.*)", dest: "/__server" };
  if (!kept.some((route) => route.handle === "filesystem")) kept.unshift({ handle: "filesystem" });
  if (!kept.some((route) => String(route.src ?? "").includes("(?!assets/") && route.continue === true)) {
    kept.unshift({
      src: "/((?!assets/).*)",
      headers: { "cache-control": "public, max-age=0, must-revalidate" },
      continue: true,
    });
  }
  const filesystemAt = kept.findIndex((route) => route.handle === "filesystem");
  kept.splice(
    filesystemAt + 1,
    0,
    server,
    { handle: "hit" },
    {
      src: "/assets/(.*)",
      headers: { "cache-control": "public, max-age=31536000, immutable" },
      continue: true,
    },
    { handle: "miss" },
    {
      src: "/assets/(.*\\.(?:js|mjs|css|map|wasm|json|txt|svg|png|jpe?g|webp|gif|ico|woff2?|data))",
      dest: "/__missing-asset.txt",
      status: 404,
      check: true,
      headers: {
        "cache-control": "no-store",
        "content-type": "text/plain; charset=utf-8",
      },
    },
  );
  assertVercelRoutes(kept);
  config.routes = kept;
  writeFileSync(configPath, JSON.stringify(config, null, 2));
  const marker = join(outputDir, "static", "__missing-asset.txt");
  mkdirSync(dirname(marker), { recursive: true });
  writeFileSync(marker, "missing asset\n");
  return configPath;
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  try {
    const configPath = patchVercelAssetCache(".vercel/output");
    console.log(`fix-vercel-asset-cache: patched ${configPath}`);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
