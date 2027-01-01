import { Dice5, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import home from "./tour/home.png";
import labs from "./tour/labs.png";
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
    home,
    "Your own corner",
    "Choose Editor for code and previews, Project Hub for Git, Labs for local AI or VM for a guest. The four squares take you home.",
  ],
  [
    hub,
    "A place to return to",
    "Select Open project to choose a folder on your computer. New project starts a fresh folder. Your recent projects will be here next time.",
  ],
  [
    files,
    "Your first little file",
    "Try index.html in Editor. Run saves it and opens your browser. For hello.py, enable Python in Plugins. Only run trusted files.",
  ],
  [
    pets,
    "A little company",
    "Open Plugins with the puzzle button. Install Pets from GitHub to meet Miso. Choose a cat size or a bird in Pets settings. Tap your cat for a heart.",
  ],
  [
    prism,
    "Find your colors",
    "Install Prism from Plugins for colorful code and matching brackets. Choose colors and languages in its settings. Plugins are optional.",
  ],
  [
    labs,
    "Give words a voice",
    "Use Labs → Models to install Gooya, Amir or Qwen. Track each download, then open Voice to read Persian aloud and save WAV audio.",
  ],
];
const names = [
  "Rio",
  "Poppy",
  "Wisp",
  "Fern",
  "Comet",
  "Remy",
  "Sora",
  "Kiki",
  "Pebble",
  "Milo",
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
for (let i = 0; i < 24; i++) {
  const h = (i % 12) * 30 + (i >= 12 ? 15 : 0);
  coats.push([
    "hsl(" + h + ",76%," + (i < 12 ? 69 : 80) + "%)",
    "hsl(" + h + ",55%,43%)",
    "hsl(" + h + ",90%,92%)",
  ]);
}
const colors = [
  "#91ffda",
  "#ffdb69",
  "#ff94c5",
  "#81ceff",
  "#cbafff",
  "#ffffff",
];
const groups = {
  Hair: [
    "Bare",
    "Tuft",
    "Fringe",
    "Curls",
    "Wave",
    "Spikes",
    "Smooth",
    "Braids",
  ],
  Eyes: ["Bright", "Happy", "Dreamy", "Wink", "Starry"],
  Hat: ["Sprouts", "Crown", "Beanie", "Leaf", "Santa", "None"],
  Outfit: ["Classic", "Scarf", "Holly", "Sailor", "Bow"],
};
// Color inputs require six-digit hex, including for generated coat shades.
const shadePicker = document.createElement("canvas").getContext("2d");
const hairShades = coats.map(([, shade]) => {
  if (!shadePicker) return "#7043ba";
  shadePicker.fillStyle = shade;
  return shadePicker.fillStyle;
});
const hatShades = [
  "#4ac6a5",
  "#ffcb5c",
  "#fc785f",
  "#6bea93",
  "#e3465c",
  "#ffcb5c",
];
const outfitShades = ["#fe8769", "#fe8769", "#cd3157", "#ffffff", "#fc7ac2"];
const defaults = {
  name: "Guoi",
  coat: 0,
  iris: 0,
  hairColor: "",
  hatColor: "",
  outfitColor: "",
  Hair: 0,
  Eyes: 0,
  Hat: 0,
  Outfit: 0,
  Motion: 0,
};
type Look = typeof defaults;
export function saved(): Look {
  try {
    const a = { ...defaults, ...JSON.parse(localStorage.character) };
    for (const k of ["hairColor", "hatColor", "outfitColor"])
      if (!/^#[a-f0-9]{6}$/i.test(a[k])) a[k] = "";
    if (
      typeof a.name === "string" &&
      a.name.trim() &&
      [a.coat, a.iris, a.Hair, a.Eyes, a.Hat, a.Outfit].every(
        (v, i) => Number.isInteger(v) && v >= 0 && v < [30, 6, 8, 5, 6, 5][i],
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
  if (a.Hat)
    svg = svg
      .replace(
        /<path fill="#211935"[^>]+\/>/,
        '<path fill="#211935" d="M11 7h10v2h5v3h3v4h3v9h-3v3h-5v2H8v-2H3v-3H0v-9h2v-4h3V9h6z"/>',
      )
      .replace(/<path fill="#(4ac6a5|aeffe2)".*/g, "");
  if (a.Eyes)
    svg = svg.replace(
      /<path fill="#91ffda".*\s*<path fill="white".*/,
      a.Eyes === 3
        ? '<path fill="#91ffda" d="M10 18h3v4h-3zm8 2h5v2h-5z"/>'
        : a.Eyes === 4
          ? '<path fill="#91ffda" d="M11 17h1v2h2v1h-2v2h-1v-2H9v-1h2zm9 0h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/>'
          : a.Eyes === 1
            ? '<path fill="#91ffda" d="M9 21v-2h1v-1h3v1h1v2h-1v-1h-3v1zm9 0v-2h1v-1h3v1h1v2h-1v-1h-3v1z"/>'
            : '<path fill="#91ffda" d="M9 20h5v2H9zm9 0h5v2h-5z"/>',
    );
  const hair = [
    "",
    "M12 12V8h2V5h2v3h3V6h2v5h-3v3h-4v-2z",
    "M7 14v-3h4V9h10v2h4v3h-3v-2h-3v2h-3v2h-3v-4h-2v2z",
    "M7 12h2v-2h4V8h7v2h4v2h2v3h-5v-2h-2v2h-6v-2h-2v3H7z",
    "M7 13v-2h4V8h5V6h6v2h-3v3h-3v2h-4v2H9v-2z",
    "M8 13V8h3v2h2V5h2v3h3V4h2v6h3V8h2v5z",
    "M7 14v-3h4V9h10v2h4v3h-4v-2H11v2z",
    "M5 13h3v-2h4V9h8v2h4v2h3v5h-3v-3h-3v-2H11v2H8v3H5z",
  ][a.Hair];
  const hat = [
    "",
    '<path fill="#ffcb5c" d="M9 4h2v2h3V4h1V2h2v2h1v2h3V4h2v7H9z"/><path fill="#ff739f" d="M15 7h2v2h-2z"/>',
    '<path fill="#fc785f" d="M8 11V6h3V3h10v3h3v5z"/><path fill="#ffe5aa" d="M7 9h18v3H7zM14 0h4v3h-4z"/>',
    '<path fill="#6bea93" d="M15 10V7h-4V5H9V2h5v2h2v2h1V4h2V2h5v3h-2v2h-5v3z"/>',
    '<path fill="#e3465c" d="M6 11V7h3V4h5V2h9v2h3v4h-4v3z"/><path fill="#fff5df" d="M6 10h19v3H6zm18-3h5v4h-5z"/>',
    "",
  ][a.Hat];
  const outfit = [
    "",
    '<path fill="#fe8769" d="M6 24h4v2h12v-2h4v4h-5v4h-4v-3H9v-2H6z"/>',
    '<path fill="#cd3157" d="M5 24h4v2h14v-2h4v4h-4v2H9v-2H5z"/><path fill="#faffde" d="M9 26h3v4H9zm6 0h3v4h-3zm6 0h2v4h-2z"/>',
    '<path fill="#fff" d="M5 24h5v2h12v-2h5v4h-6v2H11v-2H5z"/><path fill="#3869c2" d="M14 26h4v5h-4z"/>',
    '<path fill="#fc7ac2" d="M10 25h4v1h4v-1h4v6h-4v-2h-4v2h-4z"/>',
  ][a.Outfit];
  if (hair)
    svg = svg.replace(
      /<path fill="#ffe28b".*/,
      '<path fill="' + (a.hairColor || shade) + '" d="' + hair + '"/>',
    );
  if (!a.Hat && a.hatColor) svg = svg.replace(hatShades[0], a.hatColor);
  const tint = (piece: string, color: string) =>
    color ? piece.replace(/fill="#[a-f0-9]+"/i, 'fill="' + color + '"') : piece;
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      svg
        .replace("#91ffda", colors[a.iris])
        .replace(
          "</svg>",
          tint(hat, a.hatColor || hatShades[a.Hat]) +
            tint(outfit, a.outfitColor || outfitShades[a.Outfit]) +
            "</svg>",
        ),
    )
  );
}
export function useIcon(win: AppWindow | null, url: string) {
  useEffect(() => {
    if (!win) return;
    let stale = false;
    let linked = false;
    const img = new Image();
    img.src = url;
    const apply = () =>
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
              await invoke("tray_icon", {
                pixels: Array.from(ctx.getImageData(0, 0, 64, 64).data),
              }).catch(() => {});
              await invoke("sync_taskbar");
              if (!stale && !linked) {
                linked = true;
                void invoke("shortcut_portrait", {
                  pixels: Array.from(ctx.getImageData(0, 0, 64, 64).data),
                }).catch(() => {
                  linked = false;
                });
              }
            }
          } finally {
            await icon.close();
          }
        })
        .catch(() => console.warn("Window icon unavailable"));
    apply();
    const retry = setTimeout(apply, 1700);
    window.addEventListener("focus", apply);
    return () => {
      clearTimeout(retry);
      window.removeEventListener("focus", apply);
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
  const [page, go] = useState(mode === "edit" ? pages.length : 0),
    [a, set] = useState(initial);
  const [more, expand] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => clearInterval(timer.current), []);
  function roll() {
    clearInterval(timer.current);
    const pool = names.filter((n) => n !== a.name);
    const name = pool[Math.floor(Math.random() * pool.length)];
    if (
      localStorage.motion === "off" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      set({ ...a, name });
      return;
    }
    let i = 0;
    timer.current = window.setInterval(() => {
      const next = name.slice(0, ++i);
      set((old) => ({ ...old, name: next }));
      if (i >= name.length) clearInterval(timer.current);
    }, 78);
  }
  const [image, title, text] = pages[page] || [];
  return (
    <div
      className="onboarding"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to GUOI"
    >
      {page < pages.length ? (
        <section className="lesson">
          <img src={image} alt={title} />
          <div className="story">
            <small>GUOI　 /　0{page + 1} OF 06</small>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="dots">
              {pages.map((_, i) => (
                <span key={i} className={page === i ? "lit" : ""} />
              ))}
            </div>
            <div className="actions">
              <button onClick={() => (page ? go(page - 1) : go(pages.length))}>
                {page ? "Back" : "Skip tour"}
              </button>
              <i />
              <button
                autoFocus
                className="primary"
                onClick={() => go(page + 1)}
              >
                {page === pages.length - 1 ? "Create character" : "Next"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="maker">
          <div className="sample">
            <img className={["", "bob", "wave"][a.Motion]} src={portrait(a)} />
            <h2>{a.name.trim() || "Guoi"}</h2>
            <button
              className="motionChoice"
              aria-label="Change animation"
              onClick={() => set({ ...a, Motion: (a.Motion + 1) % 3 })}
            >
              {["Still", "Bounce", "Wiggle"][a.Motion]} ↻
            </button>
          </div>
          <div className="choices">
            <h2>Make it yours</h2>
            <div className="nameBox">
              <label htmlFor="nickname">Name</label>
              <input
                id="nickname"
                autoFocus
                maxLength={16}
                value={a.name}
                dir="auto"
                onChange={(e) => {
                  clearInterval(timer.current);
                  set({ ...a, name: e.target.value });
                }}
              />
              <button
                aria-label="Random name"
                data-tip="Random name"
                onClick={roll}
              >
                <Dice5 />
              </button>
            </div>
            {(["coat", "Hair", "Eyes", "iris", "Hat", "Outfit"] as const).map(
              (k) => {
                const label =
                  k === "coat" ? "Body" : k === "iris" ? "Eye color" : k;
                if (k === "coat" || k === "iris") {
                  const list = k === "coat" ? coats.map((c) => c[0]) : colors;
                  return (
                    <div key={k} className="choice">
                      <b>{label}</b>
                      <div className="chips">
                        {list.map((c, i) =>
                          k === "coat" &&
                          i > 3 &&
                          !more &&
                          a.coat !== i ? null : (
                            <button
                              key={i}
                              style={{ background: c }}
                              aria-label={
                                label +
                                " " +
                                (k === "coat"
                                  ? ([
                                      "Violet",
                                      "Mint",
                                      "Peach",
                                      "Rose",
                                      "Sky",
                                      "Snow",
                                    ][i] ?? i + 1)
                                  : i + 1)
                              }
                              aria-pressed={a[k] === i}
                              onClick={() => set({ ...a, [k]: i })}
                            />
                          ),
                        )}
                        {k === "coat" && (
                          <button
                            aria-label="More colors"
                            aria-expanded={more}
                            onClick={() => expand(!more)}
                          >
                            <Plus />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }
                const tint =
                  k === "Hair"
                    ? "hairColor"
                    : k === "Hat"
                      ? "hatColor"
                      : k === "Outfit"
                        ? "outfitColor"
                        : null;
                const list = groups[k];
                const cycle = (d: number) =>
                  set({ ...a, [k]: (a[k] + list.length + d) % list.length });
                return (
                  <div key={k} className="choice">
                    <b>{label}</b>
                    <div className="cycle">
                      <button
                        aria-label={"Previous " + label}
                        onClick={() => cycle(-1)}
                      >
                        <ChevronLeft />
                      </button>
                      <button onClick={() => cycle(1)}>
                        {list[a[k]]}
                        <small>
                          {a[k] + 1} / {list.length}
                        </small>
                      </button>
                      <button
                        aria-label={"Next " + label}
                        onClick={() => cycle(1)}
                      >
                        <ChevronRight />
                      </button>
                    </div>
                    {tint && (
                      <input
                        type="color"
                        className="tint"
                        aria-label={label + " color"}
                        value={
                          a[tint] ||
                          (k === "Hair"
                            ? hairShades[a.coat]
                            : k === "Hat"
                              ? hatShades[a.Hat]
                              : outfitShades[a.Outfit])
                        }
                        onChange={(e) =>
                          set({
                            ...a,
                            [tint]: e.target.value,
                            ...(k === "Hair" && !a.Hair
                              ? { Hair: 1 }
                              : k === "Outfit" && !a.Outfit
                                ? { Outfit: 1 }
                                : k === "Hat" && a.Hat === 5
                                  ? { Hat: 1 }
                                  : {}),
                          })
                        }
                      />
                    )}
                  </div>
                );
              },
            )}
            <div className="actions">
              <button
                onClick={() =>
                  mode === "edit" ? finish() : go(pages.length - 1)
                }
              >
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
