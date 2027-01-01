import { useEffect, useState, useRef } from "react";
import { Timer, Flower2, CloudRain, Trees, Coffee, Medal } from "lucide-react";
import { Garden, Scene } from "./Scene";
type Note = { at: number; what: string };
const activity = "activity";
export function World({
  root,
  open,
  show,
}: {
  root: string;
  open: boolean;
  show: () => void;
}) {
  const key = "plot:" + root,
    journal = "journal:" + root;
  const [time, tick] = useState(Date.now),
    [end, timer] = useState(0),
    [notes, write] = useState<Note[]>([]),
    [badges, enable] = useState(localStorage.badges === "yes"),
    [reaction, react] = useState("");
  const [levels, mix] = useState([0, 0, 0]),
    sound = useRef<AudioContext | null>(null),
    gains = useRef<GainNode[]>([]);
  function adjust(i: number, n: number) {
    if (!sound.current) {
      const ctx = (sound.current = new AudioContext());
      gains.current = levels.map((_, idx) => {
        const buf = ctx.createBuffer(1, 6 * ctx.sampleRate, ctx.sampleRate);
        const a = buf.getChannelData(0);
        for (let j = 0; j < a.length; j++) {
          const t = j / ctx.sampleRate,
            noise = Math.random() - 0.5;
          a[j] =
            idx === 0
              ? noise * 0.55
              : idx === 1
                ? noise * (0.5 + 0.35 * Math.sin(Math.PI * t)) +
                  0.12 *
                    Math.sin(14700 * t + 10 * Math.sin(t * 52)) *
                    Math.exp(-((t - 2) ** 2) * 32)
                : noise * (0.45 + 0.1 * Math.sin(Math.PI * t * 4)) +
                  (j % 95000 < 70 ? 0.4 * noise : 0);
        }
        const source = ctx.createBufferSource(),
          f = ctx.createBiquadFilter(),
          g = ctx.createGain();
        f.type = idx === 0 ? "highpass" : "lowpass";
        f.frequency.value = [900, 2600, 620][idx];
        source.buffer = buf;
        source.loop = true;
        g.gain.value = 0;
        source.connect(f).connect(g).connect(ctx.destination);
        source.start();
        return g;
      });
    }
    void sound.current.resume();
    gains.current[i].gain.setTargetAtTime(
      n / 250,
      sound.current.currentTime,
      0.15,
    );
    mix(levels.map((x, j) => (i === j ? n : x)));
  }
  useEffect(
    () => () => {
      void sound.current?.close();
    },
    [],
  );
  useEffect(() => {
    write(JSON.parse(localStorage[journal] || "[]"));
    timer(0);
  }, [journal]);
  useEffect(() => {
    let last = Date.now(),
      minutes = 0,
      id = 0;
    const mark = () => {
      last = Date.now();
    };
    const interval = setInterval(() => {
      if (
        !document.hidden &&
        Date.now() - last < 60000 &&
        root &&
        ++minutes % 5 === 0
      )
        record("Five active minutes");
    }, 60000);
    function record(what: string) {
      if (!root) return;
      const rows = [
        { what, at: Date.now() },
        ...JSON.parse(localStorage[journal] || "[]"),
      ].slice(0, 60);
      write(rows);
      localStorage[journal] = JSON.stringify(rows);
      if (what !== "Error") {
        localStorage[key] = String(Number(localStorage[key] || 0) + 1);
        window.dispatchEvent(new Event("grow"));
      }
      if (what === "Five active minutes") return;
      react(what);
      clearTimeout(id);
      id = window.setTimeout(() => react(""), 2200);
    }
    const handle = (e: Event) => record((e as CustomEvent).detail);
    window.addEventListener(activity, handle);
    window.addEventListener("pointerdown", mark);
    window.addEventListener("keydown", mark);
    return () => {
      clearTimeout(id);
      clearInterval(interval);
      window.removeEventListener(activity, handle);
      window.removeEventListener("pointerdown", mark);
      window.removeEventListener("keydown", mark);
    };
  }, [journal]);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const now = Date.now();
      tick(now);
      if (now >= end) {
        timer(0);
        window.dispatchEvent(
          new CustomEvent(activity, { detail: "Focus complete" }),
        );
      }
    }, 1000);
    return () => clearInterval(id);
  }, [end]);
  const seconds = Math.max(0, Math.ceil((end - time) / 1000));
  const clock =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  return (
    <>
      {(!!end || reaction) && !open && (
        <button className="sessionTime" onClick={show}>
          <Timer />
          {reaction || clock}
        </button>
      )}
      {!!end && (
        <div
          className="focusTint"
          style={{ opacity: (1 - seconds / 1500) * 0.12 }}
        />
      )}
      {open && (
        <div className="shade">
          <section role="dialog" aria-label="Memory Lane" className="room">
            <h2>
              Memory Lane
              <i />
              <button onClick={show}>Done</button>
            </h2>
            <div className="horizon">
              <Scene />
              <Garden key={root} plot={key} />
            </div>
            <div className="tools">
              <button
                onClick={() => {
                  tick(Date.now());
                  timer(end ? 0 : Date.now() + 1500000);
                }}
              >
                <Timer />
                {end ? "Stop · " + clock : "Focus · 25 minutes"}
              </button>
              <button
                aria-pressed={badges}
                onClick={() => {
                  localStorage.badges = badges ? "no" : "yes";
                  enable(!badges);
                }}
              >
                <Medal />
                Badges {badges ? "on" : "off"}
              </button>
            </div>
            {badges && (
              <p>
                {notes.some((x) => x.what === "Commit")
                  ? "◆ First commit "
                  : ""}
                {notes.some((x) => x.what === "Focus complete")
                  ? "◆ Quiet mind "
                  : ""}
                {notes.some((x) => x.what === "Saved") ? "◆ First save " : ""}
              </p>
            )}
            <div className="tools">
              {[CloudRain, Trees, Coffee].map((Icon, i) => (
                <label key={i}>
                  <Icon />
                  {["Rain", "Forest", "Café"][i]}
                  <input
                    type="range"
                    aria-label={["Rain", "Forest", "Café"][i]}
                    value={levels[i]}
                    onChange={(e) => adjust(i, +e.target.value)}
                  />
                </label>
              ))}
            </div>
            {notes.length ? (
              notes.map((x, i) => (
                <div key={i} className="tools">
                  <Flower2
                    color={x.what === "Error" ? "var(--error)" : "var(--mint)"}
                  />
                  {x.what}
                  <i />
                  <small>{new Date(x.at).toLocaleString()}</small>
                </div>
              ))
            ) : (
              <p>Save a file to grow your first flower.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
