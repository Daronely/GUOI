# Changelog

## 1.75.72 — Your listening room

- Play your own audio in Music (Alt+8). Search, favorite and reorder tracks, shuffle or repeat, seek, set volume and speed, and keep listening while you work. Playback and the queue stay local to this session.
- Clip the native Windows widget corners at the current display scale, including after a size change.

## 1.74.71 — A desktop of your own

- Choose one of 16 themes for each note and clock, with a live preview.
- Set Compact, Standard or Large in Widget settings. Edge resizing is disabled.
- Open manually, restore open widgets, launch with GUOI or choose a local daily time while the tray app runs.
- Explore 100 home titles and 50 prompts. Pets 1.6.0 adds a tail wave and more places for Pip to land.
- Align the tool rails in Notes and Widgets with Editor, Labs and VM.
- Restore the raised edge and pressed state of primary buttons in both themes.
- Style nested scrollbars and improve contrast in lists and editors.
- Reduce unnecessary scrolling on the home screen.

## 1.70.67 — Safer note editing

- Show average download speed in the manual update message and keep percentage in the footer.
- Keep the active note selected when an edit stops matching the search.
- Retain unsaved note edits in memory on storage failure and offer Retry save before quitting.
- Choose reading direction per Markdown paragraph and keep code left to right.

## 1.70.63 — Widget layout and scrolling

- Match the Editor button palette in both themes and remove the green edge on hover.
- Align the widget previews and primary actions with consistent spacing, including the empty picker.
- Keep long note lists inside the card and improve scrollbar contrast and row alignment.
- Open the correct source note from a widget even when another note is filtered or previewed.
- Create the first note directly from the empty widget picker.

## 1.70.58 — A notebook on your desktop

- Write local Markdown notes with search, pinning, checklists, color, duplicate and trash recovery. Use Alt+6.
- Link one note at a time to a movable desktop widget with live text, optional pinning and an Edit shortcut. Close to system tray must stay on.
- Place a desk clock from Widgets (Alt+7). Close a widget to remove it from the next session.
- Capture a quick note from Editor. The desk cat dozes beside scrolling code when motion is enabled.
- Right-click controls and text for local actions. The native web page Save As menu is suppressed.
- Refresh installed plugins and compatible model weights after an app upgrade. On normal starts, choose Update or Later.
- Keep the status bar and dialog stationary during plugin checks. Model downloads share that bar.
- Normalize pasted Groq authorization headers and distinguish unavailable models from key failures.
- Keep the navigation rail compact and put Plugins after Help.
- Use matching scrollbars inside dialogs and plugin lists.
- Space out Settings actions and make the entire About card open GitHub.
- Keep the bird on visible Labs controls. Pets 1.5.0 adds a sleeping pose.

## 1.64.52 — Menus, PHP Tools and visible downloads

- Navigate with Go, Tools and Help menus alongside File, Plugins and the active workspace menu. Use arrow keys to move between menus.
- Track update size, bytes received, average speed and measured percentage at startup.
- Open Tools → PHP Tools for the runtime and Web Lens. Running PHP with a missing runtime opens the setup steps.
- Align Plugins, Check for updates and Keyboard shortcuts in Settings.
- Attach installation status to the footer and keep it clear of the Tool setup dialog.
- Keep Pip’s body under its head when preening.
- Clear stale benchmark results when the question changes.
- Keep chat errors out of Compare and clear them when clearing chat.

## 1.61.47 — Keep benchmark drafts intact

- Retesting one model no longer clears an unsaved API key in the other benchmark panel when both use the same endpoint and model.
- Reject error envelopes, filtered replies and truncated verification responses before replacing a saved credential.
- Explain redirects, request timeouts and oversized prompts separately. Redirects remain disabled.

## 1.61.44 — A place to land

Includes the verified connections work described below.

- Workspace menus offer contextual file and view actions, with GitHub, Tool setup, First steps and theme in the footer.
- A status strip shows installation activity across workspaces and a percentage for measured downloads.
- Pip now lands on visible controls, preens when resting and responds to taps with a heart.
- Explain Web Lens before installation, find it by PHP or CSS and link Tool setup with the required plugin.
- Keep the global plugin catalog available in Editor and align the pet choices.
- Apply the app scrollbar treatment across scrolling panels.
- Keep five-minute activity in the garden journal without an unsolicited timer toast.
- Prevent wall-bound flights, hover backgrounds and continuous wingbeats while Pip rests.
- Move the benchmark model labels inside their panels.
- Clarify playback with a circular Voice control.
- Make the character connection toggle show its expanded state.

