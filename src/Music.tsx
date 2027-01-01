import { createPortal } from "react-dom";
import { useState, useEffect, useRef } from "react";
import {
  Music2,
  ListMusic,
  Play,
  Pause,
  Shuffle,
  Repeat,
  Repeat1,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Plus,
  X,
  Search,
  ArrowUp,
  ArrowDown,
  Heart,
  Disc3,
} from "lucide-react";
import "./music.css";
type Track = { file: File; id: string; name: string; liked: boolean };
function clock(v: number) {
  return Math.floor(v / 60) + ":" + String(Math.floor(v % 60)).padStart(2, "0");
}
function Jacket({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 500 230" className="jacket" aria-hidden="true">
      <defs>
        <linearGradient id="duskRadio" x2="0" y2="1">
          <stop stopColor="#24194b" />
          <stop offset=".58" stopColor="#a65fa7" />
          <stop offset="1" stopColor="#ffc58c" />
        </linearGradient>
        <radialGradient id="groove">
          <stop stopColor="#594074" />
          <stop offset=".6" stopColor="#211934" />
          <stop offset="1" stopColor="#171329" />
        </radialGradient>
      </defs>
      <rect width="500" height="230" fill="url(#duskRadio)" />
      {Array.from({ length: 53 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 47) % 497}
          cy={((i + 11) * 71) % 135}
          fill="white"
          opacity=".72"
          r={i % 5 === 0 ? 1.6 : 0.8}
        />
      ))}
      <circle cx="363" cy="79" r="38" fill="#ffdeb0" />
      <path
        fill="#795795"
        d="M0 150 60 94 175 165 266 137 306 151 410 97 500 141V230H0Z"
      />
      <path
        fill="#423467"
        d="M0 116 109 174 214 126 293 170 350 123 405 141 500 100V230H0Z"
      />
      <path fill="#211e46" d="M0 167 Q100 142 240 197 L500 145V230H0Z" />
      {Array.from({ length: 19 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            (i * 30 - 8) +
            " " +
            (188 + ((i * 17) % 30)) +
            ") scale(" +
            (0.54 + ((i * 3) % 7) / 10) +
            ")"
          }
          fill="#15142e"
          d="M-26 55 -14 25 -21 25 -8 0 -15 0 0 -39 15 0 8 0 21 25 14 25 26 55Z"
        />
      ))}
      <g className={playing ? "spinning" : ""}>
        <circle
          cx="204"
          cy="115"
          r="101"
          fill="url(#groove)"
          stroke="#c4a8fd"
          strokeWidth="2"
        />
        {Array.from({ length: 17 }, (_, i) => (
          <circle
            key={i}
            cx="204"
            cy="115"
            r={39 + i * 3.55}
            fill="none"
            stroke="#d4baff"
            opacity={i % 3 === 0 ? 0.26 : 0.13}
          />
        ))}
        <path
          fill="#d2afff"
          opacity=".16"
          d="M204 115 133 47Q161 19 190 18ZM204 115 275 183Q247 211 218 212Z"
        />
        <circle cx="204" cy="115" r="35" fill="#feb886" />
        <path d="M175 129 195 103 208 119 218 109 232 129" fill="#713d86" />
        <circle cx="204" cy="115" r="5" fill="#24194b" />
      </g>
    </svg>
  );
}
export function Music({
  active,
  bar,
  open,
}: {
  active: boolean;
  bar: HTMLDivElement | null;
  open: () => void;
}) {
  const [tracks, set] = useState<Track[]>([]),
    [id, pick] = useState(""),
    [playing, play] = useState(false),
    [error, warn] = useState(""),
    [query, filter] = useState(""),
    [favorites, fav] = useState(false),
    [order, mix] = useState<string[]>([]),
    [repeat, loop] = useState(0),
    [time, tick] = useState(0),
    [duration, total] = useState(0),
    [volume, gain] = useState(0.75),
    [muted, mute] = useState(false),
    [rate, speed] = useState(1);
  const audio = useRef<HTMLAudioElement>(null),
    input = useRef<HTMLInputElement>(null),
    auto = useRef(false);
  const index = tracks.findIndex((x) => x.id === id),
    current = tracks[index],
    file = current?.file;
  function start() {
    const a = audio.current;
    if (!a) return;
    warn("");
    void a.play().catch((e) => {
      if (e.name !== "AbortError" && a === audio.current && a.error == null)
        warn("Playback unavailable. Try a different audio file.");
    });
  }
  useEffect(() => {
    const a = audio.current;
    if (!file || !a) return;
    const url = URL.createObjectURL(file);
    warn("");
    tick(0);
    total(0);
    a.src = url;
    a.volume = volume;
    a.playbackRate = rate;
    a.muted = muted;
    if (auto.current) start();
    return () => {
      a.pause();
      a.removeAttribute("src");
      a.load();
      URL.revokeObjectURL(url);
    };
  }, [file]);
  function toggle() {
    const a = audio.current;
    if (a?.paused) start();
    else a?.pause();
  }
  function choose(t: Track, run = true) {
    if (id === t.id) {
      if (run) {
        audio.current!.currentTime = 0;
        start();
      }
      return;
    }
    auto.current = run;
    play(false);
    pick(t.id);
  }
  function step(direction: number, ended = false) {
    if (!current) return;
    if (ended && repeat === 2) {
      choose(current);
      return;
    }
    const queue = order.length
      ? order
          .flatMap((key) => tracks.find((t) => t.id === key) ?? [])
          .concat(tracks.filter((t) => !order.includes(t.id)))
      : tracks;
    const i = queue.indexOf(current) + direction;
    if (ended && i >= queue.length && !repeat) {
      play(false);
      return;
    }
    choose(queue[(i + queue.length) % queue.length]);
  }
  function shuffleQueue() {
    if (order.length) {
      mix([]);
      return;
    }
    if (!current) return;
    const rest = tracks.filter((t) => t !== current).map((t) => t.id);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    mix([current.id, ...rest]);
  }
  function add(files: FileList | null) {
    const fresh = Array.from(files || [])
      .filter(
        (f) =>
          f.type.startsWith("audio/") ||
          /\.(mp3|wav|m4a|aac|flac|ogg|opus|webm)$/i.test(f.name),
      )
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        name: file.name.replace(/\.[^.]+$/, ""),
        liked: false,
      }));
    if (!fresh.length) {
      warn("Choose a supported audio file.");
      return;
    }
    set((prev) => [...prev, ...fresh]);
    filter("");
    fav(false);
    if (!current) choose(fresh[0], false);
  }
  function remove(t: Track) {
    const rest = tracks.filter((x) => x !== t);
    set(rest);
    if (id === t.id) {
      if (rest.length) choose(rest[Math.min(index, rest.length - 1)], playing);
      else {
        pick("");
        play(false);
        warn("");
        tick(0);
        total(0);
        fav(false);
        mix([]);
      }
    }
  }
  function swap(i: number, d: number) {
    mix([]);
    const list = tracks.slice();
    [list[i], list[i + d]] = [list[i + d], list[i]];
    set(list);
  }
  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat ||
        (e.target as HTMLElement)?.closest(
          "button,input,select,textarea,[contenteditable]",
        )
      )
        return;
      const a = audio.current;
      if (!a) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        a.currentTime = Math.max(
          0,
          Math.min(duration, a.currentTime + (e.key === "ArrowRight" ? 5 : -5)),
        );
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, duration]);
  const shown = tracks.filter(
    (x) =>
      (!favorites || x.liked) &&
      x.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="soundRoom" hidden={!active}>
      {bar &&
        current &&
        !active &&
        createPortal(
          <>
            <button
              aria-label={playing ? "Pause music" : "Resume music"}
              data-tip={playing ? "Pause music" : "Resume music"}
              onClick={toggle}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              aria-label="Return to music"
              onClick={open}
              data-tip={current.name}
            >
              <Music2 />
              <bdi>{current.name}</bdi>
            </button>
          </>,
          bar,
        )}
      <main className="deck">
        <div className="deckTop">
          <h1>
            <Disc3 />
            Music
          </h1>
          <input
            hidden
            type="file"
            aria-label="Audio files"
            multiple
            accept="audio/*,.flac,.opus,.m4a,.ogg"
            ref={input}
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
          <button className="primary" onClick={() => input.current?.click()}>
            <Plus />
            Add music
          </button>
        </div>
        <div className="deckGrid">
          <section className="now">
            <Jacket playing={playing} />
            <h2 dir="auto">{current?.name || "Your listening room"}</h2>
            <small>
              {current
                ? file?.name.split(".").pop()?.toUpperCase() +
                  " · " +
                  (file!.size / 1048576).toFixed(2) +
                  " MiB"
                : "Add local audio to begin"}
            </small>
            {file && (
              <audio
                ref={audio}
                preload="metadata"
                onLoadedMetadata={(e) =>
                  total(
                    Number.isFinite(e.currentTarget.duration)
                      ? e.currentTarget.duration
                      : 0,
                  )
                }
                onTimeUpdate={(e) => tick(e.currentTarget.currentTime)}
                onPlay={() => play(true)}
                onPause={() => play(false)}
                onEnded={() => step(1, true)}
                onError={() => {
                  play(false);
                  warn("Could not decode this track. Try MP3 or WAV.");
                }}
              />
            )}
            <div className="timeline">
              {clock(time)}
              <input
                type="range"
                aria-label="Seek track"
                min="0"
                max={duration || 1}
                step=".01"
                disabled={!duration}
                value={time}
                onChange={(e) => {
                  tick((audio.current!.currentTime = Number(e.target.value)));
                }}
              />
              {clock(duration)}
            </div>
            <div className="transport">
              <button
                aria-label="Shuffle"
                aria-pressed={order.length > 0}
                disabled={!current}
                onClick={shuffleQueue}
              >
                <Shuffle />
              </button>
              <button
                aria-label="Previous track"
                disabled={!current}
                onClick={() => step(-1)}
              >
                <SkipBack />
              </button>
              <button
                className="discPlay"
                aria-label={playing ? "Pause track" : "Play track"}
                disabled={!current}
                onClick={toggle}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button
                aria-label="Next track"
                disabled={!current}
                onClick={() => step(1)}
              >
                <SkipForward />
              </button>
              <button
                aria-label={["Repeat off", "Repeat all", "Repeat one"][repeat]}
                aria-pressed={repeat !== 0}
                onClick={() => loop((repeat + 1) % 3)}
              >
                {repeat === 2 ? <Repeat1 /> : <Repeat />}
              </button>
            </div>
            <div className="mixRow">
              <button
                aria-label={muted ? "Unmute music" : "Mute music"}
                onClick={() => {
                  if (audio.current) audio.current.muted = !muted;
                  mute(!muted);
                }}
              >
                {muted || !volume ? <VolumeX /> : <Volume2 />}
              </button>
              <input
                aria-label="Music volume"
                type="range"
                min={0}
                max={1}
                step=".01"
                value={volume}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  gain(n);
                  mute(false);
                  if (audio.current) {
                    audio.current.volume = n;
                    audio.current.muted = false;
                  }
                }}
              />
              <select
                aria-label="Playback speed"
                value={rate}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  speed(n);
                  if (audio.current) audio.current.playbackRate = n;
                }}
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((n) => (
                  <option key={n} value={n}>
                    {n}×
                  </option>
                ))}
              </select>
            </div>
            {error && (
              <small className="trackError" role="status">
                {error}
              </small>
            )}
          </section>
          <section className="queuePanel">
            <div className="deckTop">
              <strong>
                <ListMusic />
                Queue · {tracks.length}
              </strong>
              <button
                aria-label="Show favorites"
                aria-pressed={favorites}
                onClick={() => fav(!favorites)}
              >
                <Heart />
              </button>
            </div>
            <label>
              <Search />
              <input
                value={query}
                aria-label="Search queue"
                placeholder="Search tracks"
                onChange={(e) => filter(e.target.value)}
              />
            </label>
            <div className="tracks">
              {!shown.length && (
                <div className="quietQueue">
                  <Music2 />
                  {tracks.length ? "No matching tracks" : "Your queue is empty"}
                  <small>
                    {!tracks.length &&
                      "Choose one or more files from this device."}
                  </small>
                </div>
              )}
              {shown.map((t) => {
                const i = tracks.indexOf(t);
                return (
                  <div className="song" key={t.id} aria-current={t.id === id}>
                    <button
                      onClick={() => choose(t)}
                      aria-label={"Play " + t.name}
                    >
                      <span>{id === t.id && playing ? <Music2 /> : i + 1}</span>
                      <bdi>{t.name}</bdi>
                    </button>
                    <button
                      aria-pressed={t.liked}
                      aria-label={"Favorite " + t.name}
                      onClick={() =>
                        set(
                          tracks.map((x) =>
                            x === t ? { ...t, liked: !t.liked } : x,
                          ),
                        )
                      }
                    >
                      <Heart />
                    </button>
                    <button
                      disabled={!i}
                      aria-label={"Move up " + t.name}
                      onClick={() => swap(i, -1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      disabled={i === tracks.length - 1}
                      aria-label={"Move down " + t.name}
                      onClick={() => swap(i, 1)}
                    >
                      <ArrowDown />
                    </button>
                    <button
                      aria-label={"Remove " + t.name}
                      onClick={() => remove(t)}
                    >
                      <X />
                    </button>
                  </div>
                );
              })}
            </div>
            <small>Local files · Queue clears on exit</small>
          </section>
        </div>
      </main>
    </div>
  );
}
