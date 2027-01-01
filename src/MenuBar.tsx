import { useEffect, useRef, useState } from "react";
import { destinations, studio } from "./Rails";
import { ChevronDown, Puzzle } from "lucide-react";
type Entry = [string, () => void, string?, boolean?];
type Props = {
  route: string;
  blocked: boolean;
  project: boolean;
  file: boolean;
  dirty: boolean;
  runnable: boolean;
  visit: (s: string) => void;
  dialog: (s: string) => void;
  lab: (s: string) => void;
  vm: (s: string) => void;
  load: (file?: boolean) => void;
  save: (run?: boolean) => void;
  refresh: () => void;
  quiet: () => void;
  focus: boolean;
  preview: () => void;
  github: () => void;
  theme: () => void;
};
export function MenuBar(p: Props) {
  const [open, set] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const hub = p.route === "hub",
    editor = p.route === "editor";
  const tools: Entry = ["Tool setup", () => p.dialog("Tool setup")];
  const sections: Entry[] = destinations.map(([v, label]) => [
    label,
    () => p.visit(v),
  ]);
  const files: Entry[] =
    hub || editor
      ? [
          [hub ? "Open project" : "Open folder", () => p.load(), "Ctrl O"],
          ...(editor
            ? [["Open file", () => p.load(true)] as Entry]
            : [["New project", () => p.dialog("New project")] as Entry]),
          ["New folder", () => p.dialog("New folder"), "", hub && !p.project],
          ["New file", () => p.dialog("New file"), "Ctrl N", !p.project],
          ["Save", () => p.save(), "Ctrl S", !p.dirty],
          ["Run file", () => p.save(true), "", !p.runnable],
          ["Refresh", p.refresh, "F5", !p.project],
        ]
      : [
          ["Open file", () => p.load(true)],
          ["Open folder", () => p.load()],
          ["New project", () => p.dialog("New project")],
        ];
  const local: Entry[] =
    hub || editor
      ? [
          ["Commands", () => p.dialog("Commands"), "Ctrl Shift P"],
          ["Terminal", () => p.dialog("Terminal"), "Ctrl `", !p.project],
          ["Live preview", p.preview, "", !p.file],
          [p.focus ? "Leave quiet mode" : "Quiet mode", p.quiet, "", !p.file],
          ...(hub
            ? [
                ["Git", () => p.dialog("Git"), "", !p.project] as Entry,
                [
                  "Memory Lane",
                  () => p.dialog("Memory Lane"),
                  "",
                  !p.project,
                ] as Entry,
              ]
            : []),
          tools,
        ]
      : p.route === "notes" || p.route === "widgets"
        ? [
            ["Notes", () => p.visit("notes")],
            ["Widgets", () => p.visit("widgets")],
            ["Settings", () => p.dialog("Settings")],
          ]
        : p.route === "labs"
          ? studio.map(([v, label]) => [label, () => p.lab(v)])
          : p.route === "vm"
            ? [
                ["New machine", () => p.vm("new")],
                ["Check QEMU", () => p.vm("probe")],
                tools,
              ]
            : [
                ["My character", () => p.dialog("My character")],
                ["Switch theme", p.theme],
                ["First steps", () => p.dialog("First steps")],
                ["Shortcuts", () => p.dialog("Shortcuts")],
                tools,
              ];
  const label = (
    {
      home: "View",
      music: "View",
      notes: "Notes",
      widgets: "Widgets",
      editor: "Editor",
      labs: "Labs",
      vm: "Machine",
      hub: "Project",
    } as Record<string, string>
  )[p.route];
  useEffect(() => {
    set("");
  }, [p.route, p.blocked]);
  useEffect(() => {
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) set("");
    };
    const key = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        e.stopPropagation();
        ref.current
          ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
        set("");
      }
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", key, true);
    };
  }, [open]);
  function menu(name: string, items: Entry[]) {
    return (
      <div className="menuAnchor">
        <button
          aria-label={name + " menu"}
          aria-expanded={open === name}
          aria-haspopup="menu"
          disabled={p.blocked}
          onPointerEnter={(e) => {
            if (open && e.pointerType === "mouse") set(name);
          }}
          onClick={() => set(open === name ? "" : name)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              set(name);
              requestAnimationFrame(() =>
                ref.current
                  ?.querySelector<HTMLButtonElement>("[role=menuitem]:enabled")
                  ?.focus(),
              );
            }
          }}
        >
          {name}
          <ChevronDown />
        </button>
        {open === name && (
          <div
            className="menuList"
            role="menu"
            aria-label={name}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                const buttons = Array.from(
                  ref.current!.querySelectorAll<HTMLButtonElement>(
                    ".menuAnchor > button",
                  ),
                );
                const i = buttons.findIndex(
                  (b) => b.getAttribute("aria-expanded") === "true",
                );
                const target =
                  buttons[
                    (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) %
                      buttons.length
                  ];
                target.focus();
                set(target.textContent || "");
                requestAnimationFrame(() =>
                  ref.current
                    ?.querySelector<HTMLButtonElement>(
                      "[role=menuitem]:enabled",
                    )
                    ?.focus(),
                );
                return;
              }
              if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key))
                return;
              e.preventDefault();
              const all = Array.from(
                e.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button:enabled",
                ),
              );
              all[
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? all.length - 1
                    : (all.indexOf(
                        document.activeElement as HTMLButtonElement,
                      ) +
                        (e.key === "ArrowDown" ? 1 : -1) +
                        all.length) %
                      all.length
              ]?.focus();
            }}
          >
            {items.map(([text, action, hint, disabled]) => (
              <button
                key={text}
                role="menuitem"
                disabled={disabled}
                onClick={() => {
                  set("");
                  action();
                }}
              >
                {text}
                {hint && <small>{hint}</small>}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div
      className="menuBar"
      ref={ref}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set("");
      }}
    >
      {menu("File", files)}
      {menu(label, local)}
      {menu("Go", sections)}
      {menu("Tools", [
        tools,
        ["PHP Tools", () => p.dialog("PHP Tools")],
        ["My character", () => p.dialog("My character")],
        ["Settings", () => p.dialog("Settings"), "Ctrl ,"],
        ["Switch theme", p.theme],
      ])}
      {menu("Help", [
        ["First steps", () => p.dialog("First steps")],
        ["Keyboard shortcuts", () => p.dialog("Shortcuts")],
        ["GUOI on GitHub", p.github],
      ])}
      <button
        aria-label="Plugins"
        data-tip="Plugins"
        disabled={p.blocked}
        onClick={() => {
          set("");
          p.dialog("Plugins");
        }}
      >
        <Puzzle />
        Plugins
      </button>
    </div>
  );
}
