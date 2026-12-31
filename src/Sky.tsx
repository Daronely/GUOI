import { saved } from "./Welcome";
export function Sky({ face }: { face: string }) {
  const hour = new Date().getHours();
  const weather = ["Clear", "Mist", "Rain"][
    (new Date().getDate() + Math.floor(hour / 4)) % 3
  ];
  return (
    <div
      className={
        "sky " +
        weather +
        " " +
        (hour < 6 || hour > 18 ? "night" : hour < 10 ? "sunrise" : "noon")
      }
    >
      <svg
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 900 300"
        width="100%"
        height="100%"
      >
        <defs>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop stopColor="#26275a" />
            <stop offset=".58" stopColor="#9466ab" />
            <stop offset="1" stopColor="#ffb890" />
          </linearGradient>
          <radialGradient id="halo">
            <stop stopColor="#ffe8a8" />
            <stop offset="1" stopColor="#ffbebe" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path fill="url(#dusk)" d="M0 0H900V300H0Z" />
        <circle cx="760" cy="92" r="165" fill="url(#halo)" />
        <circle cx="760" cy="92" r="49" fill="#fff0c4" />
        {Array.from({ length: 65 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 137) % 900}
            cy={(i * 37) % 158}
            r={(i % 4) * 0.43 + 0.44}
            fill="white"
            opacity=".72"
          />
        ))}
        <path
          fill="#634d8a"
          d="M0 270L270 111L380 170L445 120L568 191L640 160L691 176L860 100L900 130V300H0Z"
        />
        <path fill="#403970" d="M0 245Q150 125 380 200T900 148V300H0Z" />
        {Array.from({ length: 30 }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              i * 33 +
              " " +
              (224 + Math.sin(i / 3) * 20) +
              ") scale(" +
              (1 + (i % 3) * 0.55) +
              ")"
            }
            fill="#2d2c56"
            d="M0 20L-15 12L-6 12L-13 3L-6 4L0 -15L7 4L12 3L7 12L16 13L0 20V40H-2Z"
          />
        ))}
        <path fill="#201e42" d="M0 176Q178 145 388 237T900 198V300H0Z" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle
            key={i}
            cx={400 + ((i * 71) % 520)}
            cy={266 + Math.sin(i * 4) * 29}
            r="2.4"
            fill="#ffe29f"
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
}
