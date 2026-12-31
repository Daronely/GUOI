use tauri::{
    menu::MenuBuilder,
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager,
};

fn show(app: &AppHandle, action: &str) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
        let _ = window.emit("tray-action", action);
    }
}
pub fn setup(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let menu = MenuBuilder::new(app)
        .text("show", "Show GUOI")
        .separator()
        .text("open", "Open project…")
        .text("labs", "Labs")
        .text("settings", "Settings")
        .separator()
        .text("update", "Check for updates")
        .text("quit", "Quit GUOI")
        .build()?;
    let mut tray = TrayIconBuilder::with_id("companion")
        .tooltip("GUOI")
        .menu(&menu)
        .show_menu_on_left_click(false);
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.on_menu_event(|app, event| show(app, event.id.as_ref()))
        .on_tray_icon_event(|tray, event| {
            if matches!(
                event,
                TrayIconEvent::Click {
                    button: MouseButton::Left,
                    button_state: MouseButtonState::Up,
                    ..
                }
            ) {
                show(tray.app_handle(), "show")
            }
        })
        .build(app)?;
    Ok(())
}
#[tauri::command]
pub fn tray_icon(app: AppHandle, pixels: Vec<u8>) -> Result<(), String> {
    if pixels.len() != 64 * 64 * 4 {
        return Err("Invalid icon".into());
    }
    app.tray_by_id("companion")
        .ok_or("Tray unavailable")?
        .set_icon(Some(tauri::image::Image::new_owned(pixels, 64, 64)))
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub fn character_file(app: AppHandle, value: Option<String>) -> Result<Option<String>, String> {
    use std::io::Write;
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    let path = dir.join("character.json");
    if let Some(data) = value {
        if data.len() > 4096
            || !serde_json::from_str::<serde_json::Value>(&data).is_ok_and(|v| v.is_object())
        {
            return Err("Invalid character".into());
        }
        std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        let mut tmp = tempfile::NamedTempFile::new_in(&dir).map_err(|e| e.to_string())?;
        tmp.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
        tmp.persist(&path).map_err(|e| e.to_string())?;
        return Ok(None);
    }
    if !path.exists() {
        return Ok(None);
    }
    std::fs::read_to_string(path)
        .map(Some)
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub async fn startup(enabled: Option<bool>) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || startup_sync(enabled))
        .await
        .map_err(|e| e.to_string())?
}
fn startup_sync(enabled: Option<bool>) -> Result<bool, String> {
    #[cfg(not(windows))]
    {
        let _ = enabled;
        Err("Requires Windows".into())
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let line = format!("\"{}\"", exe.display());
        let reg =
            std::path::PathBuf::from(std::env::var_os("SystemRoot").ok_or("Windows unavailable")?)
                .join("System32/reg.exe");
        let key = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
        let call = |op: &str, extra: &[&str]| {
            std::process::Command::new(&reg)
                .creation_flags(0x08000000)
                .args([op, key, "/v", "GUOI"])
                .args(extra)
                .output()
                .map_err(|e| e.to_string())
        };
        if let Some(on) = enabled {
            let out = if on {
                call("add", &["/t", "REG_SZ", "/d", &line, "/f"])?
            } else {
                call("delete", &["/f"])?
            };
            if !out.status.success() {
                return Err("Windows could not change startup.".into());
            }
        }
        let out = call("query", &[])?;
        let active =
            out.status.success() && String::from_utf8_lossy(&out.stdout).contains("REG_SZ");
        if enabled.is_some_and(|x| x != active) {
            return Err("Could not verify startup setting.".into());
        }
        Ok(active)
    }
}
