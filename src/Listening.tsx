import { useEffect, useState, type RefObject } from "react";
import { Download, Play, Pause, Check, Volume2, VolumeX } from "lucide-react";
import { invoke, isTauri } from "@tauri-apps/api/core";
const clock = (n: number) =>
  Math.floor(n / 60) + ":" + String(Math.floor(n) % 60).padStart(2, "0");
export function Listening({
  audio,
  player,
}: {
  audio: string;
  player: RefObject<HTMLAudioElement | null>;
}) {
  const [playing, set] = useState(false),
    [time, seek] = useState(0),
    [duration, total] = useState(0),
    [muted, mute] = useState(false),
    [status, say] = useState(""),
    [peaks, draw] = useState<number[]>([]);
  useEffect(() => {
    let live = true;
    const bytes = Uint8Array.from(atob(audio.split(",")[1]), (x) =>
      x.charCodeAt(0),
    );
    const context = new OfflineAudioContext(1, 1, 16000);
    void context
      .decodeAudioData(bytes.buffer)
      .then((b) => {
        const samples = b.getChannelData(0),
          count = 96;
        if (live)
          draw(
            Array.from({ length: count }, (_, i) => {
              let max = 0;
              for (
                let j = Math.floor((i * samples.length) / count);
                j < ((i + 1) * samples.length) / count;
                j += 3
              )
                max = Math.max(max, Math.abs(samples[j]));
              return max;
            }),
          );
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [audio]);
  async function save() {
    try {
      if (isTauri()) {
        const ok = await invoke<boolean>("export_wave", {
          audio: audio.split(",")[1],
        });
        say(ok ? "Saved" : "");
      } else {
        const link = document.createElement("a");
        link.href = audio;
        link.download = "GUOI-voice.wav";
        link.click();
      }
    } catch (e) {
      say(String(e));
    }
  }
  return (
    <div className="listen">
      <audio
        ref={player}
        src={audio}
        onLoadedMetadata={(e) => total(e.currentTarget.duration || 0)}
        onPlay={() => set(true)}
        onPause={() => set(false)}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
        onError={() => say("Audio unavailable")}
      />
      <button
        className="playOrb"
        aria-label={playing ? "Pause recording" : "Play recording"}
        onClick={() =>
          playing
            ? player.current?.pause()
            : void player.current
                ?.play()
                .catch(() => say("Playback unavailable"))
        }
      >
        {playing ? <Pause /> : <Play />}
      </button>
      <div className="waveTrack">
        <div className="peaks">
          {peaks.map((v, i) => (
            <span
              key={i}
              style={{
                height: Math.min(100, 9 + Math.sqrt(v) * 96) + "%",
                background:
                  i / peaks.length < time / duration
                    ? "var(--mint)"
                    : "var(--violet)",
              }}
            />
          ))}
        </div>
        <input
          aria-label="Recording position"
          type="range"
          min={0}
          max={duration || 1}
          step=".01"
          value={time}
          onChange={(e) => {
            if (player.current) player.current.currentTime = +e.target.value;
          }}
        />
        <small>
          {clock(time)} / {clock(duration)}
        </small>
        <small role="status">Audio ready</small>
      </div>
      <button
        aria-label={muted ? "Unmute" : "Mute"}
        onClick={() => {
          if (player.current) player.current.muted = !muted;
          mute(!muted);
        }}
      >
        {muted ? <VolumeX /> : <Volume2 />}
      </button>
      <button onClick={save} aria-label="Download WAV">
        {status === "Saved" ? <Check /> : <Download />} WAV
      </button>
      {status && <small>{status}</small>}
    </div>
  );
}
