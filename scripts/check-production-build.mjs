/**
 * Fail CI when the production output can ship a page that points at a
 * missing script, or when a missing script would be cached for a year.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const REQUIRED_ROUTES = [
  "/login",
  "/inbox",
  "/calendar",
  "/employees",
  "/tasks",
  "/projects",
  "/files",
  "/meetings",
  "/onboarding",
  "/finance",
  "/analytics",
  "/ai",
  "/clients",
  "/leads",
  "/sales",
  "/chat",
  "/settings",
  "/teams",
  "/workflows",
  "/admin",
  "/my-work",
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function cacheOf(route) {
  return String(route?.headers?.["cache-control"] ?? route?.headers?.["Cache-Control"] ?? "");
}

export function assertProductionBuild(outputDir = ".vercel/output") {
  const errors = [];
  const configPath = join(outputDir, "config.json");
  if (!existsSync(configPath)) {
    errors.push("production config is missing");
  } else {
    const routes = JSON.parse(readFileSync(configPath, "utf8")).routes ?? [];
    const filesystemAt = routes.findIndex((route) => route.handle === "filesystem");
    const hitAt = routes.findIndex((route) => route.handle === "hit");
    const missAt = routes.findIndex((route) => route.handle === "miss");
    if (filesystemAt < 0 || hitAt < filesystemAt || missAt < hitAt) {
      errors.push("asset cache handles are not ordered filesystem, hit, miss");
    }
    for (const route of routes.slice(0, Math.max(filesystemAt, 0))) {
      if (String(route.src ?? "").includes("/assets") && cacheOf(route).includes("31536000")) {
        errors.push("a missing asset can be cached for a year");
      }
    }
    const document = routes.find((route) => String(route.src ?? "").includes("(?!assets/"));
    if (!document || !cacheOf(document).includes("must-revalidate")) {
      errors.push("HTML is not set to revalidate");
    }
    const immutable = routes.find((route) => cacheOf(route).includes("immutable"));
    if (!immutable || routes.indexOf(immutable) < hitAt) {
      errors.push("hashed files are cached before the server knows they exist");
    }
    const missing = routes.find((route) => route.status === 404);
    if (!missing || cacheOf(missing) !== "no-store" || missing.check !== true) {
      errors.push("a missing file is not returned as an uncached 404");
    }
    const serverAt = routes.findIndex((route) => String(route.dest ?? "").includes("__server"));
    if (serverAt !== filesystemAt + 1) {
      errors.push("the application fallback is not immediately after the filesystem");
    }
  }

  const staticDir = join(outputDir, "static");
  if (!existsSync(staticDir)) {
    errors.push("client output is missing");
  } else {
    const files = walk(staticDir);
    const assetFiles = files.filter((file) => file.includes(`${join("static", "assets")}`));
    const names = new Set(
      assetFiles.map((file) => `assets/${file.slice(file.lastIndexOf("assets") + "assets".length + 1).replaceAll("\\", "/")}`),
    );
    if (![...names].some((name) => name.endsWith(".js"))) errors.push("no client script was emitted");
    let text = "";
    const refs = new Set();
    for (const file of files) {
      if (!/\.(html|js|css)$/.test(file)) continue;
      const source = readFileSync(file, "utf8");
      text += `\n${source}`;
      for (const match of source.matchAll(/assets\/([A-Za-z0-9_.-]+\.(?:js|css))/g)) refs.add(`assets/${match[1]}`);
      if (file.includes(`${join("static", "assets")}`) && file.endsWith(".js")) {
        for (const match of source.matchAll(/["']\.\/([^"']+\.(?:js|css))["']/g)) refs.add(`assets/${match[1]}`);
      }
    }
    const missingRefs = [...refs].filter((ref) => !names.has(ref));
    if (missingRefs.length) errors.push(`missing ${missingRefs.length} referenced file(s): ${missingRefs.slice(0, 8).join(", ")}`);
    const absent = REQUIRED_ROUTES.filter((route) => !text.includes(route));
    if (absent.length) errors.push(`routes missing from the client build: ${absent.join(", ")}`);
  }

  if (errors.length) {
    throw new Error(`production build check failed:\n- ${errors.join("\n- ")}`);
  }
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  try {
    assertProductionBuild(".vercel/output");
    console.log(`production build check ok (${REQUIRED_ROUTES.length} routes)`);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
