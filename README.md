<div align="center">
  <img src="assets/brand/dark.svg" width="82" alt="GUOI pixel companion">
  <h1>GUOI</h1>
  <p>Write a file, make a commit, grow a garden. A quiet desktop for Windows.</p>
  <p><strong><a href="https://github.com/Daronely/GUOI/releases/latest">Download for Windows x64</a></strong> · <a href="#start-here">Quick start</a> · <a href="#virtual-machines">Virtual machines</a> · <a href="#labs">Labs</a> · <a href="plugins/README.md">Build a plugin</a> · <a href="CHANGELOG.md">Changelog</a></p>
  <img src="assets/screenshots/home.png" alt="A lakeside sunset with a swing and seven places to visit">
</div>

[![Windows](https://github.com/Daronely/GUOI/actions/workflows/windows-check.yml/badge.svg)](https://github.com/Daronely/GUOI/actions/workflows/windows-check.yml) [![Guest boot](https://github.com/Daronely/GUOI/actions/workflows/machine.yml/badge.svg)](https://github.com/Daronely/GUOI/actions/workflows/machine.yml)

**GUOI** puts a small world around your work. Write your first Markdown page in Project Hub and watch it change as you type. Save it and a flower grows in that project's garden.

| Where to go | Try this |
| --- | --- |
| [Notes and Widgets](#notes-and-widgets) | Pin a live checklist or desk clock beside another app. |
| [Editor](#editor) | Open a folder, preview a page or type in the terminal. |
| [Project Hub](#project-hub) | Open two files, compare a change with HEAD or save a snapshot in Git. |
| [Labs](#labs) | Save Persian narration, chat with a model or compare two replies. |
| [VM](#virtual-machines) | Boot FreeDOS from a floppy image and restore a clean disk. |
| [My character](#make-it-yours) | Design a companion, then chat locally or connect a provider. |

[What changed](CHANGELOG.md) · [Report a problem](https://github.com/Daronely/GUOI/issues) · [Make a plugin](plugins/README.md)

## Start here

**Windows 10 or 11** · x64 · WebView2 · Git for Windows for Git workflows

Run the [latest installer](https://github.com/Daronely/GUOI/releases/latest) for your Windows account. GUOI verifies signed in-app updates. The installer does not carry a Microsoft Authenticode publisher signature.

1. Open **Project Hub**. Select **Open project** to choose a trusted folder, or **New project** to initialize a fresh Git repository under a parent folder.
2. Press **Ctrl+N** inside the project. Name your file `hello.md` and select **Create**.
3. Type `# My first garden` and press **Ctrl+S**. Press **Ctrl+Shift+P**, then select **Live preview**.
4. Open **Changes → Git tools**, stage the file, enter a message and choose **commit**. Git needs a configured name and email.

> **If an upgrade stops after downloading** — Save your edits. Quit every GUOI process from the tray, then run the official installer from Releases. On the next launch, verify the version in the footer. A failed installation can also reflect Windows security policy or insufficient disk space. Keep signature checks enabled.

<details>
<summary>Upgrading from 0.2.1 or earlier</summary>

**Upgrading from 0.2.1 or earlier?** Save your work, close GUOI and run the [latest Windows installer](https://github.com/Daronely/GUOI/releases/latest) once. Version 0.3.1 uses a new update signing key. Earlier clients will reject its signature. Future signed updates use the new key automatically.

</details>

<table>
<tr><td width="50%"><img src="assets/screenshots/editor.png" alt="Edit a local file"><br><strong>Edit a local file</strong></td><td width="50%"><img src="assets/screenshots/quiet.png" alt="Write beside the lake"><br><strong>Write beside the lake</strong></td></tr>
</table>

## Editor

Start with **Open file** to bring the file and its folder into the workspace. **New folder** creates a plain directory in a location you pick. Use **Recent folders** to continue where you left off.

Open a folder without Git. Use **Ctrl+Space** for completion and **Ctrl + backtick** for the terminal. **Tool setup** installs a private Python even if you have another version. See the [first project guide](docs/tool-setup.md) for SDKs, commands and a working web example.

<table><tr><td width="50%"><img src="assets/screenshots/editorStart.png" alt="Editor start"><br><strong>Choose a folder</strong></td><td><img src="assets/screenshots/tools.png" alt="Tool setup"><br><strong>Prepare your tools</strong></td></tr></table>

**Run** opens HTML in the default browser. Install **Web Lens** in Editor plugins to run CSS against an HTML page or start a local PHP server. Use **Stop PHP** to close the server.

## Project Hub

**Ctrl+Shift+P** opens Commands inside Project Hub. The same menu is available from the command icon in the sidebar.

| Command | What it does |
| --- | --- |
| Split editor | Open two files first. Edit both panes and select a tab to make it the primary save target. |
| Live preview | Render Markdown or static HTML beside the draft. Embedded scripts are blocked. |
| Search project | Find literal text in files on disk. Review the file list before replacing. Unsaved tabs are skipped during replacement. |
| Auto save | Optionally save the active document after a 1.5-second pause. |
| Local history | Restore one of the last 15 saved revisions into the editor as a draft. |
| Compare HEAD / Merge edits | Compare text side by side, edit a merge result or choose sides for conflict markers. Review the draft before saving. |
| Git | Stage, unstage, commit, branch, switch, fetch, fast-forward pull, push, inspect a text graph or stash and apply changes. Remote credentials stay with Git. |
| Clone GitHub | Enter `owner/repository` and choose a parent directory. |
| Terminal | Use a persistent interactive shell at the project root. Closing the terminal ends the session. |

<table><tr><td width="50%"><img src="assets/screenshots/preview.png" alt="Markdown preview beside a draft"><br><b>Write and preview</b></td><td width="50%"><img src="assets/screenshots/merge.png" alt="Editable conflict review"><br><b>Reconcile changes</b></td></tr></table>

Some tools download a private [CPython 3.12 runtime](https://github.com/astral-sh/python-build-standalone) on first use. GUOI checks the archive digest and keeps the runtime in local app data. Only open trusted projects. Git hooks, terminal commands and Run execute with your Windows account permissions.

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

The editor reads UTF-8 and BOM-marked UTF-16 text up to 16 MiB. Linked paths, binary files and Git metadata are excluded. Saving compares the original text with the current disk contents. If they differ, choose **Keep a copy** to save your draft under another name or **Reload disk version** to use the external edit. Refresh also updates clean documents. Recent paths, preferences and lesson progress stay on this device.

Reopen the project to restore tabs and unsaved drafts. Session data and file history are stored locally in WebView2 IndexedDB and may include sensitive text. Clearing app data removes them. Keep separate backups.

</details>

<details>
<summary>Run Python, C, C++, Java or C#</summary>

**Run** saves pending edits first and stops if saving fails or conflicts. It executes the file without a second prompt on your computer with your permissions. Only run code you trust. Enable **Python**, **C and C++**, **Java** or **C#** in Plugins. Python uses the managed runtime. Use **Install Python LSP** in Commands to add Jedi, then press **Ctrl+Space**. For the other languages install GCC/G++ for C/C++, a JDK with source-file support for Java, or .NET 10 for C# file-based apps. The output pane shows up to 64 KiB with a 30-second limit per command (150 seconds for C#). For interactive input use Terminal. Install Prism for parser-based syntax diagnostics, local symbol and keyword suggestions, colors and bracket pairs. Compiler and runtime errors appear in Output.

</details>

## Virtual machines

Choose **VM → Tool setup → QEMU → Install** or install [QEMU for Windows](https://www.qemu.org/download/#windows) manually. Open **VM → Check QEMU**. Supply your own licensed boot image. [FreeDOS](https://www.freedos.org/download/) is a small first guest.

1. Pick a name, monitor color, memory, CPU count and disk size. Choose **Create disk**.
2. Attach an ISO or floppy image and start the machine. The guest runs in a separate QEMU window using x86 software emulation. Networking and host shares are disabled.
3. Shut down the guest, eject installation media and name a **Snapshot**. Use **List** to restore a disk. Restoration overwrites subsequent disk changes. Running memory is excluded.

<table><tr><td width="55%"><img src="assets/screenshots/vm.png" alt="GUOI virtual hardware controls"></td><td><img src="assets/screenshots/freedos.png" alt="Actual FreeDOS boot on the Windows test runner"></td></tr></table>

## Labs

1. Allow the initial download from GitHub, Hugging Face and PyPI. GUOI prepares Python automatically.
2. Open **Labs → Models**. Choose Gooya or Amir for Persian speech, or Qwen for local chat. You can retry interrupted downloads.
3. Select **Use** beside a voice to return to the reader. Type Persian text and choose **Read aloud**. The draft stays in memory as you move between screens.

4. Use the waveform to seek or pause. Choose **WAV** to keep the recording. The counter measures characters. A download with a known total shows its percentage and speed. Python setup shows elapsed time.
5. Choose **Chat** for local Qwen or select Groq, OpenAI, Gemini, OpenRouter or a compatible chat completions endpoint. Select **Test & save** before sending a message. Remote providers receive your messages and may charge for usage.
6. Choose **Benchmark**, configure both slots, and run one prompt. Runs are sequential. Each time includes startup and network delays. Compare the answers yourself. A single trial cannot establish accuracy or sustained throughput.

Local models are optional. Allow at least 3 GB of free space for all engines.

<table>
<tr><td width="50%"><img src="assets/screenshots/labs.png" alt="Voice studio"><br><strong>Voice studio</strong></td><td width="50%"><img src="assets/screenshots/chat.png" alt="Companion chat"><br><strong>Companion chat</strong></td></tr>
<tr><td><img src="assets/screenshots/modelchat.png" alt="Chat settings"><br><strong>Model chat</strong></td><td><img src="assets/screenshots/compare.png" alt="Two model slots for one prompt"><br><strong>Benchmark</strong></td></tr>
</table>

<details>
<summary>See a recording and benchmark from the installed Windows app</summary>

![Gooya playing a Persian recording](assets/screenshots/gooya.png)

![Two sequential local Qwen runs with the same question](assets/screenshots/benchmark.png)

Both slots used Qwen on the same [Windows runner](https://github.com/Daronely/GUOI/actions/runs/53130428573). This checks the comparison controls and local inference. Timings vary by hardware.

</details>

<details>
<summary>Model sources, downloads and licenses</summary>

The models are optional. The first install downloads weights and an isolated runtime under the current user's local GUOI data folder. Allow at least 3 GB of free space for all engines. The installer checks the downloaded weights and llama.cpp archive against SHA-256 values in [runtime.py](src-tauri/src/runtime.py). Local inference works without a cloud key.

| Option | Source | Use |
|---|---|---|
| Gooya | [RizehPizeh v2](https://huggingface.co/Reza2kn/Gooya-RizehPizeh-v2) and [Negara v7](https://huggingface.co/Reza2kn/gooya-v1-ONNX-int4/tree/main/negara-g2p-v7/onnx) | Convert Persian text to phonemes and read aloud. About 69 MB of weights. |
| Amir | [Piper fa_IR](https://huggingface.co/rhasspy/piper-voices/tree/main/fa/fa_IR/amir/medium) | A second Persian voice. About 63 MB of weights. |
| Qwen | [Qwen2.5 1.5B Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) and [llama.cpp b7690](https://github.com/ggml-org/llama.cpp/releases/tag/b7690) | Local chat. About 1.12 GB of weights plus CPU runtime. |

The [PersianML community](https://t.me/PersianML) links to [PersianML models](https://huggingface.co/PersianML). GUOI uses the lighter Piper-compatible Gooya variant by Reza2kn. Model authors retain their respective licenses. See the upstream cards before redistributing models. GUOI does not bundle them.

</details>

<details>
<summary>Chat providers, privacy and file proposals</summary>

**Chat** supports Groq, OpenAI, Gemini, OpenRouter and custom OpenAI-compatible chat completions endpoints. Use HTTPS or localhost. Enter a model ID available to your account. Chat history stays in memory. [Saved connections](#saved-connections) use Windows Credential Manager. Online providers receive the system prompt, character name, project-open flag and recent messages, including any code you paste. The assistant does not upload project files automatically. It can propose up to eight folders or new files. Review each path and all content before you approve creation. A later error does not roll back earlier items. The assistant cannot run commands or overwrite files.

</details>

## Make it yours

Choose a name, colors, movement and outfit in **My character**. The portrait appears on the running window and in the system tray. The installer and pinned shortcut keep the product logo.

Use the blue pin to keep GUOI above other windows. Open **Settings** for light mode, reduced motion, Windows startup and close to tray. Select the book to replay the tour.

<table>
<tr><td width="50%"><img src="assets/screenshots/maker.png" alt="Character studio"><br><strong>Character studio</strong></td><td width="50%"><img src="assets/screenshots/plugins.png" alt="Plugin library"><br><strong>Plugin library</strong></td></tr>
</table>

### Memory Lane

Open the flower in a project to see its garden and activity journal. Start a 25-minute focus session, mix synthetic rain, forest and café sounds, or turn on optional badges. Miso reacts to a run or a commit when Pets is active. Turn off **Reduce motion** to see the animated poses.

<img src="assets/screenshots/memory.png" alt="The project garden, focus timer and ambient mixer" width="760">

## Build a plugin with us

Open **Plugins** from the shared header. Install **Pets** to meet Miso and tap the cat for a heart. Try **Prism** for syntax and bracket colors. Both are optional. You can change their settings, check for updates, disable them or remove them. Installed packages work offline.

We’d love to see what you make. The [plugin guide](plugins/README.md) includes a working firefly, the animation format and steps to test a contribution. For a product demo or a collaboration proposal, [open a discussion in an issue](https://github.com/Daronely/GUOI/issues/new) without sharing personal details or private code.

## Music · 1.75.72

Use **Alt+8** or the Music card, then **Add music** to select local audio. Hit Play to start. Use Space on the player background to pause or resume and the arrow keys to seek five seconds. The footer offers playback controls in other workspaces. Reordering switches off shuffle. The queue and favorites clear when GUOI quits. WebView2 determines codec support. No music files are bundled or uploaded.

![Music queue with local test files](assets/screenshots/music.png)

## Notes and Widgets

Write an idea in **Editor → Quick note**. Press **Alt+6** to open Notes, add a checklist, then choose **Preview**. Pinning a note sorts it first in your notebook. **Move to trash** keeps a recoverable copy.

<table><tr><td width="68%"><img src="assets/screenshots/notes.png" alt="Markdown checklist with Persian text in Notes"></td><td><img src="assets/screenshots/widget.png" alt="The selected note in a pinned desktop window"></td></tr></table>

For a desktop copy, choose **Make widget → Connect to Notes**, then select one note. Drag the dotted handle. Pin keeps the window above other apps. Closing the widget leaves the original in Notes. **Alt+7** also opens the clock. Keep **Close to system tray** enabled. Quitting GUOI closes all widgets. Notes live in local app storage, outside your Git project. Keep a separate backup of important text.

## Widget settings

Use **Widgets → Widget settings** to choose a note or clock. Each gets its own theme, size and opening rule. Daily times follow the local clock while GUOI is running with the tray enabled. Use the settings panel to resize a window.

![Widget settings](assets/screenshots/widget-settings.png)

### 1.70.67 — Safer note editing

- Show average download speed in the manual update message and keep percentage in the footer.
- Keep the active note selected when an edit stops matching the search.
- Retain unsaved note edits in memory on storage failure and offer Retry save before quitting.
- Choose reading direction per Markdown paragraph and keep code left to right.

### Desktop widgets

<img src="assets/screenshots/widgets.png" width="760" alt="Live note and local clock previews in Widgets">

Use the pencil on a desktop note to edit its source, even when the notebook has a search filter. A new user can choose **Connect to Notes → Create your first note** to start writing immediately.

Plugin checks and model downloads use the fixed footer. After an app upgrade, GUOI refreshes installed packages and compatible weights from the catalog. Otherwise the top notice lets you defer updates. A new installation starts without optional packages. Use **Settings → Reduce motion** to pause the editor scene.

### Menus and PHP Tools

Open **Tools → PHP Tools** and install PHP. Use the Web Lens link to install or enable the plugin. Open a trusted .php file, select Run file and confirm the local preview. Use Stop PHP in the footer when finished. **Go** switches workspaces, and **Help** opens First steps, Keyboard shortcuts or GitHub.

<table><tr><td width="50%"><img src="assets/screenshots/updating.png" alt="Update progress in a desktop simulation"><br><strong>Update progress</strong></td><td><img src="assets/screenshots/php-install.png" alt="PHP Tools and footer"><br><strong>PHP Tools</strong></td></tr></table>

Retesting one model no longer clears an unsaved API key in the other benchmark panel when both use the same endpoint and model.

Use **File** to open a file or folder. Editor adds **Save** and **Run** when a file is open. The adjacent menu changes with your workspace. Use the wrench, GitHub, book and theme buttons in the status bar. When a model is downloading, you can leave Labs and still see its progress.

Search **Plugins** for **PHP** to install **Web Lens**. Its setup link takes you to PHP 8.4. The Editor plugin view starts with coding tools. The global Plugins button always includes Pets.

<table><tr><td width="50%"><img src="assets/screenshots/file-menu.png" alt="File menu in Editor"><br><strong>Editor commands</strong></td><td><img src="assets/screenshots/pip.png" alt="Pip sitting on a status message"><br><strong>Pip on a perch</strong></td></tr></table>

On a provider error, GUOI keeps the last verified credential. Use Cancel changes to return to it.



### Saved connections

1. Open **My character → Connection** or **Labs → Chat**. Choose the provider and model. For Custom, enter the complete HTTPS chat completions URL or a trusted loopback URL. Keep secrets out of the URL and model ID.
2. Enter the key. The eye button reveals it briefly. **Test & save** sends “Reply with OK only.” to the selected model. This can incur a small API charge. The test sends no conversation or project content.
3. GUOI saves the key only after a successful chat response. For a local service that accepts anonymous requests, a successful test confirms connectivity only. Saved entries use the current Windows account and do not roam. Re-select the same endpoint and model to use the entry in either chat or either benchmark slot.
4. Use **Retest** to check it again. Typing a replacement blocks sending until verification or cancellation. The trash icon deletes the local entry. Revoke a key at the provider to invalidate it elsewhere.

If the provider returns 401, check the key. For 403 check access to the model or service. For 429 check usage limits and billing. A timeout or unreachable endpoint can indicate network trouble or a stopped server. GUOI does not display raw error bodies.

**Alt+1** opens Home. Use **Alt+2** for Project Hub, **Alt+3** for Editor, **Alt+4** for Labs and **Alt+5** for VM. The narrow rail stays beside your tools.

Install **Pets** from Plugins. Pick a kitten, cat, big cat or Pip in its settings. Pip lands on controls and folds its wing. Tap for a heart. Choose Check for updates for Pets 1.4.0 and Web Lens 1.0.1. The character you design also becomes the portrait for matching GUOI shortcuts in the current user's Desktop, Start menu and pinned taskbar folder. Windows can cache pinned images. The installer and executable keep the GUOI mark.

See the [release checklist](docs/qa.md) for what was tested on Windows, in a browser and with actual guest media.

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
 Rust --> Python[Managed Python]
 Python --> QEMU
 Python --> Voice[Local models]
 UI -->|On first edit| Editor[CodeMirror]
```

</details>
