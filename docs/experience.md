# GUOI 1.61.44 · Workspace and plugin review

The initial Editor catalog had no explanation below Web Lens. Running index.php now opens that package, and the link to PHP setup leads back to the installer. The global Plugins button retains the complete catalog. In compact mode the four pet choices share a row with equal spacing.

The original bird repeated a fixed flight with a continuously animated wing. The current SVG lands on measured controls and can follow the session notice. At rest the wing animation is disabled. A tap draws a heart. Reduced motion keeps relocation instant.

Browser tests use simulated Tauri calls and disposable projects. They check the file menu, saved text, plugin lookup, the timer, playback, measured transfer progress, credential rejection and replacement, automatic masking, restored connections and removal. The connection suite includes 840×540, 1060×690 and 1536×940. The separate tour suite uses 840×540 and 1300×820 in both themes. Paid providers were not exercised.

# GUOI 1.58.36 · Verified connections

In the previous build, the first message doubled as a connection test. A rejected key looked much like a disconnected server. In the new build the user chooses when to test, sees the specific failure and can keep the last working key. Chat history is excluded from the check. The eye button auto-hides after 15 seconds or when focus leaves the window.

At 840×540 the first validation indicator pushed the send button below the visible panel. A fixed-height status row removed the jump. The companion now places the pending message inside the conversation while it waits. The draft returns to the input on failure. Three dots use the app's colors and respect reduced motion.

The first Windows build exposed a formatting incompatibility in the credential identifier. A subsequent native request test caught a missing Rustls provider when no updater had run. Explicit provider initialization makes the request independent of launch order.

# GUOI 1.55.33 · Lakeside studio

The original launcher lost the Editor shortcut inside other workspaces. A narrow launcher now stays beside the current tools. Pointer captures showed that hovering over Labs still lifted its icon by four pixels. The final style uses a border and fill. The regression test measures the card tops at both window sizes with the pointer still on the page.

Three defects were only visible in captures. The old loading bar clipped the new waveform to a line because both used the same CSS class. The bird was visible but stayed in a corner because its animation had numeric coordinates without units. The light Editor button inherited dark lettering on purple. The player now owns its styles, the bird flies with pixel translations and the button has white lettering in the light theme.

A progress indicator with a known total reports the current file. During package setup the elapsed time gives feedback without implying a completion percentage. The pet moves above the indicator. With reduced motion enabled the pet stays still. The voice counter measures characters because synthesis accepts 600 characters.

# GUOI 1.45.25 · Character colors and focused editing

The first compact capture showed a stray orange square at the top left. The character picker inherited absolute positioning and disabled pointer events from the timer overlay. Separate selectors restored all three controls. A second visual pass showed a green swatch for a gold crown. The picker now uses the item color and respects saved custom values.

At 840×540 four tabs clipped the beginnings of their labels and hid the dirty markers. Names now truncate within the buttons and the markers keep their space. With a preview and terminal open, Quiet mode left 99 px of editor height. Hiding those views increased that to 284 px without closing the session. Selecting Terminal from Commands had mounted two terminal views backed by a single shell slot. The command now focuses the dock.

Chromium tests use a simulated Tauri bridge. The editor test checks that opening Terminal through both paths issues one start request and that the original terminal survives Quiet mode. Windows CI tests the native terminal independently.

