use crate::{tools, Active};
use portable_pty::{CommandBuilder, MasterPty, PtySize};
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::sync::Mutex;
use tauri::{Emitter, Manager};

struct Shell {
    id: String,
    child: Box<dyn portable_pty::Child + Send + Sync>,
    input: Box<dyn Write + Send>,
    master: Box<dyn MasterPty + Send>,
}
impl Drop for Shell {
    fn drop(&mut self) {
        if let Some(pid) = self.child.process_id() {
            if self.child.try_wait().ok().flatten().is_none() {
                #[cfg(windows)]
                let _ = tools::hidden("taskkill.exe")
                    .args(["/T", "/F", "/PID", &pid.to_string()])
                    .output();
                let _ = self.child.kill();
            }
        }
        let _ = self.child.wait();
    }
}
#[derive(Default)]
pub struct Sessions {
    shell: Mutex<Option<Shell>>,
    server: Mutex<Option<std::process::Child>>,
}
impl Sessions {
    pub fn stop_web(&self) {
        if let Some(mut proc) = self.server.lock().unwrap().take() {
            let _ = proc.kill();
            let _ = proc.wait();
        }
    }
    pub fn stop(&self) {
        self.stop_web();
        self.shell.lock().unwrap().take();
    }
}
fn err(e: impl ToString) -> String {
    e.to_string()
}
fn size(rows: u16, cols: u16) -> PtySize {
    PtySize {
        rows: rows.clamp(2, 300),
        cols: cols.clamp(10, 500),
        pixel_width: 0,
        pixel_height: 0,
    }
}
#[tauri::command]
pub async fn terminal(
    app: tauri::AppHandle,
    id: String,
    op: String,
    data: String,
    rows: u16,
    cols: u16,
) -> Result<(), String> {
    let root = app.state::<Active>().lock().unwrap().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let sessions = app.state::<Sessions>();
        let mut current = sessions.shell.lock().unwrap();
        if op == "start" {
            let root = root.ok_or("Open a folder first")?;
            let pair = portable_pty::native_pty_system()
                .openpty(size(rows, cols))
                .map_err(err)?;
            let mut cmd = CommandBuilder::new(if cfg!(windows) { "cmd.exe" } else { "/bin/sh" });
            if cfg!(windows) {
                cmd.arg("/d");
            }
            cmd.cwd(root);
            cmd.env("TERM", "xterm-256color");
            let runtime = tools::RUNTIME
                .get()
                .map(std::path::PathBuf::from)
                .or_else(|| {
                    let exe = app
                        .path()
                        .app_local_data_dir()
                        .ok()?
                        .join("cpython31216/python.exe");
                    exe.is_file().then_some(exe)
                });
            if let Some(parent) = runtime.as_deref().and_then(|s| s.parent()) {
                let path = std::env::var_os("PATH").unwrap_or_default();
                if let Ok(value) = std::env::join_paths(
                    std::iter::once(parent.to_owned()).chain(std::env::split_paths(&path)),
                ) {
                    cmd.env("PATH", value);
                }
            }
            let mut output = pair.master.try_clone_reader().map_err(err)?;
            let input = pair.master.take_writer().map_err(err)?;
            let child = pair.slave.spawn_command(cmd).map_err(err)?;
            drop(pair.slave);
            *current = Some(Shell {
                id: id.clone(),
                child,
                input,
                master: pair.master,
            });
            let handle = app.clone();
            std::thread::spawn(move || {
                let mut buf = [0u8; 8192];
                while let Ok(n) = output.read(&mut buf) {
                    if n == 0 {
                        break;
                    }
                    if handle
                        .emit("terminal-data", json!({"id":id,"data":&buf[..n]}))
                        .is_err()
                    {
                        break;
                    }
                }
                let _ = handle.emit("terminal-data", json!({"id":id,"end":true}));
            });
            return Ok(());
        }
        if current.as_ref().is_none_or(|s| s.id != id) {
            return Ok(());
        }
        let shell = current.as_mut().unwrap();
        match op.as_str() {
            "input" => shell.input.write_all(data.as_bytes()).map_err(err),
            "resize" => shell.master.resize(size(rows, cols)).map_err(err),
            "stop" => {
                current.take();
                Ok(())
            }
            _ => Err("Unknown terminal operation".into()),
        }
    })
    .await
    .map_err(err)?
}
#[tauri::command]
pub async fn web_preview(app: tauri::AppHandle, relative: String) -> Result<String, String> {
    if relative.is_empty() {
        app.state::<Sessions>().stop_web();
        return Ok(String::new());
    }
    let root = app
        .state::<Active>()
        .lock()
        .unwrap()
        .clone()
        .ok_or("Open a project first")?;
    let file = crate::files::resolve(&root, &relative)?;
    if !file.is_file() {
        return Err("Save the file first.".into());
    }
    let ext = file
        .extension()
        .unwrap_or_default()
        .to_string_lossy()
        .to_ascii_lowercase();
    if ext == "php" {
        tools::prepare(&app).await?;
    }
    tauri::async_runtime::spawn_blocking(move || {
        let folder = file.parent().ok_or("Invalid folder")?;
        let url = match ext.as_str() {
            "php" => {
                let storage = app.path().app_local_data_dir().map_err(err)?;
                let result = tools::python(
                    concat!(include_str!("paths.py"), "\n", include_str!("setup.py")),
                    json!({"storage":storage,"args":{"name":"php","op":"path"}}),
                    None,
                )?;
                let info: Value = serde_json::from_str(&result).map_err(err)?;
                let exe = info["result"]
                    .as_str()
                    .ok_or("Install PHP from Tool setup first.")?;
                let socket = std::net::TcpListener::bind("127.0.0.1:0").map_err(err)?;
                let addr = socket.local_addr().map_err(err)?;
                drop(socket);
                let sessions = app.state::<Sessions>();
                sessions.stop_web();
                let mut child = tools::hidden(exe)
                    .args(["-S", &addr.to_string(), "-t"])
                    .arg(folder)
                    .current_dir(folder)
                    .stdin(std::process::Stdio::null())
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .spawn()
                    .map_err(err)?;
                let mut ready = false;
                for _ in 0..50 {
                    if child.try_wait().map_err(err)?.is_some() {
                        return Err("PHP could not start.".into());
                    }
                    if std::net::TcpStream::connect_timeout(
                        &addr,
                        std::time::Duration::from_millis(100),
                    )
                    .is_ok()
                    {
                        ready = true;
                        break;
                    }
                    std::thread::sleep(std::time::Duration::from_millis(60));
                }
                if !ready || app.state::<Active>().lock().unwrap().as_ref() != Some(&root) {
                    let _ = child.kill();
                    let _ = child.wait();
                    return Err("PHP preview cancelled.".into());
                }
                *sessions.server.lock().unwrap() = Some(child);
                let mut url = tauri::Url::parse(&format!("http://{addr}/")).map_err(err)?;
                url.path_segments_mut()
                    .unwrap()
                    .push(&file.file_name().unwrap().to_string_lossy());
                url
            }
            "html" | "htm" | "css" => {
                let page = if ext == "css" {
                    [
                        file.with_extension("html"),
                        folder.join("index.html"),
                        root.join("index.html"),
                    ]
                    .into_iter()
                    .find(|f| f.is_file() && !f.is_symlink())
                    .ok_or("Open or create an index.html that links this stylesheet.")?
                } else {
                    file
                };
                tauri::Url::from_file_path(page).map_err(|_| "Invalid HTML path")?
            }
            _ => return Err("Choose HTML, CSS or PHP.".into()),
        };
        tools::hidden("explorer.exe")
            .arg(url.as_str())
            .spawn()
            .map_err(err)?;
        Ok(url.into())
    })
    .await
    .map_err(err)?
}
