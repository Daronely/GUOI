import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { Monitor, Plus, Play, Camera, Disc, RotateCcw } from "lucide-react";
const fresh = () => ({
  name: "Pocket PC",
  ram: 1024,
  cpu: 2,
  gb: 12,
  media: "",
  color: "#b5a5ff",
  id: crypto.randomUUID(),
});
type VM = ReturnType<typeof fresh>;
export function Machines({
  tools,
  action,
}: {
  action: { type: string; n: number };
  tools: () => void;
}) {
  const [list, set] = useState<VM[]>(() =>
    JSON.parse(localStorage.machines || "[]"),
  );
  const [pc, pick] = useState<VM>(list[0] || fresh()),
    [busy, wait] = useState(false),
    [note, say] = useState("Install QEMU in Tool setup, then check it here."),
    [shots, show] = useState<string[]>([]),
    [snapshot, name] = useState("clean");
  useEffect(() => {
    if (!action.n || busy) return;
    if (action.type === "new") {
      pick(fresh());
      show([]);
      say("Ready for a new disk.");
    } else if (action.type === "probe") void act("probe");
  }, [action.n]);
  const exists = list.some((x) => x.id === pc.id);
  function save(db: VM[]) {
    localStorage.machines = JSON.stringify(db);
    set(db);
  }
  function edit(change: Partial<VM>) {
    const next = { ...pc, ...change };
    pick(next);
    if (exists) save(list.map((x) => (x.id === next.id ? next : x)));
  }
  async function act(op: string, tag = snapshot) {
    if (
      op === "restore" &&
      !confirm(
        "Replace the powered-off disk with " +
          tag +
          "? Changes after this snapshot will be lost.",
      )
    )
      return;
    wait(true);
    say("Preparing machine…");
    const send = (op: string) =>
      invoke<any>("utility", {
        kind: "vm",
        args: { ...pc, op, snapshot: tag },
      });
    try {
      const result = await send(op);
      if (op === "create") save([...list, pc]);
      say(
        op === "list"
          ? result.length
            ? "Disk snapshots"
            : "No snapshots yet"
          : result,
      );
      if (op === "save" || op === "list") show(await send("list"));
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <main className="labs machines">
      <div className="labTabs">
        <b>VM</b>
        <i />
        <button disabled={busy} onClick={tools}>
          <Monitor />
          Tool setup
        </button>
        <button disabled={busy} onClick={() => act("probe")}>
          Check QEMU
        </button>
      </div>
      <h1>Virtual machines</h1>
      <div className="tools">
        {list.map((x) => (
          <button
            key={x.id}
            disabled={busy}
            aria-pressed={x.id === pc.id}
            onClick={() => {
              pick(x);
              show([]);
              say("");
            }}
          >
            <Monitor color={x.color} />
            {x.name}
          </button>
        ))}
        <button
          disabled={busy}
          onClick={() => {
            pick(fresh());
            show([]);
            say("");
          }}
        >
          <Plus />
          New
        </button>
      </div>
      <fieldset disabled={busy}>
        <div className="tools">
          <Monitor style={{ width: 48, height: 48, color: pc.color }} />
          <input
            type="color"
            aria-label="Case finish"
            value={pc.color}
            onChange={(e) => edit({ color: e.target.value })}
          />
          <input
            aria-label="Machine name"
            maxLength={36}
            value={pc.name}
            onChange={(e) => edit({ name: e.target.value })}
          />
        </div>
        <div className="tools">
          {(["ram", "cpu", "gb"] as const).map((k, i) => (
            <label key={k}>
              {["RAM · MB", "CPUs", "Disk · GB"][i]}
              <input
                type="number"
                min={[16, 1, 1][i]}
                max={[32768, 16, 512][i]}
                disabled={exists && k === "gb"}
                value={pc[k]}
                onChange={(e) => edit({ [k]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
        <div className="tools">
          <button
            onClick={async () => {
              const media = await open({
                filters: [
                  { name: "Boot image", extensions: ["img", "ima", "iso"] },
                ],
              });
              if (media) edit({ media });
            }}
          >
            <Disc />
            {pc.media.split(/[\\/]/).pop() || "Choose boot image"}
          </button>
          {pc.media && (
            <button onClick={() => edit({ media: "" })}>Eject</button>
          )}
          <button
            className="primary"
            disabled={!pc.name.trim()}
            onClick={() => act(exists ? "start" : "create")}
          >
            <Play />
            {exists ? "Start machine" : "Create disk"}
          </button>
        </div>
        <small>
          x86 / 64 · No network or shared folders. Opens a QEMU window. Shut
          down the guest before saving or restoring a disk.
        </small>
        {exists && (
          <div className="tools">
            <input
              aria-label="Snapshot name"
              value={snapshot}
              onChange={(e) => name(e.target.value)}
            />
            <button onClick={() => act("save")}>
              <Camera />
              Snapshot
            </button>
            <button onClick={() => act("list")}>List</button>
            {shots.map((tag) => (
              <button key={tag} onClick={() => act("restore", tag)}>
                <RotateCcw />
                Restore {tag}
              </button>
            ))}
          </div>
        )}
      </fieldset>
      <p role="status">{note}</p>
    </main>
  );
}
