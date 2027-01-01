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

#[tauri::command]
pub async fn export_wave(app: AppHandle, audio: String) -> Result<bool, String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    use tauri_plugin_dialog::DialogExt;
    tauri::async_runtime::spawn_blocking(move || {
        let bytes = STANDARD.decode(audio).map_err(|_| "Invalid audio")?;
        if bytes.get(..4) != Some(b"RIFF") || bytes.get(8..12) != Some(b"WAVE") {
            return Err("Expected a WAV recording".to_string());
        }
        let Some(file) = app
            .dialog()
            .file()
            .set_file_name("GUOI-voice.wav")
            .add_filter("WAV audio", &["wav"])
            .blocking_save_file()
        else {
            return Ok(false);
        };
        let path = file.into_path().map_err(|e| e.to_string())?;
        if !path
            .extension()
            .is_some_and(|s| s.eq_ignore_ascii_case("wav"))
        {
            return Err("Use the .wav extension".into());
        }
        std::fs::write(path, bytes).map_err(|e| e.to_string())?;
        Ok(true)
    })
    .await
    .map_err(|e| e.to_string())?
}

// Windows ICO with a bottom-up 32-bit DIB, alpha and AND mask.
fn portrait_ico(pixels: &[u8]) -> Vec<u8> {
    let mut bytes = vec![0, 0, 1, 0, 1, 0, 64, 64, 0, 0, 1, 0, 32, 0];
    for v in [
        40u32 + 16384 + 512,
        22,
        40,
        64,
        128,
        0x200001,
        0,
        16384,
        0,
        0,
        0,
        0,
    ] {
        bytes.extend(v.to_le_bytes())
    }
    for row in pixels.chunks_exact(256).rev() {
        for p in row.chunks_exact(4) {
            bytes.extend([p[2], p[1], p[0], p[3]])
        }
    }
    for row in pixels.chunks_exact(256).rev() {
        for block in row.chunks_exact(32) {
            bytes.push(
                block
                    .chunks_exact(4)
                    .fold(0u8, |mask, p| (mask << 1) | u8::from(p[3] == 0)),
            )
        }
    }
    bytes
}
#[tauri::command]
pub async fn shortcut_portrait(app: AppHandle, pixels: Vec<u8>) -> Result<(), String> {
    use sha2::{Digest, Sha256};
    if pixels.len() != 16384 {
        return Err("Invalid portrait".into());
    }
    if !cfg!(windows) {
        return Ok(());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let dir = app
            .path()
            .app_local_data_dir()
            .map_err(|e| e.to_string())?
            .join("portraits");
        std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
        let hash = Sha256::digest(&pixels)
            .iter()
            .take(12)
            .map(|b| format!("{b:02x}"))
            .collect::<String>();
        let ico = dir.join(format!("{hash}.ico"));
        if !ico.exists() {
            std::fs::write(&ico, portrait_ico(&pixels)).map_err(|e| e.to_string())?
        }
        let mut cmd = std::process::Command::new("powershell.exe");
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x08000000);
        }
        let state = cmd
            .env(
                "GUOI_EXE",
                std::env::current_exe().map_err(|e| e.to_string())?,
            )
            .env("GUOI_ICON", ico)
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                include_str!("portrait.ps1"),
            ])
            .status()
            .map_err(|e| e.to_string())?;
        if state.success() {
            Ok(())
        } else {
            Err(String::from("Windows shortcut unavailable"))
        }
    })
    .await
    .map_err(|e| e.to_string())?
}
#[cfg(test)]
#[test]
fn icon_format() {
    let mut pixels = vec![0; 16384];
    pixels[0..4].copy_from_slice(&[11, 22, 33, 255]);
    let ico = portrait_ico(&pixels);
    assert_eq!(ico.len(), 16958);
    assert_eq!(&ico[62 + 63 * 256..66 + 63 * 256], &[33, 22, 11, 255]);
    assert_eq!(ico[ico.len() - 8], 127)
}

