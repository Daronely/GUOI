#![cfg_attr(windows, windows_subsystem = "windows")]
mod addons;
mod credentials;
mod desktop;
mod files;
mod git;
mod plugins;
mod session;
mod tools;
use git::read;
use std::{
    fs,
    path::{Component, Path, PathBuf},
};
#[derive(serde::Serialize, Default)]
struct Project {
    path: String,
    repo: bool,
    branch: String,
    changes: Vec<(String, String, Option<String>)>,
    history: Vec<String>,
    branches: Vec<String>,
    tracking: String,
}
#[tauri::command]
async fn inspect(
    active: tauri::State<'_, Active>,
    path: String,
    action: String,
    name: String,
) -> Result<Project, String> {
    let project = tauri::async_runtime::spawn_blocking(move || inspect_sync(path, action, name))
        .await
        .map_err(|e| e.to_string())??;
    *active.lock().unwrap() = Some(PathBuf::from(&project.path));
    Ok(project)
}
fn inspect_sync(path: String, action: String, name: String) -> Result<Project, String> {
    let mut root = PathBuf::from(path);
    if !root.is_dir() {
        return Err("Folder unavailable.".into());
    }
    if action == "new" {
        if !matches!(Path::new(&name).components().next(), Some(Component::Normal(n)) if n == std::ffi::OsStr::new(&name))
            || name.contains(['/', '\\', ':'])
        {
            return Err("Invalid project name.".into());
        }
        if git::repository(&root)? {
            return Err("Choose a folder outside this repository.".into());
        }
        root.push(name);
        fs::create_dir(&root).map_err(|e| e.to_string())?;
    }
    if action == "new" || action == "init" {
        git::init(&root)?
    }
    let mut p = Project::default();
    if action != "browse" && git::repository(&root)? {
        root = PathBuf::from(read(&root, &["rev-parse", "--show-toplevel"])?);
        p.repo = true;
        p.branch = read(&root, &["symbolic-ref", "--short", "HEAD"])
            .or_else(|_| read(&root, &["rev-parse", "--short", "HEAD"]))?;
        p.changes = git::changes(&root)?;
        p.branches = read(&root, &["branch", "--format=%(refname:short)"])?
            .lines()
            .map(String::from)
            .collect();
        if read(&root, &["rev-parse", "--verify", "HEAD"]).is_ok() {
            p.history = read(&root, &["log", "-80", "--format=%h  %as  %s"])?
                .lines()
                .map(String::from)
                .collect();
        }
        if let Ok(count) = read(
            &root,
            &["rev-list", "--left-right", "--count", "HEAD...@{upstream}"],
        ) {
            p.tracking = count.replace('\t', "   ↓ ");
        }
    }
    fs::read_dir(&root).map_err(|e| e.to_string())?;
    p.path = root.to_string_lossy().into_owned();
    Ok(p)
}
type Active = std::sync::Mutex<Option<PathBuf>>;
#[tauri::command]
async fn disk(
    active: tauri::State<'_, Active>,
    op: String,
    relative: String,
    text: Option<String>,
    original: Option<String>,
) -> Result<serde_json::Value, String> {
    let root = active
        .lock()
        .unwrap()
        .clone()
        .ok_or("Open a project first.")?;
    tauri::async_runtime::spawn_blocking(move || {
        files::operate(&root, &op, &relative, text, original)
    })
    .await
    .map_err(|e| e.to_string())?
}
#[tauri::command]
async fn patch(path: String, file: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let root = Path::new(&path);
        let (status, _, old) = git::changes(root)?
            .into_iter()
            .find(|(s, f, _)| f == &file && s != "??")
            .ok_or("New files have no previous revision.")?;
        if status == " R" {
            if let Some(source) = &old {
                return Ok(format!(
                    "WORKTREE\nsimilarity index 100%\nrename from {source}\nrename to {file}"
                ));
            }
        }
        let diff = |cached: bool| {
            let mut args = vec!["diff", "-M", "--no-ext-diff", "--no-textconv"];
            if cached {
                args.push("--cached")
            }
            args.extend(["--", file.as_str()]);
            if let Some(path) = &old {
                args.push(path)
            }
            read(root, &args)
        };
        Ok::<String, String>(format!(
            "INDEX\n{}\n\nWORKTREE\n{}",
            diff(true)?,
            diff(false)?
        ))
    })
    .await
    .map_err(|e| e.to_string())?
}
// Tao owns the small icon for the lifetime of the window. Windows uses a
// separate large slot for Alt+Tab and the taskbar. Reuse the current handle
// after each replacement, without taking ownership or accepting a raw handle.
#[tauri::command]
fn sync_taskbar(window: tauri::WebviewWindow) -> Result<(), String> {
    #[cfg(windows)]
    {
        use std::ffi::c_void;
        #[link(name = "user32")]
        extern "system" {
            fn SendMessageW(hwnd: *mut c_void, msg: u32, wparam: usize, lparam: isize) -> isize;
        }
        let hwnd = window.hwnd().map_err(|e| e.to_string())?.0 as *mut c_void;
        // SAFETY: this synchronous command addresses only its live host window.
        // WM_GETICON and WM_SETICON exchange an HICON, no user pointers.
        unsafe {
            let small = SendMessageW(hwnd, 0x007f, 0, 0);
            if small == 0 {
                return Err("Missing window icon".into());
            }
            SendMessageW(hwnd, 0x0080, 1, small);
        }
    }
    #[cfg(not(windows))]
    let _ = window;
    Ok(())
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            use tauri::Manager;
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.show();
                let _ = w.unminimize();
                let _ = w.set_focus();
            }
        }))
        .manage(Active::default())
        .manage(session::Sessions::default())
        .on_window_event(|w, e| {
            use tauri::Manager;
            if w.label() == "main" && matches!(e, tauri::WindowEvent::Destroyed) {
                w.state::<session::Sessions>().stop();
                for (id, widget) in w.app_handle().webview_windows() {
                    if id.starts_with("note-") {
                        let _ = widget.destroy();
                    }
                }
            }
        })
        .setup(desktop::setup)
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            inspect,
            disk,
            patch,
            sync_taskbar,
            desktop::tray_icon,
            desktop::export_wave,
            create_directory,
            desktop::shortcut_portrait,
            desktop::character_file,
            desktop::startup,
            session::terminal,
            session::web_preview,
            tools::engine,
            tools::utility,
            tools::ask,
            credentials::connection,
            tools::run_file,
            tools::github,
            tools::releases,
            tools::taskbar_x,
            addons::model_updates,
            desktop::note_window,
            plugins::plugin_fetch
        ])
        .run(tauri::generate_context!())
        .expect("GUOI");
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn create_and_inspect() {
        let root = std::env::temp_dir().join(format!("guoi-project-{}", std::process::id()));
        fs::create_dir(&root).unwrap();
        let create =
            |name: &str| inspect_sync(root.to_string_lossy().into(), "new".into(), name.into());
        assert!(create("../escape").is_err());
        let p = create("sample").unwrap();
        assert!(p.repo && p.changes.is_empty() && p.branch == "main");
        assert!(create("sample").is_err());
        let dir = Path::new(&p.path);
        fs::write(dir.join("readme.md"), "Guoi").unwrap();
        read(dir, &["add", "."]).unwrap();
        read(
            dir,
            &[
                "-c",
                "user.name=GUOI",
                "-c",
                "user.email=test@example.invalid",
                "-c",
                "commit.gpgsign=false",
                "commit",
                "-m",
                "first",
            ],
        )
        .unwrap();
        let loaded = inspect_sync(p.path, "open".into(), String::new()).unwrap();
        assert_eq!(loaded.branches, vec!["main"]);
        assert!(loaded.history[0].ends_with("first"));
        fs::remove_dir_all(root).unwrap()
    }
}

#[tauri::command]
fn create_directory(parent: String, name: String) -> Result<(), String> {
    let base = Path::new(&parent);
    if !base.is_dir() || name.is_empty() || name.contains(['/', '\\']) {
        return Err("Choose a parent directory and one folder name.".into());
    }
    fs::create_dir(files::resolve(base, &name)?).map_err(|e| e.to_string())
}
