# Build a GUOI plugin

## Editor plugins

Open **Editor → Editor plugins** for the filtered catalog. See [Web Lens](web-lens/plugin.json) for the declarative runner format. The app maps reviewed IDs to built-in actions. A manifest cannot supply shell commands. To add a runner, propose its ID, file types, icon, tests and execution boundaries alongside its host implementation. Install PHP from Tool setup for PHP previews. HTML works independently.

## Pets and perches

The main Plugins button shows the full catalog, including Pets. Choose Pets settings → Bird. GUOI renders Pip as an SVG and follows the positions of visible workspace controls. The package sets the patrol pace. Flight and idle behaviors live in the reviewed desktop code. There is no script execution in the package. Five active minutes still grow the garden silently.

## Build a GUOI companion

We’d love to meet your creature. Try a moth with glowing wings, a sleepy turtle or a walking teapot. Draw a few frames, test them on your machine and send a pull request.

## Quick start

1. Copy [pets/plugin.json](pets/plugin.json) to `plugins/firefly/plugin.json`. Set `id` to `firefly` and add `"firefly"` to [index.json](index.json).
2. Replace the name, description and artwork. This complete example draws a blinking firefly.
3. Run `npm ci`, `npm test` and `npm run dev` from the project root. In the Vite preview open **Plugins → Find plugins → Install**. The preview reads your local plugin folder. The Windows app downloads from the public main branch.
4. Test both themes, Reduce motion, removal and reinstallation. Open a pull request with a screenshot, art credits and the terms under which you offer your contribution. Use only work you have permission to share.

```json
{
  "api": 1,
  "id": "firefly",
  "icon": "spark",
  "kind": "walker",
  "name": "Firefly",
  "description": "A tiny light for late nights.",
  "version": "1.0.0",
  "seconds": 24,
  "palette": ["#372346", "#fff594", "#b2edff"],
  "frames": [
    [".22.22.", "..202..", ".01110.", ".01110.", "..000.."],
    [".......", ".22022.", "2011102", ".01010.", "..000.."]
  ]
}
```

## Walker API 1

The host plays the frames in order, advances every 210 ms and mirrors them for the return trip. Face right. A dot is transparent. Digits 0 through 9 index the palette. The first frame doubles as a still image for reduced motion.

| Field | Limits |
| --- | --- |
| id | Same as the directory name. 1–40 lowercase ASCII letters, digits or hyphens |
| name and description | Up to 40 and 160 characters respectively |
| version | Three numeric components, up to five digits each |
| seconds | Integer from 10 to 120 for one round trip |
| palette | 1–10 six-digit hex colors with a leading # |
| frames | 1–8 grids of equal size, up to 32 columns and 24 rows |
| package | One UTF-8 JSON file, up to 64 KiB |

You can generate the JSON with code in your own tools. GUOI only reads data. Packages cannot run scripts, access your project or request network permissions. The desktop downloader accepts only the GUOI catalogue and package paths. Installed packages live in local WebView storage. Up to 12 companions can run at once. Remove and reinstall to fetch a newer version.

For the main application's evaluation terms see [LICENSE](../LICENSE). Please discuss distribution terms before submitting artwork for a commercial build.

## Project Hub 0.11.7

Install packages from the GitHub catalogue. No package is included with the executable. The host only accepts validated data. Specify a required icon from cat, prism, code, leaf, moon or spark. Check for updates compares versions before installation.

Walkers can add an optional actions object with sit, look, scratch, lick, stand and roll frame arrays. Match the dimensions and palette of the walking animation. See Pets 1.3.0. The GUOI host offers kitten, cat, big cat and bird choices for Pets. It stores the choice locally. Omit actions when building a simple walker.

For an editor theme, copy prism/plugin.json and change the ID, metadata and languages. The highlight kind uses six hex colors for keywords, strings, numbers, tags and functions, properties, and types. Bracket pairs cycle through that same palette. Test with Python and HTML before submitting.

Open the puzzle button on any screen. A walker can appear anywhere, Prism colors the editor and a runner enables Run for its language. The reserved runner IDs are python, native-c, java and dotnet. These packages contain metadata and no executable code. New adapters require a reviewed native change.

### Package refresh

Pets 1.5.0 adds a sleeping sit cycle. Keep a stable ID and kind, increment the package version for changed content and stay below 64 KiB. GUOI checks installed declarative packages on startup. It keeps local enablement, walking speed and Prism settings. It applies newer packages after an application upgrade and offers Update or Later on ordinary launches. No plugin is bundled into the installer.
