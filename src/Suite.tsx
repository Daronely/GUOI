import { listen } from "@tauri-apps/api/event";
import { useState, useEffect, useContext, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  ArrowUpRight,
  FolderOpen,
  FlaskConical,
  Send,
  Settings2,
  AudioLines,
  Download,
  MessageCircle,
  Check,
  Paintbrush,
} from "lucide-react";
import { CodeMark } from "./Workbench";
import { Sky } from "./Sky";
import { Monitor, ChevronDown } from "lucide-react";
import { Face } from "./Welcome";
import guide from "./companion.md?raw";
type Message = { role: string; content: string };
type Proposal = { folder?: string; file?: string; text?: string };
const providers = [
  ["Local · Qwen", "", "Qwen 2.5 1.5B"],
  [
    "Groq",
    "https://api.groq.com/openai/v1/chat/completions",
    "llama-3.3-70b-versatile",
  ],
  ["OpenAI", "https://api.openai.com/v1/chat/completions", "gpt-4.1-mini"],
  [
    "Gemini",
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    "gemini-2.5-flash",
  ],
  [
    "OpenRouter",
    "https://openrouter.ai/api/v1/chat/completions",
    "openai/gpt-4.1-mini",
  ],
  ["Custom", "http://localhost:11434/v1/chat/completions", ""],
];
const engine = (op: string, text = "", messages: Message[] = []) =>
  invoke<string>("engine", { op, text, messages });
