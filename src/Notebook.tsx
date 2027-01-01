import { ContextMenu } from "./ContextMenu";
import { useState, useEffect, useRef } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { marked } from "marked";
import DOMPurify from "dompurify";
import {
  Plus,
  NotebookPen,
  Pin,
  PinOff,
  Eye,
  PenLine,
  Trash2,
  Undo2,
  Copy,
  Search,
  Clock3,
  X,
  PanelsTopLeft,
  GripHorizontal,
  Check,
  CheckSquare,
  Heading2,
  Bold,
  Italic,
  ArrowUpRight,
  StickyNote,
} from "lucide-react";
import "./notebook.css";

const prefix = "guoi.note.",
  widgets = "guoi.desktop.",
  clock = "00000000-0000-0000-0000-000000000000";
const shades = ["#b9a4ff", "#85dabb", "#ffbc90", "#f59ec7", "#97cbff"];
type Note = {
  id: string;
  title: string;
  text: string;
  at: number;
  tint: number;
  star: boolean;
  trash: boolean;
};
function read(id: string): Note | null {
  try {
    return JSON.parse(localStorage.getItem(prefix + id) || "null");
  } catch {
    return null;
  }
}
const drafts = new Map<string, Note>();
function notes() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .map(
      (k) => drafts.get(k.slice(prefix.length)) ?? read(k.slice(prefix.length)),
    )
    .filter((n): n is Note => !!n)
    .sort((a, b) => Number(b.star) - Number(a.star) || b.at - a.at);
}
function save(n: Note) {
  localStorage.setItem(prefix + n.id, JSON.stringify(n));
  drafts.delete(n.id);
  window.dispatchEvent(new Event("note-change"));
}
export function createNote(text = "", title = "") {
  const n = {
    text,
    title,
    id: crypto.randomUUID(),
    at: Date.now(),
    tint: 0,
    star: false,
    trash: false,
  };
  save(n);
  localStorage.lastNote = n.id;
  return n.id;
}
function desk(id: string, action = "open") {
  return invoke("note_window", {
    id,
    action,
    pinned: localStorage.getItem(widgets + id) === "pin",
  });
}
export function restoreWidgets() {
  if (!isTauri() || localStorage.closeToTray === "no") return;
  for (const key of Object.keys(localStorage).filter((k) =>
    k.startsWith(widgets),
  )) {
    const id = key.slice(widgets.length),
      n = read(id);
    if (id === clock || (n && !n.trash)) void desk(id).catch(() => {});
  }
}
function useNotes() {
  const [list, set] = useState(notes);
  useEffect(() => {
    const sync = () => set(notes());
    window.addEventListener("note-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("note-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return list;
}
function Markup({ text }: { text: string }) {
  const article = useRef<HTMLElement>(null);
  useEffect(() => {
    article.current
      ?.querySelectorAll("p,li,blockquote,h1,h2,h3,h4,th,td")
      .forEach((el) => el.setAttribute("dir", "auto"));
  }, [text]);
  const html = DOMPurify.sanitize(
    marked.parse(
      text.replace(
        /^(\s*[-*+] )\[([ xX])\] /gm,
        (_, bullet, box) => bullet + (box === " " ? "☐ " : "☑ "),
      ),
      { async: false },
    ),
    {
      ALLOWED_TAGS: [
        "p",
        "ul",
        "li",
        "ol",
        "em",
        "strong",
        "h1",
        "h2",
        "h3",
        "h4",
        "blockquote",
        "br",
        "code",
        "pre",
        "hr",
        "del",
        "table",
        "tr",
        "thead",
        "tbody",
        "th",
        "td",
      ],
      ALLOWED_ATTR: ["type", "checked", "disabled"],
    },
  );
  return (
    <article
      ref={article}
      className="notePrint"
      dir="auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
export function Notebook({ visit }: { visit: (v: string) => void }) {
  const list = useNotes();
  const [id, pick] = useState(localStorage.lastNote || ""),
    [trash, bin] = useState(false),
    [query, filter] = useState(""),
    [preview, view] = useState(false),
    [error, warn] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const filtered = list.filter(
    (n) =>
      n.trash === trash &&
      (n.title + " " + n.text).toLowerCase().includes(query.toLowerCase()),
  );
  const n = filtered.find((x) => x.id === id) || filtered[0];
  function select(v: string) {
    warn("");
    pick(v);
    localStorage.lastNote = v;
    view(false);
  }
  function write(changes: Partial<Note>) {
    if (!n) return;
    const next = { ...n, ...changes, at: Date.now() };
    if (!changes.trash && n.trash === next.trash) {
      pick(n.id);
      if (
        !(next.title + " " + next.text)
          .toLowerCase()
          .includes(query.toLowerCase())
      )
        filter("");
    }
    try {
      save(next);
      warn("");
      if (changes.trash) {
        localStorage.removeItem(widgets + n.id);
        void desk(n.id, "close").catch(() => {});
      }
    } catch {
      if ("text" in changes || "title" in changes) {
        drafts.set(n.id, next);
        window.dispatchEvent(new Event("note-change"));
      }
      warn("Storage full. Copy your draft before quitting.");
    }
  }
  function add(copy = false) {
    try {
      bin(false);
      filter("");
      select(
        createNote(
          copy ? n?.text : "",
          copy ? (n?.title || "Untitled") + " copy" : "",
        ),
      );
    } catch {
      warn("No space for a new note.");
    }
  }
  function format(left: string, right = "") {
    const e = area.current;
    if (!e || !n) return;
    const a = e.selectionStart,
      b = e.selectionEnd;
    e.setRangeText(left + e.value.slice(a, b) + right, a, b);
    write({ text: e.value });
    e.focus();
    e.setSelectionRange(a + left.length, b + left.length);
  }
  return (
    <main className="notebook">
      <aside>
        <div className="noteHead">
          <NotebookPen />
          <h2>Notes</h2>
          <button
            aria-label="New note"
            className="primary"
            onClick={() => add()}
          >
            <Plus />
          </button>
        </div>
        <label className="noteFind">
          <Search />
          <input
            aria-label="Search notes"
            dir="auto"
            placeholder="Search notes"
            value={query}
            onChange={(e) => {
              filter(e.target.value);
              view(false);
              warn("");
            }}
          />
        </label>
        <div className="noteHead">
          <button
            aria-pressed={!trash}
            onClick={() => {
              bin(false);
              view(false);
              warn("");
            }}
          >
            All notes
          </button>
          <button
            aria-pressed={trash}
            onClick={() => {
              bin(true);
              view(false);
              warn("");
            }}
          >
            <Trash2 />
            Trash
          </button>
        </div>
        <section>
          {filtered.map((x) => (
            <button
              key={x.id}
              className="noteItem"
              data-note={x.id}
              aria-current={x.id === n?.id}
              onClick={() => select(x.id)}
            >
              <strong dir="auto">
                <i style={{ background: shades[x.tint] }} />
                {x.star && <Pin />}
                {x.title || "Untitled"}
              </strong>
              <small dir="auto">{x.text.slice(0, 85) || "Blank page"}</small>
              <time>
                {new Date(x.at).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </time>
            </button>
          ))}
        </section>
        <button onClick={() => visit("widgets")}>
          <PanelsTopLeft />
          Desktop widgets <ArrowUpRight />
        </button>
      </aside>
      <section
        className="paper"
        style={{ "--ink": shades[n?.tint ?? 0] } as React.CSSProperties}
      >
        {n && drafts.has(n.id) ? (
          <div className="noteHead saveWarning">
            <small>Unsaved · Copy your text before quitting.</small>
            <button onClick={() => write({})}>Retry save</button>
          </div>
        ) : (
          error && <p role="alert">{error}</p>
        )}
        {!n ? (
          <div className="noteEmpty">
            <StickyNote />
            <h2>
              {query
                ? "No matches"
                : trash
                  ? "Trash is empty"
                  : "What’s on your mind?"}
            </h2>
            <p>Keep a thought, a checklist or a page of Markdown.</p>
            <button className="primary" onClick={() => add()}>
              <Plus />
              Write a note
            </button>
          </div>
        ) : (
          <>
            <div className="noteHead">
              {trash ? (
                <button onClick={() => write({ trash: false })}>
                  <Undo2 />
                  Restore note
                </button>
              ) : (
                <>
                  <button
                    aria-label="Pin note"
                    aria-pressed={n.star}
                    onClick={() => write({ star: !n.star })}
                  >
                    <Pin />
                  </button>
                  <button aria-label="Duplicate note" onClick={() => add(true)}>
                    <Copy />
                  </button>
                  <button
                    aria-label="Move to trash"
                    onClick={() => write({ trash: true })}
                  >
                    <Trash2 />
                  </button>
                  <button onClick={() => view(!preview)}>
                    {preview ? (
                      <>
                        <PenLine />
                        Edit
                      </>
                    ) : (
                      <>
                        <Eye />
                        Preview
                      </>
                    )}
                  </button>
                  <div className="tints">
                    {shades.map((s, i) => (
                      <button
                        key={s}
                        style={{ background: s }}
                        aria-label={"Note color " + (i + 1)}
                        onClick={() => write({ tint: i })}
                      >
                        {i === n.tint && <Check />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <input
              dir="auto"
              key={n.id}
              className="noteTitle"
              placeholder="Untitled"
              maxLength={160}
              aria-label="Note title"
              readOnly={trash}
              value={n.title}
              onChange={(e) => write({ title: e.target.value })}
            />
            {trash || preview ? (
              <Markup text={n.text} />
            ) : (
              <>
                <div className="noteHead formats">
                  {[
                    [Heading2, "Heading", "## ", ""],
                    [Bold, "Bold", "**", "**"],
                    [Italic, "Italic", "_", "_"],
                    [CheckSquare, "Checklist", "- [ ] ", ""],
                  ].map(([Icon, name, l, r]: any) => (
                    <button
                      key={name}
                      aria-label={name}
                      data-tip={name}
                      onClick={() => format(l, r)}
                    >
                      <Icon />
                    </button>
                  ))}
                </div>
                <textarea
                  key={n.id}
                  ref={area}
                  dir="auto"
                  aria-label="Note body"
                  value={n.text}
                  placeholder="Write here… Markdown works too."
                  onChange={(e) => write({ text: e.target.value })}
                />
              </>
            )}
            <div className="noteHead">
              <small>
                {n.text.trim().split(/\s+/).filter(Boolean).length} words ·{" "}
                {error || drafts.has(n.id) ? "Unsaved" : "Saved locally"}
              </small>
              {!trash && (
                <button
                  onClick={() => {
                    select(n.id);
                    visit("widgets");
                  }}
                >
                  <PanelsTopLeft />
                  Make widget
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
export function Widgets({
  tray,
  enable,
  visit,
}: {
  tray: boolean;
  enable: () => void;
  visit: (s: string) => void;
}) {
  const list = useNotes().filter((n) => !n.trash);
  const [consent, allow] = useState(false),
    [msg, say] = useState("");
  async function open(id: string) {
    if (!tray) return;
    try {
      await desk(id);
      if (!localStorage.getItem(widgets + id))
        localStorage.setItem(widgets + id, "free");
      say("Widget opened. Drag its handle to move it.");
    } catch {
      say("Open the Windows app to use desktop widgets.");
    }
  }
  return (
    <main className="widgetLibrary">
      <section className="deskIntro">
        <svg
          className="codeArt"
          aria-hidden="true"
          viewBox="0 0 238 118"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <g stroke="var(--violet)">
            <rect
              x="40"
              y="29"
              width="102"
              height="75"
              rx="12"
              fill="var(--top)"
            />
            <path d="M41 47h99M52 38h1m6 0h1m6 0h1M78 63h29M78 84h42" />
            <rect x="56" y="78" width="11" height="11" rx="3" />
            <path d="m56 63 4 4 9-10" stroke="var(--mint)" />
            <rect
              x="121"
              y="10"
              width="78"
              height="70"
              rx="14"
              fill="var(--accent)"
            />
            <circle cx="160" cy="45" r="23" fill="var(--panel)" />
            <path className="clockHands" d="M160 31v14l10 6" />
            <path d="M20 64v14m-7-7h14m184-46v10m-5-5h10" />
          </g>
          <path stroke="var(--mint)" d="M185 94v12m-6-6h12M86 5v10m-5-5h10" />
        </svg>
        <div className="codeIntro">
          <PanelsTopLeft />
          <div>
            <small>GUOI / DESKTOP</small>
            <h1>Widgets</h1>
          </div>
        </div>
        <p>Keep a note or clock on your desktop while GUOI runs in the tray.</p>
      </section>
      {!tray && (
        <section className="trayAsk">
          <span>
            <strong>Close to system tray is off.</strong> Turn it on to keep
            widgets open.
          </span>
          <button className="primary" onClick={enable}>
            Enable tray
          </button>
        </section>
      )}
      <div className="widgetGrid">
        <section>
          <h2>
            <StickyNote />
            Live note
          </h2>
          {consent && list.length > 0 ? (
            <div
              className="widgetPicks"
              role="group"
              aria-label="Choose a note"
            >
              {list.map((n) => (
                <button key={n.id} disabled={!tray} onClick={() => open(n.id)}>
                  <i style={{ background: shades[n.tint] }} />
                  <bdi>{n.title || "Untitled"}</bdi>
                  <ArrowUpRight />
                </button>
              ))}
            </div>
          ) : (
            <div className="widgetSample" aria-hidden="true">
              <div>
                <CheckSquare /> Water the plants
              </div>
              <div>
                <span /> Sketch the garden
              </div>
            </div>
          )}
          <p>
            {consent
              ? list.length
                ? "Choose a note for your desktop."
                : "Create a note to get started."
              : "Show one note and keep your edits in sync."}
          </p>
          {!consent ? (
            <button
              disabled={!tray}
              className="primary"
              onClick={() => allow(true)}
            >
              <NotebookPen />
              Connect to Notes
            </button>
          ) : (
            <button
              className={list.length ? "manageNotes" : "primary"}
              onClick={() => {
                if (!list.length) {
                  try {
                    createNote();
                  } catch {
                    say("No space for a new note.");
                    return;
                  }
                }
                visit("notes");
              }}
            >
              <NotebookPen />
              {list.length ? "Manage notes" : "Create your first note"}
            </button>
          )}
        </section>
        <section>
          <h2>
            <Clock3 />
            Desk clock
          </h2>
          <Clock />
          <p>See your local time and date at a glance.</p>
          <button
            className="primary"
            disabled={!tray}
            onClick={() => open(clock)}
          >
            <Plus />
            Add clock
          </button>
        </section>
      </div>
      <p role="status">{msg}</p>
    </main>
  );
}
function Clock() {
  const [time, set] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="deskClock">
      {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      <small>
        {time.toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      </small>
    </div>
  );
}
export function Widget({ id }: { id: string }) {
  const list = useNotes(),
    n = list.find((x) => x.id === id && !x.trash),
    key = widgets + id;
  const [pinned, pin] = useState(localStorage.getItem(key) === "pin");
  const win = getCurrentWindow();
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key === "closeToTray" && e.newValue === "no") void win.destroy();
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  return (
    <div
      className={
        "app widgetPane " + (localStorage.theme === "light" ? "light" : "")
      }
      style={{ "--ink": shades[n?.tint ?? 0] } as React.CSSProperties}
      onContextMenu={(e) => {
        if (!(e.target as HTMLElement).closest("article")) e.preventDefault();
      }}
    >
      <ContextMenu />
      <div className="noteHead">
        <div
          className="grab"
          aria-label="Move widget"
          onMouseDown={(e) => {
            if (!e.button) void win.startDragging();
          }}
        >
          <GripHorizontal />
        </div>
        {n && (
          <button
            aria-label="Edit source note"
            onClick={() => desk(id, "edit")}
          >
            <PenLine />
          </button>
        )}
        <button
          aria-label="Pin widget"
          aria-pressed={pinned}
          onClick={async () => {
            await win.setAlwaysOnTop(!pinned);
            localStorage.setItem(key, pinned ? "free" : "pin");
            pin(!pinned);
          }}
        >
          {pinned ? <PinOff /> : <Pin />}
        </button>
        <button
          aria-label="Close widget"
          onClick={() => {
            localStorage.removeItem(key);
            void win.destroy();
          }}
        >
          <X />
        </button>
      </div>
      {id === clock ? (
        <Clock />
      ) : (
        <>
          <h2 dir="auto">{n?.title || "Untitled"}</h2>
          <Markup text={n?.text || ""} />
        </>
      )}
    </div>
  );
}
export function QuickNote({ open }: { open: () => void }) {
  const [text, set] = useState(""),
    [msg, say] = useState("");
  return (
    <section className="quickNote">
      <div className="noteHead">
        <NotebookPen />
        <b>Quick note</b>
        <button onClick={open}>
          All notes <ArrowUpRight />
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          try {
            createNote(text, text.slice(0, 44));
            say("Saved in Notes");
            set("");
          } catch {
            say("Not enough local storage");
          }
        }}
      >
        <input
          aria-label="Quick note"
          dir="auto"
          placeholder="Capture a thought before you start…"
          value={text}
          onChange={(e) => set(e.target.value)}
        />
        <button disabled={!text.trim()} className="saveIdea">
          Save note
        </button>
      </form>
      <small role="status">{msg}</small>
    </section>
  );
}
