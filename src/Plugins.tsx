import { memo, useState, useRef, useEffect } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Download, RefreshCw, Trash2 } from "lucide-react";

import { parsePlugin, validId, type Plugin, type Walker } from "./plugin";

const key = "guoi.plugins.v1";
export function installed(): Plugin[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(data))
      return data.slice(0, 12).map((p) => parsePlugin(p, p.id));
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
          timer = window.setTimeout(step, 4400 + i * 300);
        },
        key === "roll" ? 1550 : 2200,
      );
    }
    if (keys.length && !still) timer = window.setTimeout(step, 4000 + i * 400);
    else play("");
    return () => clearTimeout(timer);
  }, [pet, i, still]);
  return (
    <div
      className="walker"
      style={{
        animationDuration: pet.seconds + "s",
        animationPlayState: action ? "paused" : "running",
        animationDelay: -pet.seconds * (0.07 + i * 0.31) + "s",
      }}
    >
      <div className={action === "roll" ? "roll" : ""}>
        <Sprite
          pet={
            action && pet.actions?.[action]
              ? { ...pet, frames: pet.actions[action] }
              : pet
          }
        />
      </div>
    </div>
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
  return (
    <div className="trail" aria-hidden>
      {pets.map((p, i) =>
        p.kind === "walker" ? (
          <Wander still={reduce || still} key={p.id} pet={p} i={i} />
        ) : null,
      )}
    </div>
  );
}
function Options({ p, save }: { p: Plugin; save: (v: Plugin) => void }) {
  return (
    <details>
      <summary>{p.name} settings</summary>
      {p.kind === "walker" ? (
        <label>
          Walking pace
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
                {l}
              </button>
            ))}
          </div>
        </>
      )}
    </details>
  );
}
export function Plugins({
  pets,
  change,
}: {
  pets: Plugin[];
  change: (p: Plugin[]) => void;
}) {
  const [ids, setIds] = useState<string[]>(["pets", "prism"]),
    [message, set] = useState(""),
    [busy, wait] = useState(false);
  const activeView = useRef(true);
  useEffect(() => {
    activeView.current = true;
    return () => {
      activeView.current = false;
    };
  }, []);
  async function run(fn: () => Promise<string>) {
    wait(true);
    set("Connecting to GitHub…");
    try {
      set(await fn());
    } catch (e) {
      set(String(e));
    } finally {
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
    setIds(list);
    return "Catalogue refreshed.";
  }
  async function install(id: string) {
    const pet = parsePlugin(await download(id), id);
    if (!activeView.current) return "";
    save([...pets.filter((p) => p.id !== id), pet]);
    return pet.name + " installed.";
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
      {[...new Set([...pets.map((p) => p.id), ...ids])].map((id) => {
        const active = pets.find((p) => p.id === id),
          info = active,
          label =
            active?.name ??
            (id === "pets" ? "Pets" : id === "prism" ? "Prism" : id);
        return (
          <div className="package" key={id}>
            <div className="catalogue">
              {info?.kind === "walker" && <Sprite pet={info} />}
              <b>{label}</b>
              <small>{info?.version}</small>
              <i />
              {active ? (
                <>
                  <button
                    disabled={busy}
                    aria-label={"Update " + label}
                    onClick={() => run(() => install(id))}
                  >
                    Update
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
              {active?.description ??
                (id === "pets"
                  ? "A pixel cat to keep you company."
                  : id === "prism"
                    ? "Syntax colors and matching bracket pairs."
                    : "")}
            </p>
            {active && (
              <Options
                p={active}
                save={(v) => save(pets.map((p) => (p.id === id ? v : p)))}
              />
            )}
          </div>
        );
      })}
      <p role="status">{message}</p>
    </>
  );
}
