import { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { launch } from "./launch.ts";
import {
  FolderOpen,
  FolderPlus,
  CloudDownload,
  Settings,
  History,
  GitBranch,
  Files,
  House,
  RefreshCw,
  Folder,
  File,
  Sun,
  Moon,
  ArrowLeft,
  Search,
  Activity,
  GitCommitHorizontal,
  Tags,
  Users,
  Cloud,
  GitCompare,
  X,
  HardDrive,
  Clock3,
} from "lucide-react";
import "@fontsource-variable/vazirmatn";
import "./style.css";
import logo from "../assets/brand/dark.svg";
import lightLogo from "../assets/brand/light.svg";
type Entry = [string, boolean];
type Project = {
  path: string;
  repo: boolean;
  branch: string;
  changes: [string, string][];
  branches: string[];
  history: string[];
  entries: Entry[];
  tracking: string;
};
type Recent = { path: string; branch: string; time: number };
const routes = [
  "نمای کلی",
  "فایل‌ها",
  "تاریخچه",
  "شاخه‌ها",
  "مقایسه",
  "نسخه‌ها",
  "ریموت‌ها",
  "همکاری",
  "تنظیمات پروژه",
];
const icons = [
  Activity,
  Files,
  History,
  GitBranch,
  GitCompare,
  Tags,
  Cloud,
  Users,
  Settings,
];
const base = (path: string) => path.split(/[\\/]/).pop() || path;
const later = "در دست ساخت";
function Orb() {
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox="0 0 960 240" width="100%" height="100%">
        {Array.from({ length: 145 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 383) % 960}
            cy={(i * i * 73) % 239}
            r={i % 8 === 0 ? 1.6 : 0.8}
            fill="currentColor"
            opacity={0.1 + (i % 6) * 0.1}
          />
        ))}
        {[-1, 1].map((n) => (
          <g
            key={n}
            transform={"translate(480 120) scale(" + n + " " + n + ")"}
            fill="none"
            stroke="currentColor"
          >
            <path
              opacity=".36"
              d="M0 0H142q24 0 48 -24l22 -22q20 -20 48 -20h220M142 0h338"
            />
            <path
              opacity=".19"
              d="M88 0q28 0 48 20l22 22q20 20 48 20h274M260 -66q24 0 46 -22l28 -28"
            />
            {[
              [142, 0],
              [259, -66],
              [217, 62],
              [353, 0],
            ].map(([x, y]) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r={x === 142 ? 5 : 3}
                fill="var(--bg)"
              />
            ))}
          </g>
        ))}
      </svg>
      <div className="planet">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
