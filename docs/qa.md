# Windows acceptance checks

Use a disposable directory. Keep one instance of GUOI open at a time.

1. Launch offline. The startup screen should yield to the hub with a dismissible warning. Click each window control, double-click the header and drag the window. Change its name, theme and motion preference. Restart to confirm persistence.
2. Create a project. While Git runs, keep the current screen visible. Create a folder and enter it. Make a file named hello.md. Try creating it again. The original should remain intact.
3. Enter text, save with Ctrl+S and reopen. Check the file in another editor. Add a file outside GUOI and return to GUOI. The new file should appear. A filter without matches should show a different message from an empty directory.
4. Change the same file in two programs. Save outside GUOI first. GUOI must report a conflict and keep its buffer. Cancel the discard prompt on both file close and window close. Confirm the buffer survives.
5. Open a binary file and a text file larger than 16 MiB. Confirm the editor reports each problem and leaves the current document alone.
6. Check the layout at 100%, 125%, 150% and 200% display scaling. Verify that the editor scrolls and the header controls remain reachable.
7. From an older installed version, test the signed stable release on a clean VM. Verify the installed version after relaunch. Never publish a modified package as a live update.

## 0.2.1 regression checks

The Windows pointer script in tests/windows-mouse.ps1 requires a fresh interactive Windows Actions runner with GUOI installed in the current account. It locates controls by their accessible names, moves the Windows cursor and sends left button events. SendKeys enters text and the temporary path only. Expect the test repository under RUNNER_TEMP/Meadow.

Also verify that a filter without matches has a reset button, navigation stays disabled behind modal forms, and that saving a separate copy after an outside edit preserves both versions. Verify the garden after reloading. The editor must keep its document and unsaved state when quiet mode changes.

## 0.3.0 acceptance checks

- At 840×540 and 1300×820, switch between daylight and night with a draft open. Verify the draft, file list and current tab stay in place. Test the history timeline with a long subject.
- Verify the tour, save a character and check its window icon. Verify no installed plugins on a fresh machine. Download both plugins, remove Pets, restart and verify it stays removed. Use Find plugins and Install online. Restart offline and check that Miso returns.
- With Reduce motion selected, Miso stays still and the minimize button skips the transition. Otherwise, test minimizing from both halves of the monitor, restoring from the taskbar and using two monitors with different scale factors.
- An unsaved draft must disable manual updates. Retry a failed check after restoring connectivity.

## 0.34.24 Windows and Labs

- Save an avatar, close GUOI, then start again after an upgrade. Check the running window and tray portrait. A pinned installer shortcut keeps the product icon.
- Pin and unpin. Switch Windows startup on and off and verify the current account's Run entry. Enable close to tray and close with a draft open. Restore it by clicking the portrait. Test every tray command and decline quitting once to keep the draft.
- Compare the current model filename, bytes, speed and stage with transfer activity. Interrupt the network, wait for the stall label and retry. Run `python tests/downloads.py` from the root to check partial responses, servers that ignore Range and corrupt downloads.
- Use Run on a trusted Python draft. Confirm the file is saved, the output appears and an external edit interrupts the next run. Check garden clicks, a cancelled press and a full hold. Verify the pet leaves space for clicking nearby controls.

## 1.x interface regressions

Start Vite with `npm run dev`. With Playwright for Python and Chromium installed, run `python tests/interface.py`. Set GUOI_URL when using a different local port. Native IPC is simulated. Type Persian text, select Amir, switch between Models and AI, then visit Home and return to Labs. The draft and selection should survive navigation and reset on a fresh start.

The same test installs the repository copy of Pets through simulated IPC, pauses patrol and advances the animation clock. Check that the cat approaches and leaves the pointer even without mouse movement. Turn on reduced motion and check that the curious pose clears.

For the voice controls, use the fixtures in tests/interface.py for both installed voices and a delayed response. Check that Models → Use opens the reader without losing text. Changing either input should remove the old preview. Returning to Labs should leave the player stopped, with manual playback available. On Windows, repeat with real model weights and verify audio output.

