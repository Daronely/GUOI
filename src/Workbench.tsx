import { QuickNote } from "./Notebook";
import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import {
  Keyboard,
  NotebookPen,
  FolderOpen,
  FolderPlus,
  SquareCode,
  Clock3,
  Puzzle,
  Wrench,
  TerminalSquare,
  Download,
  RefreshCw,
  Monitor,
  CodeXml,
  Check,
  LoaderCircle,
  FileCode2,
  Blocks,
  Braces,
  Coffee,
  GitBranch,
  Box,
} from "lucide-react";
import "@xterm/xterm/css/xterm.css";

export function CodeMark() {
  return <SquareCode />;
}
export function EditorStart({
  shortcuts,
  notes,
  open,
  file,
  folder,
  recent,
  reopen,
  tools,
  plugins,
}: {
  shortcuts: () => void;
  notes: () => void;
  file: () => void;
  folder: () => void;
  recent: string[];
  reopen: (x: string) => void;
  open: () => void;
  tools: () => void;
  plugins: () => void;
}) {
  return (
    <main className="codeStart">
      <section className="deskIntro">
        <svg
          className="codeArt"
          viewBox="0 0 224 132"
          fill="none"
          aria-hidden="true"
        >
          <path d="M26 112H210" stroke="currentColor" opacity=".3" />
          <g stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M76 99V110M115 99V110M62 110H129" />
            <rect x="34" y="23" width="125" height="76" rx="8" fill="#211e39" />
            <path d="M34 39H159M50 30h2m5 0h2m5 0h2" />
            <defs>
              <clipPath id="lines">
                <rect x="37" y="42" width="119" height="52" />
              </clipPath>
            </defs>
            <g clipPath="url(#lines)">
              <g className="codeDrift">
                {[0, 52].map((y) => (
                  <g
                    key={y}
                    transform={"translate(0 " + y + ")"}
                    strokeLinecap="round"
                  >
                    <path
                      stroke="#72e6be"
                      d="M48 52h26m-16 11h35m-35 11h19m-29 11h15"
                    />
                    <path stroke="#fcbb8e" d="M80 52h16M84 74h28M69 85h17" />
                    <path stroke="#9383fa" d="M102 52h27m-29 11h18" />
                  </g>
                ))}
              </g>
            </g>
            <g className="deskKitten">
              <path
                d="M157 111v-11c-8-3-10-10-10-17V64l13 7h15l14-7v19c0 8-2 12-9 17v11z"
                fill="#9482e1"
              />
              <path d="M156 85q2 3 5 0m14 0q2 3 5 0m-14 5h4" stroke="#211e39" />
              <g className="kittenEyes" fill="#211e39" stroke="none">
                <ellipse cx="158" cy="84" rx="2.6" ry="4" />
                <ellipse cx="178" cy="84" rx="2.6" ry="4" />
              </g>
              <path d="M180 110c25 0 24-19 18-21m-32 21v-6m6 6v-6" />
            </g>
            <path className="snore" d="M197 62h7l-7 7h7m1-20h9l-9 9h9" />
            <path d="M183 20v16m-8-8h16M16 53v12m-6-6h12M124 6v9m-4-4h8" />
          </g>
        </svg>
        <div className="codeIntro">
          <CodeMark />
          <div>
            <small>GUOI / WORKSPACE</small>
            <h1>Editor</h1>
          </div>
        </div>
        <p>Choose a folder for your files, tabs and terminal.</p>
        <div className="deskActions">
          <button className="primary" onClick={open}>
            <FolderOpen />
            Open folder <kbd>Ctrl O</kbd>
          </button>
          <button onClick={file}>
            <FileCode2 />
            Open file
          </button>
          <button onClick={folder}>
            <FolderPlus />
            New folder
          </button>
        </div>
      </section>
      <div className="deskLower">
        <section>
          <h2>
            <Clock3 />
            Recent folders
          </h2>
          {recent.length === 0 ? (
            <p>Open a file or folder to start your first session.</p>
          ) : (
            recent.map((x) => (
              <button
                className="recentDesk"
                key={x}
                title={x}
                onClick={() => reopen(x)}
              >
                <FolderOpen />
                <bdi>{x.split(/[\\/]/).filter(Boolean).pop()}</bdi>
                <small>{x}</small>
              </button>
            ))
          )}
        </section>
        <div className="codeCards">
          <button onClick={plugins}>
            <Puzzle />
            <strong>Editor plugins</strong>
            <small>PHP & CSS with Web Lens · Prism · runners</small>
          </button>
          <button onClick={tools}>
            <Wrench />
            <strong>Tool setup</strong>
            <small>Python, PHP and language servers</small>
          </button>
        </div>
      </div>
      <QuickNote open={notes} />
      <div className="codeHints">
        <button onClick={shortcuts}>
          <Keyboard />
          Keyboard shortcuts
        </button>
        <button onClick={notes}>
          <NotebookPen />
          Notes <kbd>Alt 6</kbd>
        </button>
        <button onClick={open}>
          <TerminalSquare />
          Open a workspace <kbd>Ctrl O</kbd>
        </button>
      </div>
    </main>
  );
}
const kits = [
  [
    "python",
    "Private Python",
    "Python 3.12 for Run · independent of system Python",
    Box,
  ],
  [
    "jedi",
    "Python completion",
    "Jedi suggestions in .py files · Ctrl + Space",
    Braces,
  ],
  [
    "web",
    "Web completion",
    "HTML, CSS, JS, TS and JSON · includes Node if needed",
    CodeXml,
  ],
  ["php", "PHP", "PHP 8.4 server · Run .php with Web Lens", FileCode2],
  ["qemu", "QEMU", "Boot x86-64 guests in VM with your own ISO", Monitor],
  ["dotnet", ".NET 10 SDK", "Run a .cs file with the C# plugin", Blocks],
  ["node", "Node.js", "Node LTS and npm for web completion", TerminalSquare],
  ["java", "Java", "Run .java files with Java and Temurin 21", Coffee],
  ["native", "C and C++", "GCC and G++ for the C and C++ plugin", CodeXml],
  ["git", "Git", "Project history, commits and sync in Project Hub", GitBranch],
] as const;
const setup = (name: string, op: string) =>
  invoke<string>("utility", { kind: "setup", args: { name, op } });
