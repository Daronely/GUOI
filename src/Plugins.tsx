import { Bird } from "./Bird";
import { memo, useState, useRef, useEffect } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import {
  Cat,
  Triangle,
  CodeXml,
  Leaf,
  Moon,
  Sparkles,
  Download,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { parsePlugin, validId, type Plugin, type Walker } from "./plugin";

const key = "guoi.plugins.v1";
export function installed(): Plugin[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(data))
      return data.slice(0, 12).map((p) => ({
        ...parsePlugin(
          { ...p, icon: p.icon ?? (p.id === "pets" ? "cat" : "prism") },
          p.id,
        ),
        disabled: p.disabled === true,
      }));
  } catch {
    /* Ignore damaged storage. */
  }
  return [];
}
async function download(id: string | null): Promise<unknown> {
  if (isTauri())
    return JSON.parse(await invoke<string>("plugin_fetch", { id }));
  const response = await fetch(
    "/plugins/" + (id ? id + "/plugin.json" : "index.json"),
  );
  if (!response.ok) throw Error("Plugin unavailable.");
  return response.json();
}
export const Sprite = memo(function Sprite({ pet }: { pet: Walker }) {
  const { frames, palette } = pet,
    w = frames[0][0].length,
    h = frames[0].length;
  return (
    <div className="sprite" style={{ width: w * 2, height: h * 2 }}>
      <svg
        viewBox={`0 0 ${w * frames.length} ${h}`}
        shapeRendering="crispEdges"
        style={{
          width: frames.length * 100 + "%",
          animationTimingFunction: `steps(${frames.length})`,
          animationDuration: frames.length * 210 + "ms",
        }}
      >
        {frames.map((frame, n) =>
          palette.map((color, i) => (
            <path
              key={n + "-" + i}
              fill={color}
              d={frame
                .map((row, y) =>
                  [...row]
                    .map((p, x) =>
                      p === String(i) ? `M${n * w + x} ${y}h1v1h-1z` : "",
                    )
                    .join(""),
                )
                .join("")}
            />
          )),
        )}
      </svg>
    </div>
  );
});
function Wander({ pet, i, still }: { pet: Walker; i: number; still: boolean }) {
  const [action, play] = useState("");
  const [love, petting] = useState(0);
  useEffect(() => {
    const on = (e: Event) => {
      const s = (e as CustomEvent).detail;
      if (["Commit", "Success", "Focus complete"].includes(s))
        petting((n) => n + 1);
      if (s === "Error") play("look");
    };
    window.addEventListener("activity", on);
    return () => window.removeEventListener("activity", on);
  }, []);
  const body = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (love) {
      const timer = setTimeout(() => petting(0), 1050);
      return () => clearTimeout(timer);
    }
  }, [love]);
  useEffect(() => {
    if (still || pet.id !== "pets") return;
    const node = body.current!;
    let pointer: { x: number; y: number } | undefined;
    let timer: number | undefined;
    function track() {
      if (!pointer || document.hidden) return;
      const box = node.getBoundingClientRect();
      const dx = pointer.x - box.left - box.width / 2,
        dy = pointer.y - box.top - box.height / 2;
      const near = Math.hypot(dx, dy) < 145;
      node.classList.toggle("curious", near);
      if (!near) return;
      const reverse = getComputedStyle(node).transform.startsWith("matrix(-");
      node.style.setProperty(
        "--eye-x",
        Math.sign(dx) * (reverse ? -1 : 1) + "px",
      );
      node.style.setProperty("--eye-y", Math.sign(dy) + "px");
    }
    function look(e: PointerEvent) {
      // The sprite moves even while the pointer is stationary.
      if (e.pointerType === "touch") return leave();
      pointer = { x: e.clientX, y: e.clientY };
      if (timer === undefined) {
        track();
        timer = window.setInterval(track, 80);
      }
    }
    function leave() {
      window.clearInterval(timer);
      timer = undefined;
      pointer = undefined;
      node.classList.remove("curious");
    }
    window.addEventListener("blur", leave);
    document.addEventListener("pointermove", look);
    document.addEventListener("pointerleave", leave);
    return () => {
      leave();
      window.removeEventListener("blur", leave);
      document.removeEventListener("pointermove", look);
      document.removeEventListener("pointerleave", leave);
    };
  }, [still, pet.id]);
  useEffect(() => {
    let timer: number,
      index = 0;
    const keys = Object.keys(pet.actions ?? {});
    function step() {
      const key = keys[index++ % keys.length];
      play(key);
      timer = window.setTimeout(
        () => {
          play("");
          timer = window.setTimeout(step, 6600 + i * 360);
        },
        key === "roll" ? 1680 : key === "sit" || key === "stand" ? 5200 : 3000,
      );
    }
    if (keys.length && !still) timer = window.setTimeout(step, 4000 + i * 400);
    else play("");
    return () => clearTimeout(timer);
  }, [pet, i, still]);
  return (
    <button
      type="button"
      ref={body}
      aria-label={"Pet " + pet.name}
      onClick={() => petting((n) => n + 1)}
      className={"walker" + (love ? " loved" : "")}
      style={{
        animationDuration: pet.seconds + "s",
        animationPlayState: action || love ? "paused" : "running",
        animationDelay: -pet.seconds * (0.07 + i * 0.31) + "s",
      }}
    >
      {love > 0 && (
        <span className="heart" key={love}>
          ♥
        </span>
      )}
      <div className={action === "roll" && !love ? "rollFrames" : ""}>
        <Sprite
          pet={
            love && pet.actions?.sit
              ? { ...pet, frames: pet.actions.sit }
              : action && pet.actions?.[action]
                ? { ...pet, frames: pet.actions[action] }
                : pet
          }
        />
        {pet.id === "pets" && ["", "sit", "stand", "look"].includes(action) && (
          <span className="gaze" />
        )}
      </div>
    </button>
  );
}
export function Walkers({ pets, reduce }: { pets: Plugin[]; reduce: boolean }) {
  const [still, change] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => change(q.matches);
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  const [form, choose] = useState(localStorage.petForm || "Cat");
  useEffect(() => {
    const update = () => choose(localStorage.petForm);
    window.addEventListener("guoi-pet", update);
    return () => window.removeEventListener("guoi-pet", update);
  }, []);
  return (
    <div className="trail" data-form={form}>
      {pets.map((p, i) =>
        p.kind === "walker" ? (
          p.id === "pets" && form === "Bird" ? (
            <Bird key={p.id} still={reduce || still} pace={p.seconds} />
          ) : (
            <Wander still={reduce || still} key={p.id} pet={p} i={i} />
          )
        ) : null,
      )}
    </div>
  );
}
function Options({ p, save }: { p: Plugin; save: (v: Plugin) => void }) {
  const [form, choose] = useState(localStorage.petForm || "Cat");
  if (p.kind === "runner") return null;
  return (
    <details>
      <summary>
        <Sparkles />
        {p.name} settings
      </summary>
      {p.id === "pets" && (
        <div className="tools petChoices">
          {["Kitten", "Cat", "Big cat", "Bird"].map((x) => (
            <button
              key={x}
              aria-pressed={form === x}
              data-tip={x === "Bird" ? "Pip · Tap for a heart" : x}
              onClick={() => {
                localStorage.petForm = x;
                choose(x);
                window.dispatchEvent(new Event("guoi-pet"));
              }}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      {p.kind === "walker" ? (
        <label>
          {p.id === "pets" && form === "Bird" ? "Flight pace" : "Walking pace"}
          <select
            value={p.seconds}
            onChange={(e) => save({ ...p, seconds: Number(e.target.value) })}
          >
            {[...new Set([54, 32, 18, p.seconds])].map((s, i) => (
              <option key={s} value={s}>
                {["Slow", "Gentle", "Playful", "Original"][i]}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <div className="swatches">
            {p.palette.map((color, i) => (
              <input
                key={i}
                type="color"
                aria-label={
                  [
                    "Keywords",
                    "Strings",
                    "Numbers",
                    "Tags",
                    "Properties",
                    "Types",
                  ][i]
                }
                value={color}
                onChange={(e) =>
                  save({
                    ...p,
                    palette: p.palette.map((c, j) =>
                      i === j ? e.target.value : c,
                    ),
                  })
                }
              />
            ))}
          </div>
          <p>
            Keywords · Strings · Numbers · Tags · Properties · Types. Bracket
            pairs cycle through these colors.
          </p>
          <div className="swatches">
            {[
              "C",
              "Cpp",
              "CSharp",
              "Java",
              "Python",
              "HTML",
              "CSS",
              "TypeScript",
              "TSX",
              "JavaScript",
              "JSX",
              "JSON",
              "Rust",
              "Markdown",
            ].map((l) => (
              <button
                key={l}
                aria-pressed={p.languages.includes(l)}
                onClick={() =>
                  save({
                    ...p,
                    languages: p.languages.includes(l)
                      ? p.languages.filter((v) => v !== l)
                      : [...p.languages, l],
                  })
                }
              >
                {l === "Cpp" ? "C++" : l === "CSharp" ? "C#" : l}
              </button>
            ))}
          </div>
        </>
      )}
    </details>
  );
}
const guides: Record<string, string> = {
  pets: "Choose a kitten, cat or Pip, a white bird that lands on controls and reacts to a tap.",
  "web-lens":
    "Run PHP on localhost with PHP 8.4 from Tool setup. Run CSS to open its linked HTML page. HTML works on its own.",
  python:
    "Run .py files with GUOI’s private Python. Add Jedi in Tool setup for suggestions.",
  java: "Run a .java source file with the Java JDK from Tool setup.",
  dotnet: "Run single-file C# apps with the .NET 10 SDK from Tool setup.",
  "native-c":
    "Compile and run C and C++ files with GCC and G++ from Tool setup.",
  prism: "Syntax colors, suggestions, diagnostics and matching bracket pairs.",
};
export function Plugins({
  tools,
  target,
  feedback,
  status,
  editor = false,
  pets,
  change,
}: {
  tools: () => void;
  target: string;
  feedback: (text: string, error?: boolean) => void;
  status: (v: string) => void;
  editor?: boolean;
  pets: Plugin[];
  change: (p: Plugin[]) => void;
}) {
  const [search, find] = useState(target === "Editor" ? "" : target),
    [updates, offer] = useState<Record<string, Plugin>>({}),
    [filter, select] = useState(editor ? "Editor" : "All");
  const [ids, setIds] = useState<string[]>([
      "pets",
      "prism",
      "python",
      "java",
      "native-c",
      "dotnet",
      "web-lens",
    ]),
    [busy, wait] = useState(false);
  async function run(fn: () => Promise<string>) {
    wait(true);
    status("GitHub");
    try {
      feedback(await fn());
    } catch (e) {
      feedback(String(e), true);
    } finally {
      status("");
      wait(false);
    }
  }
  function save(next: Plugin[]) {
    if (next.length > 12)
      throw Error("Remove a plugin first. Up to 12 can run together.");
    localStorage.setItem(key, JSON.stringify(next));
    change(next);
  }
  async function refresh() {
    const list = await download(null);
    if (!Array.isArray(list) || list.length > 200 || !list.every(validId))
      throw Error("Invalid catalogue.");
    setIds([...new Set([...ids, ...list])]);
    return "Catalogue refreshed.";
  }
  async function install(id: string) {
    status(id === "web-lens" ? "Web Lens" : id);
    try {
      const pet = parsePlugin(await download(id), id);

      retain(
        pet,
        installed().find((p) => p.id === id),
      );
      const latest = installed();
      save(
        latest.some((x) => x.id === id)
          ? latest.map((x) => (x.id === id ? pet : x))
          : [...latest, pet],
      );
      offer({});
      return pet.name + " installed.";
    } finally {
      status("");
    }
  }
  return (
    <>
      <div className="catalogue">
        <b>Plugin library</b>
        <i />
        <button disabled={busy} onClick={() => run(refresh)}>
          <RefreshCw /> Find plugins
        </button>
      </div>
      <p>
        Download optional plugins from GitHub. Your settings stay on this
        device.
      </p>
      <div className="actions">
        <input
          className="find"
          aria-label="Search plugins"
          placeholder="Search plugins…"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
        <select
          aria-label="Filter plugins"
          value={filter}
          onChange={(e) => select(e.target.value)}
        >
          {["All", "Editor", "Installed", "Disabled", "Available"].map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </div>
      {[
        ...new Set([
          ...(editor ? ["web-lens"] : []),
          ...ids,
          ...pets.map((p) => p.id),
        ]),
      ]
        .filter((id) => {
          const p = pets.find((p) => p.id === id);
          return (
            [
              id.replaceAll("-", " "),
              id,
              id.replaceAll("-", ""),
              p?.name,
              guides[id],
              id === "pets" ? "Pip bird kitten" : "",
              id === "dotnet" ? "C#" : "",
            ]
              .join(" ")
              .toLowerCase()
              .includes(search.trim().toLowerCase()) &&
            (filter === "All" ||
              (filter === "Editor" && !!search.trim() && id === "pets") ||
              (filter === "Editor" &&
                (p
                  ? p.kind !== "walker"
                  : [
                      "python",
                      "native-c",
                      "web-lens",
                      "java",
                      "prism",
                      "dotnet",
                    ].includes(id))) ||
              (filter === "Installed" && p) ||
              (filter === "Disabled" && p?.disabled) ||
              (filter === "Available" && !p))
          );
        })
        .map((id) => {
          const active = pets.find((p) => p.id === id),
            Icon = (
              {
                cat: Cat,
                prism: Triangle,
                code: CodeXml,
                spark: Sparkles,
                leaf: Leaf,
                moon: Moon,
              } as Record<string, typeof Cat>
            )[
              active?.icon ??
                (id === "pets" ? "cat" : id === "prism" ? "prism" : "code")
            ],
            label =
              active?.name ??
              (id === "pets"
                ? "Pets"
                : id === "prism"
                  ? "Prism"
                  : (
                      {
                        python: "Python",
                        "native-c": "C and C++",
                        java: "Java",
                        dotnet: "C#",
                        "web-lens": "Web Lens",
                      } as Record<string, string>
                    )[id] || id);
          return (
            <div className="package" key={id}>
              <div className="catalogue">
                <span className={"pluginIcon " + id}>
                  <Icon />
                </span>
                <b>{label}</b>
                {id === "web-lens" && (
                  <small className="phpTag">PHP · CSS</small>
                )}
                <small>
                  {id === "pets"
                    ? "Everywhere"
                    : id === "prism"
                      ? "Editor"
                      : "Run"}
                </small>
                <small>{active?.version}</small>
                <i />
                {active ? (
                  <>
                    <button
                      disabled={busy}
                      onClick={() =>
                        save(
                          pets.map((p) =>
                            p === active ? { ...p, disabled: !p.disabled } : p,
                          ),
                        )
                      }
                    >
                      {active.disabled ? "Enable" : "Disable"}
                    </button>
                    <button
                      disabled={busy}
                      aria-label={
                        (updates[id] ? "Update " : "Check for updates ") + label
                      }
                      onClick={() =>
                        run(async () => {
                          if (updates[id]) return install(id);
                          const remote = parsePlugin(await download(id), id);
                          if (
                            remote.version.localeCompare(
                              active.version,
                              undefined,
                              { numeric: true },
                            ) <= 0
                          )
                            return label + " is up to date.";
                          offer({ ...updates, [id]: remote });
                          return (
                            label + " " + remote.version + " is available."
                          );
                        })
                      }
                    >
                      {updates[id] ? "Update" : "Check for updates"}
                    </button>
                    <button
                      aria-label={"Remove " + label}
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          save(pets.filter((p) => p.id !== id));
                          return active.name + " removed.";
                        })
                      }
                    >
                      <Trash2 />
                      Remove
                    </button>
                  </>
                ) : (
                  <button
                    className="primary"
                    aria-label={"Install " + label}
                    disabled={busy}
                    onClick={() => run(() => install(id))}
                  >
                    <Download />
                    Install
                  </button>
                )}
              </div>
              <p>
                {guides[id] ||
                  active?.description ||
                  "Download the package to view its details."}
              </p>
              {id === "web-lens" && (
                <button className="guideLink" disabled={busy} onClick={tools}>
                  PHP 8.4 · Open Tool setup
                </button>
              )}
              {active && (
                <Options
                  p={active}
                  save={(v) => save(pets.map((p) => (p.id === id ? v : p)))}
                />
              )}
            </div>
          );
        })}
    </>
  );
}

function retain(next: Plugin, old?: Plugin) {
  if (!old) return;
  next.disabled = old.disabled;
  if (next.kind === "walker" && old.kind === "walker")
    next.seconds = old.seconds;
  if (next.kind === "highlight" && old.kind === "highlight") {
    next.palette = old.palette;
    next.languages = old.languages;
  }
}
export type Extras = { plugins: Plugin[]; weights: string[] };
export async function discover(): Promise<Extras> {
  const [weights, found] = await Promise.all([
    invoke<string[]>("model_updates", { install: null }).catch(() => []),
    Promise.all(
      installed().map(async (old) => {
        try {
          const next = parsePlugin(await download(old.id), old.id);
          if (
            next.kind === old.kind &&
            next.version.localeCompare(old.version, undefined, {
              numeric: true,
            }) > 0
          )
            return next;
        } catch {
          /* Offline packages stay installed. */
        }
      }),
    ),
  ]);
  return {
    plugins: found.filter((p): p is Plugin => !!p),
    weights: Array.isArray(weights) ? weights : [],
  };
}
export function applyPackages(available: Plugin[]) {
  const list = installed().map((old) => {
    const next = available.find(
      (p) =>
        p.id === old.id &&
        p.version.localeCompare(old.version, undefined, { numeric: true }) > 0,
    );
    if (!next) return old;
    retain(next, old);
    return next;
  });
  localStorage.setItem(key, JSON.stringify(list));
  return list;
}
