import { invoke } from "@tauri-apps/api/core";
import {
  BookMarked,
  Sun,
  Monitor,
  Gauge,
  Power,
  PanelBottom,
  Download,
  ChevronRight,
  Keyboard,
  Puzzle,
  ExternalLink,
  FolderOpen,
  FilePlus2,
  Save,
} from "lucide-react";
import { Scene } from "./Scene";
export function Settings({
  logo,
  show,
  stage,
  title,
  rename,
  light,
  toggle,
  reduce,
  motion,
  native,
  startup,
  setStartup,
  warn,
  toTray,
  setTray,
  anyDirty,
  update,
}: {
  logo: string;
  show: (s: string) => void;
  stage: (s: string) => void;
  title: string;
  rename: (s: string) => void;
  light: boolean;
  toggle: () => void;
  reduce: boolean;
  motion: (s: boolean) => void;
  native: boolean;
  startup: boolean | undefined;
  setStartup: (s: boolean | undefined) => void;
  warn: (s: string) => void;
  toTray: boolean;
  setTray: (v: boolean) => void;
  anyDirty: boolean;
  update: (v: boolean) => void;
}) {
  return (
    <div className="settingsStack">
      <button
        className="newFile"
        onClick={() => {
          show("");
          stage("edit");
        }}
      >
        <img width={24} src={logo} />
        Edit character
      </button>
      <label>
        <Monitor /> Window name
        <input
          maxLength={20}
          value={title}
          onChange={(e) => {
            rename(e.target.value);
            localStorage.title = e.target.value;
          }}
        />
      </label>
      <label>
        <Sun /> Light theme
        <input type="checkbox" checked={light} onChange={toggle} />
      </label>
      <label>
        <Gauge /> Reduce motion
        <input
          type="checkbox"
          checked={reduce}
          onChange={() => {
            localStorage.motion = reduce ? "on" : "off";
            motion(!reduce);
          }}
        />
      </label>
      {native && (
        <>
          <label>
            <Power /> Start with Windows
            <input
              type="checkbox"
              checked={!!startup}
              disabled={startup === undefined}
              onChange={async (e) => {
                const enabled = e.currentTarget.checked;
                setStartup(undefined);
                try {
                  setStartup(
                    await invoke<boolean>("startup", {
                      enabled,
                    }),
                  );
                } catch (err) {
                  setStartup(!enabled);
                  warn(String(err));
                }
              }}
            />
          </label>
          <label>
            <PanelBottom /> Close to system tray
            <input
              type="checkbox"
              checked={toTray}
              onChange={() => {
                localStorage.closeToTray = toTray ? "no" : "yes";
                setTray(!toTray);
              }}
            />
          </label>
        </>
      )}
      <div className="settingsLinks">
        <button onClick={() => show("Plugins")}>
          <Puzzle />
          Plugins <ChevronRight />
        </button>
        {native && (
          <button disabled={anyDirty} onClick={() => update(true)}>
            <Download />
            {anyDirty ? "Save your draft before updating" : "Check for updates"}
            <ChevronRight />
          </button>
        )}
        <button onClick={() => show("Shortcuts")}>
          <Keyboard />
          Keyboard shortcuts
          <ChevronRight />
        </button>
      </div>
      <button
        className="aboutGuoi"
        data-tip="GUOI on GitHub"
        aria-label="About GUOI on GitHub"
        onClick={() => void invoke("github")}
      >
        <img src={logo} width={44} alt="" />
        <div>
          <b>GUOI · by Daronely</b>
          <p>
            A quiet place for local projects, playful companions, model
            comparisons and Persian voice experiments.
          </p>
        </div>
        <ExternalLink />
      </button>
    </div>
  );
}
export function Guide({
  steps,
  hints,
  step,
  show,
  stage,
  label,
  resume,
}: {
  steps: string[];
  hints: string[];
  step: number;
  show: (s: string) => void;
  stage: (s: string) => void;
  label: string;
  resume: () => void;
}) {
  return (
    <div className="book">
      <div className="bookHero">
        <Scene />
        <strong>GUOI field guide</strong>
        <p>
          Alt+1–5 opens Home, Project Hub, Editor, Labs or VM. Use Test &amp;
          save for a model connection. Try Voice, Chat and Benchmark in Labs.
          Open VM for a separate virtual computer.
        </p>
      </div>
      <button
        className="newFile"
        onClick={() => {
          show("");
          stage("tour");
        }}
      >
        Replay tour
      </button>
      {steps.map((s, i) => (
        <div className="chapter" key={s}>
          {[<FolderOpen />, <FilePlus2 />, <Save />][i]}
          <h3>
            {step > i ? "✓ " : i + 1 + ". "}
            {s}
          </h3>
          <p>{hints[i]}</p>
        </div>
      ))}
      <button className="primary" onClick={resume}>
        {label}
      </button>
      <h3>Your workspace</h3>
      <p>
        Save writes directly to your local folder. A Git commit records a
        snapshot separately. Changes, History and Branches help you review work
        before sharing it. Press Ctrl+Shift+P to search, compare, restore drafts
        and run Git tools. Only run trusted commands. The flower opens Memory
        Lane.
      </p>
      <h3>Notes &amp; Widgets</h3>
      <p>
        Capture a thought from Editor or open Notes with Alt+6. Choose Make
        widget, connect to Notes and select one page. Keep Close to system tray
        enabled. Drag the dotted handle and use the pin to keep a widget above
        other apps. Choose Widget settings to change size, color or the opening schedule.
      </p>
      <h3>Music</h3>
      <p>Use Alt+8 and Add music to play local files. Space plays or pauses and the arrow keys seek five seconds when the player background has focus. Music continues across workspaces. The queue and favorites clear when you quit.</p>
      <h3>Plugins &amp; updates</h3>
      <p>
        Open Plugins in the menu bar to install packages from GitHub. Search for
        PHP to find Web Lens, then choose PHP in Tool setup. The wrench, GitHub,
        guide and theme controls sit beside Local workspace. They stay on this
        device until removed. After a signed app upgrade, installed packages and
        compatible weights refresh automatically. On other starts, choose Update
        or Later. Watch progress in the footer.
      </p>
      <h3>License · © Daronely</h3>
      <p>
        Official GUOI builds of Project Hub are licensed for personal
        evaluation. Redistribution, sublicensing and relicensing of the code or
        binaries require separate permission. Third-party components retain
        their own licenses.
      </p>
      <h3>
        <BookMarked /> About GUOI
      </h3>
      <p>
        By Daronely · A personal desktop for projects, experiments and a little
        company. Open My character to chat. Review each proposed file before you
        create it.
      </p>
      <button className="newFile" onClick={() => void invoke("github")}>
        <ExternalLink /> GitHub · Daronely/GUOI
      </button>
    </div>
  );
}
