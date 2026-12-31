# GUOI

## About

GUOI is a Windows desktop companion for local projects, coding, Git and voice experiments. Choose **Project Hub** for your workspace, **Labs** for local models, or **My character** to chat and customize your companion.

Topics · `windows` `tauri` `react` `git` `code-editor` `plugins` `persian-tts` `local-ai` `pixel-art`

![GUOI home](assets/screenshots/home.png)

## Labs and My character

Use Python 3.12 x64 on PATH with pip and venv. The models are optional. The first install downloads weights and an isolated runtime under the current user's local GUOI data folder. Allow at least 3 GB of free space for all engines. The installer checks the downloaded weights and llama.cpp archive against SHA-256 values in [runtime.py](src-tauri/src/runtime.py). Local inference works without a cloud key.

| Option | Source | Use |
|---|---|---|
| Gooya | [RizehPizeh v2](https://huggingface.co/Reza2kn/Gooya-RizehPizeh-v2) and [Negara v7](https://huggingface.co/Reza2kn/gooya-v1-ONNX-int4/tree/main/negara-g2p-v7/onnx) | Convert Persian text to phonemes and read aloud. About 69 MB of weights. |
| Amir | [Piper fa_IR](https://huggingface.co/rhasspy/piper-voices/tree/main/fa/fa_IR/amir/medium) | A second Persian voice. About 63 MB of weights. |
| Qwen | [Qwen2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) and [llama.cpp b7690](https://github.com/ggml-org/llama.cpp/releases/tag/b7690) | Local chat. About 1.12 GB of weights plus CPU runtime. |

The [PersianML community](https://t.me/PersianML) links to [PersianML models](https://huggingface.co/PersianML). GUOI uses the lighter Piper-compatible Gooya variant by Reza2kn. Model authors retain their respective licenses. See the upstream cards before redistributing models. GUOI does not bundle them.

![Voice studio](assets/screenshots/labs.png)

**Chat** supports Groq, OpenAI, Gemini, OpenRouter and custom OpenAI-compatible chat completions endpoints. Use HTTPS or localhost. Enter a model ID available to your account. Keys and chat history are kept in memory. Online providers receive the system prompt, character name, project-open flag and recent messages, including any code you paste. The assistant does not upload project files automatically. It can propose up to eight folders or new files. Review each path and all content before you approve creation. A later error does not roll back earlier items. The assistant cannot run commands or overwrite files.

**Run** saves pending edits first and stops if saving fails or conflicts. It executes the file without a second prompt on your computer with your permissions. Only run code you trust. Install Python 3.12 for the launcher, GCC/G++ for C/C++, a JDK with source-file support for Java, or .NET 10 for C# file-based apps. The output pane shows up to 64 KiB with a 30-second limit per command. There is no interactive stdin. Install Prism for parser-based syntax diagnostics, local symbol and keyword suggestions, colors and bracket pairs. Compiler and runtime errors appear in Output.

## Start here

**Upgrading from 0.2.1 or earlier?** Save your work, close GUOI and run the [latest Windows installer](https://github.com/Daronely/GUOI/releases/latest) once. Version 0.3.1 uses a new update signing key. Earlier clients will reject its signature. Future signed updates use the new key automatically.

Download the x64 setup executable from [Releases](https://github.com/Daronely/GUOI/releases). Use Windows 10 or 11 with WebView2 and Git for Windows. The installer uses the current Windows account. Updater signatures protect in-app downloads. The installer does not carry a Microsoft Authenticode publisher signature.

1. Open **Project Hub**. Select **Open project** to choose a trusted folder, or **New project** to initialize a fresh Git repository under a parent folder.
2. Press **Ctrl+N** inside the project. Name your file `hello.md` and select **Create**.
3. Type a line and press **Ctrl+S**. Open **Changes** to see what Git sees. A new untracked file has the status `??`.

![Code editor with a Python example](assets/screenshots/editor.png)

## Quiet mode

Open a file, then click **Quiet mode** beside Save. Tool panels fold away and text wraps above a lakeside scene. Click the ground by the cabin to plant a flower. Your flowers stay on this device. Choose **Leave quiet mode** to bring the panels back. Reduce motion is available in Settings.

![Writing beside the lake](assets/screenshots/quiet.png)

## Build a plugin with us

Open **Plugins** with the puzzle button to download Pets and Prism from GitHub. Clean installs start empty. Miso walks, rests, scratches, grooms and rolls over. Prism adds configurable syntax and nested bracket colors. Adjust each package in its settings. Search, disable or re-enable packages. Check for updates before installing a newer version. Remove deletes the local copy. Previously saved packages remain available offline.

The first visit includes a short illustrated tour and character studio. Select the book to replay the tour or use Settings to customize your companion and window title. Windows shows the companion on the running window. The installer and pinned shortcut retain the GUOI identity for upgrades.

We’d love to see what you make. The [plugin guide](plugins/README.md) includes a working firefly, the animation format and steps to test a contribution. For a product demo or a collaboration proposal, [open a discussion in an issue](https://github.com/Daronely/GUOI/issues/new) without sharing personal details or private code.

![Companion manager](assets/screenshots/plugins.png)

## Version 1.0.1

Update Miso’s gaze when the cat approaches or leaves a stationary pointer. Stop tracking on focus loss or reduced motion.

Keep the Persian reader draft and selected voice when leaving Labs and returning. Both reset on a fresh launch.

See [version history](history.json) and the [changelog](CHANGELOG.md).

- Pin GUOI with the blue title bar control. In Settings, enable **Start with Windows** or **Close to system tray**. Right-click the tray portrait to open a project, visit Labs, change settings, check updates or quit.
- Customize hair, hat and outfit colors. GUOI backs up your character in its app configuration folder and applies the portrait to the running window, taskbar and tray. The installer and executable retain the GUOI logo.
- Choose **Labs → Models** for downloads. Progress refers to the current file. Setup and verification have their own stages. Retry interrupted transfers to reuse partial data when supported. Use **AI** for Persian speech.
- Tap Miso to send a heart. Tap the garden control to plant, or hold until the ring fills to clear the garden.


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
