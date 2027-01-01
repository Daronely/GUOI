# GUOI project rules

## Version numbers

The owner selected 1.0.0 as a one-time baseline after 0.34.24. Keep the independent counters below for subsequent releases.

GUOI has three independent counters written as `major.feature.fix`. Increment only the relevant counter by one. Keep the other two numbers unchanged, even when the major or middle number increases.

| Change | Command | Example |
| --- | --- | --- |
| The owner explicitly requests a major version | `npm run bump -- major` | 0.3.1 → 1.3.1 |
| Each new user-facing capability | `npm run bump -- feature` | 1.3.1 → 1.4.1 |
| Each bug fixed | `npm run bump -- fix` | 1.4.1 → 1.4.2 |

- Count each distinct feature and bug fix once. Multiple commits for the same fix count once. For a batch, list the changes in order, for example `npm run bump -- feature fix fix` takes 1.3.1 to 1.4.3.
- Keep the application version unchanged for documentation, tests and release tooling alone. Plugin packages have their own versions.
- Run the command from the repository root. It updates package.json, package-lock.json, src-tauri/Cargo.toml, src-tauri/Cargo.lock, src-tauri/tauri.conf.json and the visible footer together. Avoid automatic version commands that reset the lower counters.
- Record the changes under the resulting version in CHANGELOG.md and history.json. Keep the goals and test notes current. Check README.md and release notes for outdated instructions. Use the same number for the Git tag, installer, signed version and latest.json. Never move an existing public tag.

## Release checks

- Run `npm test`, `npm run build` and the Windows Rust tests in README.md. Keep private signing material and tokens outside Git.
- After publishing, download the public installer again, verify its signature against the app's public key and check the version in latest.json.
- Install the downloaded file in a clean Windows environment. Walk through the screens using the actual controls. Check window motion, both themes, reduced motion, keyboard navigation, hover details, the garden, plugin removal and reinstallation, file conflicts, Git views and reopening a project. Follow docs/qa.md.
- Record which tests ran on the installed application and which used mocks. State any checks still outstanding.

## Tour and screenshot maintenance

On every release, review the first-launch walkthrough against all changed screens. Recapture the current interface at high resolution, including the project hub, explorer, companion and editor plugin views. Refresh the actual images in src/tour and assets/screenshots, and align each caption and callout with the current controls. Use a disposable project without personal paths or secrets. Check the split layout at 840×540 and 1300×820, both themes, keyboard controls, skip, replay and a second start. Do not mark the release ready before reviewing these captures.

## GUOI release checklist
- Test the managed CPython runtime on Windows without relying on PATH. Keep release builds free of plugin packages and model files. Test VM disk restore with an offline guest. Capture VM, Memory Lane and the command palette when updating screenshots.
- GUOI opens first. Project Hub owns projects, editor, Git and garden. Plugins live in the shared header. VM manages QEMU guests. Labs owns experiments. Share theme, preferences, GitHub link and character. Keep the existing updater ID, trust root and installer name.
- Refresh README, About, topics, guide, license notes, screenshots, changelog, model links and src/companion.md for each release. Document every change and test limitation. Review the real UI with pointer and keyboard before and after the change, recording the experience in docs.
- Capture the tour directly at 3× or higher pixel density. Never enlarge old snapshots. Inspect each crop at both supported sizes and in both themes.
- Check Persian shaping, right-to-left input, compact title bar, aligned edge tooltips, matched button shadows, inset scrolling and rounded corners. Keep the launch wordmark clean. Check open, close, minimize, taskbar restore, maximize and reduced motion without a full-frame flash.
- Keep the character editor spacious. Test typed and random names, four quick colors, expanded palette, hair, eye style and color, headwear, outfits and both icon sizes. Verify migrated saves.
- Require a catalog icon for every plugin. Keep packages optional, searchable, independently downloadable, disableable and updateable. Test pet idle poses and grounded roll sprites, plot bounds, meadow, fruit and Quiet mode.
- Check language recognition, completion, diagnostics and explicit Run. Never run generated commands. Preview companion file changes, require confirmation and restrict writes to new items inside the active project. Only persist a verified key on explicit Test & save, in Windows Credential Manager scoped to the current user, endpoint and model. Never log prompts or keys or put keys in browser storage. Test failed replacement, visibility timeout, deletion, restart and the masked field at both sizes.
- Test Persian reading and local chat against downloaded weights. Check source, digest, license, size and offline inference. Do not redistribute third-party weights without permission. Keep online provider configuration explicit.

## Desktop design and interaction rules

- Keep one visual language across Notes, Widgets, Editor, Labs, VM and future workspaces. Use shared GUOI CSS variables for surfaces, borders, focus, typography and spacing. Use SVG icons with accessible names. Use the main application rail and a contextual tool rail, and keep the centered caption clear at 840×540.
- Use rounded panels and raised primary actions. Match the lower edge to the face color in both themes. Keep the button stationary on hover, compress the shadow on press, respect reduced motion and preserve keyboard focus. Icon tools and text tabs stay flat.
- Reserve the footer for installation progress. Show transfer speed in the manual update message. Only show percentages for measured totals. Check themed scrollbars, nested lists, mixed Persian and English content, pointer targets and clipping in compact and large windows.
- Widget size belongs in Widget settings. Keep window edge resizing disabled. Treat each note and clock independently. Verify theme sync, schedules, pinning, tray behavior and persistence across restarts.
- Review screenshots in both themes at 840×540 and 1300×820 with real pointer and keyboard interactions. Keep the same rules in mind when adding new workspaces.