const models = [
  [
    "gooya",
    "Gooya · Persian",
    "Negara + RizehPizeh v2 · 69 MB",
    "installGooya",
  ],
  ["speak", "Amir · Persian", "Piper · 63 MB", "installVoice"],
  ["chat", "Qwen 2.5 · Chat", "1.5B Instruct · 1.12 GB", "installChat"],
];
type Transfer = {
  stage: string;
  file: string;
  done: number;
  total: number;
  speed: number;
};
function Meter({ data }: { data: Transfer & { at: number } }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const { stage, file, done, total, speed, at } = data;
  const elapsed = Math.max(0, Math.floor((now - at) / 1000));
  const downloading = stage === "Downloading";
  const label = (n: number) =>
    n < 1000000
      ? (n / 1000).toFixed(1) + " KB"
      : (n / 1000000).toFixed(1) + " MB";
  return (
    <section className="meter" role="status">
      <div>
        <b>{stage}</b> {file}
        <i />
        {downloading && total > 0
          ? Math.floor((100 * done) / total) + "%"
          : elapsed + "s"}
      </div>
      {downloading && (
        <>
          <progress max={total || 1} value={total ? done : undefined} />
          <div>
            {label(done)}
            {total > 0 ? " / " + label(total) : " received"}
            <i />
            {elapsed > 7
              ? "Waiting for data · " + elapsed + "s"
              : speed
                ? label(speed) + "/s"
                : "Measuring speed…"}
          </div>
        </>
      )}
    </section>
  );
}
export function useEngines() {
  const [text, setText] = useState(
      "سلام! به گوی خوش آمدی. امروز چه چیزی می‌سازی؟",
    ),
    [voice, setVoice] = useState("gooya");
  const [transfer, report] = useState<Transfer & { at: number }>();
  useEffect(() => {
    const sub = listen<Transfer>("engine-progress", ({ payload }) =>
      report({ ...payload, at: Date.now() }),
    ).catch(() => undefined);
    return () => {
      void sub.then((off) => off?.());
    };
  }, []);
  const [ready, set] = useState<Record<string, boolean>>({}),
    [busy, wait] = useState(""),
    [error, warn] = useState(""),
    [audio, play] = useState("");
  // Synthesis can finish after the user edits the draft or changes voice.
  const revision = useRef(0);
  function invalidateAudio() {
    revision.current++;
    play("");
  }
  function write(value: string) {
    if (text !== value) invalidateAudio();
    setText(value);
  }
  function select(value: string) {
    if (voice !== value) invalidateAudio();
    setVoice(value);
  }
  const refresh = async () => set(JSON.parse(await engine("status")));
  useEffect(() => {
    void refresh().catch(() => {});
  }, []);
  async function start(op: string, text = "") {
    if (busy) return;
    const installing = op.startsWith("install");
    const requested = revision.current;
    if (!installing) play("");
    report(undefined);
    wait(op);
    warn("");
    try {
      const data = await engine(op, text);
      if (installing) await refresh();
      else if (requested === revision.current)
        play("data:audio/wav;base64," + data);
    } catch (e) {
      if (installing || requested === revision.current) warn(String(e));
    } finally {
      wait("");
    }
  }
  return {
    ready,
    busy,
    error,
    start,
    audio,
    transfer,
    text,
    write,
    voice,
    select,
  };
}
export function Home({
  go,
  chat,
  name,
}: {
  go: (v: string) => void;
  chat: () => void;
  name: string;
}) {
  const face = useContext(Face);
  return (
    <main className="suite">
      <section className="hero">
        <Sky face={face} />
        <div className="intro">
          <div className="eyebrow">
            <span />
            GUOI　 /　 HOME
          </div>
          <h1>Starlight clearing</h1>
          <p>What would you like to explore?</p>
          <button className="primary" onClick={chat}>
            <MessageCircle />
            <span>
              Chat with <bdi>{name}</bdi>
            </span>
          </button>
        </div>
      </section>
      <div className="shelf">
        {[
          [FolderOpen, "Project Hub", "Projects, Git and history.", "hub"],
          [CodeMark, "Editor", "Files, preview and terminal.", "editor"],
          [
            FlaskConical,
            "Labs",
            "Read Persian aloud and try local AI.",
            "labs",
          ],
          [Monitor, "VM", "Boot a virtual computer.", "vm"],
          [MessageCircle, "My character", "Chat or change your look.", "chat"],
        ].map(([Icon, label, detail, v]: any) => (
          <button
            key={v}
            aria-label={label}
            onClick={() => (v === "chat" ? chat() : go(v))}
          >
            <span>
              {v === "chat" ? <img src={face} width="42" /> : <Icon />}
            </span>
            <ArrowUpRight />
            <strong>{label}</strong>
            <small>{detail}</small>
          </button>
        ))}
      </div>
    </main>
  );
}
function Picker({
  label,
  items,
  selected,
  pick,
}: {
  label: string;
  items: string[];
  selected: number;
  pick: (i: number) => void;
}) {
  const [expanded, set] = useState(false);
  return (
    <div
      className="picker"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          set(false);
        }
      }}
    >
      <button
        aria-label={label}
        aria-expanded={expanded}
        onClick={() => set(!expanded)}
      >
        {items[selected]}
        <ChevronDown />
      </button>
      {expanded && (
        <div>
          {items.map((n, i) => (
            <button
              key={n}
              aria-pressed={selected === i}
              onClick={() => {
                pick(i);
                set(false);
              }}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function Labs({
  state,
  chat,
}: {
  state: ReturnType<typeof useEngines>;
  chat: () => void;
}) {
  const { text, write, voice, select } = state;
  const { ready, busy, error, start, audio, transfer } = state;
  const [tab, chooseTab] = useState("AI");
  const reader = useRef<HTMLTextAreaElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  // Only a fresh result in the visible reader should start playback.
  const previousAudio = useRef(audio);
  useEffect(() => {
    const fresh = audio && previousAudio.current !== audio;
    previousAudio.current = audio;
    if (tab !== "AI") player.current?.pause();
    else if (fresh)
      void player.current?.play().catch(() => {
        // Manual controls remain available if the WebView blocks autoplay.
      });
  }, [audio, tab]);
  function useVoice(id: string) {
    select(id);
    chooseTab("AI");
    requestAnimationFrame(() => reader.current?.focus());
  }
  return (
    <main className="labs">
      <div className="labTabs">
        <b>Labs</b>
        {["AI", "Models"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => chooseTab(t)}>
            {t}
          </button>
        ))}
        <i />
        <button onClick={chat}>
          <MessageCircle />
          Chat
        </button>
      </div>
      <h1>{tab === "AI" ? "Voice studio" : "Local models"}</h1>
      {busy && busy.startsWith("install") && (
        <Meter
          data={
            transfer ?? {
              stage: "Starting Python",
              file: "",
              done: 0,
              total: 0,
              speed: 0,
              at: Date.now(),
            }
          }
        />
      )}
      <div className={tab === "Models" ? "modelsOnly" : "readerOnly"}>
        <div className="labGrid">
          <section>
            <h2>
              <AudioLines /> Persian reader
            </h2>
            <textarea
              ref={reader}
              dir="rtl"
              lang="fa"
              maxLength={600}
              value={text}
              onChange={(e) => write(e.target.value)}
            />
            <div className="actions">
              <Picker
                label="Voice"
                items={["Gooya", "Amir"]}
                selected={voice === "gooya" ? 0 : 1}
                pick={(i) => select(i ? "speak" : "gooya")}
              />
              <i />
              {text.length}/600
              <button
                className="primary"
                disabled={!ready[voice] || !text.trim() || !!busy}
                onClick={() => start(voice, text)}
              >
                Read aloud
              </button>
            </div>
            {audio && (
              <>
                <audio ref={player} controls src={audio} />
                <small role="status">Audio ready</small>
              </>
            )}
            <p>
              {!ready[voice] && (
                <button onClick={() => chooseTab("Models")}>
                  Get voices in Models
                </button>
              )}{" "}
              Your text stays on this computer.
            </p>
          </section>
          <section>
            <h2>Model library</h2>
            {models.map(([id, label, size, op]) => (
              <div key={id} className="model">
                <div>
                  <strong>{label}</strong>
                  <small>{size}</small>
                </div>
                <i />
                {ready[id] ? (
                  id === "chat" ? (
                    <button aria-label="Chat with Qwen" onClick={chat}>
                      Chat
                    </button>
                  ) : (
                    <button onClick={() => useVoice(id)}>
                      <Check /> Use
                    </button>
                  )
                ) : (
                  <button
                    className="newFile"
                    disabled={!!busy}
                    aria-label={"Install " + label}
                    onClick={() => start(op)}
                  >
                    <Download />
                    Install
                  </button>
                )}
              </div>
            ))}
            <p>
              GUOI sets up private Python 3.12 automatically. Installation
              downloads verified weights from Hugging Face and runtime
              dependencies from PyPI or GitHub. Allow extra space for these
              tools.
            </p>
          </section>
        </div>
      </div>
      {busy && !busy.startsWith("install") && (
        <p role="status">Reading your text…</p>
      )}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
export function useChat() {
  const [source, pick] = useState(0),
    [key, token] = useState(""),
    [model, choose] = useState(providers[0][2]),
    [endpoint, url] = useState(""),
    [history, record] = useState<Message[]>([]);
  function change(i: number) {
    pick(i);
    token("");
    choose(providers[i][2]);
    url(providers[i][1]);
    record([]);
  }
  return {
    source,
    key,
    token,
    model,
    choose,
    endpoint,
    url,
    history,
    record,
    change,
  };
}
export function Chat({
  state,
  name,
  edit,
  project,
  apply,
  ready,
  labs,
}: {
  state: ReturnType<typeof useChat>;
  name: string;
  edit: () => void;
  project: string;
  apply: (items: Proposal[]) => Promise<void>;
  ready: boolean;
  labs: () => void;
}) {
  const face = useContext(Face),
    {
      source,
      key,
      token,
      model,
      choose,
      endpoint,
      url,
      history,
      record,
      change,
    } = state;
  const [draft, write] = useState(""),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [options, config] = useState(!history.length),
    [plan, preview] = useState<Proposal[]>([]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [history, plan]);
  async function send() {
    if (!draft.trim() || busy) return;
    const next = [...history, { role: "user", content: draft.trim() }];
    const messages = [
      {
        role: "system",
        content:
          (project
            ? guide
            : guide.split("For an explicit request")[0] +
              " No project is open. Answer in plain text. Never return JSON.") +
          "\nCharacter name: " +
          name +
          ". Project open: " +
          Boolean(project),
      },
      ...next.slice(-6),
    ];
    wait(true);
    warn("");
    preview([]);
    config(false);
    try {
      const answer = source
        ? await invoke<string>("ask", { endpoint, key, model, messages })
        : await engine("chat", "", messages);
      let reply = answer;
      try {
        const obj = JSON.parse(
          answer.trim().replace(/^`{3}(json)?\s*|\s*`{3}$/g, ""),
        );
        if (
          project &&
          Array.isArray(obj.actions) &&
          obj.actions.length > 0 &&
          obj.actions.length <= 8 &&
          obj.actions.every((p: Proposal) => {
            const path = p.file || p.folder;
            return (
              typeof path === "string" &&
              path.length <= 240 &&
              path
                .split("/")
                .every((x) => x && !x.startsWith(".") && !/[\\:]/.test(x)) &&
              (p.folder ? !p.file : typeof p.text === "string")
            );
          })
        ) {
          preview(obj.actions);
          reply = "Review these new items before creating them.";
        }
      } catch {}
      record([...next, { role: "assistant", content: reply }]);
      write("");
    } catch (e) {
      warn(String(e));
      config(true);
    } finally {
      wait(false);
    }
  }
  return (
    <div className="chat">
      <div className="actions">
        <img width={40} src={face} />
        <strong dir="auto">{name}</strong>
        <i />
        <button onClick={edit}>
          <Paintbrush /> Edit character
        </button>
        <button
          aria-label="Connection"
          disabled={busy}
          onClick={() => config(!options)}
        >
          <Settings2 />
        </button>
      </div>
      {options && (
        <div className="connection">
          <Picker
            label="Provider"
            items={providers.map((p) => p[0])}
            selected={source}
            pick={(i) => {
              change(i);
              preview([]);
            }}
          />
          {source !== 0 ? (
            <>
              <input
                aria-label="Model"
                placeholder="Model ID"
                value={model}
                onChange={(e) => choose(e.target.value)}
              />
              {source === 5 && (
                <input
                  aria-label="Endpoint"
                  value={endpoint}
                  onChange={(e) => {
                    token("");
                    url(e.target.value);
                  }}
                />
              )}
              <input
                type="password"
                autoComplete="off"
                placeholder="API key · session only"
                value={key}
                onChange={(e) => token(e.target.value)}
              />
              <small>
                Messages and character name go to the selected provider. Use a
                trusted OpenAI-compatible endpoint. Keys stay in memory.
              </small>
            </>
          ) : !ready ? (
            <button onClick={labs}>Get Qwen in Labs</button>
          ) : (
            <small>Offline · ready</small>
          )}
        </div>
      )}
      <div className="conversation">
        {!history.length && (
          <p>
            Ask me about GUOI or open a project and ask me to create a file.
          </p>
        )}
        {history.map((m, i) => (
          <div
            className={m.role}
            key={i}
            dir="auto"
            role="group"
            aria-label={
              m.role === "assistant" ? "Companion reply" : "Your message"
            }
          >
            {m.content}
          </div>
        ))}
        {plan.length > 0 && (
          <div>
            <b>{project}</b>
            {plan.map((p, i) => (
              <pre key={i}>
                {p.file || p.folder}
                {"\n"}
                {p.text}
              </pre>
            ))}
            <button
              disabled={busy}
              onClick={async () => {
                wait(true);
                warn("");
                try {
                  await apply(plan);
                  record([
                    ...history,
                    {
                      role: "assistant",
                      content: "Created the approved items.",
                    },
                  ]);
                  preview([]);
                } catch (e) {
                  warn(String(e));
                } finally {
                  wait(false);
                }
              }}
            >
              Create items
            </button>
            <button onClick={() => preview([])}>Discard</button>
          </div>
        )}
        {busy && <progress />}
        <div ref={end} />
      </div>
      {error && <p role="alert">{error}</p>}
      <form
        className="actions"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          dir="auto"
          maxLength={1500}
          aria-label="Message"
          placeholder="Write a message…"
          disabled={busy}
          value={draft}
          onChange={(e) => write(e.target.value)}
        />
        <button
          className="primary"
          aria-label="Send"
          disabled={busy || (!source && !ready) || !draft.trim()}
        >
          <Send />
        </button>
      </form>
    </div>
  );
}
