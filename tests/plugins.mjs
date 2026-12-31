import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parsePlugin, validId } from "../src/plugin.ts";
const read = (path) =>
  JSON.parse(
    readFileSync(new URL("../plugins/" + path, import.meta.url), "utf8"),
  );
const ids = read("index.json"),
  pet = read("pets/plugin.json");
test("The complete catalogue loads on desktop", () => {
  assert.ok(ids.includes("pets") && ids.length <= 200);
  assert.equal(ids.length, new Set(ids).size);
  for (const id of ids) {
    assert.ok(validId(id));
    const path = id + "/plugin.json";
    assert.ok(
      readFileSync(new URL("../plugins/" + path, import.meta.url)).length <=
        65536,
    );
    assert.deepEqual(parsePlugin(read(path), id), read(path));
  }
});
test("Invalid names and packages stay out of the renderer", () => {
  for (const id of ["../pets", "?a", "pets/1", "", null])
    assert.equal(validId(id), false);
  for (const change of [
    { id: "other" },
    { api: 2 },
    { kind: "script" },
    { seconds: -1 },
    { palette: ["url(bad)"] },
    { frames: [["9"]] },
    { frames: [["..", "."]] },
    { frames: [[".".repeat(33)]] },
  ]) {
    assert.throws(() => parsePlugin({ ...pet, ...change }, "pets"));
  }
  assert.deepEqual(parsePlugin({ ...pet, script: "ignored" }, "pets"), pet);
});
test("Reject untrusted animation frames and invalid theme data", () => {
  const prism = read("prism/plugin.json");
  assert.throws(() =>
    parsePlugin({ ...pet, actions: { roll: [["X"]] } }, "pets"),
  );
  assert.throws(() =>
    parsePlugin({ ...prism, languages: ["<script>"] }, "prism"),
  );
  assert.throws(() =>
    parsePlugin({ ...prism, palette: Array(6).fill("url(bad)") }, "prism"),
  );
});
test("An icon is required before publication", () => {
  for (const icon of [undefined, "", "javascript:bad", "unknown"])
    assert.throws(() => parsePlugin({ ...pet, icon }, "pets"));
});
