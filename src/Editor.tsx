import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { oneDark } from "@codemirror/theme-one-dark";
import { useEffect, useRef, useMemo } from "react";
function language(file: string) {
  const ext = file.split(".").pop()?.toLowerCase() || "";
  const langs: Record<string, [string, () => any]> = {
    ts: ["TypeScript", () => javascript({ typescript: true })],
    tsx: ["TSX", () => javascript({ typescript: true, jsx: true })],
    js: ["JavaScript", javascript],
    jsx: ["JSX", () => javascript({ jsx: true })],
    json: ["JSON", json],
    html: ["HTML", html],
    css: ["CSS", css],
    py: ["Python", python],
    rs: ["Rust", rust],
    md: ["Markdown", markdown],
  };
  return langs[ext] || ["Plain text", () => []];
}
export default function Editor({
  path,
  value,
  light,
  change,
  locked,
}: {
  path: string;
  value: string;
  light: boolean;
  change: (v: string) => void;
  locked: boolean;
}) {
  const view = useRef<{ focus: () => void } | null>(null);
  useEffect(() => {
    if (!locked) view.current?.focus();
  }, [locked]);
  const extensions = useMemo(() => [language(path)[1]()], [path]);
  return (
    <CodeMirror
      onCreateEditor={(v) => {
        view.current = v;
      }}
      autoFocus
      value={value}
      height="100%"
      theme={light ? "light" : oneDark}
      extensions={extensions}
      readOnly={locked}
      onChange={change}
    />
  );
}
