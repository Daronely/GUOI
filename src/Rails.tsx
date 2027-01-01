import {
  Grid2x2,
  Disc3,
  NotebookPen,
  PanelsTopLeft,
  FolderOpen,
  SquareCode,
  FlaskConical,
  Monitor,
  MessagesSquare,
  AudioLines,
  Boxes,
  ChartColumn,
} from "lucide-react";
export const destinations = [
  ["home", "GUOI home", Grid2x2],
  ["hub", "Project Hub", FolderOpen],
  ["editor", "Editor", SquareCode],
  ["labs", "Labs", FlaskConical],
  ["vm", "VM", Monitor],
  ["notes", "Notes", NotebookPen],
  ["widgets", "Widgets", PanelsTopLeft],
  ["music", "Music", Disc3],
] as const;
export const studio = [
  ["AI", "Voice", AudioLines],
  ["Chat", "Chat", MessagesSquare],
  ["Compare", "Benchmark", ChartColumn],
  ["Models", "Models", Boxes],
] as const;
export function Rails({
  route,
  visit,
  tab,
  select,
}: {
  route: string;
  visit: (x: string) => void;
  tab: string;
  select: (x: string) => void;
}) {
  return (
    <>
      <nav aria-label="Applications" className="launchRail mini">
        {destinations.map(([key, title, Icon], i) => (
          <button
            key={key}
            aria-label={title}
            aria-current={route === key ? "page" : undefined}
            data-tip={title}
            aria-keyshortcuts={"Alt+" + (i + 1)}
            onClick={() => visit(key)}
          >
            <Icon />
          </button>
        ))}
      </nav>
      {route === "labs" && (
        <nav className="studioRail" aria-label="Lab tools">
          {studio.map(([key, title, Icon]) => (
            <button
              key={key}
              aria-label={title + " workspace"}
              data-tip={title}
              data-perch={key}
              aria-current={key === tab ? "page" : undefined}
              onClick={() => select(key)}
            >
              <Icon />
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