## 1.58.36 — Verified connections

- Test & save sends a small chat request before saving a connection in Windows Credential Manager. Saved keys are shared only by matching endpoint and model ID.
- Reveal a key with the eye button. Focus loss and a 15-second timer hide it again.
- Retest saved access or remove it. A failed replacement keeps the last working credential.
- Distinguish authentication, permission, billing, rate limit, endpoint, timeout and network failures.
- Prevent sending with unverified edits and clear a pending key when the model or server changes.
- Replace the character chat progress line with an animated reply bubble. Use the same feedback for model checks, chat and benchmarks, with reduced-motion support.

## 1.55.33 — Lakeside studio

- Use Alt+1 through Alt+5 to switch between Home, Project Hub, Editor, Labs and VM. The narrow launcher stays next to each workspace’s tools.
- Return to a lakeside swing and one of forty greetings. Consecutive visits use different titles.
- Open a single file in Editor with its parent folder, create a new folder without initializing Git, or reopen a recent workspace.
- Play, pause, seek or mute a recording on its waveform. Save the original WAV with the native file dialog. The counter measures characters, up to 600.
- Try local Qwen or a configured chat provider in Labs. Benchmark sends the same prompt to A and B in sequence and keeps the replies beside their elapsed times.
- Choose a kitten, cat, big cat or flying bird in Pets. Keep companions above download and setup notices.
- Show received bytes, transfer rate and percentage when the size is available. Show elapsed time during setup. Stream the managed Python download.
- Keep home cards aligned even on hover, unify the Editor icon, give Editor more space, stabilize hover targets and keep the blue pin visible through its burst.
- Apply the saved portrait to matching Windows shortcuts as well as the running window and tray. Keep the executable unchanged.

## 1.45.25 — Character colors and focused editing

- Restore separate, clickable hair, headwear and outfit color controls. The focus timer overlay had covered all three inputs.
- Keep filenames and unsaved markers readable when several long tabs share a narrow window.
- Hide the terminal, split pane and live preview during Quiet mode. Leaving Quiet mode restores the existing views.
- Reuse the Editor terminal from Commands. Opening a second terminal could end a running shell.
- Match the default color swatches to the selected coat, headwear and outfit while keeping custom colors.

## 1.45.20 — A desk for code

Choose **Editor** on the home screen and open a folder. You can edit without setting up Git. Start with **Tool setup** on a fresh Windows PC.

- Open a dedicated Editor with a file tree, tabs, split view, previews and an Editor plugin catalog.
- Prepare private Python, Jedi and optional SDKs from Tool setup.
- Install QEMU silently from GUOI, subject to Windows permissions.
- Request HTML, CSS, JS, TS and JSON completion with Ctrl+Space.
- Use an interactive Windows terminal for prompts and long-running commands.
- Run a saved HTML page in your browser.
- Add the optional Web Lens plugin to open the matching page from CSS.
- Serve PHP on localhost with Web Lens and stop it from the footer.
- Fix premature C# timeouts by allowing up to 150 seconds for .NET startup and execution.

## 1.37.19 — Starlight clearing

- New — starlight home with a swing, custom character movement, time and weather lighting, pin particles, Baloo Bhaijaan 2 for Persian, global plugins.
- New — four language runner packs, VM creation and boot, VM hardware and case customization, offline disk snapshots, UTF-16 editing, larger text files.
- New — tabs, split editing, command palette, project search and replace, optional autosave, local history.
- New — session and draft recovery, live Markdown and HTML preview, Python LSP, command terminal, staging and unstaging, commits.
- New — remote sync, branch operations, commit graph, side-by-side comparisons, interactive merge review, stash management.
- New — GitHub cloning, activity gardens per project, focus timer, pet reactions, Memory Lane, ambient mixer.
- New — optional badges.
- Fixed — rename paths, full paginated diff, Windows icon restoration, duplicate running instances, interrupted installer loop.
- Fixed — private Python and speech setup, jumping install progress, duplicate model list and native pickers, garden hover jump, obscured hold indicator.
- Fixed — seated gaze, moving heart pose, settings alignment and defaults, Labs navigation from Project Hub.

## 1.0.4 — Playback on your terms

- Returning to Labs keeps the last preview available without replaying it. Opening Models pauses playback.

## 1.0.3 — Current voice preview

- Editing the draft or changing the voice clears outdated audio. Late speech results can no longer replace the current preview.

## 1.0.2 — Voice selection

- Choosing Use in Models opens the Persian reader with your selected voice and keeps the current draft.

## 1.0.1 — Miso in motion

