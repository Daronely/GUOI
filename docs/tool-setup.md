# A first project on Windows

Install [GUOI for Windows x64](https://github.com/Daronely/GUOI/releases/latest) on Windows 10 or 11 with WebView2. Open **Editor → Tool setup** using the wrench. You can start with an empty folder and no Python or Git. Use the circular arrow to check a tool, or **Install** to prepare it. A check itself can trigger the first private Python download. Wait for the version or error beside the tool.

![Tool setup](../assets/screenshots/tools.png)

## Choose what you need

| Goal | Tool setup | Editor plugins | First test |
| --- | --- | --- | --- |
| Python | Private Python, Python completion | Python | Run a saved `hello.py` containing `print(6 * 7)` |
| Web | Web completion, which can install Node | Web Lens for CSS | Run the example below |
| PHP | PHP | Web Lens | Run `index.php` containing `<?php echo 6 * 7; ?>` |
| C# | .NET 10 SDK | C# | Run a single `.cs` file containing `System.Console.WriteLine(42);` |
| Java | Java | Java | Run a source file with a main method |
| C or C++ | C and C++ | C and C++ | Compile and run a single source file |
| Git | Git | None | Open Project Hub and configure your Git identity before committing |
| Guest OS | QEMU | None | Open VM and choose Check QEMU |

**Python isolation.** GUOI verifies the SHA-256 digest of CPython 3.12.16 and stores it in `%LOCALAPPDATA%\com.daronely.guoi\cpython31216`. It leaves your Windows Python versions and global PATH alone. Jedi installs in that interpreter. Open a new GUOI terminal after setup and type `python -c "import sys; print(sys.executable)"` to check the location. Use **Ctrl+Space** in a Python file for Jedi suggestions. Web completion installs language servers under the app's language-tools directory for HTML, CSS, JS, TS, JSX, TSX and JSON. Add Prism for syntax colors.

**Installation.** Use a connection to GitHub, PyPI, npm and the package publishers on first use. Check the publishers' terms before choosing Install. GUOI requests silent installation and accepts the selected package and source agreements. Windows may still require an administrator to approve changes. Update Microsoft's [App Installer](https://learn.microsoft.com/windows/package-manager/winget/) if WinGet is missing. WinGet IDs are Git.Git, Microsoft.DotNet.SDK.10, OpenJS.NodeJS.LTS, EclipseAdoptium.Temurin.21.JDK, BrechtSanders.WinLibs.POSIX.UCRT and SoftwareFreedomConservancy.QEMU. PHP uses a verified local 8.4.29 NTS x64 ZIP and can fall back to PHP.PHP.NTS.8.4 for missing dependencies. With no WinGet, QEMU uses a SHA-256 checked [Windows installer](https://qemu.weilnetz.de/w64/) in silent mode. If detection fails, restart GUOI and check again. For a VM, supply licensed boot media. The guest has a separate window. Power it off before restoring a snapshot.

## Find Web Lens

Choose **Plugins** from the top menu and type **PHP** or **CSS**. **Web Lens** provides the Editor actions for both. Install it, then use **PHP 8.4 · Open Tool setup** and install PHP. The wrench beside Local workspace also opens this panel. Running a PHP file without the plugin opens the right catalog entry.

![Web Lens before installation](../assets/screenshots/web-lens.png)

## Run a web page

Open a trusted folder. Create `index.html` and `style.css` beside each other and save both.

```html
<!doctype html>
<link rel="stylesheet" href="style.css">
<h1>Night garden</h1>
```

```css
body { color: aquamarine; background: midnightblue; }
```

Use **Live preview** for a restricted view of HTML or Markdown. **Run** saves the active HTML file and opens it in your default browser with scripts and relative assets. Running CSS with Web Lens looks for a same-name HTML file, then index.html beside the stylesheet or at the folder root. The page must link the stylesheet. Refresh the browser after saving changes.

For PHP, use a dedicated public folder without private files. Approving Run executes PHP under your account and serves the file's directory on an available port on 127.0.0.1. Other local clients can access that directory. Use **Stop PHP** when done. Closing to the tray keeps GUOI running. This development server does not include Apache or MySQL.

## Input and prompts

Press **Ctrl + backtick** in an open folder. Type `set /p name=Name:`, enter a name, then type `echo %name%`. You can also start `python hello.py` for programs that call input(). Closing or restarting the terminal ends its session. The separate Run output panel is bounded and non-interactive. Only execute trusted code.

![A Windows terminal reading a value inside GUOI](../assets/screenshots/terminal.png)

### PHP Tools

Use Tools → PHP Tools to see only the PHP runtime. Install Web Lens from the link, then return to install or check PHP. No separate plugin named PHP Tools is required. Installation activity stays in the footer. A moving line indicates that the installer has not reported a total size.
