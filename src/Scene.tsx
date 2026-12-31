import { useEffect, useRef, useContext, createContext } from "react";
import { Face } from "./Welcome";
export const Daylight = createContext(false);
// A fixed pixel grid keeps edges aligned at any desktop scale.
export function Scene() {
  const day = useContext(Daylight);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    let seed = 564;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function block(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    const sky = c.createLinearGradient(0, 0, 0, 114);
    (day
      ? ["#4978c5", "#7cb5eb", "#a2dbf7", "#ffe2c5", "#fff5d7"]
      : ["#181a42", "#353274", "#7752b0", "#ee87ac", "#ffc68f"]
    ).forEach((color, i) => sky.addColorStop(i / 4, color));
    c.fillStyle = sky;
    c.fillRect(0, 0, 480, 152);
    for (let i = 0; i < (day ? 0 : 165); i++) {
      const x = rnd() * 480,
        y = rnd() * 79;
      block(x, y, 1, 1, i % 3 ? "#c5c6fa99" : "#fff");
      if (i % 15 === 0) {
        block(x - 1, y, 3, 1, "#ffe2ad");
        block(x, y - 2, 1, 5, "#fff3c9");
      }
    }
    for (let i = 0; i < (day ? 0 : 24); i++)
      block(
        282 + i,
        40 - Math.floor(i / 2),
        1,
        1,
        "rgba(250,235,255," + (1 - i / 24) + ")",
      );
    for (const [r, col] of [
      [35, "#ffdeb510"],
      [27, "#ffe0ad22"],
      [21, "#ffe1bf44"],
      [17, "#fff6d0"],
    ] as const) {
      for (let y = -r; y <= r; y++) {
        let dx = Math.round(Math.sqrt(r * r - y * y));
        block(377 - dx, 38 + y, dx * 2, 1, col);
      }
    }
    for (let i = 0; i < 25; i++) {
      const x = rnd() * 480,
        y = 50 + rnd() * 45;
      for (let j = 0; j < 6; j++)
        block(
          x + rnd() * 32,
          y + rnd() * 5,
          6 + rnd() * 29,
          1 + rnd() * 2,
          day ? "#fffaf552" : "#ffb8d233",
        );
    }
    function pine(x: number, y: number, h: number, color: string, lit: string) {
      block(x - 1, y - h, 2, h, color);
      for (let k = 0; k < 4; k++) {
        const a = Math.floor(h * 0.18 * k);
        for (let j = 0; j < h * 0.28; j++) {
          const w = Math.floor(j * (0.37 + 0.105 * k) + rnd() * 1.6);
          block(x - w, y - h + a + j, w * 2 + 1, 1, color);
          if (j % 3 === 0)
            block(x - w, y - h + a + j, Math.max(1, w * 0.5), 1, lit);
        }
      }
    }
    for (let l = 0; l < 3; l++) {
      let drift = 0;
      for (let x = 0; x < 480; x++) {
        drift = drift * 0.94 + rnd() * 2 - 1;
        const h = Math.floor(
          88 +
            15 * l +
            9 * Math.sin(0.045 * x + l * 3) +
            6 * Math.cos(0.096 * x + l) +
            drift,
        );
        const col = (
          day
            ? ["#9988bb", "#527c9a", "#2c5867"]
            : ["#754d98", "#473a80", "#292756"]
        )[l];
        block(x, h, 1, 152 - h, col);
        if (l > 0 && x % 4 === 0) pine(x, h + 4, 6 + rnd() * 10, col, col);
      }
    }
    block(0, 116, 480, 38, day ? "#569abc" : "#564493");
    for (let i = 0; i < 320; i++)
      block(
        rnd() * 480,
        116 + rnd() * 36,
        rnd() * 15,
        1,
        day ? (i % 2 ? "#a1def6" : "#5290b8") : i % 2 ? "#9470bf" : "#3a3479",
      );
    for (let i = 0; i < 46; i++)
      block(370 + rnd() * 18, 116 + rnd() * 35, rnd() * 10, 1, "#ffb0be");
    for (let x = 235; x < 480; x++) {
      const y = 112 + Math.max(0, 321 - x) * 0.48 + Math.sin(x * 0.1) * 2;
      block(x, y, 1, 150, day ? "#193e46" : "#171831");
      block(x, y, 1, 4, day ? "#50966f" : "#3d3568");
      if (x % 4 === 0) block(x, y - 1, 4, 2, "#8b60a0");
    }
    for (const [x, h] of [
      [284, 35],
      [302, 47],
      [317, 28],
      [416, 56],
      [431, 78],
      [450, 61],
      [467, 95],
      [478, 63],
    ])
      pine(x, 116, h, day ? "#1a434e" : "#1d2044", day ? "#417e74" : "#524780");
    // Cabin, lit windows, shingles and chimney
    block(350, 85, 51, 27, "#241c3f");
    block(352, 88, 23, 24, "#75405a");
    for (let j = 0; j < 7; j++) block(352, 89 + j * 3, 23, 1, "#4a2a4c");
    block(388, 65, 6, 11, "#282044");
    block(387, 64, 8, 2, "#513356");
    for (let j = 0; j < 23; j++) {
      block(363 - j, 67 + j, 25 + 2 * j, 1, "#272043");
      block(365 + j, 67 + j, 22, 1, j % 4 ? "#56305a" : "#733d68");
      block(362 - j, 67 + j, 3, 1, "#ffac85");
      block(363 + j, 67 + j, 2, 1, "#ef7582");
    }
    block(361, 78, 5, 6, "#ffd180");
    block(362, 97, 7, 15, "#321e39");
    for (const x of [354, 381, 391]) {
      block(x, 94, 6, 9, "#ff965a");
      block(x, 94, 6, 6, "#ffe69d");
      block(x + 2, 94, 1, 9, "#804053");
      block(x, 98, 6, 1, "#804053");
    }
    for (let j = 0; j < 5; j++)
      block(390 + j * 2, 59 - j * 4, 4 + j, 3, "#f9d3eb55");
    for (let x = 323; x < 354; x += 6) {
      block(x, 103, 1, 9, "#231b40");
      block(x, 106, 6, 1, "#231b40");
    }
    for (let x = 303; x < 480; x += 2)
      if (rnd() > 0.5)
        block(x, 113 + rnd() * 6, 1, 2, rnd() > 0.5 ? "#ffac89" : "#85e7ce");
    for (let x = 0; x < 480; x += 6)
      if (x < 255 || x > 430)
        pine(x, 164, 18 + rnd() * 50, "#11152b", "#222048");
  }, [day]);
  return (
    <div className="scene" aria-hidden>
      <canvas ref={ref} width={480} height={152} />
      <img src={useContext(Face)} />
    </div>
  );
}

