import { useEffect, useRef, useState } from "react";

const supports =
  ".widgetGrid>section,.widgetSkin,.paper,.notebook .noteItem,.quickNote,.sessionTime,.installStrip,.codeStart .recentDesk,.labTabs button,.shelf button,.codeCards button,.deskActions button,.hero .primary,.labs fieldset,.modelRoom section,.listen,.editor>.bar,.welcome button,.recentDesk,.machines .tools button,.hubScroll .recent button,.hero button,.editor .output,.waveTrack,.labs .model,.labs textarea,.workspace aside .tree button";
type Point = { x: number; y: number };
export function Bird({ still, pace }: { still: boolean; pace: number }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [heart, love] = useState(0);
  const touched = useRef(0);
  useEffect(() => {
    const greet = (e: Event) => {
      if (
        ["Commit", "Success", "Focus complete"].includes(
          (e as CustomEvent).detail,
        )
      )
        love((n) => n + 1);
    };
    window.addEventListener("activity", greet);
    return () => window.removeEventListener("activity", greet);
  }, []);
  useEffect(() => {
    if (!heart) return;
    const id = setTimeout(() => love(0), 1300);
    return () => clearTimeout(id);
  }, [heart]);
  useEffect(() => {
    const el = ref.current!;
    let target: HTMLElement | null = null,
      from: Point | undefined,
      start = 0,
      next = 0,
      frame = 0,
      timer = 0,
      index = 0,
      preen = 0;
    const point = (node: HTMLElement): Point | null => {
      const b = node.getBoundingClientRect();
      if (
        b.width < 30 ||
        b.height < 13 ||
        b.top < 75 ||
        b.top > innerHeight - 29 ||
        b.left < 0 ||
        b.right > innerWidth + 1
      )
        return null;
      const x = b.left + b.width * (b.width > 220 ? 0.81 : 0.5);
      if (!node.contains(document.elementFromPoint(x, b.top + 6))) return null;
      return {
        x: Math.max(5, Math.min(innerWidth - 45, x - 20)),
        y: b.top - 34,
      };
    };
    const perch = (): Point => ({
      x: Math.max(8, innerWidth * 0.71),
      y: innerHeight - 71,
    });
    function tick(t: number) {
      const urgent =
        document.querySelector<HTMLElement>(".sessionTime") ||
        document.querySelector<HTMLElement>(".installStrip");
      const priority = urgent && point(urgent);
      const force = priority && urgent !== target;
      let dest = target?.isConnected ? point(target) : null;
      if (
        force ||
        !dest ||
        (!still && !priority && t > next && t > touched.current && !from)
      ) {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(supports),
        ).filter((n) => n !== target && point(n));
        const pick = force
          ? urgent
          : (!target &&
              nodes.find((n) => n.matches('.labTabs [aria-label="AI"]'))) ||
            nodes.find(
              (n) =>
                n.matches(".labTabs button") &&
                n.getAttribute("aria-pressed") === "true",
            ) ||
            nodes.find((n) => n.matches(".labTabs button")) ||
            nodes[index++ % nodes.length] ||
            (dest ? target : null);
        if (pick !== target || !start) {
          if (!still && start && el.style.transform) {
            const box = el.getBoundingClientRect();
            from = { x: box.left, y: box.top };
          }
          target = pick;
          dest = target ? point(target) : null;
          start = t;
          next = t + 4200 + pace * 65;
          preen = t + 2500;
        } else next = t + 3600;
      }
      let { x, y } = dest || perch();
      if (from) {
        const u = Math.min(1, (t - start) / (priority ? 600 : 980 + pace * 6));
        const f = u * u * (3 - 2 * u);
        el.dataset.left = String(x < from.x);
        x = from.x + (x - from.x) * f;
        y = Math.max(
          8,
          from.y +
            (y - from.y) * f -
            Math.sin(Math.PI * u) * Math.min(110, innerHeight * 0.17),
        );
        if (u === 1) from = undefined;
      }
      el.dataset.pose = from
        ? "flight"
        : !still && t > preen && t < preen + 860
          ? "preen"
          : "rest";
      el.style.transform =
        "translate3d(" +
        Math.max(2, Math.min(innerWidth - 41, x)) +
        "px," +
        Math.min(innerHeight - 37, y) +
        "px,0)";
      if (from) frame = requestAnimationFrame(tick);
      else
        timer = window.setTimeout(
          () => (frame = requestAnimationFrame(tick)),
          target ? 110 : 380,
        );
    }
    frame = requestAnimationFrame(tick);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [still, pace]);
  return (
    <button
      ref={ref}
      className="bird"
      aria-label="Pet Pip"
      onClick={() => {
        touched.current = performance.now() + 1600;
        love((n) => n + 1);
      }}
    >
      <svg viewBox="0 0 44 40" aria-hidden="true">
        <g
          stroke="#474066"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path fill="#c4caef" d="M14 23L2 18l3 7-3 2 13 2" />
          <path
            d="M20 33v5h3m4-5v5h3"
            fill="none"
            stroke="#c48047"
            strokeWidth="2"
          />
          <path
            fill="#fffdf7"
            d="M8 21Q15 19 19 15Q28 11 36 20Q37 36 23 36Q11 36 8 21Z"
          />
          <path
            fill="#d6dbfa"
            stroke="none"
            d="M10 23Q20 38 35 28Q31 35 23 35Q13 35 10 23"
          />
          <g className="pipHead">
            <path fill="#ffbd51" d="M37 16l6 3-6 2z" />
            <path
              fill="white"
              d="M17 18Q17 10 23 8L19 3L27 6L28 2L31 7Q39 9 38 18Q38 25 29 26Q20 26 17 18Z"
            />
            <ellipse
              cx="31"
              cy="15"
              rx="2.5"
              ry="3"
              fill="#282238"
              stroke="none"
            />
            <circle cx="32" cy="14" r="1" fill="white" stroke="none" />
            <ellipse
              cx="27"
              cy="20"
              rx="3"
              ry="1.7"
              fill="#ffa8a0"
              stroke="none"
            />
          </g>
          <g className="wing">
            <path
              d="M24 24Q21 17 14 21L6 24Q8 28 12 28Q19 34 24 24Z"
              fill="#f4f3ff"
            />
            <path d="M12 26l4-2m0 4 4-3" stroke="#acaad6" />
          </g>
        </g>
      </svg>
      {heart > 0 && (
        <svg key={heart} className="pipLove" viewBox="0 0 20 18">
          <path
            fill="#ff7291"
            stroke="#fff"
            d="M10 17 2 9C-3 2 6-3 10 4 14-3 23 2 18 9Z"
          />
        </svg>
      )}
    </button>
  );
}
