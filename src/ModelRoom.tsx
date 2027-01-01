import { Connection, Thinking, useConnection } from "./Connection";
import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Timer, Send, Play, Trash2 } from "lucide-react";
type Message = { role: string; content: string };
type Setup = { provider: number; endpoint: string; model: string };
type Result = { name: string; reply: string; ms: number; error?: boolean };
export const hosts = [
  ["On device", "", "Qwen 2.5 1.5B"],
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
  ["OpenRouter", "https://openrouter.ai/api/v1/chat/completions", ""],
  ["Custom", "http://localhost:11434/v1/chat/completions", ""],
];
const setup = (provider: number) => ({
  provider,
  endpoint: hosts[provider][1],
  model: hosts[provider][2],
});
const ask = ({ provider, endpoint, model }: Setup, messages: Message[]) =>
  provider
    ? invoke<string>("ask", { endpoint, model, messages })
    : invoke<string>("engine", { op: "chat", text: "", messages });
export function useRoom() {
  const [pair, set] = useState([setup(0), setup(5)]),
    [busy, wait] = useState(""),
    [history, record] = useState<Message[]>([]),
    [draft, type] = useState(""),
    [prompt, write] = useState("Explain why the sky is blue in two sentences."),
    [results, report] = useState<Result[]>([]),
    [error, warn] = useState("");
  function update(i: number, next: Setup) {
    set((prev) => prev.map((p, j) => (j === i ? next : p)));
    if (!i) record([]);
    report([]);
    warn("");
  }
  async function run(compare: boolean) {
    if (busy) return;
    warn("");
    if (compare) {
      report([]);
      for (const [i, p] of pair.entries()) {
        wait("Testing " + (i ? "B" : "A"));
        const start = performance.now();
        let reply = "",
          error = false;
        try {
          reply = await ask(p, [{ role: "user", content: prompt.trim() }]);
        } catch (e) {
          error = true;
          reply = String(e);
        }
        const item = {
          name: p.model,
          reply,
          ms: Math.round(performance.now() - start),
          error,
        };
        report((r) => [...r, item]);
      }
    } else {
      wait("Thinking");
      const next = [...history, { role: "user", content: draft.trim() }];
      try {
        const content = await ask(pair[0], next.slice(-9));
        record([...next, { role: "assistant", content }]);
        type("");
      } catch (e) {
        warn(String(e));
      }
    }
    wait("");
  }
  return {
    pair,
    update,
    busy,
    history,
    record: (items: Message[]) => {
      record(items);
      warn("");
    },
    draft,
    type,
    prompt,
    write: (text: string) => {
      write(text);
      report([]);
    },
    results,
    run,
    error,
  };
}
export function ModelRoom({
  room,
  compare,
  ready,
  models,
}: {
  room: ReturnType<typeof useRoom>;
  compare: boolean;
  ready: boolean;
  models: () => void;
}) {
  const {
    pair,
    update,
    busy,
    history,
    record,
    draft,
    type,
    prompt,
    write,
    results,
    run,
    error,
  } = room;
  const active = pair.slice(0, compare ? 2 : 1);
  const links = [
    useConnection(pair[0].endpoint, pair[0].model),
    useConnection(pair[1].endpoint, pair[1].model),
  ];
  const valid = active.every((p, i) =>
    p.provider ? links[i].available : ready,
  );
  const value = compare ? prompt : draft;
  return (
    <div className="modelRoom">
      <div className="setups">
        {active.map((p, i) => (
          <fieldset key={i} disabled={!!busy || links[i].pending}>
            <legend>
              {compare ? "Model " + (i ? "B" : "A") : "Chat model"}
            </legend>
            <details className="hostMenu">
              <summary aria-label={i ? "Choose model B" : "Choose model A"}>
                {hosts[p.provider][0]} · {p.model || "Choose a model"}
              </summary>
              <div>
                {hosts.map(([name], n) => (
                  <button
                    aria-label={"Use " + name + (i ? " B" : " A")}
                    key={name}
                    onClick={(e) => {
                      update(i, setup(n));
                      e.currentTarget.closest("details")!.open = false;
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </details>
            {p.provider ? (
              <>
                {p.provider === 5 && (
                  <input
                    aria-label={"Endpoint " + i}
                    value={p.endpoint}
                    onChange={(e) =>
                      update(i, { ...p, endpoint: e.target.value })
                    }
                  />
                )}
                <input
                  aria-label={"Model ID " + i}
                  placeholder="Model ID"
                  value={p.model}
                  onChange={(e) => update(i, { ...p, model: e.target.value })}
                />
                <Connection link={links[i]} label={" " + (i ? "B" : "A")} />
              </>
            ) : !ready ? (
              <button onClick={models}>Get Qwen in Models</button>
            ) : (
              <small>Installed · offline</small>
            )}
          </fieldset>
        ))}
      </div>
      {!compare &&
        history.map((m, i) => (
          <p key={i} className={"bubble " + m.role} dir="auto">
            {m.content}
          </p>
        ))}
      {!compare && busy === "Thinking" && (
        <p className="bubble user" dir="auto">
          {draft}
        </p>
      )}
      <textarea
        aria-label={compare ? "Benchmark prompt" : "Chat prompt"}
        dir="auto"
        disabled={!!busy}
        placeholder="Ask your model…"
        value={!compare && busy === "Thinking" ? "" : value}
        onChange={(e) => (compare ? write : type)(e.target.value)}
      />
      <div className="tools">
        {!compare && (
          <button
            aria-label="Clear chat"
            disabled={!!busy}
            onClick={() => record([])}
          >
            <Trash2 />
          </button>
        )}
        {busy ? (
          <Thinking label={busy} />
        ) : (
          <small>
            {active.some((p) => p.provider)
              ? "Sends text to the selected endpoints. API fees may apply."
              : "Runs on this computer."}
          </small>
        )}
        <i />
        <button
          className="primary"
          disabled={!valid || !!busy || !value.trim()}
          onClick={() => run(compare)}
        >
          {compare ? <Play /> : <Send />}
          {compare ? "Run benchmark" : "Send message"}
        </button>
      </div>

      {!compare && error && <p role="alert">{error}</p>}
      {compare && (
        <>
          <small>
            {results.length === 2 && results.every((r) => !r.error) && (
              <b role="status">Benchmark complete</b>
            )}{" "}
            One request each, in order. Time includes model loading and network
            latency.
          </small>
          <div className="setups">
            {results.map(({ name, reply, ms, error }, i) => (
              <section key={i}>
                <b>
                  {i ? "B" : "A"} · {name}
                </b>
                <div className="tools">
                  <Timer />
                  {error
                    ? "Failed"
                    : ms + " ms · " + Array.from(reply).length + " characters"}
                </div>
                <p dir="auto">{reply}</p>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
