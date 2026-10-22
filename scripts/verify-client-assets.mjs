/**
 * Fail the build if the generated HTML or JS asks for a file that was not emitted.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = [".vercel/output/static", ".output/public", "dist/client"].filter((dir) => existsSync(dir));
if (roots.length === 0) {
  console.error("verify-client-assets: no client output found");
  process.exit(1);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

let failed = false;
for (const root of roots) {
  const files = walk(root);
  const rel = new Set(files.map((file) => file.slice(root.length + 1).replaceAll("\\", "/")));
  const refs = new Set();
  for (const file of files) {
    if (!/\.(html|js|css)$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/assets\/([A-Za-z0-9_.-]+\.(?:js|css))/g)) refs.add(`assets/${match[1]}`);
    if (file.includes("/assets/") && file.endsWith(".js")) {
      for (const match of text.matchAll(/["']\.\/([^"']+\.(?:js|css))["']/g)) refs.add(`assets/${match[1]}`);
    }
  }
  const missing = [...refs].filter((ref) => !rel.has(ref));
  if (missing.length) {
    failed = true;
    console.error(`verify-client-assets: ${root} is missing ${missing.length} file(s)`);
    for (const name of missing.slice(0, 30)) console.error(`  ${name}`);
  } else {
    console.log(`verify-client-assets: ${root} ok (${refs.size} referenced assets)`);
  }
}

if (failed) process.exit(1);
