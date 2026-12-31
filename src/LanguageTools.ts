import { syntaxIssue } from "./syntax";
import { syntaxTree, ensureSyntaxTree } from "@codemirror/language";
import { linter, type Diagnostic } from "@codemirror/lint";
import { type CompletionContext } from "@codemirror/autocomplete";
import { EditorState } from "@codemirror/state";
const words: Record<string, string> = {
  Python:
    "import from def class for while if elif else return print range len enumerate zip sorted list dict set str int float bool with as try except finally raise async await yield None True False lambda pass break continue",
  C: "int double float void unsigned long struct typedef enum while return if else for sizeof printf scanf malloc free char const include",
  Cpp: "class template std vector string namespace cout cin auto constexpr new delete virtual public private override bool using",
  CSharp:
    "using namespace public private static void string int bool double async await class var Console WriteLine return if else foreach for while new List Task try catch",
  Java: "public private protected static void int String class interface extends implements new return import package throws System println final boolean for while if else try catch",
  HTML: "section article nav button img div span header footer form input html head body title script link style",
};
export function languageTools(name: string) {
  const list = (words[name] || "") + (name === "Cpp" ? " " + words.C : "");
  const complete = (context: CompletionContext) => {
    const token = context.matchBefore(/[a-zA-Z_]\w*/);
    if (!token && !context.explicit) return null;
    const state = context.state;
    const node = syntaxTree(state).resolveInner(context.pos, -1);
    if (/comment|string/i.test(node.name)) return null;
    const options = new Map(
      list
        .trim()
        .split(" ")
        .filter(Boolean)
        .map((label) => [label, { label, type: "keyword", detail: name }]),
    );
    syntaxTree(state).iterate({
      from: Math.max(0, context.pos - 20000),
      to: context.pos,
      enter(n) {
        if (
          n.to < context.pos &&
          /VariableName|Identifier|PropertyName|TypeName/.test(n.name)
        ) {
          const label = state.sliceDoc(n.from, n.to);
          options.set(label, {
            label,
            type: "variable",
            detail: "In this file",
          });
        }
      },
    });
    return {
      from: token?.from ?? context.pos,
      options: [...options.values()],
      validFor: /^\w*$/,
    };
  };
  return [
    EditorState.languageData.of(() => [{ autocomplete: complete }]),
    linter(
      (view) => {
        const state = view.state,
          issues: Diagnostic[] = [];
        const tree =
          ensureSyntaxTree(state, state.doc.length, 40) ?? syntaxTree(state);
        tree.iterate({
          enter(n) {
            if (syntaxIssue(n) && issues.length < 40)
              issues.push({
                from: n.from,
                to: n.to,
                severity: "error",
                message:
                  name +
                  " syntax error near " +
                  (n.node.parent?.name || "this token"),
              });
          },
        });
        return issues;
      },
      { delay: 400 },
    ),
  ];
}