import { useState } from "react";
const petals = [
  "#ff9ea9",
  "#ffe393",
  "#b2abff",
  "#99fbd6",
  "#ffabdb",
  "#ffe69c",
  "#a0dfff",
  "#fdc591",
];
export function Garden({ plot = "flowers" }: { plot?: string }) {
  const [count, set] = useState(Number(localStorage[plot] || 0));
  useEffect(() => {
    const sync = () => set(Number(localStorage[plot] || 0));
    window.addEventListener("grow", sync);
    return () => window.removeEventListener("grow", sync);
  }, [plot]);
  const hold = useRef(0),
    start = useRef(0),
    consumed = useRef(false);
  const [progress, fill] = useState(0),
    [pop, burst] = useState(false);
  function stop() {
    cancelAnimationFrame(hold.current);
    fill(0);
  }
  function begin() {
    consumed.current = false;
    if (!count) return;
    start.current = performance.now();
    function frame() {
      const ratio = Math.min(1, (performance.now() - start.current) / 1150);
      fill(Math.max(0, (ratio - 0.2) / 0.8));
      if (ratio < 1) hold.current = requestAnimationFrame(frame);
      else {
        consumed.current = true;
        localStorage[plot] = "0";
        set(0);
        fill(0);
        burst(true);
      }
    }
    hold.current = requestAnimationFrame(frame);
  }
  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      cancelAnimationFrame(hold.current);
    };
  }, []);
  useEffect(() => {
    if (pop) {
      const id = setTimeout(() => burst(false), 550);
      return () => clearTimeout(id);
    }
  }, [pop]);
  function grow() {
    if (consumed.current) {
      consumed.current = false;
      return;
    }
    const next = count + 1;
    localStorage[plot] = String(next);
    set(next);
  }
  return (
    <button
      className="garden"
      onPointerDown={(e) => {
        if (e.button === 0) {
          e.currentTarget.setPointerCapture(e.pointerId);
          begin();
        }
      }}
      onPointerCancel={stop}
      onPointerUp={stop}
      onLostPointerCapture={stop}
      onKeyDown={(e) => {
        if (e.key === " " && !e.repeat) begin();
        else if (e.key === "Enter") consumed.current = false;
      }}
      onKeyUp={(e) => {
        if (e.key === " ") stop();
      }}
      onBlur={stop}
      onClick={grow}
      data-tip={count ? "Hold to clear the garden" : "Plant a flower"}
      aria-label={"Plant a flower"}
    >
      {progress > 0 && (
        <div
          className="holdRing"
          style={{
            background:
              "conic-gradient(#82ffda " + progress * 360 + "deg,#221b48 0)",
          }}
        />
      )}
      {pop && <div className="poof">✦　 ˚　✧　 ✦　 ˚　✧</div>}
      {Array.from({ length: Math.min(count, 10) }, (_, i) => {
        const level = Math.floor((count - i - 1) / 10),
          stage = Math.min(6, level);
        return (
          <svg
            key={i + "-" + level}
            style={{
              left: 5 + ((i * 3) % 10) * 9.4 + "%",
              bottom: 9 + (i % 2) * 17 + ((i * 7) % 9) + "%",
              color: petals[(i + Math.max(0, level - 6)) % 8],
              width: [3, 5, 7, 9, 10, 12, 13][stage] + "%",
            }}
            viewBox="0 0 9 12"
            shapeRendering="crispEdges"
          >
            <path
              fill="#71c99e"
              d="M4 5h1v7H4zM1 7h2v1h1v2H2V9H1zm7 1H6v1H5v2h2v-1h1z"
            />
            {stage >= 2 && (
              <path
                fill={
                  stage >= 4
                    ? ["#428a79", "#468987", "#38856b"][i % 3]
                    : "#5fc697"
                }
                d={
                  stage >= 4
                    ? "M4 0h1v2h1v2h1v2h1v2h1v2H0V8h1V6h1V4h1V2h1z"
                    : "M1 7h1V5h5v2h1v4H1z"
                }
              />
            )}
            {stage === 3 && (
              <path fill="#90db87" d="M0 11V8l2 2V7l2 3V6l2 4V8l3 3z" />
            )}
            {stage >= 6 && (
              <path fill="currentColor" d="M2 8h1v1H2zm4-1h1v1H6zM4 5h1v1H4z" />
            )}
            {stage >= 6 && (
              <path fill="currentColor" d="M2 7h2v2H2zm3-2h2v2H5z" />
            )}
            {stage === 1 && (
              <>
                {" "}
                <path fill="currentColor" d="M3 0h3v2h2v3H6v2H3V5H1V2h2z" />
                <path fill="#fff5c3" d="M4 2h1v3H4zM3 3h3v1H3z" />
              </>
            )}
          </svg>
        );
      })}
      <span>
        {count >= 60
          ? "+ Ripen fruit"
          : count
            ? "+ Tend garden"
            : "+ Plant a flower"}
      </span>
    </button>
  );
}
