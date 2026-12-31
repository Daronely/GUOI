import { GitBranch, GitCommitHorizontal, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Scene } from "./Scene";
import type { Project } from "./main";
function changeLabel(code: string) {
  if (code === "??") return "New";
  if (code.includes("U") || ["AA", "DD"].includes(code)) return "Conflict";
  const words: Record<string, string> = {
    A: "Added",
    M: "Edited",
    D: "Deleted",
    R: "Renamed",
    C: "Copied",
    T: "Type changed",
  };
  return [
    code[0] !== " " && "Staged: " + (words[code[0]] || code[0]),
    code[1] !== " " && (words[code[1]] || code[1]),
  ]
    .filter(Boolean)
    .join(" · ");
}
function Still({ title, detail }: { title: string; detail: string }) {
  return (
    <section className="stillness">
      <div className="vista">
        <Scene />
      </div>
      <h3>{title}</h3>
      <p>{detail}</p>
    </section>
  );
}
export function Repository({
  p,
  page,
  title,
  matches,
  search,
  noHits,
  clearFilter,
  refresh,
  tools,
  init,
  inspect,
}: {
  p: Project;
  page: number;
  title: string;
  matches: (s: string) => boolean;
  search: ReactNode;
  noHits: boolean;
  clearFilter: ReactNode;
  refresh: () => void;
  tools: () => void;
  init: () => void;
  inspect: (status: string, path: string) => void;
}) {
  return (
    <article key={page}>
      <h2>
        {title}
        {p.repo && (
          <button className="newFile" onClick={() => tools()}>
            Git tools
          </button>
        )}
        <i />
        {search}
        <button data-tip="Refresh" aria-label="Refresh" onClick={refresh}>
          <RefreshCw />
        </button>
      </h2>
      {!p.repo ? (
        <button className="primary" onClick={() => init()}>
          Initialize Git
        </button>
      ) : page === 1 ? (
        <>
          {p.changes.length > 0 && !noHits && (
            <p>Pick a change to explore it.</p>
          )}
          {p.changes
            .filter(([, f]) => matches(f))
            .map(([s, f, old]) => (
              <button className="row" key={f} onClick={() => inspect(s, f)}>
                <span className="tag" data-tip={s}>
                  {changeLabel(s)}
                </span>
                {old ? old + " → " : ""}
                {f}
              </button>
            ))}
          {!p.changes.length && (
            <Still
              title="All caught up"
              detail="No pending changes in this project."
            />
          )}
        </>
      ) : (
        (page === 2 ? p.history : p.branches).filter(matches).map((s) => (
          <div className={page === 2 ? "row commit" : "row branch"} key={s}>
            {page === 2 ? <GitCommitHorizontal /> : <GitBranch />}
            {page === 2 ? (
              <div>
                <strong>{s.split("  ").slice(2).join("  ") || s}</strong>
                <small>
                  <code>{s.split("  ")[0]}</code> · {s.split("  ")[1]}
                </small>
              </div>
            ) : (
              <code>{s}</code>
            )}
            {page === 3 && s === p.branch && (
              <span className="tag">Current</span>
            )}
          </div>
        ))
      )}
      {p.repo &&
        page > 1 &&
        !(page === 2 ? p.history : p.branches).length &&
        (page === 2 ? (
          <Still
            title="No history yet"
            detail="Your first Git commit will appear here."
          />
        ) : (
          <Still
            title={p.branch}
            detail="Your starting branch. Git will list it after the first commit."
          />
        ))}
      {p.repo && noHits && (
        <>
          <Still
            title="No matches"
            detail="Try another search or clear the filter."
          />
          {clearFilter}
        </>
      )}
    </article>
  );
}
