import type { check } from "@tauri-apps/plugin-updater";
export async function launch(
  query: typeof check,
  status: (label: string, progress?: number) => void,
  restart: () => Promise<void>,
) {
  let phase = "بررسی به‌روزرسانی";
  try {
    status(phase);
    const update = await query({ timeout: 6000 });
    if (!update) return "";
    phase = "دریافت و اعتبارسنجی نسخهٔ " + update.version;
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
    phase = "نصب نسخهٔ " + update.version;
    status(phase);
    await update.install();
    await restart();
    return "";
  } catch {
    return (
      phase +
      " انجام نشد. نسخهٔ فعلی باز شد. اتصال را بررسی کنید و دوباره تلاش کنید."
    );
  }
}
