import { useEffect, useRef, useState } from "react";
export function Bird({ still }: { still: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hop, jump] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    let animation: Animation | undefined;
    function fly() {
      const target = document.querySelector('.labTabs [aria-label="AI"]');
      const rect = target?.getBoundingClientRect();
      const x = (rect?.left ?? 106) + (rect?.width ?? 32) / 2 - 16,
        y = rect ? Math.max(38, rect.y - 26) : innerHeight - 68;
      animation?.cancel();
      if (still) return;
      const frame = (left: number, top: number, offset: number) => ({
        transform: `translate3d(${left - el.offsetLeft}px,${top - el.offsetTop}px,0)`,
        offset,
      });
      animation = el.animate(
        [
          frame(x, y, 0),
          frame(x, y, 0.24),
          frame(innerWidth * 0.34, innerHeight * 0.23, 0.39),
          frame(innerWidth - 110, innerHeight * 0.54, 0.55),
          frame(innerWidth - 110, innerHeight - 72, 0.62),
          frame(innerWidth - 110, innerHeight - 72, 0.79),
          frame(innerWidth * 0.48, innerHeight * 0.29, 0.91),
          frame(x, y, 1),
        ],
        { duration: 19500, iterations: Infinity, easing: "ease-in-out" },
      );
    }
    fly();
    window.addEventListener("resize", fly);
    return () => {
      animation?.cancel();
      window.removeEventListener("resize", fly);
    };
  }, [still, hop]);
  return (
    <button
      ref={ref}
      className="bird"
      aria-label="Pet Pip"
      onClick={() => jump(hop + 1)}
    >
      <svg viewBox="0 0 36 32">
        <path fill="#5d54aa" d="M2 20l10 1 4 7H4l3-3z" />
        <path
          d="M8 20Q9 11 16 9Q24-3 30 12Q35 30 15 28Q8 27 8 20"
          fill="#79dded"
        />
        <path fill="#ffdfa4" d="M31 12l5 3-5 2M17 27v4h2v-4m4 0v4h2v-4" />
        <circle cx="25" cy="12" r="2.2" fill="#19172c" />
        <path className="wing" d="M20 20Q5 8 4 15T20 24Z" fill="#9186fc" />
      </svg>
    </button>
  );
}
