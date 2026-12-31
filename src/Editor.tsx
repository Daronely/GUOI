import { php } from "@codemirror/lang-php";
import { EditorState } from "@codemirror/state";
import type { CompletionContext } from "@codemirror/autocomplete";
import { invoke } from "@tauri-apps/api/core";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { csharp } from "@exercism/codemirror-lang-csharp";
import { languageTools } from "./LanguageTools";
import type { Plugin } from "./plugin";
import { colors } from "./Colors";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { oneDark } from "@codemirror/theme-one-dark";
import { useEffect, useRef, useMemo } from "react";
function language(file: string): [string, () => any] {
  const ext = file.split(".").pop()?.toLowerCase() || "";
  const langs: Record<string, [string, () => any]> = {
    c: ["C", cpp],
    cpp: ["Cpp", cpp],
    cc: ["Cpp", cpp],
    h: ["C", cpp],
    cs: ["CSharp", csharp],
    java: ["Java", java],
    ts: ["TypeScript", () => javascript({ typescript: true })],
    tsx: ["TSX", () => javascript({ typescript: true, jsx: true })],
    js: ["JavaScript", javascript],
    jsx: ["JSX", () => javascript({ jsx: true })],
    json: ["JSON", json],
    html: ["HTML", html],
    htm: ["HTML", html],
    php: ["PHP", php],
    css: ["CSS", css],
    py: ["Python", python],
    rs: ["Rust", rust],
    md: ["Markdown", markdown],
  };
  return Object.hasOwn(langs, ext) ? langs[ext] : ["Plain text", () => []];
}
export default function Editor({
  plugins,
  path,
  value,
  light,
  change,
  locked,
  quiet,
}: {
  plugins: Plugin[];
  path: string;
  value: string;
  light: boolean;
  change: (v: string) => void;
  locked: boolean;
  quiet: boolean;
}) {
  const view = useRef<{ focus: () => void } | null>(null);
  useEffect(() => {
    if (!locked) view.current?.focus();
  }, [locked, quiet]);
  const extensions = useMemo(() => {
    const [name, lang] = language(path);
    const theme = plugins.find(
      (p) => p.kind === "highlight" && p.languages.includes(name),
    );
    return [
      lang(),
      ...(/\.(py|tsx?|jsx?|html?|css|json)$/i.test(path)
        ? [
            EditorState.languageData.of(() => [
              {
                autocomplete: async (c: CompletionContext) => {
                  if (!c.explicit) return null;
                  const line = c.state.doc.lineAt(c.pos);
                  const options = await invoke<string[]>("utility", {
                    kind: "workspace",
                    args: {
                      op: "complete",
                      path,
                      text: c.state.doc.toString(),
                      position: {
                        line: line.number - 1,
                        character: c.pos - line.from,
                      },
                    },
                  }).catch(() => []);
                  return {
                    from: c.matchBefore(/\w*/)?.from ?? c.pos,
                    options: options.map((label) => ({
                      label,
                      detail: name === "Python" ? "Jedi" : name + " LSP",
                    })),
                  };
                },
              },
            ]),
          ]
        : []),
      ...(quiet ? [EditorView.lineWrapping] : []),
      ...(theme?.kind === "highlight"
        ? [...colors(theme, light), ...languageTools(name)]
        : []),
    ];
  }, [path, quiet, plugins, light]);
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
