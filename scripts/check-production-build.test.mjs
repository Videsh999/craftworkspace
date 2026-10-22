import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { assertProductionBuild, REQUIRED_ROUTES } from "./check-production-build.mjs";

function writeGood(dir) {
  const routes = REQUIRED_ROUTES.map((route) => `"${route}"`).join(",");
  mkdirSync(join(dir, "static", "assets"), { recursive: true });
  writeFileSync(
    join(dir, "config.json"),
    JSON.stringify({
      routes: [
        { src: "/((?!assets/).*)", headers: { "cache-control": "public, max-age=0, must-revalidate" }, continue: true },
        { handle: "filesystem" },
        { src: "/(.*)", dest: "/__server" },
        { handle: "hit" },
        { src: "/assets/(.*)", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
        { handle: "miss" },
        { src: "/assets/(.*\\.js)", dest: "/__missing-asset.txt", status: 404, check: true, headers: { "cache-control": "no-store" } },
        { handle: "error" },
        { src: "/(.*)", dest: "/__server" },
      ],
    }),
  );
  writeFileSync(join(dir, "static", "index.html"), `<script src="/assets/app.js"></script>`);
  writeFileSync(join(dir, "static", "assets", "app.js"), `const routes=[${routes}]; import("./extra.js");`);
  writeFileSync(join(dir, "static", "assets", "extra.js"), "export const ok = 1;");
}

test("a complete production output passes", () => {
  const dir = mkdtempSync(join(tmpdir(), "lance-prod-ok-"));
  try {
    writeGood(dir);
    assert.doesNotThrow(() => assertProductionBuild(dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("caching a missing asset before the file lookup fails the check", () => {
  const dir = mkdtempSync(join(tmpdir(), "lance-prod-bad-"));
  try {
    writeGood(dir);
    writeFileSync(
      join(dir, "config.json"),
      JSON.stringify({
        routes: [
          { src: "/assets/(.*)", headers: { "cache-control": "public, max-age=31536000, immutable" } },
          { handle: "filesystem" },
          { src: "/(.*)", dest: "/__server" },
        ],
      }),
    );
    assert.throws(() => assertProductionBuild(dir), /cached for a year/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a page that references a file which was not emitted fails the check", () => {
  const dir = mkdtempSync(join(tmpdir(), "lance-prod-missing-"));
  try {
    writeGood(dir);
    writeFileSync(join(dir, "static", "index.html"), `<script src="/assets/gone.js"></script>`);
    assert.throws(() => assertProductionBuild(dir), /missing 1 referenced file/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
