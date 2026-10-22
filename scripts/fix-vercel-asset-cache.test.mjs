import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { patchVercelAssetCache } from "./fix-vercel-asset-cache.mjs";

function poisonConfig() {
  return {
    version: 3,
    routes: [
      {
        src: "/assets/(.*)",
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      { handle: "filesystem" },
      { src: "/(.*)", dest: "/__server" },
    ],
  };
}

test("missing asset routes are not cached and the patch is idempotent", () => {
  const output = mkdtempSync(join(tmpdir(), "lance-assets-"));
  try {
    writeFileSync(join(output, "config.json"), JSON.stringify(poisonConfig()));
    patchVercelAssetCache(output);
    patchVercelAssetCache(output);
    const routes = JSON.parse(readFileSync(join(output, "config.json"), "utf8")).routes;
    assert.equal(routes[0].headers["cache-control"], "public, max-age=0, must-revalidate");
    assert.equal(routes[1].handle, "filesystem");
    assert.equal(routes[2].dest, "/__server");
    assert.equal(routes.filter((route) => route.handle === "hit").length, 1);
    const hit = routes.find((route) => route.src === "/assets/(.*)");
    assert.ok(routes.indexOf(hit) > routes.findIndex((route) => route.handle === "hit"));
    assert.equal(hit.continue, true);
    const miss = routes.find((route) => route.status === 404);
    assert.equal(miss.check, true);
    assert.equal(miss.headers["cache-control"], "no-store");
    assert.match(miss.src, /wasm/);
    assert.equal(miss.dest, "/__missing-asset.txt");
    assert.ok(routes.findIndex((route) => route.handle === "hit") > 2);
    assert.match(readFileSync(join(output, "static", "__missing-asset.txt"), "utf8"), /missing/);
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});

test("a missing config fails instead of writing a partial deploy", () => {
  const output = mkdtempSync(join(tmpdir(), "lance-assets-missing-"));
  try {
    mkdirSync(output, { recursive: true });
    assert.throws(() => patchVercelAssetCache(output), /no Vercel config/);
  } finally {
    rmSync(output, { recursive: true, force: true });
  }
});
