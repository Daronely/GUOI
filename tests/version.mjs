import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  copyFileSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { nextVersion, bump } from "../scripts/bump.mjs";

test("Major, feature and fix counters are independent", () => {
  assert.equal(nextVersion("0.3.1", ["major"]), "1.3.1");
  assert.equal(nextVersion("1.3.1", ["feature"]), "1.4.1");
  assert.equal(nextVersion("1.4.1", ["fix"]), "1.4.2");
  assert.equal(nextVersion("1.3.1", ["feature", "fix", "fix"]), "1.4.3");
  assert.throws(() => nextVersion("1.3.1", ["typo"]));
});
test("All version locations agree before any writes", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "guoi-version-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const read = (file) => readFileSync(join(dir, file), "utf8");
  for (const file of [
    "package.json",
    "package-lock.json",
    "src-tauri/tauri.conf.json",
    "src-tauri/Cargo.toml",
    "src-tauri/Cargo.lock",
    "src/main.tsx",
  ]) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    copyFileSync(file, join(dir, file));
  }
  const current = JSON.parse(read("package.json")).version;
  const expected = nextVersion(current, ["fix"]);
  assert.equal(bump(dir, ["fix"]), expected);
  assert.equal(
    JSON.parse(read("package-lock.json")).packages[""].version,
    expected,
  );
  assert.equal(JSON.parse(read("src-tauri/tauri.conf.json")).version, expected);
  assert.ok(read("src/main.tsx").includes("v" + expected));
  writeFileSync(join(dir, "src/main.tsx"), "missing");
  assert.throws(() => bump(dir, ["feature"]));
  assert.equal(JSON.parse(read("package.json")).version, expected);
});
