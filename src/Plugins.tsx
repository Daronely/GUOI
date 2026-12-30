import { memo, useState, useRef, useEffect } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { Download, RefreshCw, Trash2 } from "lucide-react";
import pets from "../plugins/pets/plugin.json";
import { parsePlugin, validId, type Walker } from "./plugin";
const bundled = parsePlugin(pets, "pets");
const key = "guoi.plugins.v1";
export function installed(): Walker[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (Array.isArray(data))
      return data.slice(0, 12).map((p) => parsePlugin(p, p.id));
  } catch {
    /* Recover the bundled package if the local cache was damaged. */
  }
  return [bundled];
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
export function Walkers({ pets }: { pets: Walker[] }) {
  return (
    <div className="trail" aria-hidden>
      {pets.map((pet, i) => (
        <div
          key={pet.id}
          className="walker"
          style={{
            animationDuration: pet.seconds + "s",
            animationDelay: -pet.seconds * (0.07 + i * 0.31) + "s",
            left: i * 7 + "%",
          }}
        >
          <Sprite pet={pet} />
        </div>
      ))}
    </div>
  );
}
export function Plugins({
  pets,
  change,
}: {
  pets: Walker[];
  change: (p: Walker[]) => void;
}) {
  const [ids, setIds] = useState<string[]>(["pets"]),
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
  function save(next: Walker[]) {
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
    save([...pets, pet]);
    return pet.name + " installed.";
  }
  return (
    <>
      <div className="catalogue">
        <b>Workspace companions</b>
        <i />
        <button disabled={busy} onClick={() => run(refresh)}>
          <RefreshCw /> Find plugins
        </button>
      </div>
      <p>
        Browse the GUOI catalogue on GitHub. Installed companions stay on this
        device.
      </p>
      {[...new Set([...pets.map((p) => p.id), ...ids])].map((id) => {
        const active = pets.find((p) => p.id === id),
          info = active ?? (id === "pets" ? bundled : null);
        return (
          <div className="package" key={id}>
            <div className="catalogue">
              {info && <Sprite pet={info} />}
              <b>{info?.name ?? id}</b>
              <small>{info?.version}</small>
              <i />
              {active ? (
                <button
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
              ) : (
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => run(() => install(id))}
                >
                  <Download />
                  Install plugin
                </button>
              )}
            </div>
            {info && <p>{info.description}</p>}
            {!active && id === "pets" && (
              <button
                className="link"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    save([...pets, bundled]);
                    return "Bundled copy restored.";
                  })
                }
              >
                Restore bundled copy offline
              </button>
            )}
          </div>
        );
      })}
      <p role="status">{message}</p>
    </>
  );
}
