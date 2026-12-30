export type Walker = {
  api: 1;
  kind: "walker";
  id: string;
  name: string;
  description: string;
  version: string;
  seconds: number;
  palette: string[];
  frames: string[][];
};
export function validId(s: unknown): s is string {
  return typeof s === "string" && /^[a-z0-9-]{1,40}$/.test(s);
}
export function parsePlugin(value: unknown, id: string): Walker {
  const p = value as Walker;
  const w = p?.frames?.[0]?.[0]?.length,
    h = p?.frames?.[0]?.length;
  if (
    !validId(id) ||
    p?.id !== id ||
    p.api !== 1 ||
    p.kind !== "walker" ||
    typeof p.name !== "string" ||
    !p.name.trim() ||
    p.name.length > 40 ||
    typeof p.description !== "string" ||
    p.description.length > 160 ||
    typeof p.version !== "string" ||
    !/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(p.version) ||
    !Number.isInteger(p.seconds) ||
    p.seconds < 10 ||
    p.seconds > 120 ||
    !Array.isArray(p.palette) ||
    !p.palette.length ||
    p.palette.length > 10 ||
    !p.palette.every(
      (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c),
    ) ||
    !Array.isArray(p.frames) ||
    !p.frames.length ||
    p.frames.length > 8 ||
    !(w >= 1 && w <= 32 && h >= 1 && h <= 24) ||
    !p.frames.every(
      (f) =>
        Array.isArray(f) &&
        f.length === h &&
        f.every(
          (row) =>
            typeof row === "string" &&
            row.length === w &&
            [...row].every(
              (c) =>
                c === "." ||
                (/^[0-9]$/.test(c) && Number(c) < p.palette.length),
            ),
        ),
    )
  )
    throw Error("Invalid walker package.");
  const { api, kind, name, description, version, seconds, palette, frames } = p;
  return {
    api,
    kind,
    id,
    name,
    description,
    version,
    seconds,
    palette,
    frames,
  };
}