- Update Miso’s gaze when the cat approaches or leaves a stationary pointer. Stop tracking on focus loss or reduced motion.

## 1.0.0 — Voice studio

- Keep the Persian reader draft and selected voice when leaving Labs and returning. Both reset on a fresh launch.
- Start the 1.x series at 1.0.0 by explicit owner request. Continue independent feature and fix increments.

## 0.34.24 — At home on Windows

Eleven capabilities from 0.23.16 in order
1. Customize hair, headwear and outfit colors independently against a night sky.
2. Follow model setup stages, transferred bytes, available totals and download speed.
3. Switch between AI and Models in Labs.
4. Tap Miso for a heart.
5. Watch Miso follow the pointer with its eyes.
6. Hold the garden control through the countdown to clear the plot.
7. Save edits and run a supported file with one explicit click.
8. Meet the project and creator in Settings, alongside switch controls.
9. Pin GUOI above other windows with the blue pin.
10. Start GUOI at Windows sign-in for the current account.
11. Open projects, Labs, Settings and updates from the tray, with optional close to tray.

Eight fixes in order
- Back up the character in app configuration and restore window, taskbar and tray icons on launch.
- Retry interrupted transfers and safely resume partial model downloads where supported.
- Keep the companion name beside Chat with.
- Align recent branch and date labels.
- Fit GUOI home without a redundant scrollbar.
- Layer Pets above the workspace without reserving space under the sidebar.
- Turn Miso around at the window edge.
- Dismiss stale tooltips on minimize and focus changes.

## 0.23.16 — GUOI

Twelve capabilities from 0.11.7 in order
1. GUOI home and persistent workspace navigation.
2. Labs voice library with Gooya and Amir.
3. Downloadable local Qwen companion.
4. Provider-configurable chat.
5. Reviewed project file and folder proposals.
6. Persian typography.
7. Character studio with animated dice, palettes and outfits.
8. Plugin search, filtering, disable and update checks.
9. C, C++, C# and Java recognition.
10. Syntax diagnostics and suggestions through Prism.
11. Confirmed execution and Output.
12. Meadow, growing tree and fruit stages.

Nine fixes in order
1. Replace enlarged tour crops with 3× captures.
2. Match violet actions and their shadows.
3. Remove the initial restore flash.
4. Ease resize transitions and round window corners.
5. Anchor tooltips under edge controls.
6. Keep guide scrollbars within their panel.
7. Require plugin icons and display them before installation.
8. Keep the walker and roll sprites on the ground within the trail.
9. Keep garden controls legible in Quiet mode.

Independent packages include Pets 1.2.0 and Prism 1.1.0.

## 0.11.7 — Project Hub

Eight features in order from 0.3.1
- Replayable illustrated introduction.
- Local companion creator with names, colors, eyes, hair and hats.
- Custom window and running taskbar icon.
- Persistent context-sensitive navigation.
- Expanded book with licensing, Git and plugin guidance.
- Per-package settings and GitHub-only installation.
- Editor support for optional syntax palettes and matching bracket pairs.
- Garden growth from shoots to trees.

Six fixes in order
- Retry interrupted downloads once, distinguish failure stages and keep the editor mounted during manual checks.
- Use one companion portrait across startup, hub and title bar.
- Remove the opaque backdrop during window movement and animate close.
- Align recent item, navigation and file creation button states.
- Prevent plants from overlapping the forest.
- Retain mature gardens beyond the old 24-click reset.

Separate downloads include Pets 1.1.0 and Prism 1.0.0.

## 0.3.1 — Companions
- First public build of the 0.3 series. The 0.3.0 build was not distributed.
- Rotate the update signing key and require signed version metadata. Existing installations need one manual upgrade.
- Introduce the GitHub plugin catalogue and the removable Pets companion.
- Refresh the title bar, logo, window transitions, history timeline, scrollbars and tooltips.
- Retry slow release checks and explain verification and installation failures separately.

## 0.2.1 — Quiet mode
- Add a distraction-free editor view with a local flower garden.
- Reload clean documents and preserve conflicting edits in a separate copy.
- Handle prototype-like filenames as plain text and keep project navigation behind open dialogs.
- Clarify branch, history, empty folder and no-match states.

## 0.2.0 — Project hub and editor
- English interface, pixel art, customizable title bar and guided first steps
- Startup-only launcher and in-place progress for project operations
- Fresh directory listings, new files and folders, syntax highlighting and checked saves

## 0.1.0 — initial preview
- Persian workspace, local preferences and Git inspection
- Startup update check with signed packages and local fallback
