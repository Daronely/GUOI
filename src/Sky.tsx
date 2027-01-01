import { saved } from "./Welcome";
import { memo } from "react";
export const Sky = memo(function Sky({ face }: { face: string }) {
  const now = new Date(),
    hour = now.getHours(),
    phase = hour < 6 || hour >= 19 ? "night" : hour < 10 ? "sunrise" : "noon";
  const stars = Array.from({ length: 74 }, (_, i) => ({
    x: (i * 113) % 960,
    y: (i * 71) % 159,
    r: 0.5 + (i % 5) * 0.27,
  }));
  return (
    <div className={"sky lagoon " + phase}>
      <svg
        viewBox="0 0 960 310"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="evening" x2="0" y2="1">
            <stop stopColor="#181848" />
            <stop offset=".32" stopColor="#53448d" />
            <stop offset=".6" stopColor="#e28eab" />
            <stop offset=".72" stopColor="#ffd39a" />
          </linearGradient>
          <radialGradient id="glow">
            <stop stopColor="#ffefbe" />
            <stop offset="1" stopColor="#ffc394" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lake" x2="0" y2="1">
            <stop stopColor="#9673af" />
            <stop offset=".58" stopColor="#4b528c" />
            <stop offset="1" stopColor="#212853" />
          </linearGradient>
          <linearGradient id="mist">
            <stop stopColor="#a2ffdc" stopOpacity="0" />
            <stop offset=".6" stopColor="#91eee5" stopOpacity=".28" />
            <stop offset="1" stopColor="#cfb0ff" stopOpacity="0" />
          </linearGradient>
          <path
            id="fir"
            d="M0 0l-9 18 5-1-10 15 7-2-10 15 14-3v9h6v-9l14 3-10-15 7 2-10-15 5 1Z"
          />
        </defs>
        <path d="M0 0h960v310H0Z" fill="url(#evening)" />
        <path
          className="aurora"
          d="M206 176Q420 20 508 84T944 -4L962 32Q696 162 526 119T206 176"
          fill="url(#mist)"
        />
        <circle cx="758" cy="107" r="150" fill="url(#glow)" />
        <circle cx="758" cy="107" r="39" fill="#fff3cf" />
        {stars.map(({ x, y, r }, i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="#fff8de"
            opacity={0.48 + (i % 3) * 0.21}
          />
        ))}
        <path
          d="M238 204L429 125 501 162 558 133 659 188 711 168 756 189 869 119 960 148V227H238Z"
          fill="#775b99"
        />
        <path
          d="M0 203L334 117 461 154 588 203 743 207 864 163 960 121V220H0Z"
          fill="#504a82"
        />
        <path d="M0 208h960v102H0Z" fill="url(#lake)" />
        {Array.from({ length: 47 }, (_, i) => (
          <rect
            key={i}
            rx="1"
            x={730 + Math.sin(i * 5) * i * 0.85}
            y={210 + i * 2.2}
            width={8 + ((i * 31) % 58)}
            height={1 + (i % 2)}
            fill="#ffdfa9"
            opacity={0.65 - i * 0.011}
          />
        ))}
        <g fill="#303664">
          {Array.from({ length: 39 }, (_, i) => (
            <use
              key={i}
              href="#fir"
              transform={
                "translate(" +
                (355 + i * 15) +
                " " +
                (179 + Math.sin(i * 0.5) * 9) +
                ") scale(" +
                ((i % 4) + 2) * 0.17 +
                ")"
              }
            />
          ))}
        </g>
        <path
          fill="#272651"
          d="M0 196Q368 159 557 212L632 224 459 234 512 246 325 264H0ZM960 178L860 198 773 214 913 225 960 215Z"
        />
        <g fill="#141537">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <use
              key={i}
              href="#fir"
              transform={
                "translate(" +
                (966 - 23 * i) +
                " " +
                (72 + i * 27 - (i % 2) * 32) +
                ") scale(" +
                (3.8 - i * 0.54) +
                ")"
              }
            />
          ))}
        </g>
        <g transform="translate(796 187)">
          <path d="M0 5h42v23H0z" fill="#452d52" />
          <path d="M-6 7L10-9H33L49 7Z" fill="#231e44" />
          <path d="M5 12h6v9H5zm10 0h6v9h-6zm13 0h9v16h-9z" fill="#ffda8a" />
        </g>
        <path d="M0 234Q274 200 526 271T960 236V310H0Z" fill="#171634" />
        {Array.from({ length: 39 }, (_, i) => (
          <circle
            key={i}
            cx={398 + ((i * 71) % 558)}
            cy={260 + 26 * Math.sin(i)}
            r={1 + (i % 3) * 0.5}
            fill={i % 2 ? "#ffd797" : "#a9ffe2"}
            className="sparkle"
            style={{ animationDelay: -i * 0.25 + "s" }}
          />
        ))}
      </svg>
      <div className="swing">
        <img
          className={["", "bob", "wave"][saved().Motion]}
          alt=""
          src={face}
        />
      </div>
    </div>
  );
});