The [Windows candidate](https://github.com/Daronely/GUOI/actions/runs/52999261653) passed. The first public installer run navigated into notes but did not find it at the expected temporary path. The test now waits for the Windows folder dialog and navigates its address bar explicitly. No installer changes were made. The [clean rerun](https://github.com/Daronely/GUOI/actions/runs/53001859869) verified the same signed installer hash, passed 23 checks and produced 31 reviewed screenshots. In particular, a variable set in the live shell survived both Quiet mode and reopening Terminal from Commands. The Windows screenshots show the swatches and the input behavior was exercised in Chromium.

# GUOI 1.45.20 · A desk for code

Previously, opening a single page meant entering Project Hub. The command panel could run a command but could not answer a prompt. Editor now starts with a folder picker and has its own plugin filter. The terminal docks below the document. Tool setup uses two columns on wide screens and a scrolling single column in compact windows.

Chromium with simulated Tauri IPC covered the Editor entry, plugin installation, the HTML, CSS and PHP Run requests, HTML preview rendering, Stop PHP, terminal layout, quiet mode and Labs state. The home content fit in 451 px at 840×540. The tour was recaptured at 3× and checked in both themes at 840×540 and 1300×820, including replay. Browser captures in the README use disposable data. They do not prove that Windows launched an external browser.

Separate local processes returned real HTML, CSS, JS, TS, JSX, TSX and JSON suggestions. Python, C, C++ and Java execution passed on Linux. Windows runs are tracked separately.

The [published installer](https://github.com/Daronely/GUOI/releases/tag/v1.45.20) matched latest.json and its updater signature verified. The [clean Windows run](https://github.com/Daronely/GUOI/actions/runs/52997342702) downloaded the same SHA-256, installed it and passed 22 automated checks using Windows mouse and keyboard events. The 28 reviewed screenshots include Editor, Tool setup, a terminal prompt, Persian voice, chat and restored state. Native PHP and QEMU checks are documented in qa.md. The external browser handoff and non-admin installation paths still need manual verification.

# GUOI 0.34.24 · Interaction review

The previous draft workflow required Save before Run. Model installation gave no useful indication of transfer speed. The pet occupied a strip below the workspace. The new controls let the user follow a download, run a draft explicitly and interact with Miso without losing space.

In Chromium with simulated Tauri commands, a disposable Garden workspace exercised the save-before-run sequence, character color persistence, AI and Models tabs, both plugin settings, pet interaction and hold-to-clear. GUOI home measured 731 px of content in 731 px at 1300×820 and 451 in 451 at 840×540. Native Windows and downloaded-model checks have separate Actions logs. The browser test cannot verify the Windows shell or Python execution.

# GUOI 0.23.16 · Before and after

## Before

The 0.11.7 walkthrough opened directly into a project workspace. In the first visit, dense name chips competed with the portrait, the Next shadow was mint, and the guide read like a narrow list. On the compact layout, the quiet garden control and window tooltips called attention away from writing. The previous installation showed no icon for an uninstalled package.

## After

Home offers Project Hub, Labs and a character chat. A project can remain open while the user visits Labs. A single dice button replaces the name list. The changing portrait gives immediate feedback while cycling through a look. The six tour images come from actual panels at three times the logical capture size. The palette stays folded until requested. A user who wants less movement can choose Reduce motion.

The extra home screen costs one click for a returning developer. In exchange, chat and speech can start without choosing a repository. The model installer reports its current task without an exact remaining time. Download speed and local inference time vary with the hardware. The test runner confirms decoded audio generation, not pronunciation quality on every Persian sentence.

## Evidence

- Pointer-driven Chromium checks before and after the change used a simulated native window and a disposable project through a Rust filesystem bridge. The post-change flow previewed a mocked provider proposal, checked that no write happened before confirmation, saved the approved folder and script, and ran Python. Additional checks covered 840×540 and 1300×820, Persian names, completion, highlighting and syntax errors.
- Windows Actions used real desktop cursor movement and a real executable. See the [candidate run](https://github.com/Daronely/GUOI/actions/runs/52943906159) and [model download and inference checks](https://github.com/Daronely/GUOI/actions/runs/52942820584).
- The test found incorrect C# errors after valid types. The replacement parser and a regression test now distinguish good and broken declarations. HTML mismatched closing tags also require explicit diagnostics. Both are covered alongside Python, C and Java.
- Taskbar placement is best effort. The animation stays inside the window and falls back to the monitor center when Windows exposes no matching taskbar button. Multi-monitor layouts and third-party taskbars require device-specific review.

## 0.34.24 follow-up checks

The keyboard tour passed all six pages in both themes at both sizes. The book reopened the tour and Skip returned to character creation. At full size the date and branch each measured 20 px high with the same top coordinate. With simulated native events the meter showed 32 of 64 MB, 50% and 2.1 MB/s, then a waiting status when events stopped. Reloading after removing the browser character entry restored the simulated backup. The two offline Python tests check resumed downloads, full fallback and checksum rejection.

## 0.34.24 public installer

The [release](https://github.com/Daronely/GUOI/releases/tag/v0.34.24) passed local updater signature and signed-version checks. SHA-256 for the x64 installer was `95a7147113384eee651741a0a195faf312ed1e59d58027939bc3a45ff9675d32`. The [installed run](https://github.com/Daronely/GUOI/actions/runs/52950079882) independently downloaded the same file, checked that hash and installed it on Windows. The pointer walkthrough logged 19 passes. The [candidate](https://github.com/Daronely/GUOI/actions/runs/52949040721) also passed 19 JavaScript tests and five Windows Rust tests.

The installed app minimized, restored, pinned, unpinned, set both icon sizes and wrote a character backup. Startup registration was added and removed. The updater found the current release. The walkthrough reinstalled plugins, saved a Python draft through Run, navigated folders and Git views, entered Quiet mode, planted a flower, refreshed an external edit, reopened a project, preserved both sides of a conflict and exited. It also hid to the tray and returned using the Windows show command.

Screenshots confirmed Python output and a playable four-second Gooya result. Qwen replied locally but suggested Labs as a place to open projects. The correct path is Project Hub → Open project. [Separate model tests](https://github.com/Daronely/GUOI/actions/runs/52948302485) also synthesized Persian speech with Amir. Treat generated instructions as suggestions.

The test did not click every tray menu entry, reboot Windows, test live online chat providers or perform an in-place upgrade from 0.23.16. Backup recovery and progress-meter timing were exercised with simulated native events.

## 1.0.0 · Voice studio

On 0.34.24, navigating from Labs to Home and back replaced a Persian draft with the sample and changed Amir to Gooya. The reader now uses session state owned by the app. A Chromium regression test with simulated Tauri commands retained the draft and voice across both tab changes and Home navigation, then verified the draft was gone after a reload. The six tour crops were captured again at 3× with identical pixels. Both themes passed keyboard navigation at 840×540 and 1300×820. The gallery reflects the new footer.

## 1.0.1 · Miso

The cat kept its raised pose more than 600 pixels away from a stationary pointer because only pointer events updated the gaze. Tracking now samples the moving sprite every 80 ms while the pointer is present. It stops on blur, pointer exit, reduced motion and component teardown. The Chromium test controls the animation clock while holding the pointer still. The cat left the pose, resumed it on return, and dropped it again with reduced motion. The Labs regression and both sizes and themes of the tour passed again.

## 1.x installed release checks

The [1.0.0](https://github.com/Daronely/GUOI/actions/runs/52952156986) and [1.0.1](https://github.com/Daronely/GUOI/actions/runs/52953446295) public installers each passed signature and signed-version checks. Each clean Windows installation independently downloaded the matching SHA-256 recorded in history.json and logged 19 passes. The runs used Windows pointer input for minimize and restore, pinning, plugin reinstall, file operations and conflicts, Python, the garden, startup registration, tray hiding and exit. Gooya produced Persian audio and Qwen replied locally. [Optional model checks](https://github.com/Daronely/GUOI/actions/runs/52951063618) covered Amir too.

In 1.0.0 Qwen suggested Labs as another way to open a project. In 1.0.1 it correctly suggested Project Hub. Model output varies. Use Project Hub → Open project. Both releases used Chromium with simulated native commands for the dedicated draft test. The 1.0.1 gaze regression used the browser animation clock. No live upgrade between versions, Windows reboot, individual tray commands or external AI providers were tested in these runs.

## 1.0.2 · Voice selection

Before the fix, selecting Amir with Use on Models changed a hidden selector. The reader remained invisible. The Chromium test now verifies that Use opens the AI tab with the requested voice and the original Persian draft. The local model status was simulated in this test.

## 1.0.3 · Audio validity

Previously the player still said Audio ready after an edit, even though it held the previous sentence. The simulated engine now returns a tiny WAV fixture and can hold a response until the test has changed the text. Tests verify that editing, changing the voice and completing an outdated synthesis leave no stale player. The test also exercises the Models → Use flow from 1.0.2.

## 1.0.4 · Playback

A simulated WAV produced two play events from a single Read aloud click after a round trip through Home. Playback now starts only for fresh results on the visible AI tab. The same test registered one play after navigation and two only after manual replay. The Models tab pauses the player.

## Starlight clearing

The previous landing and project pages felt almost identical. A separate swing scene and a persistent Labs shortcut made it easier to tell where I was. Isolating Models let me return to the Persian draft without hunting for it. The library needs scrolling, so I kept the modal heading visible. The second editor can be narrow at minimum window size. Select its tab to work at full width.

### Published Windows check for 1.61.44

The public installer matched latest.json and passed independent updater signature verification. [Windows installation and 35 screenshots](https://github.com/Daronely/GUOI/actions/runs/53136494721) cover 28 passing checks, including startup registration, tray restore, both icon sizes, plugin reinstall, file conflicts, interactive terminal input, Persian speech export and two Qwen benchmark runs. A local authenticated Qwen server rejected a bad credential and accepted the valid one. After relaunch, GUOI restored the saved key and removed it on request. No paid provider accounts were exercised. See docs/qa.md for browser fixtures and history.json for the installer digest.

### Installed releases 1.61.47 and 1.64.52

Both public downloads passed independent updater signature verification and 28 installed checks each. [1.61.47](https://github.com/Daronely/GUOI/actions/runs/53138985819) and [1.64.52](https://github.com/Daronely/GUOI/actions/runs/53139988654) exercised a real authenticated local Qwen endpoint, persistence after restart, Persian speech, terminal input and app controls. The [1.64.52 candidate](https://github.com/Daronely/GUOI/actions/runs/53138599020) also passed PHP installation and localhost response, QEMU setup, language completion and three C# launches. The installed app checked for signed releases. Startup download telemetry and the missing-PHP handoff used simulated events in browser tests. A live upgrade from 1.64.52 to a future version remains untested.

## GUOI 1.70.58

The original progress strip changed the dialog's available height. In an 840×540 window this moved the controls under the pointer. The footer now retains its space throughout the request. In the editor, an empty recent list left a large unused lower area. Quick note and three shortcuts now make it useful before opening a folder.

A first widget screenshot revealed a fully transparent surface even though text synchronization succeeded. The widget now renders immediately, independently of the main window entrance animation. The compact settings capture also exposed an earlier two-pixel gap rule. The three actions now have ten pixels between them.

## 1.70.63

The mint shadow stayed visible under a purple hover state. Widgets now shares its primary button colors with Editor and uses a matching illustrated heading. Moving from an empty picker to a new page takes one click. The clock hands and preview respond to the motion preference. Opening an existing widget source resets an unrelated search or preview so the requested text is editable.

## 1.70.67 through 1.75.72

A search could drop the active note when an edit removed the last match. The regression check edits that result and follows the same note through the change. A failed device write leaves a draft in memory. Free space and retry before quitting. Mixed Persian and English paragraphs use their own direction, with left-to-right code.

The in-app updater shows transfer speed above the percentage in the footer. The separate startup screen keeps both figures. Browser tests injected download events and simulated the local daily clock. Daily widgets require GUOI to be running with the tray enabled. Browser checks covered widths of 840, 960 and 1300 pixels, light and dark surfaces, narrow toolbars, long lists and the Music queue. These tests use a simulated desktop bridge.

The installed 1.74.71 widget capture exposed white corners on Windows. The 1.75.72 candidate uses a native clipping region based on the current size and scale. The [Windows build check](https://github.com/Daronely/GUOI/actions/runs/53202281635) exercised the native file picker with a generated silent WAV. Audio formats depend on WebView2. Closing GUOI clears the local queue and favorites.

### Public installer checks

Each Windows job installs the downloaded public x64 build after a digest check. The public updater signature and signed version were separately checked against the configured GUOI key. Authenticode publisher certification is still outstanding. Authenticated model checks used a local Qwen server. Paid provider accounts were outside this run.

| Version | Passed checks | Windows screenshots |
| --- | ---: | ---: |
| [1.70.67](https://github.com/Daronely/GUOI/actions/runs/53200784892) | 30 | 39 |
| [1.74.71](https://github.com/Daronely/GUOI/actions/runs/53202242063) | 31 | 40 |
| [1.75.72](https://github.com/Daronely/GUOI/actions/runs/53203931862) | 33 | 41 |