export function ToolSetup({
  php = false,
  status,
  plugins,
}: {
  status: (v: string) => void;
  plugins: () => void;
  php?: boolean;
}) {
  const [pending, set] = useState(""),
    [results, show] = useState<Record<string, { ok: boolean; msg: string }>>(
      {},
    );
  async function run(name: string, op: string) {
    if (pending) return;
    set(name);
    if (op === "install")
      status(kits.find((row) => row[0] === name)?.[1] || name);
    try {
      const msg = await setup(name, op);
      show((r) => ({ ...r, [name]: { ok: true, msg } }));
    } catch (e) {
      show((r) => ({ ...r, [name]: { ok: false, msg: String(e) } }));
    } finally {
      if (op === "install") status("");
      set("");
    }
  }
  return (
    <div className="kit">
      <p>
        First use prepares GUOI’s private Python. Install uses WinGet, PyPI or
        npm. Windows may request administrator approval. Review the package
        licenses before installing.{" "}
        <button className="guideLink" disabled={!!pending} onClick={plugins}>
          PHP &amp; CSS → Web Lens
        </button>
      </p>
      {php && (
        <div className="phpIntro">
          <strong>PHP Tools</strong> Install PHP here and enable Web Lens in
          Plugins. Then open a .php file and choose Run file to start localhost.
          Stop PHP ends the server.
        </div>
      )}
      {(php ? kits.filter(([id]) => id === "php") : kits).map(
        ([id, label, hint, Icon]) => (
          <div className="kitRow" key={id}>
            <Icon />
            <div>
              <strong>{label}</strong>
              <small>{hint}</small>
              {pending === id ? (
                <small role="status">Preparing tools…</small>
              ) : (
                results[id] && (
                  <small
                    role="status"
                    className={results[id].ok ? "good" : "bad"}
                  >
                    {results[id].msg}
                  </small>
                )
              )}
            </div>
            <button
              disabled={!!pending}
              aria-label={"Check " + label}
              data-tip={"Check " + label}
              onClick={() => run(id, "check")}
            >
              <RefreshCw />
            </button>
            <button
              disabled={!!pending || results[id]?.ok}
              aria-label={"Install " + label}
              onClick={() => run(id, "install")}
            >
              {pending === id ? (
                <LoaderCircle className="spin" />
              ) : results[id]?.ok ? (
                <Check />
              ) : (
                <Download />
              )}
              {results[id]?.ok ? "Ready" : "Install"}
            </button>
          </div>
        ),
      )}
    </div>
  );
}
export function Shell() {
  const host = useRef<HTMLDivElement>(null);
  const [count, restart] = useState(0),
    [note, say] = useState("");
  useEffect(() => {
    let closed = false;
    const id = crypto.randomUUID();
    const send = (op: string, data = "", rows = 24, cols = 80) =>
      invoke("terminal", { op, id, data, rows, cols });
    const release: (() => void)[] = [];
    say("Starting terminal…");
    async function launch() {
      const [{ Terminal }, { FitAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      if (closed) return;
      const term = new Terminal({
        cursorBlink: true,
        fontSize: 13,
        fontFamily: '"JetBrains Mono Variable",monospace',
        theme: {
          background: "#111121",
          foreground: "#eeeafa",
          cursor: "#79f8ca",
        },
        scrollback: 3000,
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(host.current!);
      fit.fit();
      release.push(() => term.dispose());
      const off = await listen<{ id: string; data?: number[]; end?: boolean }>(
        "terminal-data",
        ({ payload }) => {
          if (closed || payload.id !== id) return;
          if (payload.end) say("Session ended");
          else if (payload.data) term.write(new Uint8Array(payload.data));
        },
      );
      if (closed) {
        off();
        return;
      }
      release.push(off);
      say("");
      await send("start", "", term.rows, term.cols);
      if (closed) {
        await send("stop");
        return;
      }
      release.push(() => void send("stop").catch(() => {}));
      const observer = new ResizeObserver(() => fit.fit());
      observer.observe(host.current!);
      release.push(() => observer.disconnect());
      let chain = Promise.resolve<unknown>(null);
      term.onData((data) => {
        chain = chain
          .then(() => send("input", data))
          .catch((e) => say(String(e)));
      });
      term.onResize(
        ({ rows, cols }) =>
          void send("resize", "", rows, cols).catch((e) => say(String(e))),
      );
      term.focus();
    }
    void launch().catch((e) => {
      if (!closed) say(String(e));
    });
    return () => {
      closed = true;
      release.reverse().forEach((fn) => fn());
    };
  }, [count]);
  return (
    <div className="shellBox">
      <div className="shellInfo">
        <TerminalSquare />
        Interactive · closing ends this session
        <i />
        <button onClick={() => restart(count + 1)}>
          <RefreshCw />
          Restart
        </button>
      </div>
      <div className="shellView" ref={host} />
      {note && <small role="status">{note}</small>}
    </div>
  );
}
