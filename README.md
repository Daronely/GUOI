# Project Hub · GUOI

Open a local project, write code and inspect Git changes in one Windows workspace.

![Project hub with pixel art and a three-step introduction](assets/screenshots/welcome.png)

## Start here

**Upgrading from 0.2.1 or earlier?** Save your work, close GUOI and run the [latest Windows installer](https://github.com/Daronely/GUOI/releases/latest) once. Version 0.3.1 uses a new update signing key. Earlier clients will reject its signature. Future signed updates use the new key automatically.

Download the x64 setup executable from [Releases](https://github.com/Daronely/GUOI/releases). Use Windows 10 or 11 with WebView2 and Git for Windows. The installer uses the current Windows account. Updater signatures protect in-app downloads. The installer does not carry a Microsoft Authenticode publisher signature.

1. Select **Open project** to choose a trusted folder, or **New project** to initialize a fresh Git repository under a parent folder.
2. Press **Ctrl+N** inside the project. Name your file `hello.md` and select **Create**.
3. Type a line and press **Ctrl+S**. Open **Changes** to see what Git sees. A new untracked file has the status `??`.

![Code editor with a Python example](assets/screenshots/editor.png)

## Quiet mode

Open a file, then click **Quiet mode** beside Save. Tool panels fold away and text wraps above a lakeside scene. Click the ground by the cabin to plant a flower. Your flowers stay on this device. Choose **Leave quiet mode** to bring the panels back. Reduce motion is available in Settings.

![Writing beside the lake](assets/screenshots/quiet.png)

## Build a plugin with us

Open **Plugins** with the puzzle button to download Pets and Prism from GitHub. Clean installs start empty. Miso walks, rests, scratches, grooms and rolls over. Prism adds configurable syntax and nested bracket colors. Adjust each package in its settings. Update reinstalls the package defaults. Remove deletes the local copy. Previously saved packages remain available offline.

The first visit includes a short illustrated tour and character studio. Select the book to replay the tour or use Settings to customize your companion and window title. Windows shows the companion on the running window. The installer and pinned shortcut retain the GUOI identity for upgrades.

We’d love to see what you make. The [plugin guide](plugins/README.md) includes a working firefly, the animation format and steps to test a contribution. For a product demo or a collaboration proposal, [open a discussion in an issue](https://github.com/Daronely/GUOI/issues/new) without sharing personal details or private code.

![Companion manager](assets/screenshots/plugins.png)

## Version 0.11.7

- A new pixel mascot, a history timeline, themed tooltips and a softer window transition. Reduce motion keeps companions still.
- Retry failed startup checks or use **Settings → Check for updates** after saving your work.

- English interface, custom draggable title bar, editable window name, light and dark themes, reduced motion and three local learning tasks.
- Folder navigation, filtering, new files and directories, and a single-file CodeMirror editor with search, undo, line numbers and syntax highlighting.
- Local changes, text diffs, up to 80 recent commits, branches and last known upstream counts. Open the repository root to work across its folders.
- Full-window startup check for signed stable updates. Folder reads and saves show progress in the workspace. Most local work continues offline.

|Shortcut|Action|
|---|---|
|Ctrl+O|Open project|
|Ctrl+N|New project from the hub or new file in a project|
|Ctrl+S|Save the current file|
|Ctrl+F|Find in the editor|
|Ctrl+Z|Undo an edit|
|Ctrl+,|Settings|
|F5|Refresh folder and Git status|

The editor reads UTF-8 text up to 2 MiB. Linked paths, binary files and Git metadata are excluded. Saving compares the original text with the current disk contents. If they differ, choose **Keep a copy** to save your draft under another name or **Reload disk version** to use the external edit. Refresh also updates clean documents. Recent paths, preferences and lesson progress stay on this device.

Staging, commits, merge operations, remote sync and collaboration remain on the [roadmap](docs/vision.md).

## Architecture

```mermaid
flowchart LR
 GitHub[GitHub Releases] -->|Signed updates| Launcher
 Launcher --> UI[React and TypeScript]
 UI -->|Tauri IPC| Rust
 Rust --> Files[Local filesystem]
 Rust --> Git[Git CLI]
 UI -->|On first edit| Editor[CodeMirror]
```

## Development

Use Node 24, stable Rust MSVC, Visual Studio C++ Build Tools, WebView2 and Git. Run the following commands from the repository root.

```sh
npm ci
npm test
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm run tauri dev
```

The Vite-only preview has no native window controls, local filesystem access or installer. See [release instructions](docs/release.md), [manual checks](docs/qa.md), [architecture](docs/architecture.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md).
