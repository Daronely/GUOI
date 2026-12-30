import type { check } from "@tauri-apps/plugin-updater";
export async function launch(
  query: typeof check,
  status: (label: string, progress?: number) => void,
  restart: () => Promise<void>,
) {
  let phase = "Checking for updates";
  let update: Awaited<ReturnType<typeof check>> = null;
  try {
    status(phase);
    try {
      update = await query({ timeout: 6000 });
    } catch (e) {
      if (!/timeout|timed out|request|release json|connect/i.test(String(e)))
        throw e;
      status("Retrying GitHub Releases");
      update = await query({
        timeout: 20000,
        headers: { "Cache-Control": "no-cache" },
      });
    }
    if (!update) return "";
    phase = "Downloading and verifying " + update.version;
    status(phase);
    let total = 0,
      bytes = 0;
    await update.download(
      (e) => {
        if (e.event === "Started") total = e.data.contentLength || 0;
        if (e.event === "Progress") {
          bytes += e.data.chunkLength;
          status(
            phase,
            total
              ? Math.min(100, Math.floor((bytes / total) * 100))
              : undefined,
          );
        }
      },
      { timeout: 120000 },
    );
    phase = "Installing " + update.version;
    status(phase);
    await update.install();
    phase = "Restarting GUOI";
    await restart();
    return "";
  } catch (e) {
    const reason = String(e);
    if (/signature|minisign|authentication failed/i.test(reason))
      return "The update signature could not be verified. Installation blocked.";
    if (/platform|release json/i.test(reason))
      return "GitHub did not return a usable Windows release.";
    if (/timeout|timed out/i.test(reason))
      return phase + " timed out. Try again when GitHub is reachable.";
    if (phase.startsWith("Restarting"))
      return "Update installed. Restart GUOI manually.";
    if (phase.startsWith("Installing"))
      return phase + " failed. Check disk space and permissions.";
    return phase + " failed. Continuing with your installed version.";
  } finally {
    await update?.close?.().catch(() => {});
  }
}
