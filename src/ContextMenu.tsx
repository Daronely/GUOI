import { useState, useEffect, useRef, useLayoutEffect } from "react";
type Item = [string, () => void];
export function ContextMenu() {
  const [menu, set] = useState<{ x: number; y: number; items: Item[] }>();
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el && menu) {
      el.style.left =
        Math.max(5, Math.min(menu.x, innerWidth - el.offsetWidth - 6)) + "px";
      el.style.top =
        Math.max(5, Math.min(menu.y, innerHeight - el.offsetHeight - 6)) + "px";
    }
  }, [menu]);
  useEffect(() => {
    function close() {
      set(undefined);
    }
    function outside(e: Event) {
      if (!box.current?.contains(e.target as Node)) close();
    }
    function key(e: KeyboardEvent) {
      if (!box.current) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      } else if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const b = Array.from(box.current.querySelectorAll("button"));
        b[
          (b.indexOf(document.activeElement as HTMLButtonElement) +
            (e.key === "ArrowUp" ? -1 : 1) +
            b.length) %
            b.length
        ].focus();
      }
    }
    function open(e: MouseEvent) {
      e.preventDefault();
      const t = e.target as Element,
        items: Item[] = [];
      const field = t.closest<HTMLElement>(
        "textarea,input:not([type=checkbox]):not([type=range]),[contenteditable=true]",
      );
      const selected = !!window.getSelection()?.toString();
      const action = (b: HTMLButtonElement) => {
        const name = b.ariaLabel || b.dataset.tip || b.innerText.split("\n")[0];
        if (
          name &&
          !b.disabled &&
          b.offsetWidth &&
          !/save as|delete|remove|uninstall|quit/i.test(name)
        )
          items.push([name, () => b.click()]);
      };
      if (field) {
        const secret =
          field.matches("[type=password]") ||
          field.closest(".secretField") ||
          /key|password/i.test(field.ariaLabel || "");
        function cmd(s: string, value?: string) {
          field!.focus();
          document.execCommand(s, false, value);
        }
        const writable = !field.matches(":disabled,[readonly]");
        if (!secret && selected) {
          items.push(["Copy", () => cmd("copy")]);
          if (writable) items.push(["Cut", () => cmd("cut")]);
        }
        if (writable)
          items.push([
            "Paste",
            async () => {
              try {
                const data = await navigator.clipboard.readText();
                cmd("insertText", data);
              } catch {
                field.focus();
                set({
                  x: e.clientX,
                  y: e.clientY,
                  items: [["Paste with Ctrl + V", () => field.focus()]],
                });
              }
            },
          ]);
        items.push(["Select all", () => cmd("selectAll")]);
      } else {
        if (selected)
          items.push(["Copy selection", () => document.execCommand("copy")]);
        const group = t.closest(
          ".package,.paper,.widgetPane,.deskActions,.widgetGrid section,.settingsLinks",
        );
        const button = t.closest("button");
        if (group)
          group.querySelectorAll<HTMLButtonElement>("button").forEach(action);
        else if (button) action(button);
        else
          (
            t.closest(
              "[role=dialog],.notebook,.codeStart,.suite,.labGrid,.widgetLibrary",
            ) ?? document
          )
            .querySelectorAll<HTMLButtonElement>(
              ".primary,.shelf button,.homeExtras button,.deskActions button,.launchRail button",
            )
            .forEach(action);
      }
      set(
        items.length
          ? { x: e.clientX, y: e.clientY, items: items.slice(0, 9) }
          : undefined,
      );
    }
    document.addEventListener("contextmenu", open, true);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("scroll", outside, true);
    window.addEventListener("blur", close);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("contextmenu", open, true);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("scroll", outside, true);
      window.removeEventListener("blur", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", key, true);
    };
  }, []);
  return menu ? (
    <div
      role="menu"
      className="pointerMenu"
      ref={box}
      onMouseDown={(e) => e.preventDefault()}
    >
      {menu.items.map(([name, run], i) => (
        <button
          role="menuitem"
          key={i}
          onClick={() => {
            set(undefined);
            run();
          }}
        >
          {name}
        </button>
      ))}
    </div>
  ) : null;
}
