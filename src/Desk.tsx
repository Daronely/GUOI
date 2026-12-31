import { useEffect, useState, useMemo } from "react";
import { get, set, update } from "idb-keyval";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { diffLines } from "diff";
export type Doc = {
  path: string;
  raw: string;
  draft: string;
  revision?: number;
};
type Revision = { at: number; raw: string };
const normal = (raw: string) => raw.replace(/\r\n?/g, "\n");
export const changed = (d: Doc) => d.draft !== normal(d.raw);
const disk = (relative: string) =>
  invoke<string>("disk", { op: "read", relative });
const tool = <T = string,>(op: string, args: object = {}) =>
  invoke<T>("utility", { kind: "workspace", args: { op, ...args } });
const key = (root: string, path: string) => JSON.stringify([root, path]);
export const rememberFile = (root: string, path: string, raw: string) =>
  update<Revision[]>(key(root, path), (rows) =>
    [{ at: Date.now(), raw }, ...(rows || [])].slice(0, 15),
  );
export function useDesk(root: string, warn: (s: string) => void) {
  const [tabs, put] = useState<Doc[]>([]),
    [split, divide] = useState(false),
    [preview, view] = useState(false),
    [auto, autosave] = useState(localStorage.autoSave === "yes");
  const doc: Doc | undefined = tabs[0];
  function edit(
    next: Doc | undefined | ((prev: Doc | undefined) => Doc | undefined),
  ) {
    put((old) => {
      const d = typeof next === "function" ? next(old[0]) : next;
      return d ? [d, ...old.filter((x) => x.path !== d.path)] : [];
    });
  }
  useEffect(() => {
    if (!root) return;
    const snapshot = tabs.map((d) => (changed(d) ? d : { path: d.path }));
    void set("desk:" + root, snapshot).catch(() =>
      warn("Draft storage unavailable. Save your files now."),
    );
  }, [tabs, root]);
  async function restore(path: string) {
    const prior = await get<Doc[]>("desk:" + path).catch(() => undefined);
    const docs: Doc[] = [];
    for (const d of prior || []) {
      try {
        const raw = await disk(d.path);
        docs.push(
          d.draft !== undefined ? d : { path: d.path, raw, draft: normal(raw) },
        );
      } catch {
        if (d.draft !== undefined) docs.push(d);
      }
    }
    put(docs);
    divide(false);
    view(false);
    if (docs.some(changed))
      warn("Recovered unsaved work. Review before saving.");
  }
  return {
    doc,
    edit,
    tabs,
    put,
    split,
    divide,
    preview,
    view,
    auto,
    autosave,
    restore,
  };
}
export function Preview({ file }: { file: Doc }) {
  const html = useMemo(
    () =>
      DOMPurify.sanitize(
        /\.md$/i.test(file.path)
          ? marked.parse(file.draft, { async: false })
          : file.draft,
        {
          FORBID_TAGS: ["form", "style", "link", "iframe", "object", "base"],
          FORBID_ATTR: ["href", "srcset"],
        },
      ),
    [file],
  );
  return (
    <iframe
      title="Live preview"
      sandbox=""
      srcDoc={
        "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'unsafe-inline'\"><style>body{padding:1em;font:16px/1.7 system-ui;overflow-wrap:anywhere}pre{white-space:pre-wrap;background:#eee;padding:12px}</style>" +
        html
      }
    />
  );
}
export function Patch({ text }: { text: string }) {
  const [page, show] = useState(0);
  const rows = useMemo(() => text.split("\n"), [text]);
  return (
    <>
      {rows.length > 500 && (
        <div className="tools">
          <button disabled={!page} onClick={() => show(page - 1)}>
            Previous
          </button>
          {page + 1} / {Math.ceil(rows.length / 500)}
          <button
            disabled={(page + 1) * 500 >= rows.length}
            onClick={() => show(page + 1)}
          >
            Next
          </button>
        </div>
      )}
      <pre>
        {rows.slice(page * 500, page * 500 + 500).map((l, i) => (
          <div
            key={i}
            className={
              l.startsWith("+") ? "add" : l.startsWith("-") ? "del" : ""
            }
          >
            {l || " "}
          </div>
        ))}
      </pre>
    </>
  );
}
function Compare({ a, b }: { a: string; b: string }) {
  const parts = useMemo(
    () =>
      diffLines(a, b, { timeout: 400 }) || [
        { removed: true, value: a, added: false },
        { added: true, value: b, removed: false },
      ],
    [a, b],
  );
  return (
    <div className="comparison">
      {parts.map((x, i) => (
        <div key={i}>
          <pre className={x.removed ? "del" : ""}>{!x.added && x.value}</pre>
          <pre className={x.added ? "add" : ""}>{!x.removed && x.value}</pre>
        </div>
      ))}
    </div>
  );
}
const commands = [
  "Search project",
  "Terminal",
  "Local history",
  "Compare HEAD",
  "Merge edits",
  "Clone GitHub",
  "Git",
  "Install Python LSP",
  "Split editor",
  "Live preview",
  "Auto save",
  "Plugins",
  "Settings",
];
export function Palette({
  root,
  desk,
  close,
  refresh,
  load,
  openFile,
  dirty,
  changes,
  python,
  event,
  initial,
}: {
  root: string;
  desk: ReturnType<typeof useDesk>;
  close: (s: string) => void;
  refresh: () => void;
  load: (s: string) => void;
  openFile: (p: string) => void;
  dirty: boolean;
  changes: [string, string, string?][];
  python: boolean;
  event: (s: string) => void;
  initial: string;
}) {
  const { doc, edit, tabs } = desk;
  const [mode, choose] = useState(initial),
    [value, type] = useState(""),
    [replacement, replace] = useState(""),
    [message, say] = useState(""),
    [busy, wait] = useState(false),
    [found, results] = useState<string[]>([]),
    [revs, history] = useState<Revision[]>([]),
    [before, source] = useState<string>(),
    [draft, write] = useState(doc?.draft || ""),
    [terminal, log] = useState("");
  const conflict =
    /^<<<<<<< .*\r?\n([\s\S]*?)^=======\r?\n([\s\S]*?)^>>>>>>> .*(\n|$)/m.exec(
      draft,
    );
  async function run(f: () => Promise<void>) {
    if (busy) return;
    wait(true);
    say("Working…");
    try {
      await f();
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  function start(c: string) {
    type("");
    say("");
    results([]);
    source(undefined);
    if (["Plugins", "Settings"].includes(c)) return close(c);
    if (c === "Auto save") {
      localStorage.autoSave = desk.auto ? "no" : "yes";
      desk.autosave(!desk.auto);
      close("");
      return;
    }
    if (c === "Split editor") {
      desk.divide(!desk.split);
      desk.view(false);
      close("");
      return;
    }
    if (c === "Live preview") {
      desk.view(!desk.preview);
      desk.divide(false);
      close("");
      return;
    }
    choose(c);
    if (doc && ["Local history", "Merge edits", "Compare HEAD"].includes(c))
      void run(async () => {
        if (c === "Local history") {
          const rows = (await get<Revision[]>(key(root, doc.path))) || [];
          history(rows);
          say(
            rows.length
              ? "Choose a revision to load as a draft."
              : "No earlier saves.",
          );
          return;
        }
        source(
          c === "Merge edits"
            ? await disk(doc.path)
            : await tool("compare", {
                path: doc.path,
                old: changes.find((x) => x[1] === doc.path)?.[2],
              }),
        );
        say(
          c === "Merge edits"
            ? "Disk • Your editable result"
            : "HEAD • Current draft",
        );
      });
  }
  useEffect(() => {
    if (initial === "Merge edits") start(initial);
  }, []);
  function execute(op: string, args: object = {}) {
    void run(async () => {
      if (
        ["pull", "switch", "stash", "apply"].includes(op) &&
        (dirty || !confirm("Change the working tree with git " + op + "?"))
      ) {
        say(dirty ? "Save all drafts first." : "Cancelled");
        return;
      }
      if (
        ["commit", "push", "fetch", "stage", "terminal"].includes(op) &&
        !confirm(
          op === "terminal"
            ? "Run this command on your computer?\n" + value
            : "Run git " +
                op +
                " in this trusted project? Git hooks may execute.",
        )
      ) {
        say("Cancelled");
        return;
      }
      const out = await tool(op, { value, ...args });
      if (op === "terminal") {
        log((old) => old + "\n> " + value + "\n" + out);
        type("");
        say("");
        return;
      }
      if (op === "commit") event("Commit");
      say(out || "Done · " + op);
      if (mode === "Git") {
        refresh();
      }
    });
  }
  async function search(apply: boolean) {
    if (!value) return;
    const needle = value,
      paths = apply ? found : await tool<string[]>("files");
    if (
      apply &&
      !confirm(
        "Replace all occurrences in " +
          paths.length +
          " files? Open drafts will be skipped.",
      )
    ) {
      say("Cancelled");
      return;
    }
    let skipped = 0;
    const hits: string[] = [];
    for (const path of paths) {
      try {
        if (apply && tabs.some((d) => d.path === path && changed(d))) {
          skipped++;
          continue;
        }
        const raw = await disk(path);
        if (!raw.includes(needle)) continue;
        if (apply) {
          await rememberFile(root, path, raw);
          await invoke("disk", {
            op: "save",
            relative: path,
            original: raw,
            text: raw.split(needle).join(replacement),
          });
        }
        hits.push(path);
      } catch {
        skipped++;
      }
    }
    results(apply ? [] : hits);
    say(
      hits.length +
        (apply ? " updated" : " matches") +
        " · " +
        skipped +
        " skipped",
    );
    if (apply) refresh();
  }
  const choices = commands.filter(
    (c) =>
      (c !== "Split editor" || tabs.length >= 2) &&
      c.toLowerCase().includes(value.toLowerCase()) &&
      (root || ["Clone GitHub", "Settings", "Plugins"].includes(c)) &&
      (doc ||
        ![
          "Merge edits",
          "Local history",
          "Compare HEAD",
          "Live preview",
        ].includes(c)),
  );
  const submit = () =>
    mode === "Commands"
      ? choices[0] && start(choices[0])
      : mode === "Terminal"
        ? value.trim() && execute("terminal")
        : mode === "Search project"
          ? run(() => search(false))
          : undefined;
  return (
    <fieldset className="palette" disabled={busy}>
      {mode !== "Commands" && (
        <div className="tools">
          <button onClick={() => start("Commands")}>← Commands</button>
          <strong>{mode}</strong>
        </div>
      )}
      {[
        "Commands",
        "Terminal",
        "Git",
        "Clone GitHub",
        "Search project",
      ].includes(mode) && (
        <input
          key={mode}
          autoFocus
          aria-label={mode}
          value={value}
          placeholder={
            (
              {
                Commands: "Find a command…",
                Git: "Commit message, branch name or stash@{0}",
                Terminal: "Run a command in the project folder",
                "Clone GitHub": "owner/repository",
              } as Record<string, string>
            )[mode] || "Text to find"
          }
          onChange={(e) => {
            type(e.target.value);
            results([]);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
        />
      )}
      {mode === "Commands" && (
        <div className="tools">
          {choices.map((c) => (
            <button key={c} onClick={() => start(c)}>
              {c}
              {c === "Auto save" ? (desk.auto ? " · On" : " · Off") : ""}
            </button>
          ))}
        </div>
      )}
      {mode === "Terminal" && (
        <>
          <div className="tools">
            <button onClick={submit}>Run command</button>One shell per command ·
            150s limit
          </div>
          <pre>{terminal}</pre>
        </>
      )}
      {mode === "Clone GitHub" && (
        <button
          onClick={() =>
            run(async () => {
              const directory = await open({ directory: true });
              if (!directory) {
                say("Cancelled");
                return;
              }
              const folder = await tool("clone", { value, directory });
              close("");
              load(folder);
            })
          }
        >
          Choose destination &amp; clone
        </button>
      )}
      {mode === "Install Python LSP" && (
        <button disabled={!python} onClick={() => execute("server")}>
          {python ? "Install Jedi from PyPI" : "Enable Python in Plugins first"}
        </button>
      )}
      {mode === "Search project" && (
        <>
          <div className="tools">
            <button onClick={submit}>Search</button>
            <input
              aria-label="Replace with"
              placeholder="Replace with"
              value={replacement}
              onChange={(e) => replace(e.target.value)}
            />
            <button
              disabled={!found.length}
              onClick={() => run(() => search(true))}
            >
              Replace all
            </button>
          </div>
          {found.map((path) => (
            <button
              className="row"
              key={path}
              onClick={() => {
                close("");
                openFile(path);
              }}
            >
              {path}
            </button>
          ))}
        </>
      )}
      {mode === "Git" && (
        <>
          <div className="tools">
            {[
              "commit",
              "push",
              "pull",
              "fetch",
              "branch",
              "switch",
              "branches",
              "graph",
              "stash",
              "stashes",
              "apply",
            ].map((o) => (
              <button key={o} onClick={() => execute(o)}>
                {o}
              </button>
            ))}
          </div>
          {changes.map(([s, path, old]) => (
            <div key={path} className="tools">
              <button
                onClick={() => {
                  close("");
                  openFile(path);
                }}
              >
                {old ? old + " → " : ""}
                {path}
              </button>
              {s[1] !== " " && (
                <button
                  onClick={() =>
                    execute("stage", { path, old, move: s === " R" })
                  }
                >
                  Stage
                </button>
              )}
              {s[0] !== " " && s[0] !== "?" && (
                <button onClick={() => execute("unstage", { path, old })}>
                  Unstage
                </button>
              )}
            </div>
          ))}
        </>
      )}
      {message && <pre role="status">{message}</pre>}
      {doc &&
        mode === "Local history" &&
        revs.map((x) => (
          <button
            className="row"
            key={x.at}
            onClick={() => {
              edit({ ...doc, draft: normal(x.raw), revision: Date.now() });
              close("");
            }}
          >
            {new Date(x.at).toLocaleString()} · {x.raw.slice(0, 60)}
          </button>
        ))}
      {doc && before !== undefined && mode === "Compare HEAD" && (
        <Compare a={before} b={doc.draft} />
      )}
      {doc && before !== undefined && mode === "Merge edits" && (
        <>
          <div className="pair">
            <textarea readOnly value={before} />
            <textarea value={draft} onChange={(e) => write(e.target.value)} />
          </div>
          <div className="tools">
            {conflict &&
              ["Current", "Incoming", "Both"].map((x, i) => (
                <button
                  key={x}
                  onClick={() =>
                    write(
                      draft.replace(conflict[0], () =>
                        i === 2 ? conflict[1] + conflict[2] : conflict[i + 1],
                      ),
                    )
                  }
                >
                  Keep {x}
                </button>
              ))}
            <button
              disabled={!!conflict}
              onClick={() => {
                edit({ ...doc, raw: before, draft, revision: Date.now() });
                close("");
              }}
            >
              Use result as draft
            </button>
          </div>
        </>
      )}
    </fieldset>
  );
}
