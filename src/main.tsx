import {
  Notebook,
  Widgets,
  Widget,
  checkSchedule,
  restoreWidgets,
} from "./Notebook";
import { Music } from "./Music";
import { Rails, destinations } from "./Rails";
import "@fontsource-variable/nunito";
import { Settings as Preferences, Guide } from "./Preferences";
import { Pin } from "lucide-react";
import { listen } from "@tauri-apps/api/event";
import { Home, Chat, Labs, useChat, useEngines } from "./Suite";
import {
  FlaskConical,
  Play,
  Grid2x2,
  CodeXml,
  ExternalLink,
} from "lucide-react";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/manrope";
import {
  discover,
  applyPackages,
  type Extras,
  installed,
  Plugins,
  Walkers,
} from "./Plugins";
import { zoom, depart, minimize, useRestore, Tooltips } from "./WindowEffects";
import { Puzzle } from "lucide-react";
import { useMemo, lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { open } from "@tauri-apps/plugin-dialog";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import {
  Leaf,
  ArrowUp,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  FileCode2,
  FilePlus2,
  Files,
  Folder,
  FolderOpen,
  FolderPlus,
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  House,
  Maximize2,
  Minus,
  Moon,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sun,
  X,
  Star,
  Keyboard,
  Flag,
} from "lucide-react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/press-start-2p/latin.css";
import "./style.css";
import "./suite.css";
import "@fontsource-variable/baloo-bhaijaan-2";
import "./new.css";
import "./workbench.css";
import "./polish.css";
import "./desktop.css";
import "./finish.css";
import { ContextMenu } from "./ContextMenu";
import { MenuBar } from "./MenuBar";
import { Shell, EditorStart, ToolSetup } from "./Workbench";
import { TerminalSquare, Wrench, Square, PanelsTopLeft } from "lucide-react";
import { Machines } from "./Machines";
import { Face, Welcome, portrait, saved, useIcon } from "./Welcome";
import { Scene, Garden, Daylight } from "./Scene";
const Editor = lazy(() => import("./Editor"));
import { launch, amount, type Transfer } from "./launch.ts";
export type Project = {
  path: string;
  repo: boolean;
  branch: string;
  changes: [string, string, string?][];
  branches: string[];
  history: string[];
  tracking: string;
};
type Recent = { path: string; branch: string; time: number };
type Entry = [string, boolean];
import {
  useDesk,
  changed,
  rememberFile,
  Palette,
  Patch,
  Preview,
} from "./Desk";
import { World } from "./World";
import { Command, Flower2 } from "lucide-react";
import { version as appVersion } from "../package.json";
const native = isTauri();
const win = native ? getCurrentWindow() : null;
const base = (path: string) => path.split(/[\\/]/).pop() || path;
const join = (dir: string, name: string) => (dir ? dir + "/" + name : name);
const normal = (s: string) => s.replace(/\r\n?/g, "\n");
const disk = <T,>(
  op: string,
  relative: string,
  text?: string,
  original?: string,
) => invoke<T>("disk", { op, relative, text, original });
const pages = ["Files", "Changes", "History", "Branches"];
const icons = [Files, GitPullRequest, GitCommitHorizontal, GitBranch];
const steps = ["Open a project", "Create a file", "Save your first edit"];
const hints = [
  "Open a folder or start a new project.",
  "Choose New file in the explorer. Try hello.md.",
  "Write a line, then click Save.",
  "Your first edit is saved.",
];
function recentList(): Recent[] {
  try {
    return JSON.parse(localStorage.recent || "[]");
  } catch {
    return [];
  }
}
import { Repository } from "./Repository";
function WorkspaceTheme({
  light,
  reduce,
  children,
}: {
  light: boolean;
  reduce: boolean;
  children: React.ReactNode;
}) {
  return (
    <Daylight.Provider value={light}>
      <div
        className={"app " + (light ? "light " : "") + (reduce ? "still" : "")}
      >
        {children}
      </div>
    </Daylight.Provider>
  );
}
function InstallStrip({
  task,
  data,
}: {
  task: string;
  data?: {
    speed?: number;
    stage: string;
    done: number;
    total: number;
    file: string;
  };
}) {
  const name =
    (
      {
        installVoice: "Amir",
        installGooya: "Gooya",
        installChat: "Qwen",
      } as Record<string, string>
    )[task] || task;
  const pct =
    data?.total && data.stage === "Downloading"
      ? Math.min(100, Math.floor((data.done / data.total) * 100))
      : undefined;
  return (
    <div role="status" className="installStrip" data-tip={data?.file || name}>
      <strong>{name}</strong>
      <span>
        {data?.stage === "Downloading" && data.speed
          ? (data.speed / 1048576).toFixed(2) + " MB/s"
          : data?.stage || (task === "GitHub" ? "Checking…" : "Installing…")}
      </span>
      <progress aria-label={name} max={100} value={pct} />
      {pct !== undefined && <b>{pct}%</b>}
    </div>
  );
}
function App() {
  useRestore(win);
  const [musicBar, setMusicBar] = useState<HTMLDivElement | null>(null);
  const [phpSetup, focusPHP] = useState(false);
  const [pluginPage, pluginScope] = useState("");
  const [installing, recordInstall] = useState("");
  const [installStart, markInstall] = useState(0);
  function installStatus(label: string) {
    markInstall(Date.now());
    recordInstall(label);
  }
  const [pinned, pin] = useState(false),
    [startup, setStartup] = useState<boolean>(),
    [toTray, setTray] = useState(localStorage.closeToTray !== "no");
  const quitting = useRef(false),
    trayAction = useRef((action: string) => {});
  const [route, move] = useState("home"),
    [output, print] = useState("");
  const [docked, dock] = useState(false);
  const [server, serverUrl] = useState("");
  const [noteRequest, reopenNote] = useState(0);
  const [labTab, setLab] = useState("AI"),
    [vmAction, setVM] = useState({ type: "", n: 0 });
  const solo = route === "editor";
  const hub = route === "hub" || solo,
    chat = useChat(),
    models = useEngines();
  function visit(v: string) {
    show("");
    if (v !== route) window.dispatchEvent(new Event("dismiss-tips"));
    if (v === "editor") go(0);
    if (v !== "editor") dock(false);
    move(v);
    filter("");
  }

  const [character, customize] = useState(saved),
    [setup, stage] = useState(localStorage.character ? "" : "tour");
  const logo = portrait(character);
  useIcon(win, logo);
  const [pets, setPets] = useState(installed);
  const activePlugins = useMemo(() => pets.filter((x) => !x.disabled), [pets]);
  const [updateError, reportUpdate] = useState("");
  const [light, theme] = useState(localStorage.theme === "light"),
    [reduce, motion] = useState(localStorage.motion !== "on"),
    [title, rename] = useState(localStorage.title || "GUOI");
  const [boot, start] = useState("Starting GUOI"),
    [transfer, track] = useState<Transfer>(),
    [pct, progress] = useState<number>(),
    [busy, setBusy] = useState(""),
    [error, warn] = useState(""),
    [notice, tell] = useState(""),
    [dialog, show] = useState(""),
    [name, input] = useState(""),
    [p, setProject] = useState<Project>(),
    [recent, remember] = useState(recentList),
    [page, go] = useState(0),
    [dir, cd] = useState(""),
    [items, list] = useState<Entry[] | null>(null),
    [query, filter] = useState(""),
    [patch, setPatch] = useState(""),
    [step, level] = useState(Number(localStorage.step || 0)),
    [limit, more] = useState(120);
  const [quiet, calm] = useState(false);
  const [outside, external] = useState(false);
  const desk = useDesk(p?.path || "", warn),
    { doc, edit, tabs, put } = desk;
  const tabRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tabRow.current) tabRow.current.scrollLeft = 0;
  }, [doc?.path]);
  const anyDirty = tabs.some(changed);
  function activity(label: string) {
    window.dispatchEvent(new CustomEvent("activity", { detail: label }));
  }
  const dirty = doc !== undefined && doc.draft !== normal(doc.raw);
  const focusMode = quiet && !!doc && page === 0;
  useEffect(() => {
    print("");
    calm(false);
    external(false);
  }, [doc?.path, p?.path]);
  const allowed = async () =>
    !anyDirty ||
    window.confirm(
      "Leave the project with unsaved tabs? Drafts stay on this device.",
    );
  const lock = useRef(false),
    pending = useRef(false);
  pending.current = anyDirty;
  const label =
    (title.trim() || "GUOI") +
    (hub
      ? solo
        ? "  /  Editor"
        : "  /  Project Hub"
      : route === "notes"
        ? " / Notes"
        : route === "music"
          ? " / Music"
          : route === "widgets"
            ? " / Widgets"
            : route === "labs"
              ? "  /  Labs"
              : route === "vm"
                ? "  /  VM"
                : "") +
    (hub && p ? "  /  " + base(p.path) : "");
  useEffect(() => {
    document.title = label;
    void win?.setTitle(label);
  }, [label]);
  const [extras, offerExtras] = useState<Extras>();
  const [result, setResult] = useState({ text: "", error: false });
  function feedback(text: string, error = false) {
    setResult({ text, error });
  }
  useEffect(() => {
    if (!result.text) return;
    const t = setTimeout(() => feedback(""), result.error ? 12000 : 6000);
    return () => clearTimeout(t);
  }, [result]);
  async function applyExtras(batch: Extras) {
    offerExtras(undefined);
    try {
      installStatus("Plugins");
      if (batch.plugins.length) setPets(applyPackages(batch.plugins));
      for (const id of batch.weights) {
        installStatus(
          (
            { chat: "Qwen", speak: "Amir", gooya: "Gooya" } as Record<
              string,
              string
            >
          )[id] || id,
        );
        await invoke("model_updates", { install: id });
      }
      feedback("Components updated.");
    } catch (e) {
      feedback(String(e), true);
      offerExtras(batch);
    } finally {
      installStatus("");
    }
  }
  async function update(manual = false) {
    if (!native) {
      start("");
      return;
    }
    if (lock.current || pending.current) return;
    if (models.busy || installing) {
      warn(
        "Finish the current installation or model operation before updating.",
      );
      return;
    }
    if (!manual && localStorage.installingFrom === appVersion) {
      reportUpdate(
        "The previous installer did not finish. Close other GUOI windows, check Windows Security and retry manually.",
      );
      start("");
      return;
    }
    const previous = localStorage.installingFrom || localStorage.lastBuild;
    const upgraded = previous && previous !== appVersion;
    localStorage.lastBuild = appVersion;
    delete localStorage.installingFrom;
    lock.current = true;
    reportUpdate("");
    show("");
    feedback("");
    warn("");
    const msg = await launch(
      check,
      (s, n, transfer) => {
        track(transfer);
        if (s.startsWith("Installing "))
          localStorage.installingFrom = appVersion;
        if (manual)
          setBusy(s + (transfer ? " · " + amount(transfer.speed) + "/s" : ""));
        else start(s);
        progress(n);
      },
      relaunch,
    );
    lock.current = false;
    reportUpdate(msg);
    if (manual) setBusy("");
    if (manual && !msg) tell("GUOI is up to date");
    start("");
    if (!localStorage.installingFrom)
      void discover().then((batch) => {
        if (!batch.plugins.length && !batch.weights.length) {
          offerExtras(undefined);
          return;
        }
        if (upgraded) void applyExtras(batch);
        else offerExtras(batch);
      });
  }
  trayAction.current = (action) => {
    if (action.startsWith("note:")) {
      localStorage.lastNote = action.slice(5);
      reopenNote((n) => n + 1);
      visit("notes");
      return;
    }
    if (action === "quit") {
      quitting.current = true;
      void win?.close();
      return;
    }
    if (setup || busy || boot || dialog) return;
    if (action === "labs") visit("labs");
    if (action === "open") void load();
    if (action === "settings") modal("Settings");
    if (action === "update")
      dirty ? warn("Save your draft before updating.") : void update(true);
  };
  useEffect(() => {
    if (!native) return;
    const sub = listen<string>("tray-action", ({ payload }) =>
      trayAction.current(payload),
    );
    void invoke<boolean>("startup", {
      enabled: localStorage.hasStartup ? null : true,
    })
      .then((v) => {
        localStorage.hasStartup = "1";
        return v;
      })
      .then(setStartup)
      .catch(() => {});
    return () => {
      void sub.then((off) => off());
    };
  }, []);
  useEffect(() => {
    if (!native) return;
    const timer = setInterval(() => checkSchedule(), 15000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    void update().then(restoreWidgets);
    if (!native) return;
    const remove = win!.onCloseRequested(async (ev) => {
      const quit = quitting.current;
      quitting.current = false;
      if (!quit && localStorage.closeToTray !== "no") {
        ev.preventDefault();
        await depart();
        try {
          await win!.hide();
        } finally {
          document.querySelector<HTMLElement>(".app")!.style.opacity = "1";
        }
        return;
      }
      if (
        lock.current ||
        (pending.current &&
          !window.confirm("Close GUOI with unsaved drafts on this device?"))
      )
        ev.preventDefault();
      else await depart();
    });
    return () => {
      void remove.then((f) => f());
    };
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => tell(""), 3200);
      return () => clearTimeout(id);
    }
  }, [notice]);
  function advance(n: number) {
    if (step === n - 1) {
      level(n);
      localStorage.step = n;
      tell("Quest complete · " + steps[n - 1]);
    }
  }
  function saveRecent(r: Recent[]) {
    remember(r);
    localStorage.recent = JSON.stringify(r);
  }
  useEffect(() => {
    if (dialog !== "Plugins") pluginScope("");
  }, [dialog]);
  function modal(s: string) {
    focusPHP(s === "PHP Tools");
    if (s === "PHP Tools") s = "Tool setup";
    if (s === "Plugins") pluginScope("");
    if (s === "Terminal" && solo && p) {
      if (focusMode) {
        calm(false);
        dock(true);
      } else dock((value) => !value);
      return;
    }
    input("");
    warn("");
    show(s);
  }
  async function run(msg: string, fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(msg);
    warn("");
    tell("");
    try {
      await fn();
    } catch (e) {
      warn(
        /already exists|file exists|os error (80|183)\b/i.test(String(e))
          ? "That name is taken. Choose another name."
          : String(e),
      );
    } finally {
      lock.current = false;
      setBusy("");
    }
  }
  async function browse(folder: string, reset = true) {
    const entries = await disk<Entry[]>("list", folder);
    cd(folder);
    list(entries);
    if (reset) {
      filter("");
      more(120);
    }
  }
  async function load(path = "", action = "open") {
    if (!(await allowed())) return;
    await run("Opening project", async () => {
      if (!native) throw "Open the desktop app to work with local files.";
      const fileMode = action === "single";
      const useEditor = solo || fileMode || action === "editorFolder";
      if (action === "editorFolder") action = "open";
      const chosen =
        path ||
        (await open({
          directory: !fileMode,
          title: fileMode
            ? "Open file"
            : action === "new" || action === "makeFolder"
              ? "Choose parent folder"
              : "Open project",
        }));
      if (!chosen) return;
      const fileName = fileMode ? base(chosen) : "";
      let selected = fileMode ? chosen.slice(0, -fileName.length) : chosen;
      if (fileMode) action = "open";
      if (action === "makeFolder") {
        await invoke("create_directory", { parent: selected, name });
        selected = join(selected, name);
        action = "open";
      }
      setBusy("Reading workspace");
      let project: Project;
      try {
        project = await invoke<Project>("inspect", {
          path: selected,
          action: useEditor && action === "open" ? "browse" : action,
          name,
        });
      } catch (e) {
        if (
          action !== "open" ||
          !(await window.confirm(String(e) + " Open files without Git?"))
        )
          throw e;
        project = await invoke<Project>("inspect", {
          path: selected,
          action: "browse",
          name,
        });
      }
      move(useEditor ? "editor" : "hub");
      await desk.restore(project.path);
      setProject(project);
      go(0);
      show("");
      cd("");
      list(null);
      filter("");
      saveRecent(
        [
          { path: project.path, branch: project.branch, time: Date.now() },
          ...recent.filter((r) => r.path !== project.path),
        ].slice(0, 8),
      );
      advance(1);
      await browse("");
      if (fileName) {
        const raw = await disk<string>("read", fileName);
        put((old) => [
          old.find((d) => d.path === fileName) ?? {
            path: fileName,
            raw,
            draft: normal(raw),
          },
          ...old.filter((d) => d.path !== fileName),
        ]);
      }
    });
  }
  async function refreshGit() {
    if (!p?.repo) return;
    setProject(
      await invoke<Project>("inspect", {
        path: p.path,
        name: "",
        action: "open",
      }),
    );
  }
  async function checkText() {
    if (!doc) return;
    let raw: string;
    try {
      raw = await disk<string>("read", doc.path);
    } catch (e) {
      external(true);
      throw e;
    }
    if (raw === doc.raw) {
      external(false);
      return;
    }
    if (dirty) {
      external(true);
      return;
    }
    edit({
      ...doc,
      raw,
      draft: normal(raw),
      revision: (doc.revision || 0) + 1,
    });
    external(false);
    tell("Updated from disk");
  }
  function refresh() {
    void run("Refreshing", async () => {
      await checkText();
      await browse(dir, false);
      await refreshGit();
    });
  }
  useEffect(() => {
    if (!p) return;
    let live = true;
    const focus = async () => {
      if (lock.current || dialog || page !== 0) return;
      try {
        const entries = await disk<Entry[]>("list", dir);
        if (live && !lock.current) list(entries);
        if (doc && live && !lock.current) {
          const raw = await disk<string>("read", doc.path);
          if (!live || lock.current) return;
          if (raw === doc.raw) external(false);
          else if (dirty) external(true);
          else {
            edit({
              ...doc,
              raw,
              draft: normal(raw),
              revision: (doc.revision || 0) + 1,
            });
            external(false);
            tell("Updated from disk");
          }
        }
      } catch (e) {
        if (live && !lock.current) {
          if (doc) external(true);
          warn(String(e));
        }
      }
    };
    window.addEventListener("focus", focus);
    return () => {
      live = false;
      window.removeEventListener("focus", focus);
    };
  }, [p, dir, dialog, page, doc]);
  async function openFile(path: string) {
    if (doc?.path === path) {
      go(0);
      return;
    }
    const previous = tabs.find((x) => x.path === path);
    if (previous) {
      edit(previous);
      go(0);
      return;
    }
    void run("Opening file", async () => {
      const raw = await disk<string>("read", path);
      edit({ path, raw, draft: normal(raw) });
      go(0);
    });
  }
  async function create() {
    if (dialog === "Keep a copy" && doc) {
      await run("Saving a copy", async () => {
        if (!name.trim() || /[\\/]/.test(name)) throw "Choose a file name.";
        const parent = doc.path.split("/").slice(0, -1).join("/");
        const path = join(parent, name);
        const raw = doc.raw.includes("\r\n")
          ? doc.draft.replaceAll("\n", "\r\n")
          : doc.draft;
        await disk("copy", path, raw);
        put((old) => [{ path, raw, draft: doc.draft }, ...old.slice(1)]);
        external(false);
        show("");
        await browse(parent);
        tell("Saved a separate copy");
        await refreshGit();
      });
      return;
    }
    if (!p && solo && dialog === "New folder") {
      void load("", "makeFolder");
      return;
    }
    if (dialog === "New project") {
      void load("", "new");
      return;
    }
    const file = dialog === "New file";

    void run("Creating " + (file ? "file" : "folder"), async () => {
      if (!name.trim() || /[\\/]/.test(name))
        throw "Enter a single file or folder name.";
      const path = join(dir, name);
      await disk(file ? "file" : "folder", path);
      show("");
      go(0);
      if (file) {
        edit({ path, raw: "", draft: "" });
        advance(2);
      }
      await browse(dir);
      await refreshGit();
    });
  }
  function save(execute = false) {
    if (!doc || (!dirty && !execute)) return;
    const runner = (
      {
        php: "web-lens",
        css: "web-lens",
        py: "python",
        java: "java",
        c: "native-c",
        cpp: "native-c",
        cc: "native-c",
        cs: "dotnet",
      } as Record<string, string>
    )[doc.path.split(".").pop()!.toLowerCase()];
    if (
      execute &&
      runner &&
      !activePlugins.some((x) => x.kind === "runner" && x.id === runner)
    ) {
      modal("Plugins");
      pluginScope(runner);
      tell("Install and enable " + runner + " to run this file.");
      return;
    }
    void run(dirty ? "Saving file" : "Running", async () => {
      if (dirty) {
        const raw = doc.raw.includes("\r\n")
          ? doc.draft.replaceAll("\n", "\r\n")
          : doc.draft;
        try {
          await disk("save", doc.path, raw, doc.raw);
          if (p)
            await rememberFile(p.path, doc.path, doc.raw).catch(() =>
              warn("Saved without a history entry."),
            );
          activity("Saved");
        } catch (e) {
          if (String(e).includes("changed on disk")) {
            external(true);
            return;
          }
          throw e;
        }
        external(false);
        edit({ ...doc, raw });
        tell("Saved " + base(doc.path));
        advance(3);
        await refreshGit();
      }
      if (execute) {
        if (!dirty && (await disk<string>("read", doc.path)) !== doc.raw) {
          external(true);
          warn("The file changed on disk. Review it before running.");
          return;
        }
        setBusy("Running");
        print("");
        if (/\.(php|html?|css)$/i.test(doc.path)) {
          if (
            /\.php$/i.test(doc.path) &&
            !window.confirm(
              "Run PHP in this trusted folder? Its files will be available on localhost until you stop the server.",
            )
          )
            return;
          let url: string;
          try {
            url = await invoke<string>("web_preview", { relative: doc.path });
          } catch (e) {
            if (
              /\.php$/i.test(doc.path) &&
              /Install PHP|PHP.*not found/i.test(String(e))
            ) {
              modal("PHP Tools");
              return;
            }
            throw e;
          }
          if (url.startsWith("http:")) serverUrl(url);
          tell("Opened in your browser");
          return;
        }
        const data = await invoke<string>("run_file", { relative: doc.path });
        activity(/Exit code|Stopped after/.test(data) ? "Error" : "Success");
        print(data || "Finished without output.");
      }
    });
  }
  useEffect(() => {
    if (
      !desk.auto ||
      !doc ||
      !dirty ||
      outside ||
      dialog ||
      busy ||
      !hub ||
      page !== 0
    )
      return;
    const id = setTimeout(() => save(), 1500);
    return () => clearTimeout(id);
  }, [doc, dirty, outside, desk.auto, dialog, busy, hub, page]);
  useEffect(() => {
    if (doc && p && !lock.current)
      void checkText().catch((e) => warn(String(e)));
  }, [doc?.path, p?.path]);
  function stopWeb() {
    void invoke("web_preview", { relative: "" })
      .then(() => serverUrl(""))
      .catch((e) => warn(String(e)));
  }
  useEffect(() => {
    dock(false);
    if (server) stopWeb();
  }, [p?.path]);
  async function home() {
    if (await allowed()) {
      setProject(undefined);
      edit(undefined);
      filter("");
      warn("");
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.target as Element)?.closest?.(".shellBox")) {
        if (e.ctrlKey && e.code === "Backquote") {
          e.preventDefault();
          if (solo) dock(false);
          else show("");
        }
        return;
      }
      if (document.querySelector(".menuList") && e.key === "Escape") return;
      if (setup) {
        if (e.key === "Escape" && setup === "edit") stage("");
        return;
      }
      if (
        e.key === "F5" ||
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r")
      ) {
        e.preventDefault();
        if (hub && !lock.current && p && !dialog) refresh();
        return;
      }
      if (lock.current || boot) return;
      if (!dialog && e.altKey && !e.ctrlKey && /^[1-8]$/.test(e.key)) {
        e.preventDefault();
        visit(destinations[Number(e.key) - 1][0]);
        return;
      }
      if (e.key === "Escape") {
        if (!dialog && focusMode) calm(false);
        show("");
        warn("");
        return;
      }
      if (dialog || !(e.ctrlKey || e.metaKey) || (!hub && e.key !== ","))
        return;
      if (p && e.code === "Backquote") {
        e.preventDefault();
        modal("Terminal");
        return;
      }
      if (e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        modal("Commands");
        return;
      }
      switch (e.key.toLowerCase()) {
        case "o":
          e.preventDefault();
          void load();
          break;
        case "n":
          e.preventDefault();
          modal(p ? "New file" : solo ? "New folder" : "New project");
          break;
        case "s":
          e.preventDefault();
          save();
          break;
        case ",":
          e.preventDefault();
          modal("Settings");
          break;
      }
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  const matches = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const entries = items?.filter(([n]) => matches(n)) || [];
  const rows =
    page === 1
      ? p?.changes.map(([, f]) => f)
      : page === 2
        ? p?.history
        : p?.branches;
  const noHits = !!rows?.length && !rows.some(matches);
  const clearFilter = (
    <button className="link" onClick={() => filter("")}>
      Clear filter
    </button>
  );
  const search = (
    <label className="search">
      <Search />
      <input
        value={query}
        aria-label="Filter"
        placeholder={
          p ? "Filter " + pages[page].toLowerCase() : "Find a project"
        }
        onChange={(e) => {
          filter(e.target.value);
          more(120);
        }}
      />
      {query && (
        <button
          data-tip="Clear filter"
          aria-label="Clear filter"
          onClick={() => filter("")}
        >
          <X />
        </button>
      )}
    </label>
  );
  const alert = error && (
    <div role="alert">
      {error}
      <button data-tip="Dismiss" aria-label="Dismiss" onClick={() => warn("")}>
        <X />
      </button>
    </div>
  );
  const toggle = () => {
    localStorage.theme = light ? "dark" : "light";
    theme(!light);
  };
  const quest = (
    <button className="quest" onClick={() => modal("First steps")}>
      <Star />
      First steps <b>{step}/3</b>
      <ChevronRight />
    </button>
  );
  return (
    <Face.Provider value={logo}>
      <WorkspaceTheme light={light} reduce={reduce}>
        <Tooltips />
        <header data-tauri-drag-region>
          {win && (
            <div className="traffic">
              <button
                data-tip="Close"
                aria-label="Close"
                onClick={() => win.close()}
              >
                <X />
              </button>
              <button
                data-tip="Minimize"
                aria-label="Minimize"
                onClick={() => minimize(win)}
              >
                <Minus />
              </button>
              <button
                data-tip="Maximize or restore"
                aria-label="Maximize or restore"
                onClick={() => zoom(win)}
              >
                <Maximize2 />
              </button>
              <button
                className={pinned ? "pinned" : ""}
                aria-pressed={pinned}
                aria-label="Always on top"
                data-tip={pinned ? "Unpin window" : "Always on top"}
                onClick={async () => {
                  try {
                    await win.setAlwaysOnTop(!pinned);
                    pin(!pinned);
                  } catch (e) {
                    warn(String(e));
                  }
                }}
              >
                <Pin />
              </button>
            </div>
          )}
          <button
            className="word"
            data-tip="My character"
            aria-label="My character"
            disabled={!!boot || !!busy || !!dialog || !!setup}
            onClick={() => modal("My character")}
          >
            <img src={logo} />
            <span>{character.name}</span>
          </button>
          <div className="caption" data-tauri-drag-region>
            {label}
          </div>
          <i data-tauri-drag-region />
          {!boot && (
            <MenuBar
              github={() =>
                void invoke("github").catch(() =>
                  warn("Visit github.com/Daronely/GUOI"),
                )
              }
              route={route}
              blocked={!!busy || !!dialog || !!setup}
              project={!!p}
              file={!!doc && page === 0}
              dirty={dirty && !outside && page === 0}
              runnable={
                !!doc &&
                page === 0 &&
                !outside &&
                /\.(py|c|cpp|cc|java|cs|php|html?|css)$/i.test(doc.path)
              }
              visit={visit}
              dialog={modal}
              lab={setLab}
              vm={(type) => setVM({ type, n: Date.now() })}
              load={(file) =>
                void load("", file ? "single" : hub ? "open" : "editorFolder")
              }
              save={save}
              refresh={refresh}
              focus={focusMode}
              quiet={() => calm(!quiet)}
              preview={() => {
                desk.divide(false);
                desk.view(!desk.preview);
              }}
              theme={toggle}
            />
          )}
          {!boot && (
            <button
              className="prefsButton"
              disabled={!!busy || !!dialog || !!setup}
              data-tip="Settings (Ctrl + ,)"
              aria-label="Settings (Ctrl + ,)"
              onClick={() => modal("Settings")}
            >
              <Settings />
            </button>
          )}
        </header>
        {boot ? (
          <div className="launch" role="status">
            <img src={logo} />
            <strong>{title.trim() || "GUOI"}</strong>
            <div className="launchStatus">
              <div>
                <span>{boot}</span>
                {pct != null && <b>{pct}%</b>}
              </div>
              <div
                className="launchTrack"
                role="progressbar"
                aria-label={boot}
                aria-valuenow={pct}
              >
                <i style={{ width: pct == null ? "34%" : pct + "%" }} />
              </div>
              {transfer && (
                <div className="launchSize">
                  <span>
                    {amount(transfer.bytes)}
                    {transfer.total > 0 && " / " + amount(transfer.total)}
                  </span>
                  <span>{amount(transfer.speed)}/s</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {!dialog && alert}
            {!dialog && !error && updateError && (
              <div role="alert">
                {updateError}
                <button
                  disabled={anyDirty || !!busy}
                  onClick={() => update(true)}
                >
                  Retry
                </button>
                <button onClick={() => invoke("releases")}>
                  Get installer
                </button>
                <button
                  data-tip="Dismiss update"
                  aria-label="Dismiss update"
                  onClick={() => reportUpdate("")}
                >
                  <X />
                </button>
              </div>
            )}
            <div className="body" inert={!!dialog || !!busy || !!setup}>
              {!(hub && focusMode) && (
                <Rails
                  route={route}
                  visit={visit}
                  tab={labTab}
                  select={setLab}
                />
              )}
              {route === "vm" && (
                <nav aria-label="Machine tools" className="studioRail">
                  <button
                    data-tip="New machine"
                    aria-label="New machine"
                    onClick={() => setVM({ type: "new", n: Date.now() })}
                  >
                    <Plus />
                  </button>
                  <button
                    data-tip="Check QEMU"
                    aria-label="Probe QEMU"
                    onClick={() => setVM({ type: "probe", n: Date.now() })}
                  >
                    <RefreshCw />
                  </button>
                  <button
                    data-tip="Tool setup"
                    aria-label="Machine setup"
                    onClick={() => modal("Tool setup")}
                  >
                    <Wrench />
                  </button>
                </nav>
              )}
              {hub && !focusMode && (
                <nav aria-label="Workspace tools" className="editorRail">
                  {hub && !solo && p && (
                    <button
                      data-tip="Memory Lane"
                      aria-label="Memory Lane"
                      onClick={() => modal("Memory Lane")}
                    >
                      <Flower2 />
                    </button>
                  )}
                  {hub && (
                    <button
                      aria-label="Commands"
                      data-tip="Commands (Ctrl + Shift + P)"
                      onClick={() => modal("Commands")}
                    >
                      <Command />
                    </button>
                  )}
                  {hub && p && (
                    <button
                      aria-label="Terminal"
                      data-tip="Terminal (Ctrl + `)"
                      onClick={() => modal("Terminal")}
                    >
                      <TerminalSquare />
                    </button>
                  )}
                  {solo ? (
                    <>
                      <button
                        aria-label="Open another folder"
                        data-tip="Open folder"
                        onClick={() => load()}
                      >
                        <FolderOpen />
                      </button>
                      <button
                        aria-label="Open file"
                        data-tip="Open file"
                        onClick={() => load("", "single")}
                      >
                        <FileCode2 />
                      </button>
                      {doc && (
                        <button
                          aria-label="Live preview"
                          aria-pressed={desk.preview}
                          data-tip="Live preview"
                          onClick={() => {
                            desk.divide(false);
                            desk.view(!desk.preview);
                          }}
                        >
                          <PanelsTopLeft />
                        </button>
                      )}
                      <button
                        aria-label="Editor plugins"
                        data-tip="Editor plugins"
                        onClick={() => {
                          pluginScope("Editor");
                          show("Plugins");
                        }}
                      >
                        <Puzzle />
                      </button>
                    </>
                  ) : hub ? (
                    <>
                      <button
                        data-tip="Project hub"
                        aria-label="Project hub"
                        className={!p ? "active" : ""}
                        onClick={home}
                      >
                        <House />
                      </button>
                      {p ? (
                        icons.map((Icon, n) => (
                          <button
                            data-tip={pages[n]}
                            aria-label={pages[n]}
                            key={n}
                            aria-current={page === n ? "page" : undefined}
                            className={page === n ? "active" : ""}
                            onClick={() => {
                              go(n);
                              filter("");
                              if (n === 0)
                                void run("Reading folder", () => browse(dir));
                              else void run("Reading Git", refreshGit);
                            }}
                          >
                            <Icon />
                          </button>
                        ))
                      ) : (
                        <>
                          <button
                            data-tip="Open folder"
                            aria-label="Open folder"
                            onClick={() => load()}
                          >
                            <FolderOpen />
                          </button>
                          <button
                            data-tip="Create project"
                            aria-label="Create project"
                            onClick={() => modal("New project")}
                          >
                            <FolderPlus />
                          </button>

                          <button
                            data-tip="Plugin library"
                            aria-label="Plugin library"
                            onClick={() => modal("Plugins")}
                          >
                            <Puzzle />
                          </button>
                        </>
                      )}
                    </>
                  ) : null}
                </nav>
              )}
              <Music
                active={route === "music"}
                bar={musicBar}
                open={() => visit("music")}
              />
              {route === "music" ? null : route === "notes" ? (
                <Notebook key={noteRequest} visit={visit} />
              ) : route === "widgets" ? (
                <Widgets
                  tray={toTray}
                  enable={() => {
                    localStorage.closeToTray = "yes";
                    setTray(true);
                    restoreWidgets();
                  }}
                  visit={visit}
                />
              ) : !hub ? (
                <div className="hubScroll">
                  {route === "vm" ? (
                    <Machines
                      action={vmAction}
                      tools={() => modal("Tool setup")}
                    />
                  ) : route === "labs" ? (
                    <Labs
                      tab={labTab}
                      chooseTab={setLab}
                      state={models}
                      chat={() => modal("My character")}
                    />
                  ) : (
                    <Home
                      name={character.name}
                      go={visit}
                      chat={() => modal("My character")}
                    />
                  )}
                </div>
              ) : solo && !p ? (
                <div className="hubScroll">
                  <EditorStart
                    shortcuts={() => modal("Shortcuts")}
                    notes={() => visit("notes")}
                    recent={recent.map((x) => x.path)}
                    reopen={load}
                    file={() => load("", "single")}
                    folder={() => modal("New folder")}
                    open={() => load()}
                    tools={() => modal("Tool setup")}
                    plugins={() => {
                      pluginScope("Editor");
                      show("Plugins");
                    }}
                  />
                </div>
              ) : !p ? (
                <div className="hubScroll">
                  <main>
                    <section className="hero">
                      <Scene />
                      <Garden />
                      <div className="intro">
                        <div className="eyebrow">
                          <span /> LOCAL WORKSPACE
                        </div>
                        <h1>Project Hub</h1>
                        <p>
                          Pick up where you left off or start something new.
                        </p>
                        <div className="buttons">
                          <button
                            className="primary"
                            data-tip="Open project (Ctrl + O)"
                            onClick={() => load()}
                          >
                            <FolderOpen />
                            Open project
                          </button>
                          <button
                            className="secondary"
                            data-tip="New project (Ctrl + N)"
                            onClick={() => modal("New project")}
                          >
                            <Plus />
                            New project
                          </button>
                        </div>
                      </div>
                    </section>
                    <div className="columns">
                      <section>
                        <h2>
                          <Clock3 />
                          Recent projects
                          <i />
                          {recent.length > 0 && search}
                        </h2>
                        {!recent.length ? (
                          <div className="empty">
                            <Folder />
                            <h3>No projects yet</h3>
                            <p>Folders you open will appear here.</p>
                            <button className="link" onClick={() => load()}>
                              Browse folders <ChevronRight />
                            </button>
                          </div>
                        ) : (
                          recent
                            .filter((r) => matches(r.path))
                            .map((r) => (
                              <div className="recent" key={r.path}>
                                <button onClick={() => load(r.path)}>
                                  <Folder />
                                  <div>
                                    <b>{base(r.path)}</b>
                                    <small>{r.path}</small>
                                  </div>
                                  <i />
                                  {r.branch && (
                                    <em>
                                      <GitBranch />
                                      {r.branch}
                                    </em>
                                  )}
                                  <small>
                                    {new Date(r.time).toLocaleDateString(
                                      "en-US",
                                      {
                                        month: "short",
                                        day: "numeric",
                                      },
                                    )}
                                  </small>
                                </button>
                                <button
                                  data-tip="Forget project"
                                  aria-label="Forget project"
                                  onClick={() =>
                                    saveRecent(
                                      recent.filter((x) => x.path !== r.path),
                                    )
                                  }
                                >
                                  <X />
                                </button>
                              </div>
                            ))
                        )}
                        {recent.length > 0 &&
                          !recent.some((r) => matches(r.path)) && (
                            <p>No matching projects.</p>
                          )}
                      </section>
                      <section>
                        <h2>
                          <Flag />
                          First steps
                          <i />
                          <small>{step} / 3</small>
                        </h2>
                        <div className="guide">
                          <div className="track">
                            <div style={{ width: (step / 3) * 100 + "%" }} />
                          </div>
                          {steps.map((s, n) => (
                            <button
                              key={s}
                              className={step === n ? "current" : ""}
                              onClick={() =>
                                n === 0 ? load() : modal("First steps")
                              }
                            >
                              <b>{step > n ? <Check /> : n + 1}</b>
                              {s}
                              <i />
                              {step === n && <ChevronRight />}
                            </button>
                          ))}
                          <div className="hint">
                            <img src={logo} />
                            {step === 3
                              ? "All three done. Plant a flower by the cabin."
                              : hints[step]}
                          </div>
                        </div>
                      </section>
                    </div>
                  </main>
                </div>
              ) : (
                <div className={"workspace" + (focusMode ? " quiet" : "")}>
                  <div className="explorer" hidden={page !== 0}>
                    <aside>
                      <div className="bar">
                        <b>Explorer</b>
                        <i />
                        <button
                          className="newFile"
                          data-tip="New file (Ctrl + N)"
                          aria-label="New file (Ctrl + N)"
                          onClick={() => modal("New file")}
                        >
                          <FilePlus2 /> New file
                        </button>
                        <button
                          data-tip="New folder"
                          aria-label="New folder"
                          onClick={() => modal("New folder")}
                        >
                          <FolderPlus />
                        </button>
                        <button
                          data-tip="Refresh"
                          aria-label="Refresh"
                          onClick={refresh}
                        >
                          <RefreshCw />
                        </button>
                      </div>
                      {search}
                      <div className="crumb">
                        {dir && (
                          <button
                            data-tip="Parent folder"
                            aria-label="Parent folder"
                            onClick={() =>
                              run("Reading folder", () =>
                                browse(dir.split("/").slice(0, -1).join("/")),
                              )
                            }
                          >
                            <ArrowUp />
                          </button>
                        )}
                        <code data-tip={dir || p.path}>
                          {dir || base(p.path)}
                        </code>
                      </div>
                      <div className="tree">
                        {entries.slice(0, limit).map(([n, d]) => (
                          <button
                            key={n}
                            data-tip={n}
                            aria-label={n}
                            className={
                              doc?.path === join(dir, n) ? "active" : ""
                            }
                            onClick={() =>
                              d
                                ? run("Reading folder", () =>
                                    browse(join(dir, n)),
                                  )
                                : openFile(join(dir, n))
                            }
                          >
                            {d ? <Folder /> : <FileCode2 />}
                            <span>{n}</span>
                            {d && <ChevronRight />}
                          </button>
                        ))}
                        {entries.length > limit && (
                          <button onClick={() => more(limit + 120)}>
                            Show more
                          </button>
                        )}
                        {items && !items.length && (
                          <div className="blank">
                            This folder is empty.
                            <button
                              className="newFile"
                              onClick={() => modal("New file")}
                            >
                              <Plus />
                              New file
                            </button>
                          </div>
                        )}
                        {!!items?.length && !entries.length && (
                          <p>No matches in this folder.</p>
                        )}
                      </div>
                      {!p.repo && !solo && (
                        <button
                          className="link"
                          onClick={() => load(p.path, "init")}
                        >
                          <GitBranch />
                          Initialize Git
                        </button>
                      )}
                    </aside>
                    <section className="editor">
                      {doc ? (
                        <>
                          {tabs.length > 1 && !focusMode && (
                            <div className="tabrow" ref={tabRow}>
                              {tabs.map((x) => (
                                <button
                                  key={x.path}
                                  data-tip={x.path}
                                  aria-pressed={x === doc}
                                  onClick={() => edit(x)}
                                >
                                  <span dir="auto">{base(x.path)}</span>
                                  {changed(x) && (
                                    <b aria-label="Unsaved changes">•</b>
                                  )}
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="bar">
                            <FileCode2 />
                            <code>{doc.path}</code>
                            {dirty && (
                              <span
                                className="dot"
                                data-tip="Unsaved changes"
                                aria-label="Unsaved changes"
                              />
                            )}
                            <i />
                            {/\.(py|c|cpp|cc|java|cs|php|html?|css)$/i.test(
                              doc.path,
                            ) && (
                              <button
                                aria-label="Run file"
                                className="runFile"
                                data-tip={dirty ? "Save and run" : "Run file"}
                                disabled={outside || !!busy}
                                onClick={() => save(true)}
                              >
                                <Play />
                                Run
                              </button>
                            )}
                            <button
                              className="quietButton"
                              aria-pressed={focusMode}
                              data-tip={
                                focusMode
                                  ? "Show workspace"
                                  : "Hide panels and write"
                              }
                              onClick={() => calm(!quiet)}
                            >
                              <Leaf />
                              {focusMode ? "Leave quiet mode" : "Quiet mode"}
                            </button>
                            <button
                              className="primary"
                              data-tip="Save (Ctrl + S)"
                              disabled={!dirty}
                              onClick={() => save()}
                            >
                              <Save />
                              Save
                            </button>
                            <button
                              data-tip="Close file"
                              aria-label="Close file"
                              onClick={async () => {
                                if (
                                  !dirty ||
                                  confirm(
                                    "Discard unsaved edits to " +
                                      doc.path +
                                      "?",
                                  )
                                )
                                  put(tabs.slice(1));
                              }}
                            >
                              <X />
                            </button>
                          </div>
                          {outside && (
                            <div className="conflict" role="alert">
                              This file changed outside Project Hub. Your edits
                              are still here.
                              <button onClick={() => modal("Merge edits")}>
                                Merge
                              </button>
                              <button onClick={() => modal("Keep a copy")}>
                                Keep a copy
                              </button>
                              <button
                                onClick={async () => {
                                  if (
                                    !dirty ||
                                    confirm(
                                      "Discard this draft and load the file from disk?",
                                    )
                                  )
                                    void run("Reloading", async () => {
                                      const raw = await disk<string>(
                                        "read",
                                        doc.path,
                                      );
                                      edit({
                                        ...doc,
                                        raw,
                                        draft: normal(raw),
                                        revision: (doc.revision || 0) + 1,
                                      });
                                      external(false);
                                    });
                                }}
                              >
                                Reload disk version
                              </button>
                            </div>
                          )}
                          <div className="panes">
                            <Suspense fallback={<p>Loading editor…</p>}>
                              <Editor
                                plugins={activePlugins}
                                quiet={focusMode}
                                key={JSON.stringify([doc.path, doc.revision])}
                                path={doc.path}
                                value={doc.draft}
                                light={light}
                                locked={!!busy}
                                change={(draft) =>
                                  edit((prev) => prev && { ...prev, draft })
                                }
                              />
                              {desk.split && tabs[1] && (
                                <Editor
                                  path={tabs[1].path}
                                  key={"side:" + tabs[1].path}
                                  plugins={activePlugins}
                                  quiet={focusMode}
                                  value={tabs[1].draft}
                                  light={light}
                                  locked={!!busy}
                                  change={(draft) =>
                                    put((old) =>
                                      old.map((x, i) =>
                                        i === 1 ? { ...x, draft } : x,
                                      ),
                                    )
                                  }
                                />
                              )}
                              {desk.preview && <Preview file={doc} />}
                            </Suspense>
                          </div>
                          {output && (
                            <div className="output">
                              <button
                                aria-label="Close output"
                                onClick={() => print("")}
                              >
                                <X />
                              </button>
                              <b>Output</b>
                              <pre dir="auto">{output}</pre>
                            </div>
                          )}
                          {focusMode && (
                            <div className="horizon">
                              <Scene />
                              <Garden key={p.path} plot={"plot:" + p.path} />
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="welcome">
                          <div className="vista">
                            <Scene />
                          </div>
                          <h2>
                            {items?.length
                              ? "Pick a file to edit"
                              : "Start with a file"}
                          </h2>
                          <p>
                            {items?.length
                              ? "Choose a file on the left, or make a new one."
                              : "Give this folder its first page. Try a note called hello.md."}
                          </p>
                          <div className="buttons">
                            <button
                              className="primary"
                              onClick={() => modal("New file")}
                            >
                              <FilePlus2 />
                              New file
                            </button>
                            <button onClick={() => modal("New folder")}>
                              <FolderPlus />
                              New folder
                            </button>
                          </div>
                        </div>
                      )}
                      {solo && docked && (
                        <div className="docked">
                          <Shell />
                        </div>
                      )}
                    </section>
                  </div>
                  {page > 0 && (
                    <Repository
                      p={p}
                      page={page}
                      title={pages[page]}
                      matches={matches}
                      search={search}
                      noHits={noHits}
                      clearFilter={clearFilter}
                      refresh={refresh}
                      tools={() => modal("Git")}
                      init={() => load(p.path, "init")}
                      inspect={(status, file) => {
                        if (status === "??") {
                          if (file.endsWith("/"))
                            void run("Reading folder", async () => {
                              await browse(file.slice(0, -1));
                              go(0);
                            });
                          else void openFile(file);
                          return;
                        }
                        void run("Reading changes", async () => {
                          setPatch(
                            await invoke("patch", { path: p.path, file }),
                          );
                          modal("Diff");
                        });
                      }}
                    />
                  )}
                </div>
              )}
            </div>
            <Walkers key={route} reduce={reduce} pets={activePlugins} />
            {extras &&
              !dialog &&
              !busy &&
              !setup &&
              !installing &&
              !models.busy && (
                <aside className="extras" role="status">
                  Updates available ·{" "}
                  {[
                    ...extras.plugins.map((p) => p.name),
                    ...extras.weights.map(
                      (id) =>
                        (
                          ({
                            gooya: "Gooya",
                            speak: "Amir",
                            chat: "Qwen",
                          }) as Record<string, string>
                        )[id],
                    ),
                  ].join(", ")}
                  <button onClick={() => applyExtras(extras)}>Update</button>
                  <button onClick={() => offerExtras(undefined)}>Later</button>
                </aside>
              )}
            <footer>
              {hub && !solo && p?.branch ? (
                <>
                  <GitBranch />
                  <bdi className="branchStatus" data-tip={p.branch}>
                    {p.branch} {p.tracking && " ↑ " + p.tracking}
                  </bdi>
                </>
              ) : (
                <>
                  <span />
                  Local workspace
                </>
              )}
              <div
                ref={setMusicBar}
                className="miniPlayer"
                inert={!!busy || !!dialog || !!setup}
              />
              <div className="statusActions">
                <button
                  aria-label="Tool setup"
                  data-tip="Tool setup"
                  disabled={!!busy || !!dialog || !!setup}
                  onClick={() => modal("Tool setup")}
                >
                  <Wrench />
                </button>
                <button
                  aria-label="GitHub"
                  data-tip="GitHub"
                  onClick={() =>
                    void invoke("github").catch(() =>
                      warn("Visit github.com/Daronely/GUOI"),
                    )
                  }
                >
                  <ExternalLink />
                </button>
                <button
                  data-tip="First steps"
                  aria-label="First steps"
                  disabled={!!busy || !!dialog || !!setup}
                  onClick={() => modal("First steps")}
                >
                  <BookOpen />
                </button>
                <button
                  data-tip="Switch theme"
                  aria-label="Switch theme"
                  disabled={!!dialog || !!setup}
                  onClick={toggle}
                >
                  {light ? <Moon /> : <Sun />}
                </button>
              </div>
              {hub && doc && (
                <small>
                  {base(doc.path).includes(".")
                    ? doc.path.split(".").pop()?.slice(0, 12).toUpperCase()
                    : "Text"}{" "}
                  · UTF-8 ·{" "}
                  {outside ? "Check file" : dirty ? "Unsaved" : "Saved"}
                </small>
              )}
              <i />
              {busy.startsWith("Downloading and verifying") && (
                <InstallStrip
                  task="GUOI"
                  data={{
                    stage: "Downloading",
                    file: "Update",
                    done: pct || 0,
                    total: pct == null ? 0 : 100,
                  }}
                />
              )}
              {(models.busy.startsWith("install") || installing) && (
                <InstallStrip
                  task={
                    models.busy.startsWith("install") ? models.busy : installing
                  }
                  data={
                    models.busy.startsWith("install") ||
                    (models.transfer &&
                      models.transfer.at >= installStart &&
                      installing)
                      ? models.transfer
                      : undefined
                  }
                />
              )}
              <div
                role="status"
                className={
                  "noticeText " +
                  (result.text ? (result.error ? "failed" : "ok") : "")
                }
                title={result.text}
              >
                {result.text || notice}
              </div>
              {server && (
                <button className="webStop" data-tip={server} onClick={stopWeb}>
                  <Square />
                  Stop PHP
                </button>
              )}
              {hub && !solo && p && !focusMode && quest}
              <button
                data-tip="Shortcuts"
                aria-label="Shortcuts"
                onClick={() => modal("Shortcuts")}
              >
                <Keyboard />
              </button>
              v1.75.71
            </footer>
            {busy && (
              <div className="loading" role="status">
                {busy}…
              </div>
            )}
            {p && (
              <World
                root={p.path}
                open={dialog === "Memory Lane"}
                show={() => modal(dialog ? "" : "Memory Lane")}
              />
            )}
            {dialog && dialog !== "Memory Lane" && (
              <div className="shade">
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-label={dialog}
                  className={
                    [
                      "Commands",
                      "Git",
                      "Merge edits",
                      "Diff",
                      "Tool setup",
                      "Terminal",
                    ].includes(dialog)
                      ? "wide"
                      : ["My character", "Plugins", "First steps"].includes(
                            dialog,
                          )
                        ? "room"
                        : ""
                  }
                >
                  <h2>
                    {dialog}
                    <i />
                    <button
                      data-tip="Close dialog"
                      aria-label="Close dialog"
                      onClick={() => show("")}
                    >
                      <X />
                    </button>
                  </h2>
                  {alert}
                  {dialog === "Tool setup" ? (
                    <ToolSetup
                      php={phpSetup}
                      status={installStatus}
                      plugins={() => {
                        pluginScope("web-lens");
                        show("Plugins");
                      }}
                    />
                  ) : ["Commands", "Git", "Merge edits", "Terminal"].includes(
                      dialog,
                    ) ? (
                    <Palette
                      initial={dialog}
                      openTerminal={
                        solo
                          ? () => {
                              show("");
                              calm(false);
                              dock(true);
                              requestAnimationFrame(() => {
                                document
                                  .querySelector<HTMLTextAreaElement>(
                                    ".docked .xterm textarea",
                                  )
                                  ?.focus();
                              });
                            }
                          : undefined
                      }
                      root={p?.path || ""}
                      desk={desk}
                      close={show}
                      refresh={refresh}
                      load={load}
                      openFile={openFile}
                      dirty={anyDirty}
                      changes={p?.changes || []}
                      python={activePlugins.some(
                        (x) => x.id === "python" && x.kind === "runner",
                      )}
                      event={activity}
                    />
                  ) : dialog === "My character" ? (
                    <Chat
                      state={chat}
                      name={character.name}
                      ready={!!models.ready.chat}
                      edit={() => {
                        show("");
                        stage("edit");
                      }}
                      labs={() => visit("labs")}
                      project={hub ? p?.path || "" : ""}
                      apply={async (items) => {
                        if (!p || !hub || lock.current)
                          throw Error("Open a project first.");
                        lock.current = true;
                        try {
                          for (const item of items)
                            await disk(
                              item.folder ? "folder" : "copy",
                              item.folder || item.file!,
                              item.text,
                            );
                        } finally {
                          lock.current = false;
                          await browse(dir);
                          await refreshGit();
                        }
                      }}
                    />
                  ) : dialog === "Plugins" ? (
                    <Plugins
                      feedback={feedback}
                      status={installStatus}
                      tools={() => modal("PHP Tools")}
                      target={pluginPage}
                      editor={pluginPage === "Editor"}
                      pets={pets}
                      change={setPets}
                    />
                  ) : dialog === "Settings" ? (
                    <Preferences
                      logo={logo}
                      show={show}
                      stage={stage}
                      title={title}
                      rename={rename}
                      light={light}
                      toggle={toggle}
                      reduce={reduce}
                      motion={motion}
                      native={native}
                      startup={startup}
                      setStartup={setStartup}
                      warn={warn}
                      toTray={toTray}
                      setTray={setTray}
                      anyDirty={anyDirty}
                      update={update}
                    />
                  ) : dialog === "Shortcuts" ? (
                    [
                      "Alt + 1–8    Home, Hub, Editor, Labs, VM, Notes, Widgets, Music",
                      "Ctrl + O     Open project",
                      "Ctrl + N     New file or project",
                      "Ctrl + S     Save file",
                      "Ctrl + F     Find in editor",
                      "Ctrl + Shift + P     Commands in Project Hub",
                      "Ctrl + Z     Undo",
                      "Ctrl + ,     Settings",
                      "Esc          Close dialog",
                    ].map((s) => <pre key={s}>{s}</pre>)
                  ) : dialog === "Diff" ? (
                    <Patch text={patch} />
                  ) : dialog === "First steps" ? (
                    <Guide
                      steps={steps}
                      hints={hints}
                      step={step}
                      show={show}
                      stage={stage}
                      label={
                        !p
                          ? "Open project"
                          : doc
                            ? "Back to editor"
                            : "New file"
                      }
                      resume={() => {
                        show("");
                        move("hub");
                        if (!p) void load();
                        else if (!doc) modal("New file");
                        else go(0);
                      }}
                    />
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        create();
                      }}
                    >
                      <label>
                        {dialog === "Keep a copy" ? "Copy" : dialog.slice(4)}{" "}
                        name
                        <input
                          autoFocus
                          placeholder={
                            dialog === "New file"
                              ? "hello.md"
                              : dialog === "New folder"
                                ? "src"
                                : "my-project"
                          }
                          value={name}
                          onChange={(e) => input(e.target.value)}
                        />
                      </label>
                      <p>
                        {!p && solo && dialog === "New folder"
                          ? "Choose a parent folder next."
                          : dialog === "New project"
                            ? "Choose a parent folder next. A new Git repository will be created inside it."
                            : "In " +
                              join(
                                p?.path || "",
                                dialog === "Keep a copy"
                                  ? doc?.path
                                      .split("/")
                                      .slice(0, -1)
                                      .join("/") || ""
                                  : dir,
                              )}
                      </p>
                      <button
                        className="primary"
                        disabled={!name.trim() || !!busy}
                      >
                        {dialog === "New project"
                          ? "Choose location"
                          : dialog === "Keep a copy"
                            ? "Save copy"
                            : "Create"}
                      </button>
                    </form>
                  )}
                </section>
              </div>
            )}
          </>
        )}
        {!boot && setup && (
          <Welcome
            mode={setup}
            initial={character}
            finish={(a) => {
              if (a) {
                localStorage.character = JSON.stringify(a);
                if (native)
                  void invoke("character_file", {
                    value: localStorage.character,
                  }).catch(() => warn("Could not back up this character."));
                customize(a);
              }
              stage("");
            }}
          />
        )}
        <ContextMenu />
      </WorkspaceTheme>
    </Face.Provider>
  );
}
async function bootCharacter() {
  if (native) {
    try {
      const data = await invoke<string | null>("character_file", {
        value: null,
      });
      if (data && !localStorage.character) {
        JSON.parse(data);
        localStorage.character = data;
      }
      if (localStorage.character && !data)
        await invoke("character_file", { value: JSON.stringify(saved()) });
    } catch {
      console.warn("Could not restore the character backup.");
    }
  }
  createRoot(document.getElementById("root")!).render(<App />);
}
const noteId = win?.label?.startsWith("note-")
  ? win.label.slice(5)
  : new URLSearchParams(location.search).get("note");
if (noteId && /^[0-9a-f-]{36}$/.test(noteId))
  createRoot(document.getElementById("root")!).render(<Widget id={noteId} />);
else void bootCharacter();