function App() {
  const [light, theme] = state(localStorage.theme === "light"),
    [reduce, motion] = state(localStorage.motion === "off");
  const [loading, status] = state("راه‌اندازی گوی"),
    [percent, progress] = state<number>(),
    [error, warn] = state(""),
    [p, set] = state<Project>(),
    [page, go] = state(0),
    [dialog, show] = state(""),
    [name, rename] = state(""),
    [q, search] = state(""),
    [patch, diff] = state(""),
    [recent, remember] = state<Recent[]>(
      JSON.parse(localStorage.recent || "[]"),
    );
  const [dir, cd] = state(""),
    [items, list] = state<Entry[]>([]);
  function navigate(i: number) {
    go(i);
    search("");
    diff("");
    cd("");
    list(p?.entries || []);
  }
  function save(r: Recent[]) {
    remember(r);
    localStorage.recent = JSON.stringify(r);
  }
  async function start() {
    warn("");
    progress(undefined);
    if (isTauri())
      warn(
        await launch(
          check,
          (m, n) => {
            status(m);
            progress(n);
          },
          relaunch,
        ),
      );
    status("");
  }
  useEffect(() => {
    void start();
  }, []);
  async function load(path = "", action = "open") {
    warn("");
    try {
      if (!isTauri()) throw "برای انتخاب پوشه نسخهٔ دسکتاپ را اجرا کنید.";
      const folder =
        path ||
        (await open({
          directory: true,
          title: action === "new" ? "پوشهٔ والد را انتخاب کنید" : "انتخاب پروژه",
        }));
      if (!folder) return;
      status("در حال بررسی Git و خواندن فایل‌ها");
      progress(undefined);
      const project = await invoke<Project>("inspect", {
        path: folder,
        action,
        name,
      });
      set(project);
      navigate(0);
      list(project.entries);
      rename("");
      show("");
      save(
        [
          { path: project.path, branch: project.branch, time: Date.now() },
          ...recent.filter((r) => r.path !== project.path),
        ].slice(0, 8),
      );
    } catch (e) {
      warn(String(e));
    } finally {
      status("");
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        show("");
        diff("");
      }
      if (loading || dialog || !e.ctrlKey) return;
      if (e.key === "o") {
        e.preventDefault();
        void load();
      }
      if (e.key === "n") {
        e.preventDefault();
        show("پروژهٔ جدید");
      }
      if (e.key === ",") {
        e.preventDefault();
        show("تنظیمات");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [loading, dialog, p, recent]);
  async function folder(next: string) {
    try {
      list(await invoke<Entry[]>("browse", { path: p!.path + next }));
      cd(next);
      search("");
    } catch (e) {
      warn(String(e));
    }
  }
  const match = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  const actions = [
    {
      title: "باز کردن پروژه",
      sub: "انتخاب پوشه از دستگاه",
      icon: FolderOpen,
      click: () => load(),
      key: "Ctrl + O",
    },
    {
      title: "ساخت پروژه",
      sub: "ایجاد یک مخزن Git جدید",
      icon: FolderPlus,
      click: () => show("پروژهٔ جدید"),
      key: "Ctrl + N",
    },
    { title: "کلون پروژه", sub: later, icon: CloudDownload },
  ];
  const notice = error && (
    <div role="alert">
      {error}
      {error.includes("نسخهٔ فعلی") && (
        <button onClick={start}>تلاش مجدد</button>
      )}
      <button aria-label="بستن" onClick={() => warn("")}>
        <X />
      </button>
    </div>
  );
  const toggle = () => {
    localStorage.theme = light ? "dark" : "light";
    theme(!light);
  };
  const filter = (
    <label className="filter">
      <Search />
      <input
        placeholder="جست‌وجو…"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
    </label>
  );
  return (
    <div className={(light ? "light " : "") + (reduce ? "still " : "") + "app"}>
      {loading ? (
        <section className="launch" role="status">
          <Orb />
          <h1>GUOI</h1>
          {loading} {percent != null && percent + "٪"}
          <progress max="100" value={percent} />
        </section>
      ) : (
        <>
          <header>
            <button
              title="شروع"
              onClick={() => {
                set(undefined);
                search("");
              }}
            >
              <img src={light ? lightLogo : logo} width="34" />
              GUOI
            </button>
            {p && (
              <>
                <bdi>{base(p.path)}</bdi>
                <GitBranch />
                <bdi>{p.branch || "—"}</bdi>
              </>
            )}
            <span />
            <button onClick={toggle} title="تغییر پوسته">
              {light ? <Moon /> : <Sun />}
            </button>
            <button title="تنظیمات (Ctrl + ,)" onClick={() => show("تنظیمات")}>
              <Settings />
            </button>
          </header>
          {!dialog && notice}
          {!p ? (
            <main>
              <section className="hero">
                <Orb />
                <h1>GUOI</h1>
                <p>شکل‌گیری پروژه‌ات را ببین.</p>
              </section>
              <div className="actions">
                {actions.map((a) => (
                  <button
                    key={a.title}
                    disabled={!a.click}
                    onClick={a.click}
                    title={a.key || a.sub}
                  >
                    <i>
                      <a.icon />
                    </i>
                    <div>
                      {a.title}
                      <small>{a.sub}</small>
                    </div>
                    {a.click && <ArrowLeft />}
                  </button>
                ))}
              </div>
              <h3>
                <Clock3 />
                پروژه‌های اخیر
                <span />
                {recent.length > 0 && filter}
              </h3>
              {!recent.length ? (
                <div className="empty">
                  <History />
                  هنوز پروژه‌ای باز نکرده‌اید.
                </div>
              ) : (
                recent
                  .filter((r) => match(r.path))
                  .map((r) => (
                    <button
                      className="row"
                      key={r.path}
                      onClick={() => load(r.path)}
                    >
                      <Folder />
                      <bdi>{base(r.path)}</bdi>
                      <code>{r.path}</code>
                      <span />
                      <bdi>{r.branch}</bdi>
                      {new Date(r.time).toLocaleString("fa-IR")}
                    </button>
                  ))
              )}
            </main>
          ) : (
            <div className="workspace">
              <aside>
                <button
                  onClick={() => {
                    set(undefined);
                    search("");
                  }}
                >
                  <House />
                  شروع
                </button>
                {routes.map((label, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={label}
                      className={page === i ? "active" : ""}
                      onClick={() => navigate(i)}
                    >
                      <Icon />
                      {label}
                    </button>
                  );
                })}
              </aside>
              <article>
                <h2>
                  {routes[page]}
                  <span />
                  {page > 0 && page < 4 && filter}
                  <button title="بازخوانی پروژه" onClick={() => load(p.path)}>
                    <RefreshCw />
                  </button>
                </h2>
                {page === 0 && (
                  <>
                    <code>{p.path}</code>
                    {!p.repo ? (
                      <>
                        <p>این پوشه مخزن Git ندارد.</p>
                        <button
                          className="primary"
                          onClick={() => load(p.path, "init")}
                        >
                          تبدیل به مخزن Git
                        </button>
                        <button onClick={() => navigate(1)}>
                          فقط نمایش فایل‌ها
                        </button>
                      </>
                    ) : (
                      <>
                        <h3>
                          <GitBranch />
                          {p.branch}
                        </h3>
                        <p>
                          {p.tracking ? (
                            <bdi>↑ {p.tracking}</bdi>
                          ) : (
                            "اطلاعات شاخهٔ بالادست در دسترس نیست."
                          )}
                        </p>
                        <h3>تغییرات ({p.changes.length})</h3>
                        {!p.changes.length && <p>تغییری پیدا نشد.</p>}
                        {p.changes.map(([s, f]) => (
                          <button
                            className="row"
                            key={f}
                            onClick={async () => {
                              try {
                                diff(
                                  await invoke<string>("patch", {
                                    path: p.path,
                                    file: f,
                                  }),
                                );
                              } catch (e) {
                                warn(String(e));
                              }
                            }}
                          >
                            <code className="badge">{s}</code>
                            <bdi>{f}</bdi>
                          </button>
                        ))}
                        <small>
                          ستون اول وضعیت Stage و ستون دوم تغییرات محلی است. ??
                          یعنی فایل جدید. Stage و Commit در دست ساخت هستند.
                        </small>
                      </>
                    )}
                  </>
                )}
                {page === 1 && (
                  <>
                    <code>{dir || "/"}</code>
                    {dir && (
                      <button
                        onClick={() =>
                          folder(dir.slice(0, dir.lastIndexOf("/")))
                        }
                      >
                        بازگشت به پوشهٔ والد
                      </button>
                    )}
                    {items.length > 2000 && (
                      <p>فقط ۲۰۰۰ مورد اول نمایش داده می‌شود.</p>
                    )}
                    {items
                      .slice(0, 2000)
                      .filter(([f]) => match(f))
                      .map(([f, d]) =>
                        d ? (
                          <button
                            key={f}
                            className="row"
                            onClick={() => folder(dir + "/" + f)}
                          >
                            <Folder />
                            <bdi>{f}</bdi>
                          </button>
                        ) : (
                          <div className="row" key={f}>
                            <File />
                            <bdi>{f}</bdi>
                          </div>
                        ),
                      )}
                    {!items.length && <p>پوشه خالی است.</p>}
                  </>
                )}
                {(page === 2 || page === 3) && (
                  <>
                    {(page === 2 ? p.history : p.branches)
                      .filter(match)
                      .map((s) => (
                        <div className="row" key={s}>
                          {page === 2 ? <GitCommitHorizontal /> : <GitBranch />}
                          <code>{s}</code>
                        </div>
                      ))}
                    {!(page === 2 ? p.history : p.branches).length && (
                      <p>هنوز موردی ثبت نشده است.</p>
                    )}
                  </>
                )}
                {page >= 4 && page < 8 && <div className="empty">{later}</div>}
                {page === 8 && (
                  <>
                    <code>{p.path}</code>
                    <button
                      onClick={() => {
                        save(recent.filter((r) => r.path !== p.path));
                        set(undefined);
                      }}
                    >
                      حذف از فهرست اخیر و بستن پروژه
                    </button>
                  </>
                )}
              </article>
            </div>
          )}
          <footer>
            <HardDrive />
            فضای کار محلی
            <span />
            <bdi>GUOI　•　v0.1.0</bdi>
          </footer>
          {(dialog || patch) && (
            <div className="shade">
              <section role="dialog" aria-modal="true">
                <h3>
                  {dialog || "تغییرات فایل"}
                  <span />
                  <button
                    title="بستن"
                    onClick={() => {
                      show("");
                      diff("");
                    }}
                  >
                    <X />
                  </button>
                </h3>
                {dialog && notice}
                {patch ? (
                  <pre dir="ltr">
                    {patch.split("\n").map((line, i) => (
                      <div
                        className={
                          line.startsWith("+")
                            ? "add"
                            : line.startsWith("-")
                              ? "del"
                              : ""
                        }
                        key={i}
                      >
                        {line || " "}
                      </div>
                    ))}
                  </pre>
                ) : dialog === "تنظیمات" ? (
                  <>
                    <label>
                      <input
                        type="checkbox"
                        checked={light}
                        onChange={toggle}
                      />
                      پوستهٔ روشن
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={reduce}
                        onChange={() => {
                          motion(!reduce);
                          localStorage.motion = reduce ? "on" : "off";
                        }}
                      />
                      کاهش حرکت
                    </label>
                    <p dir="ltr">
                      Ctrl + O　باز کردن پروژه
                      <br />
                      Ctrl + N　ساخت پروژه
                    </p>
                    <small>حساب‌ها و انتخاب زبان • {later}</small>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void load("", "new");
                    }}
                  >
                    <input
                      autoFocus
                      placeholder="نام پروژه"
                      value={name}
                      onChange={(e) => rename(e.target.value)}
                    />
                    <button className="primary" disabled={!name.trim()}>
                      انتخاب پوشهٔ والد و ساخت
                    </button>
                  </form>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
