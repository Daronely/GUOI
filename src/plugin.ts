type Base = {
  icon: string;
  disabled?: boolean;
  api: 1;
  id: string;
  name: string;
  description: string;
  version: string;
  palette: string[];
};
export type Walker = Base & {
  kind: "walker";
  seconds: number;
  frames: string[][];
  actions?: Record<string, string[][]>;
};
export type Highlight = Base & { kind: "highlight"; languages: string[] };
export type Plugin = Walker | Highlight | (Base & { kind: "runner" });
export function validId(s: unknown): s is string {
  return typeof s === "string" && /^[a-z0-9-]{1,40}$/.test(s);
}
export function parsePlugin(value: unknown, id: string): Plugin {
  const p = value as Plugin;
  if (
    !validId(id) ||
    p?.id !== id ||
    p.api !== 1 ||
    typeof p.icon !== "string" ||
    !["cat", "prism", "spark", "code", "leaf", "moon"].includes(p.icon) ||
    typeof p.name !== "string" ||
    !p.name.trim() ||
    p.name.length > 40 ||
    typeof p.description !== "string" ||
    p.description.length > 160 ||
    typeof p.version !== "string" ||
    !/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(p.version) ||
    !Array.isArray(p.palette) ||
    !p.palette.length ||
    p.palette.length > 10 ||
    !p.palette.every((c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c))
  )
    throw Error("Invalid plugin package.");
  const { api, name, description, version, palette, kind } = p;
  const base = { icon: p.icon, api, id, name, description, version, palette };
  if (
    kind === "runner" &&
    ["python", "native-c", "dotnet", "java", "web-lens"].includes(id)
  )
    return { ...base, kind };
  if (kind === "highlight") {
    const { languages } = p;
    if (
      palette.length !== 6 ||
      !Array.isArray(languages) ||
      languages.length > 24 ||
      !languages.every(
        (s) => typeof s === "string" && /^[a-zA-Z]{1,20}$/.test(s),
      )
    )
      throw Error("Invalid highlighting package.");
    return { ...base, kind, languages };
  }
  if (
    kind !== "walker" ||
    !Number.isInteger(p.seconds) ||
    p.seconds < 10 ||
    p.seconds > 120
  )
    throw Error("Invalid walker package.");
  const { frames, seconds, actions } = p,
    w = frames?.[0]?.[0]?.length,
    h = frames?.[0]?.length;
  function valid(f: string[][]) {
    return (
      Array.isArray(f) &&
      f.length > 0 &&
      f.length <= 8 &&
      f.every(
        (frame) =>
          Array.isArray(frame) &&
          frame.length === h &&
          frame.every(
            (row) =>
              typeof row === "string" &&
              row.length === w &&
              [...row].every(
                (c) =>
                  c === "." ||
                  (/^[0-9]$/.test(c) && Number(c) < palette.length),
              ),
          ),
      )
    );
  }
  if (
    !(w >= 1 && w <= 32 && h >= 1 && h <= 24) ||
    !valid(frames) ||
    (actions !== undefined &&
      (!actions ||
        Array.isArray(actions) ||
        typeof actions !== "object" ||
        Object.entries(actions).some(
          ([k, f]) =>
            !["sit", "look", "scratch", "lick", "stand", "roll"].includes(k) ||
            !valid(f),
        )))
  )
    throw Error("Invalid animation.");
  return { ...base, kind, frames, seconds, ...(actions ? { actions } : {}) };
}
