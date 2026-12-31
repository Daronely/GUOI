<div align="center">
  <img src="assets/brand/dark.svg" width="82" alt="GUOI pixel companion">
  <h1>GUOI</h1>
  <p>A quiet place for local projects, with a little company.</p>
  <p><strong><a href="https://github.com/Daronely/GUOI/releases/latest">Download for Windows x64</a></strong> · <a href="#start-here">Quick start</a> · <a href="#labs">Labs</a> · <a href="plugins/README.md">Build a plugin</a> · <a href="CHANGELOG.md">Changelog</a></p>
  <img src="assets/screenshots/home.png" alt="GUOI home at dusk with Project Hub, Labs and My character">
</div>

Open a folder, edit code and inspect Git changes on Windows. When you need a break, plant a flower, meet Miso or hear a Persian paragraph read aloud on your computer.

## Start here

**Windows 10 or 11** · x64 · WebView2 · Git for Windows

Run the [latest installer](https://github.com/Daronely/GUOI/releases/latest) for your Windows account. GUOI verifies signed in-app updates. The installer does not carry a Microsoft Authenticode publisher signature.

1. Open **Project Hub**. Select **Open project** to choose a trusted folder, or **New project** to initialize a fresh Git repository under a parent folder.
2. Press **Ctrl+N** inside the project. Name your file `hello.md` and select **Create**.
3. Type a line and press **Ctrl+S**. Open **Changes** to see what Git sees. A new untracked file has the status `??`.

<details>
<summary>Upgrading from 0.2.1 or earlier</summary>

**Upgrading from 0.2.1 or earlier?** Save your work, close GUOI and run the [latest Windows installer](https://github.com/Daronely/GUOI/releases/latest) once. Version 0.3.1 uses a new update signing key. Earlier clients will reject its signature. Future signed updates use the new key automatically.

</details>

<table>
<tr><td width="50%"><img src="assets/screenshots/editor.png" alt="Edit a local file"><br><strong>Edit a local file</strong></td><td width="50%"><img src="assets/screenshots/quiet.png" alt="Write beside the lake"><br><strong>Write beside the lake</strong></td></tr>
</table>

## Project Hub

Browse folders and filter files. Inspect diffs, branches, the last known upstream counts and up to 80 recent commits. Open the repository root to see all its folders.

Select **Quiet mode** beside Save to hide the panels. Tap the garden to plant a flower. Hold until the ring fills to clear it. Choose **Leave quiet mode** to bring the panels back.

<details>
<summary>Keyboard shortcuts and safe saves</summary>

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

</details>

<details>
<summary>Run Python, C, C++, Java or C#</summary>

**Run** saves pending edits first and stops if saving fails or conflicts. It executes the file without a second prompt on your computer with your permissions. Only run code you trust. Install Python 3.12 for the launcher, GCC/G++ for C/C++, a JDK with source-file support for Java, or .NET 10 for C# file-based apps. The output pane shows up to 64 KiB with a 30-second limit per command. There is no interactive stdin. Install Prism for parser-based syntax diagnostics, local symbol and keyword suggestions, colors and bracket pairs. Compiler and runtime errors appear in Output.

</details>

## Labs

1. Install Python 3.12 x64 on PATH with pip and venv.
2. Open **Labs → Models**. Choose Gooya or Amir for Persian speech, or Qwen for local chat. You can retry interrupted downloads.
3. Select **Use** beside a voice to return to the reader. Type Persian text and choose **Read aloud**. The draft stays in memory as you move between screens.

Local models are optional. Allow at least 3 GB of free space for all engines.

<table>
<tr><td width="50%"><img src="assets/screenshots/labs.png" alt="Voice studio"><br><strong>Voice studio</strong></td><td width="50%"><img src="assets/screenshots/chat.png" alt="Companion chat"><br><strong>Companion chat</strong></td></tr>
</table>

<details>
<summary>Model sources, downloads and licenses</summary>

Use Python 3.12 x64 on PATH with pip and venv. The models are optional. The first install downloads weights and an isolated runtime under the current user's local GUOI data folder. Allow at least 3 GB of free space for all engines. The installer checks the downloaded weights and llama.cpp archive against SHA-256 values in [runtime.py](src-tauri/src/runtime.py). Local inference works without a cloud key.

| Option | Source | Use |
|---|---|---|
| Gooya | [RizehPizeh v2](https://huggingface.co/Reza2kn/Gooya-RizehPizeh-v2) and [Negara v7](https://huggingface.co/Reza2kn/gooya-v1-ONNX-int4/tree/main/negara-g2p-v7/onnx) | Convert Persian text to phonemes and read aloud. About 69 MB of weights. |
| Amir | [Piper fa_IR](https://huggingface.co/rhasspy/piper-voices/tree/main/fa/fa_IR/amir/medium) | A second Persian voice. About 63 MB of weights. |
| Qwen | [Qwen2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) and [llama.cpp b7690](https://github.com/ggml-org/llama.cpp/releases/tag/b7690) | Local chat. About 1.12 GB of weights plus CPU runtime. |

The [PersianML community](https://t.me/PersianML) links to [PersianML models](https://huggingface.co/PersianML). GUOI uses the lighter Piper-compatible Gooya variant by Reza2kn. Model authors retain their respective licenses. See the upstream cards before redistributing models. GUOI does not bundle them.

</details>

<details>
<summary>Chat providers, privacy and file proposals</summary>

**Chat** supports Groq, OpenAI, Gemini, OpenRouter and custom OpenAI-compatible chat completions endpoints. Use HTTPS or localhost. Enter a model ID available to your account. Keys and chat history are kept in memory. Online providers receive the system prompt, character name, project-open flag and recent messages, including any code you paste. The assistant does not upload project files automatically. It can propose up to eight folders or new files. Review each path and all content before you approve creation. A later error does not roll back earlier items. The assistant cannot run commands or overwrite files.

</details>

## Make it yours

Choose a name, colors and outfit in **My character**. The portrait appears on the running window and in the system tray. The installer and pinned shortcut keep the product logo.

Use the blue pin to keep GUOI above other windows. Open **Settings** for light mode, reduced motion, Windows startup and close to tray. Select the book to replay the tour.

<table>
<tr><td width="50%"><img src="assets/screenshots/maker.png" alt="Character studio"><br><strong>Character studio</strong></td><td width="50%"><img src="assets/screenshots/plugins.png" alt="Plugin library"><br><strong>Plugin library</strong></td></tr>
</table>

## Build a plugin with us

Open **Plugins** in Project Hub. Install **Pets** to meet Miso and tap the cat for a heart. Try **Prism** for syntax and bracket colors. Both are optional. You can change their settings, check for updates, disable them or remove them. Installed packages work offline.

We’d love to see what you make. The [plugin guide](plugins/README.md) includes a working firefly, the animation format and steps to test a contribution. For a product demo or a collaboration proposal, [open a discussion in an issue](https://github.com/Daronely/GUOI/issues/new) without sharing personal details or private code.

## Version 1.0.4

Returning to Labs keeps the last preview available without replaying it. Opening Models pauses playback.

Editing the draft or changing the voice clears outdated audio. Late speech results can no longer replace the current preview.

Choosing Use in Models opens the Persian reader with your selected voice and keeps the current draft.

[Version history](history.json) · [Release notes](CHANGELOG.md) · [Roadmap](docs/vision.md)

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

<details>
<summary>How GUOI fits together</summary>

```mermaid
flowchart LR
 GitHub[GitHub Releases] -->|Signed updates| Launcher
 Launcher --> UI[React and TypeScript]
 UI -->|Tauri IPC| Rust
 Rust --> Files[Local filesystem]
 Rust --> Git[Git CLI]
 UI -->|On first edit| Editor[CodeMirror]
```

</details>
