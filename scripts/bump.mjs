import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function nextVersion(version, changes) {
  const counters = version.split(".").map(Number);
  if (!/^\d+\.\d+\.\d+$/.test(version) || !changes.length)
    throw Error("Expected a version and at least one change.");
  for (const change of changes) {
    const i = ["major", "feature", "fix"].indexOf(change);
    if (i === -1) throw Error("Use major, feature or fix.");
    counters[i]++;
  }
  if (!counters.every(Number.isSafeInteger))
    throw Error("Version out of range.");
  return counters.join(".");
}

export function bump(root, changes) {
  const read = (file) => readFileSync(resolve(root, file), "utf8");
  const current = JSON.parse(read("package.json")).version;
  const next = nextVersion(current, changes);
  const targets = [
    ["package.json", /("version":\s*")([\d.]+)"/],
    ["package-lock.json", /("version":\s*")([\d.]+)"/g, 2],
    ["src-tauri/tauri.conf.json", /("version":\s*")([\d.]+)"/],
    ["src-tauri/Cargo.toml", /^(version = ")([\d.]+)"/m],
    ["src-tauri/Cargo.lock", /^(name = "guoi"\r?\nversion = ")([\d.]+)"/m],
    ["src/main.tsx", /^(\s*v)(\d+\.\d+\.\d+)$/m],
  ];
  // Validate every target before writing the first one.
  const edits = targets.map(([file, pattern, limit = 1]) => {
    let seen = 0;
    const content = read(file).replace(pattern, (match, prefix, version) => {
      if (seen >= limit) return match;
      if (version !== current) throw Error("Version mismatch in " + file);
      seen++;
      return prefix + next + match.slice(prefix.length + version.length);
    });
    if (seen !== limit) throw Error("Missing version in " + file);
    return [file, content];
  });
  for (const [file, content] of edits)
    writeFileSync(resolve(root, file), content);
  return next;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  console.log("GUOI " + bump(process.cwd(), process.argv.slice(2)));
}
