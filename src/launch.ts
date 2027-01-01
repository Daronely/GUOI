import type { check } from "@tauri-apps/plugin-updater";
export type Transfer = { bytes: number; total: number; speed: number };
export function amount(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KiB";
  return (bytes / 1048576).toFixed(2) + " MiB";
}
export async function launch(
  query: typeof check,
  status: (label: string, progress?: number, transfer?: Transfer) => void,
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
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const started = performance.now();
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
                {
                  bytes,
                  total,
                  speed: Math.round(
                    (bytes * 1000) /
                      Math.max(1000, performance.now() - started),
                  ),
                },
              );
            }
          },
          { timeout: 180000 },
        );
        break;
      } catch (e) {
        if (
          attempt ||
          /signature|minisign|key id|keyid|signed version/i.test(String(e)) ||
          !/timeout|timed out|request|connect|stream|network|body/i.test(
            String(e),
          )
        )
          throw e;
        total = bytes = 0;
        status("Download interrupted. Retrying once");
      }
    }
    phase = "Installing " + update.version;
    status(phase);
    await update.install();
    phase = "Restarting GUOI";
    status(phase);
    await restart();
    return "";
  } catch (e) {
    const reason = String(e);
    if (
      /signature|minisign|key id|keyid|signed version|authentication failed/i.test(
        reason,
      )
    )
      return "The update signature could not be verified. Installation blocked.";
    if (/platform|release json/i.test(reason))
      return "GitHub did not return a usable Windows release.";
    if (/timeout|timed out/i.test(reason))
      return phase + " timed out. Try again when GitHub is reachable.";
    if (phase.startsWith("Restarting"))
      return "Update installed. Restart GUOI manually.";
    if (phase.startsWith("Installing"))
      return (
        phase +
        " failed. Check disk space and permissions. " +
        reason.slice(0, 180)
      );
    return phase + " failed. Continuing with your installed version.";
  } finally {
    await update?.close?.().catch(() => {});
  }
}
