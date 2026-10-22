import assert from "node:assert/strict";
import { test } from "node:test";
import { contentTypeFor, isStaticFilePath, missingFileResponse, responseLooksMissing } from "../server/missing-file.mjs";

test("static files are recognized and app routes are not", () => {
  assert.equal(isStaticFilePath("/assets/_app-abc.js"), true);
  assert.equal(isStaticFilePath("/assets/pglite.wasm"), true);
  assert.equal(isStaticFilePath("/favicon.svg"), true);
  assert.equal(isStaticFilePath("/meetings"), false);
  assert.equal(isStaticFilePath("/api/auth/session"), false);
});

test("a missing file is a short 404 and not an HTML page", async () => {
  const response = missingFileResponse("/assets/missing.js");
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("content-type"), contentTypeFor("/assets/missing.js"));
  assert.equal(String(response.headers.get("content-type")).includes("html"), false);
  const html = new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } });
  assert.equal(responseLooksMissing(html), true);
  assert.equal(responseLooksMissing(new Response("ok", { status: 200, headers: { "content-type": "text/javascript" } })), false);
  assert.equal(responseLooksMissing(undefined), true);
});
