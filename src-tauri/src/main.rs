#![cfg_attr(windows, windows_subsystem = "windows")]
mod git;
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
    changes: Vec<(String, String)>,
    history: Vec<String>,
    branches: Vec<String>,
    tracking: String,
    entries: Vec<(String, bool)>,
}
fn listing(root: &Path) -> Result<Vec<(String, bool)>, String> {
    let mut files = Vec::new();
    for item in fs::read_dir(root).map_err(|e| e.to_string())?.take(2001) {
        let entry = item.map_err(|e| e.to_string())?;
        if entry.file_name() == ".git" {
            continue;
        }
        files.push((
            entry.file_name().to_string_lossy().to_string(),
            entry.file_type().map(|t| t.is_dir()).unwrap_or(false),
        ));
    }
    files.sort_by_key(|(name, dir)| (!dir, name.to_lowercase()));
    Ok(files)
}
#[tauri::command]
async fn inspect(path: String, action: String, name: String) -> Result<Project, String> {
    tauri::async_runtime::spawn_blocking(move || inspect_sync(path, action, name))
        .await
        .map_err(|e| e.to_string())?
}
fn inspect_sync(path: String, action: String, name: String) -> Result<Project, String> {
    let mut root = PathBuf::from(path);
    if !root.is_dir() {
        return Err("پوشه در دسترس نیست.".into());
    }
    if action == "new" {
        if !matches!(Path::new(&name).components().next(), Some(Component::Normal(n)) if n == std::ffi::OsStr::new(&name))
            || name.contains(['/', '\\', ':'])
        {
            return Err("نام پوشه معتبر نیست.".into());
        }
        if git::repository(&root)? {
            return Err("پوشه‌ای بیرون از مخزن فعلی انتخاب کنید.".into());
        }
        root.push(name);
        fs::create_dir(&root).map_err(|e| e.to_string())?;
    }
    if action == "new" || action == "init" {
        git::init(&root)?
    }
    let mut p = Project::default();
    if git::repository(&root)? {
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
    p.entries = listing(&root)?;
    p.path = root.to_string_lossy().into_owned();
    Ok(p)
}
#[tauri::command]
async fn browse(path: String) -> Result<Vec<(String, bool)>, String> {
    tauri::async_runtime::spawn_blocking(move || listing(Path::new(&path)))
        .await
        .map_err(|e| e.to_string())?
}
#[tauri::command]
async fn patch(path: String, file: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let root = Path::new(&path);
        if !git::changes(root)?
            .iter()
            .any(|(s, f)| f == &file && s != "??")
        {
            return Err("برای فایل جدید هنوز مقایسه‌ای وجود ندارد.".into());
        }
        if fs::metadata(root.join(&file)).is_ok_and(|m| m.len() > 2_000_000) {
            return Err("فایل برای پیش‌نمایش بزرگ است.".into());
        }
        let a = read(
            root,
            &[
                "diff",
                "--no-ext-diff",
                "--no-textconv",
                "--cached",
                "--",
                &file,
            ],
        )?;
        let b = read(
            root,
            &["diff", "--no-ext-diff", "--no-textconv", "--", &file],
        )?;
        Ok(format!("INDEX\n{a}\n\nWORKTREE\n{b}")
            .chars()
            .take(100000)
            .collect::<String>())
    })
    .await
    .map_err(|e| e.to_string())?
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![inspect, browse, patch])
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
