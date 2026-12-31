import { invoke } from "@tauri-apps/api/core";
import { createContext, useEffect, useState } from "react";
import { Image as TauriImage } from "@tauri-apps/api/image";
import type { Window as AppWindow } from "@tauri-apps/api/window";
import raw from "../assets/brand/dark.svg?raw";
import hub from "./tour/hub.png";
import files from "./tour/files.png";
import pets from "./tour/pets.png";
import prism from "./tour/prism.png";
const pages = [
  [
    hub,
    "A place to return to",
    "Select Open project to choose a folder on your computer. New project starts a fresh folder. Your recent projects will be here next time.",
  ],
  [
    files,
    "Your first little file",
    "Use New file in Explorer. Try hello.py, type a few lines and press Ctrl + S to save. The house brings you back to the hub.",
  ],
  [
    pets,
    "A little company",
    "Open Plugins with the puzzle button. Install Pets from GitHub to meet Miso. Choose a pace and watch your cat take little breaks.",
  ],
  [
    prism,
    "Find your colors",
    "Install Prism from Plugins for colorful code and matching brackets. Choose colors and languages in its settings. Both plugins are optional.",
  ],
];
const names = [
  "Guoi",
  "Pip",
  "Mochi",
  "Bean",
  "Pico",
  "Luna",
  "Fig",
  "Miso",
  "Nori",
  "Sunny",
  "Basil",
];
const coats = [
  ["#ad8aff", "#7043ba", "#eddcff"],
  ["#69dbc0", "#24897a", "#c5ffee"],
  ["#ffaf80", "#bf6559", "#ffe6af"],
  ["#ff99be", "#bf528d", "#ffe3f2"],
  ["#87caff", "#496fca", "#e8faff"],
  ["#e3e3ed", "#81819c", "#ffffff"],
];
const colors = [
  "#91ffda",
  "#ffdb69",
  "#ff94c5",
  "#81ceff",
  "#cbafff",
  "#ffffff",
];
const groups = {
  Hair: ["Smooth", "Tuft", "Fringe", "Curls"],
  Eyes: ["Bright", "Happy", "Dreamy"],
  Hat: ["None", "Crown", "Beanie", "Leaf"],
};
const defaults = { name: "Guoi", coat: 0, iris: 0, Hair: 0, Eyes: 0, Hat: 0 };
type Look = typeof defaults;
export function saved(): Look {
  try {
    const a = JSON.parse(localStorage.character);
    if (
      typeof a.name === "string" &&
      a.name.trim() &&
      [a.coat, a.iris, a.Hair, a.Eyes, a.Hat].every(
        (v, i) => Number.isInteger(v) && v >= 0 && v < [6, 6, 4, 3, 4][i],
      )
    )
      return a;
  } catch {}
  return defaults;
}
export const Face = createContext("");
export function portrait(a: Look) {
  const [body, shade, shine] = coats[a.coat];
  let svg = raw
    .replace("#ad8aff", body)
    .replace("#7043ba", shade)
    .replace("#eddcff", shine);
  if (a.Eyes)
    svg = svg.replace(
      /<path fill="#91ffda".*\s*<path fill="white".*/,
      a.Eyes === 1
        ? '<path fill="#91ffda" d="M9 21v-2h1v-1h3v1h1v2h-1v-1h-3v1zm9 0v-2h1v-1h3v1h1v2h-1v-1h-3v1z"/>'
        : '<path fill="#91ffda" d="M9 20h5v2H9zm9 0h5v2h-5z"/>',
    );
  const hair = [
    "",
    "M12 12V8h2V5h2v3h3V6h2v5h-3v3h-4v-2z",
    "M9 11h3V9h9v2h3v4h-4v-2h-2v3h-5v-3h-2v2H8z",
    "M7 12h2v-2h4V8h7v2h4v2h2v3h-5v-2h-2v2h-6v-2h-2v3H7z",
  ][a.Hair];
  const hat = [
    "",
    '<path fill="#ffcb5c" d="M9 4h2v2h3V4h1V2h2v2h1v2h3V4h2v7H9z"/><path fill="#ff739f" d="M15 7h2v2h-2z"/>',
    '<path fill="#fc785f" d="M8 11V6h3V3h10v3h3v5z"/><path fill="#ffe5aa" d="M7 9h18v3H7zM14 0h4v3h-4z"/>',
    '<path fill="#6bea93" d="M15 10V7h-4V5H9V2h5v2h2v2h1V4h2V2h5v3h-2v2h-5v3z"/>',
  ][a.Hat];
  if (hair)
    svg = svg.replace(
      /<path fill="#ffe28b".*/,
      '<path fill="' + shade + '" d="' + hair + '"/>',
    );
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      svg.replace("#91ffda", colors[a.iris]).replace("</svg>", hat + "</svg>"),
    )
  );
}
export function useIcon(win: AppWindow | null, url: string) {
  useEffect(() => {
    if (!win) return;
    let stale = false;
    const img = new Image();
    img.src = url;
    void img
      .decode()
      .then(async () => {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, 64, 64);
        const icon = await TauriImage.new(
          new Uint8Array(ctx.getImageData(0, 0, 64, 64).data.buffer),
          64,
          64,
        );
        try {
          if (!stale) {
            await win.setIcon(icon);
            await invoke("sync_taskbar");
          }
        } finally {
          await icon.close();
        }
      })
      .catch(() => console.warn("Window icon unavailable"));
    return () => {
      stale = true;
    };
  }, [win, url]);
}
export function Welcome({
  initial,
  mode,
  finish,
}: {
  initial: Look;
  mode: string;
  finish: (a?: Look) => void;
}) {
  const [page, go] = useState(mode === "edit" ? 4 : 0),
    [a, set] = useState(initial);
  const [image, title, text] = pages[page] || [];
  return (
    <div
      className="onboarding"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Project Hub"
    >
      {page < 4 ? (
        <section className="lesson">
          <img src={image} alt={title} />
          <div className="story">
            <small>PROJECT HUB　 /　0{page + 1} OF 04</small>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="dots">
              {pages.map((_, i) => (
                <span key={i} className={page === i ? "lit" : ""} />
              ))}
            </div>
            <div className="actions">
              <button onClick={() => (page ? go(page - 1) : go(4))}>
                {page ? "Back" : "Skip tour"}
              </button>
              <i />
              <button
                autoFocus
                className="primary"
                onClick={() => go(page + 1)}
              >
                {page === 3 ? "Create character" : "Next"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="maker">
          <div className="sample">
            <img src={portrait(a)} />
            <h2>{a.name.trim() || "Guoi"}</h2>
            <small>YOUR COMPANION</small>
          </div>
          <div className="choices">
            <h2>Make it yours</h2>
            <label>
              Name{" "}
              <input
                value={a.name}
                autoFocus
                maxLength={16}
                onChange={(e) => set({ ...a, name: e.target.value })}
              />
            </label>
            <div className="names">
              {names.map((name) => (
                <button key={name} onClick={() => set({ ...a, name })}>
                  {name}
                </button>
              ))}
            </div>
            {(["coat", "Hair", "Eyes", "iris", "Hat"] as const).map((k) => {
              const palette = k === "coat" || k === "iris";
              const list =
                k === "coat"
                  ? coats.map((c) => c[0])
                  : k === "iris"
                    ? colors
                    : groups[k];
              const caption =
                k === "coat" ? "Body" : k === "iris" ? "Eye color" : k;
              return (
                <div key={k} className="pick">
                  <b>{caption}</b>
                  {list.map((v, i) => (
                    <button
                      key={v}
                      aria-pressed={a[k] === i}
                      aria-label={
                        caption +
                        " " +
                        (palette
                          ? ["Violet", "Mint", "Peach", "Rose", "Sky", "Snow"][
                              k === "iris" ? [1, 2, 3, 4, 0, 5][i] : i
                            ]
                          : v)
                      }
                      style={palette ? { background: v } : undefined}
                      onClick={() => set({ ...a, [k]: i })}
                    >
                      {palette ? "" : v}
                    </button>
                  ))}
                </div>
              );
            })}
            <div className="actions">
              <button onClick={() => (mode === "edit" ? finish() : go(3))}>
                {mode === "edit" ? "Cancel" : "Back"}
              </button>
              <i />
              <button
                className="primary"
                onClick={() => finish({ ...a, name: a.name.trim() || "Guoi" })}
              >
                Save character
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
