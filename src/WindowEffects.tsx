import { invoke } from "@tauri-apps/api/core";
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
const app = () => document.querySelector<HTMLElement>(".app")!;
let target = 0,
  taskX: number | null = null,
  animating = false;
function frames(x: number) {
  return [
    { transform: "translate(0,0) scale(1)", opacity: 1, offset: 0 },
    {
      transform: "translate(0,0.8vh) scale(1.004,.97)",
      opacity: 1,
      offset: 0.14,
    },
    {
      transform:
        "translate(" +
        x * 0.42 +
        "px,21vh) skewX(" +
        (-x / 80 - 4) +
        "deg) scale(.61,.69)",
      opacity: 0.96,
      offset: 0.56,
    },
    {
      transform: "translate(" + x * 0.9 + "px,45vh) scale(.14,.08)",
      opacity: 0.65,
      offset: 0.9,
    },
    {
      transform: "translate(" + x + "px,50vh) scale(.03,.012)",
      opacity: 0,
      offset: 1,
    },
  ];
}
function enter() {
  const el = app();
  el.style.opacity = "1";
  if (!still())
    el.animate(frames(target), {
      duration: 570,
      direction: "reverse",
      easing: "cubic-bezier(.49,0,.62,1)",
      fill: "backwards",
    });
}
export async function depart() {
  window.dispatchEvent(new Event("dismiss-tips"));
  if (still()) return;
  const el = app();
  const effect = el.animate(frames(target), {
    duration: 550,
    easing: "cubic-bezier(.49,0,.62,1)",
    fill: "forwards",
  });
  await effect.finished.catch(() => {});
  el.style.opacity = "0";
  effect.cancel();
}
export async function zoom(win: AppWindow) {
  if (animating || minimized) return;
  animating = true;
  try {
    const max = await win.isMaximized();
    if (!still())
      await app().animate(
        [{ transform: "scale(1)" }, { transform: "scale(.967)", opacity: 0.9 }],
        { duration: 135, easing: "ease-in" },
      ).finished;
    await win.toggleMaximize();
    app().classList.toggle("maxed", !max);
    if (!still())
      app().animate(
        [
          { transform: "scale(" + (max ? 1.03 : 0.91) + ")", opacity: 0.9 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 310, easing: "cubic-bezier(.2,.8,.25,1)" },
      );
  } finally {
    animating = false;
  }
}
export async function minimize(win: AppWindow) {
  if (minimized || animating) return;
  animating = true;
  try {
    const [screen, pos, size, scale] = await Promise.all([
      currentMonitor(),
      win.outerPosition(),
      win.outerSize(),
      win.scaleFactor(),
    ]).catch(() => [null, null, null, null] as const);
    if (screen && pos && size && scale)
      target = Math.max(
        -innerWidth * 0.46,
        Math.min(
          innerWidth * 0.46,
          ((taskX ?? screen.position.x + screen.size.width / 2) -
            pos.x -
            size.width / 2) /
            scale,
        ),
      );
    await depart();
    minimized = true;
    await win.minimize();
  } catch {
    minimized = false;
    enter();
  } finally {
    animating = false;
  }
}
export function useRestore(win: AppWindow | null) {
  useEffect(() => {
    enter();
    if (!win) return;
    const find = () =>
      void invoke<number | null>("taskbar_x")
        .then((x) => (taskX = x))
        .catch(() => {});
    const timer = setTimeout(find, 1400);
    const restore = async () => {
      if (!minimized || animating || (await win.isMinimized()) || !minimized)
        return;
      minimized = false;
      enter();
      find();
    };
    const focus = win.onFocusChanged(({ payload }) => {
      if (payload) void restore();
    });
    const resize = win.onResized(() => {
      void restore();
      void win.isMaximized().then((m) => app()?.classList.toggle("maxed", m));
    });
    const poll = setInterval(() => {
      if (minimized && !animating) void restore();
    }, 350);
    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      void focus.then((off) => off());
      void resize.then((off) => off());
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
    function withinTip(e?: Event) {
      if (!(e instanceof PointerEvent) || !(e.relatedTarget instanceof Element))
        return false;
      const tip = (e.target as Element)?.closest?.("[data-tip]");
      return !!tip && tip.contains(e.relatedTarget);
    }
    function clear(e?: Event) {
      if (withinTip(e)) return;
      clearTimeout(timer);
      set(undefined);
    }
    function show(e: Event) {
      if (withinTip(e)) return;
      const el = (e.target as Element)?.closest?.<HTMLElement>("[data-tip]");
      if (!el) return;
      clear();
      timer = window.setTimeout(() => {
        if (!el.isConnected || minimized || animating || document.hidden)
          return;
        const r = el.getBoundingClientRect(),
          above = r.bottom > innerHeight - 78;
        set({
          text: el.dataset.tip!,
          x: r.left + r.width / 2,
          y: above ? r.top - 8 : r.bottom + 8,
          above,
        });
      }, 400);
    }
    window.addEventListener("blur", clear);
    window.addEventListener("dismiss-tips", clear);
    function focused(e: Event) {
      if ((e.target as Element).matches(":focus-visible")) show(e);
    }
    document.addEventListener("focusin", focused);
    const events = [
      "visibilitychange",
      "pointerdown",
      "pointerout",
      "pointerup",
      "focusout",
      "scroll",
      "keydown",
    ];
    for (const name of events) document.addEventListener(name, clear, true);
    for (const name of ["pointerover"])
      document.addEventListener(name, show, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", focused);
      window.removeEventListener("blur", clear);
      window.removeEventListener("dismiss-tips", clear);
      for (const name of events)
        document.removeEventListener(name, clear, true);
      for (const name of ["pointerover"])
        document.removeEventListener(name, show, true);
    };
  }, []);
  return tip ? (
    <div
      role="tooltip"
      ref={(el) => {
        if (el) {
          const w = el.offsetWidth / 2 + 5;
          el.style.left = Math.min(innerWidth - w, Math.max(w, tip.x)) + "px";
        }
      }}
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
