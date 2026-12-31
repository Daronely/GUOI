import {
  syntaxTree,
  syntaxHighlighting,
  HighlightStyle,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import {
  Decoration,
  EditorView,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from "@codemirror/view";
import { Prec, type Range } from "@codemirror/state";
import type { Highlight } from "./plugin";

export function colors(theme: Highlight, light: boolean) {
  const palette = theme.palette.map((c) =>
    light ? "color-mix(in srgb," + c + " 53%,#100c2d)" : c,
  );
  const groups = [
    [tags.keyword, tags.operatorKeyword, tags.bool],
    [tags.string, tags.attributeValue],
    [tags.number, tags.literal],
    [tags.tagName, tags.function(tags.variableName), tags.heading],
    [tags.propertyName, tags.attributeName],
    [tags.typeName, tags.className],
  ];
  const styles = groups.map((tag, i) => ({ tag, class: "tone" + i }));
  const marks = palette.map((_, i) => Decoration.mark({ class: "pair" + i }));
  function brackets(view: EditorView) {
    const ranges: Range<Decoration>[] = [];
    const tree = syntaxTree(view.state);
    for (const { from, to } of view.visibleRanges) {
      tree.iterate({
        from,
        to,
        enter(n) {
          if (
            /comment|string|regexp|text/i.test(n.name) &&
            !n.name.includes("Interpolation")
          )
            return false;
          if (
            n.from < from ||
            n.to > to ||
            n.to - n.from !== 1 ||
            !"()[]{}".includes(n.name)
          )
            return;
          let depth = 0;
          for (let parent = n.node.parent; parent; parent = parent.parent) {
            if ("([{".includes(parent.firstChild?.name ?? " ")) depth++;
          }
          ranges.push(
            marks[Math.max(0, depth - 1) % marks.length].range(n.from, n.to),
          );
        },
      });
    }
    return Decoration.set(ranges, true);
  }
  return [
    Prec.highest(syntaxHighlighting(HighlightStyle.define(styles))),
    EditorView.theme(
      Object.fromEntries(
        palette.flatMap((c, i) => [
          ["& .tone" + i, { color: c + " !important" }],
          ["& .pair" + i, { color: c + " !important", fontWeight: "bold" }],
        ]),
      ),
    ),
    ViewPlugin.fromClass(
      class {
        decorations: DecorationSet;
        constructor(view: EditorView) {
          this.decorations = brackets(view);
        }
        update(u: ViewUpdate) {
          if (
            u.docChanged ||
            u.viewportChanged ||
            syntaxTree(u.state) !== syntaxTree(u.startState)
          )
            this.decorations = brackets(u.view);
        }
      },
      { decorations: (v) => v.decorations },
    ),
  ];
}
