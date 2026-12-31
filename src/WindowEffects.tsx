import { useEffect, useState } from "react";
import {
  currentMonitor,
  type Window as AppWindow,
} from "@tauri-apps/api/window";
let minimized = false;
function still() {
  return (
    localStorage.motion === "off" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
function frames(x: number) {
  return [
    { transform: "none", offset: 0 },
    { transform: "scale(1.012,.973)", offset: 0.16 },
    {
      transform: `translate(${x * 0.46}px,25vh) skewX(${-x / 80 - 6}deg) rotate(3deg) scale(.48,.66)`,
      offset: 0.64,
    },
    {
      transform: `translate(${x}px,50vh) scale(.045,.01)`,
      opacity: 0.2,
      offset: 1,
    },
  ];
}
let target = 0;
export async function depart() {
  if (still()) return;
  await document
    .querySelector(".app")
    ?.animate(frames(target), {
      duration: 380,
      easing: "cubic-bezier(.5,0,.7,1)",
      fill: "forwards",
    })
    .finished.catch(() => {});
}
export async function minimize(win: AppWindow) {
  if (minimized) return;
  minimized = true;
  const app = document.querySelector<HTMLElement>(".app")!;
  let effect: Animation | undefined;
  try {
    if (!still()) {
      target = 0;
      try {
        const [screen, pos, size, scale] = await Promise.all([
          currentMonitor(),
          win.outerPosition(),
          win.outerSize(),
          win.scaleFactor(),
        ]);
        if (screen)
          target = Math.max(
            -innerWidth * 0.46,
            Math.min(
              innerWidth * 0.46,
              (screen.position.x +
                screen.size.width / 2 -
                pos.x -
                size.width / 2) /
                scale,
            ),
          );
      } catch {
        /* Center the animation when monitor geometry is unavailable. */
      }
      effect = app.animate(frames(target), {
        duration: 410,
        easing: "cubic-bezier(.5,0,.65,1)",
        fill: "forwards",
      });
      await effect.finished;
    }
    await win.minimize();
  } catch {
    minimized = false;
  } finally {
    effect?.cancel();
  }
}
export function useRestore(win: AppWindow | null) {
  useEffect(() => {
    if (!win) return;
    if (!still())
      document.querySelector(".app")?.animate(frames(0), {
        direction: "reverse",
        duration: 450,
        easing: "cubic-bezier(.5,0,.7,1)",
      });
    const restore = async () => {
      if (!minimized) return;
      if ((await win.isMinimized()) || !minimized) return;
      minimized = false;
      if (!still())
        document.querySelector(".app")?.animate(frames(target), {
          direction: "reverse",
          duration: 520,
          easing: "cubic-bezier(.18,.76,.18,1)",
        });
    };
    const handler = win.onFocusChanged(({ payload }) => {
      if (payload) void restore();
    });
    return () => {
      void handler.then((off) => off());
    };
  }, [win]);
}
export function Tooltips() {
  const [tip, set] = useState<{
    text: string;
    x: number;
    y: number;
    above: boolean;
  }>();
  useEffect(() => {
    let timer: number;
    function clear() {
      clearTimeout(timer);
      set(undefined);
    }
    function show(e: Event) {
      const el = (e.target as Element)?.closest?.<HTMLElement>("[data-tip]");
      if (!el) return;
      clear();
      timer = window.setTimeout(() => {
        if (!el.isConnected) return;
        const r = el.getBoundingClientRect(),
          above = r.bottom > innerHeight - 78;
        set({
          text: el.dataset.tip!,
          x: Math.max(114, Math.min(innerWidth - 114, r.left + r.width / 2)),
          y: above ? r.top - 8 : r.bottom + 8,
          above,
        });
      }, 400);
    }
    const events = ["pointerout", "pointerup", "focusout", "scroll", "keydown"];
    for (const name of events) document.addEventListener(name, clear, true);
    for (const name of ["pointerover", "focusin", "pointerdown"])
      document.addEventListener(name, show, true);
    return () => {
      clearTimeout(timer);
      for (const name of events)
        document.removeEventListener(name, clear, true);
      for (const name of ["pointerover", "focusin", "pointerdown"])
        document.removeEventListener(name, show, true);
    };
  }, []);
  return tip ? (
    <div
      role="tooltip"
      style={{
        left: tip.x,
        top: tip.y,
        transform: tip.above ? "translate(-50%,-100%)" : "translateX(-50%)",
      }}
    >
      {tip.text}
    </div>
  ) : null;
}