## 1.37.19

- Before changes, 19 Node checks and the Labs and gaze browser harness passed on 1.0.4. The Windows update manifest and installer signature matched. The reported installation failure was not reproduced on the original PC.
- The [FreeDOS test](https://github.com/Daronely/GUOI/actions/runs/52984124037) created a disk, booted official media with QEMU on Windows and restored an offline snapshot. This exercises the backend. Other guest systems were not tested.
- The [managed runtime test](https://github.com/Daronely/GUOI/actions/runs/52986335006) downloaded the pinned Python archive on Windows, rendered Gooya and Amir speech, queried Qwen and checked Jedi, Git and console commands. Repeat with python tests/workspace.py --lsp after installing jedi-language-server 0.45.1. Remote sync uses a temporary local bare repository.
- Browser checks used a simulated Tauri bridge and disposable real files. Checked the tour in light and dark, 840×540 and 1300×820 layouts, Persian input, plugin installation, split Markdown editing, sandboxed preview, project search, session recovery after reload, command execution and saving a hand-merged external edit. This does not simulate power loss.
- Check the installed package separately. On restart, verify both Windows icon handles match and confirm the saved design visually. The pinned shortcut and installer keep the GUOI product icon.
- [Windows candidate](https://github.com/Daronely/GUOI/actions/runs/52986462716) passed native Rust checks and pointer input with the managed Python runner. A subsequent local pass tested unstaged identical renames and the extracted preferences view. Browser checks also exercised autosave, local history restore, project replacement, stage and unstage, focus start and disk conflict resolution with a verified saved result.

### Public package checks

The [stable Windows release](https://github.com/Daronely/GUOI/releases/tag/v1.37.19) passed 6 Rust and 19 Node tests. The public manifest matched the installer. Its signature verified and altered input was rejected. SHA-256 was `bbc98826f1bc6f86990e5a6264e77bfba06c17b97cbb0058959b5b7c8f27c2f9`.

The [clean install](https://github.com/Daronely/GUOI/actions/runs/52988030024) passed the Windows pointer walk, in-app Gooya synthesis, Qwen chat and second launch with the same character design, matching icon handles and restored document tab. The [upgrade check](https://github.com/Daronely/GUOI/actions/runs/52988397552) started the original 1.0.4 launcher, observed the executable change to 1.37.19 and detected a new GUOI process. This cannot rule out device-specific installation failures. The same run passed all five language examples and Git transfer with a temporary local bare repository. The first C# run on a different machine exceeded 30 seconds. The successful retry used .NET 10 with SDK background traffic reduced.

A separate Rust harness checked that a 336,157-byte patch retained its final sentinel line. The browser pass also confirmed a stationary garden label, short Space tap, hold-to-clear and global walker visibility.

The [final runner test](https://github.com/Daronely/GUOI/actions/runs/52988603601) passed Python, C, C++, Java and C# on a fresh Windows host with default NuGet behavior after querying `dotnet --info`. The per-command limit remains 30 seconds.

## 1.45.20 verification

1. On a clean x64 machine open Editor and Tool setup. Check Private Python, run a Python file, restart and verify the interpreter path in a new terminal. Repeat on a host with another Python on PATH.
2. Enter a value at a prompt and redirect the result to a project file. Check resize, restart, Ctrl+C, and closing the terminal. Use a disposable folder.
3. Follow [the web example](tool-setup.md). Test HTML Run, linked CSS, a working PHP response and Stop PHP. Check browser refresh, changing folders and rejecting the trust dialog.
4. Run `python tests/installers.py` for real language servers. The Windows Actions variant also runs the private PHP example and checks QEMU. Run `python tests/csharp.py` with .NET 10 in a fresh CLI home. Confirm output on all three launches.
5. Check on a non-admin account with App Installer absent and again with WinGet installed. Confirm Windows can request approval and cancelling it leaves a recoverable state.

[Windows candidate](https://github.com/Daronely/GUOI/actions/runs/52994739008) passed 19 frontend and six Rust tests, pointer automation, interactive input, private Python, web completion, PHP responding with 42 and QEMU 11.2.0 detection after setup. .NET 10 produced CSharp42 in 26.9, 0.2 and 0.1 seconds with a fresh CLI home. [FreeDOS and restore](https://github.com/Daronely/GUOI/actions/runs/52994099664) used an independent Chocolatey installation. [Managed Python, speech, chat and Jedi](https://github.com/Daronely/GUOI/actions/runs/52994106802) also passed. Installation on restricted non-admin systems and an end-to-end external browser handoff remain manual checks.

## 1.45.25 regression checks

Start Vite, install the Python Playwright package and point GUOI_URL at Vite. Run these tests with Chromium available on PATH.

- `python tests/interface.py` checks color input hit targets and row bounds at both window sizes, default shades, generated coat colors, recoloring, persistence, Labs and reduced motion.
- `python tests/editor-layout.py` checks the compact editor, long unsaved names, preview restoration, terminal focus and the number of shell starts.
- For manual verification on Windows, type a value at a prompt in the dock. Toggle Quiet mode, open Commands → Terminal, then check the same shell still has that value.

## 1.55.33 · Lakeside studio

- Run Vite on port 5173 and execute each Python script with Playwright Chromium. The tests use a simulated Tauri bridge.
- `tests/studio.py` checks card alignment at 840×540 and 1300×820, pin state, keyboard navigation, editor actions, VM and Labs, synthetic WAV seeking and export payload, two simulated model replies, transfer feedback, companion position and actual bird movement. Set GUOI_CAPTURE_DIR to save images.
- `tests/editor-entry.py` verifies picker arguments and the selected file contents. `tests/editor-layout.py` covers terminal reuse, tab markers, preview and Quiet mode. `tests/interface.py` covers appearance, pointer tracking, reduced motion and voice state.
- Run `python tests/downloads.py` for interrupted transfers. In a disposable workspace the pointer walkthrough exercised search, split, Markdown preview, Memory Lane and draft recovery. Refresh all six tour images at 3×.
- [Windows guest check](https://github.com/Daronely/GUOI/actions/runs/53129427493) booted FreeDOS and verified offline disk snapshot restore.
- [Windows candidate](https://github.com/Daronely/GUOI/actions/runs/53129134851) passed seven Rust tests, the pointer walkthrough, desktop shortcut sync, tool installations and C# runs. Browser checks separately measured the final bird landing and flight.
- [Windows release](https://github.com/Daronely/GUOI/actions/runs/53130045322) published version 1.55.33. The public installer SHA-256 is `c710e25cc39affabb4fa04f39ee2d7812d9d34cf344975e89112e11e92ed1151`. Its Tauri signature validated against the app public key. An altered payload failed verification. Authenticode remains unavailable.
- [Upgrade check](https://github.com/Daronely/GUOI/actions/runs/53130431790) installed 1.45.25, launched it, observed 1.55.33 on disk and confirmed a new running process.
- [Installed Windows run](https://github.com/Daronely/GUOI/actions/runs/53130428573) verified the public installer hash and passed 26 checks. The 32 captures include real Persian speech, WAV export via the system picker, a Qwen reply, two sequential on-device Qwen benchmark runs, a second launch and restored editor. External providers used test doubles in Chromium. The desktop shortcut test checks the ICO reference on disk. It cannot measure the Windows shell cache on another machine.

## 1.58.36 · Verified connections

Run `python tests/connections.py` against Vite. GUOI_CAPTURE_DIR is optional. This test uses a simulated bridge, a disposable fixture key and no account. Verify the eye toggle, auto-hide after 15 seconds, rejected replacements, masked screenshots and removal. Check the composer during validation at 840×540. Revisit the launcher, Hub, Editor, VM and four Labs tabs at 840×540, 1060×690 and 1536×940.

The independent loopback run used the real 1.5B Qwen GGUF from Labs behind a temporary, authenticated llama.cpp server. A Chromium bridge passed requests through the project's Rust request function. Storage in that run was an in-memory stand-in. Test the Windows store separately with Cargo and the installed application. Do not enter a paid key in automation.

## 1.61.44 desktop review

- Open File from Home and select a loose file. In Editor, change a file and use File → Save. Run PHP without Web Lens and follow the link to Tool setup. Return to the global Plugins menu and search for Pip and Kittens.
- Keep the pointer still over Pip, then tap for hearts. Watch the folded wing while resting, and change workspaces to remove the current perch. Check the five-minute garden milestone stays silent outside an explicit focus session.
- In Labs, verify the player and both model labels in the compact window. Change workspaces mid-download and compare the footer with the Models panel. A transfer without a known length must not invent a percentage.
- Browser regression runs used simulated desktop commands for storage, audio and downloads. Connection layouts passed at 840×540, 1060×690 and 1536×940. Review the installed Windows results separately in history.json.
- Windows workflows [53134824004](https://github.com/Daronely/GUOI/actions/runs/53134824004) and [53134829222](https://github.com/Daronely/GUOI/actions/runs/53134829222) exercised guest restore and local engines respectively. External paid AI accounts were not used.

## 1.64.52 desktop checks

Run tests/desktop.py with Vite running. It simulates updater events (3 of 8 MiB), checks menu and caption bounds at three window sizes in five workspaces and exercises keyboard navigation, Help, Settings and Go. tests/editor-layout.py covers PHP setup after a missing runtime, including the footer bounds. tests/studio.py checks the model download meter and invalidation of results after editing a prompt. The real Windows runtime check separately installs PHP and verifies the localhost response.

The credential test runs an HTTP API on a random loopback port and checks HTTP errors, redirects, invalid JSON, incomplete responses and a final chat request using the retained credential. tests/connections.py separately simulates the shared Credential Manager slot while testing draft retention in Compare.

## Notes and fixed status bar · 1.70.58

Run `python tests/notebook.py` against Vite. The fixture compares both footer and modal rectangles before and during a held GitHub request, exercises a simulated model catalog and preserves a disabled plugin's speed across upgrades. It checks opacity as well as live text in a second browser page. Verify the real window separately with tests/windows-mouse.ps1. Add a note, pin its independent window, capture its content, then close it before resuming the main tour. On Windows check that a manual app update result takes precedence over recent plugin feedback.

Check the desktop clock and note window again after disabling Close to system tray. With Reduce motion off, look for scrolling code clipped inside the monitor and a sleeping kitten. With it on, verify that neither moves.

## 1.70.63 · Widget regression checks

Run tests/widgets-layout.py against Vite at 840×540 and 1300×820 in both themes. Check the 12px action gap, hover shadows, empty state, direct first-note creation and scrolling with 35 mixed-direction titles. Run tests/widget-source.py to check a source request during a filtered preview. On Windows the pointer test pins a real widget, filters Notes to zero matches and reopens the source using the widget's pencil. Check for the editor after the filter clears.

### Notebook and desktop widgets
Run tests/note-edit.py for filtered renaming, bidirectional Markdown and quota recovery. Use tests/widget-preferences.py for all 16 theme swatches, sizes, per-window preferences, resuming the clock and a simulated daily trigger. tests/widgets-layout.py checks raised buttons in both themes and scrolls a 35-note picker. Windows checks must exercise a separate native widget and its source link.

### Local audio
Run tests/music.py against Vite to exercise the file chooser, multiple silent WAVs, search, favorites, queue edits, workspace continuity, footer controls, mute, speed, repeat, seeking and an invalid file. Test desktop WebView2 separately with the Windows mouse workflow. Never redistribute user tracks in the repository or screenshots.