#[tauri::command]
pub async fn note_window(
    app: AppHandle,
    id: String,
    action: String,
    pinned: bool,
    size: Option<u8>,
) -> Result<(), String> {
    if id.len() != 36 || !id.bytes().all(|c| c.is_ascii_hexdigit() || c == b'-') {
        return Err("Invalid note".into());
    }
    let (width, height) = match size {
        Some(0) => (270., 210.),
        Some(2) => (440., 380.),
        _ => (330., 300.),
    };
    let label = format!("note-{id}");
    if action == "edit" {
        show(&app, &format!("note:{id}"));
        return Ok(());
    }
    if let Some(w) = app.get_webview_window(&label) {
        if action == "resize" {
            return w
                .set_size(tauri::LogicalSize::new(width, height))
                .map_err(|e| e.to_string());
        }
        if action == "close" {
            return w.destroy().map_err(|e| e.to_string());
        }
        let _ = w.unminimize();
        let _ = w.show();
        return w.set_focus().map_err(|e| e.to_string());
    }
    if action != "open" {
        return Ok(());
    }
    let offset = (app.webview_windows().len() % 7) as f64 * 28.;
    let widget = tauri::WebviewWindowBuilder::new(
        &app,
        label,
        tauri::WebviewUrl::App(format!("index.html?note={id}").into()),
    )
    .title("GUOI · Note")
    .inner_size(width, height)
    .resizable(false)
    .maximizable(false)
    .min_inner_size(240., 150.)
    .position(86. + offset, 84. + offset)
    .decorations(false)
    .transparent(true)
    .always_on_top(pinned)
    .skip_taskbar(true)
    .build()
    .map_err(|e| e.to_string())?;
    #[cfg(windows)]
    {
        round_widget(&widget);
        let key = widget.label().to_owned();
        let last = std::sync::atomic::AtomicU64::new(0);
        widget.on_window_event(move |event| {
            if let tauri::WindowEvent::Resized(size) = event {
                let next = ((size.width as u64) << 32) | size.height as u64;
                if last.swap(next, std::sync::atomic::Ordering::Relaxed) != next {
                    if let Some(w) = app.get_webview_window(&key) {
                        // SetWindowRgn can generate nested window notifications.
                        // Leave the resize listener before handling that work.
                        tauri::async_runtime::spawn_blocking(move || round_widget(&w));
                    }
                }
            }
        });
    }
    Ok(())
}

// Clip the actual Windows surface, including WebView2's opaque corner pixels.
// Client coordinates exclude the invisible resize borders in the window rect.
#[cfg(windows)]
fn round_widget(widget: &tauri::WebviewWindow) {
    use windows_sys::Win32::{
        Foundation::{POINT, RECT},
        Graphics::Gdi::{ClientToScreen, CreateRoundRectRgn, DeleteObject, SetWindowRgn},
        UI::WindowsAndMessaging::{GetClientRect, GetWindowRect},
    };
    let Ok(handle) = widget.hwnd() else { return };
    let hwnd = handle.0 as windows_sys::Win32::Foundation::HWND;
    let diameter = (42.0 * widget.scale_factor().unwrap_or(1.0)).round() as i32;
    let mut origin = POINT::default();
    let mut bounds = RECT::default();
    let mut client = RECT::default();
    // SAFETY: all out parameters are stack values. Windows owns the new
    // region only on success. Free it here if the window rejects it.
    unsafe {
        if GetWindowRect(hwnd, &mut bounds) == 0
            || GetClientRect(hwnd, &mut client) == 0
            || ClientToScreen(hwnd, &mut origin) == 0
            || client.right < 1
            || client.bottom < 1
        {
            return;
        }
        let x = origin.x - bounds.left;
        let y = origin.y - bounds.top;
        let region = CreateRoundRectRgn(
            x,
            y,
            x + client.right + 1,
            y + client.bottom + 1,
            diameter,
            diameter,
        );
        if !region.is_null() && SetWindowRgn(hwnd, region, 1) == 0 {
            DeleteObject(region);
        }
    }
}
