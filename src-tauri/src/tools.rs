use serde_json::{json, Value};
use std::{
    io::Write,
    path::Path,
    process::{Command, Stdio},
    time::Duration,
};
use tauri::{Emitter, Manager};

pub(crate) fn hidden(exe: &str) -> Command {
    let mut c = Command::new(exe);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x08000000);
    }
    c
}
#[tauri::command]
pub fn github() -> Result<(), String> {
    hidden("explorer.exe")
        .arg("https://github.com/Daronely/GUOI")
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}
#[tauri::command]
pub fn releases() -> Result<(), String> {
    hidden("explorer.exe")
        .arg("https://github.com/Daronely/GUOI/releases/latest")
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}
pub(crate) fn python(
    script: &str,
    payload: Value,
    progress: Option<tauri::AppHandle>,
) -> Result<String, String> {
    let mut child = hidden(if cfg!(windows) {
        RUNTIME.get().map(String::as_str).unwrap_or("python.exe")
    } else {
        "python3"
    })
    .args(["-I", "-X", "utf8", "-c", script])
    .stdin(Stdio::piped())
    .stdout(Stdio::piped())
    .stderr(Stdio::piped())
    .spawn()
    .map_err(|_| "Install Python 3.12 and add it to PATH first.")?;
    child
        .stdin
        .take()
        .unwrap()
        .write_all(payload.to_string().as_bytes())
        .map_err(|e| e.to_string())?;
    let stream = progress.map(|app| {
        use std::io::{BufRead, BufReader};
        let stdout = child.stdout.take().unwrap();
        std::thread::spawn(move || {
            for line in BufReader::new(stdout).lines().map_while(Result::ok) {
                if let Ok(value) = serde_json::from_str::<Value>(&line) {
                    let _ = app.emit("engine-progress", value);
                }
            }
        })
    });
    let out = child.wait_with_output().map_err(|e| e.to_string())?;
    if let Some(thread) = stream {
        let _ = thread.join();
    }
    if !out.status.success() {
        let reason = String::from_utf8_lossy(&out.stderr);
        return Err(
            if reason.contains("pip") && reason.contains("CalledProcessError") {
                "Speech dependencies failed. Check access to pypi.org and files.pythonhosted.org, then retry."
            } else if reason.contains("No space left") {
                "Free disk space and try again."
            } else if reason.contains("URLError")
                || reason.contains("timed out")
                || reason.contains("ConnectionError")
            {
                "Transfer interrupted. Retry to resume the partial file."
            } else if reason.contains("HTTP Error") {
                "Download failed. Check access to GitHub and Hugging Face."
            } else if reason.contains("verification") {
                "Model verification failed. Installation stopped."
            } else if reason.contains("No such file") || reason.contains("WinError 2") {
                "Required tool missing. Check Python, your compiler or model installation."
            } else if reason.contains("TimeoutExpired") {
                "Time limit exceeded."
            } else {
                "Engine failed. Check Python 3.12, available disk space and installed dependencies."
            }
            .into(),
        );
    }
    Ok(String::from_utf8_lossy(&out.stdout).trim_end().to_string())
}

#[tauri::command]
pub async fn engine(
    app: tauri::AppHandle,
    op: String,
    text: String,
    messages: Value,
) -> Result<String, String> {
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("engines");
    if op == "status" {
        let installed = |files: &[&str]| files.iter().all(|f| root.join(f).is_file());
        let voice = installed(&[if cfg!(windows) {
            "voice312/Scripts/python.exe"
        } else {
            "voice/bin/python"
        }]);
        return Ok(json!({
         "gooya":voice&&installed(&["gooya.ready","gooya.onnx","gooya.onnx.json","encoder_model.onnx","decoder_model.onnx"]),
         "speak":voice&&installed(&["voice.ready","amir.onnx","amir.onnx.json"]),
         "chat":installed(&["qwen.gguf","llama/llama-completion.exe"])
        }).to_string());
    }
    if !matches!(
        op.as_str(),
        "installGooya" | "installChat" | "installVoice" | "gooya" | "speak" | "chat"
    ) {
        return Err("Unknown model".into());
    }
    prepare(&app).await?;
    let install = op.starts_with("install");
    tauri::async_runtime::spawn_blocking(move||python(include_str!("runtime.py"),json!({"root":root,"op":op,"text":text,"messages":messages,"gooya":include_str!("gooya.py"),"progress":install}),install.then_some(app))).await.map_err(|e|e.to_string())?
}
#[tauri::command]
pub async fn ask(endpoint: String, model: String, messages: Value) -> Result<String, String> {
    let key = crate::credentials::saved(&endpoint, &model)?;
    request(endpoint, key, model, messages, false).await
}
pub(crate) async fn request(
    endpoint: String,
    key: String,
    model: String,
    messages: Value,
    verifying: bool,
) -> Result<String, String> {
    // Chat must work even when the updater has never made an HTTPS request.
    if rustls::crypto::CryptoProvider::get_default().is_none() {
        let _ = rustls::crypto::ring::default_provider().install_default();
    }
    let url = reqwest::Url::parse(&endpoint).map_err(|_| "Enter the full chat completions URL.")?;
    if !url.username().is_empty()
        || url.password().is_some()
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return Err("Use a plain endpoint URL without credentials, query or fragment.".into());
    }
    if url.scheme() != "https"
        && !(url.scheme() == "http"
            && matches!(url.host_str(), Some("localhost" | "127.0.0.1" | "[::1]")))
    {
        return Err("Use HTTPS or a local server.".into());
    }
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(if verifying { 30 } else { 90 }))
        .build()
        .map_err(|_| "Could not start client.")?;
    let mut body = json!({"model":model.trim(),"messages":messages,"stream":false});
    let groq = url.host_str() == Some("api.groq.com");
    if verifying {
        let field = if groq || url.host_str() == Some("api.openai.com") {
            "max_completion_tokens"
        } else {
            "max_tokens"
        };
        body[field] = json!(if groq { 128 } else { 16 });
    }
    let mut post = client
        .post(url)
        .header("Content-Type", "application/json")
        .body(body.to_string());
    if !key.is_empty() {
        post = post.bearer_auth(&key)
    }
    let mut response = post.send().await.map_err(|e| {
        if e.is_timeout() {
            "Connection timed out. Try again."
        } else {
            "Cannot reach provider. Check your internet connection, server and URL."
        }
    })?;
    if !response.status().is_success() {
        return Err(match response.status().as_u16() {
            300..=399 => "Endpoint redirected. Enter the final chat completions URL.",
            408 | 504 => "Connection timed out. Try again.",
            413 => "Request too large. Shorten the conversation and try again.",
            401 => "API key rejected (401). Check the key and try again.",
            403 => "Access denied (403). Check provider permissions or region.",
            402 | 429 => "Quota, billing or rate limit reached. Check your provider.",
            404 if groq => "Groq could not find that model. Check the model ID and access.",
            400 | 422 if groq => "Groq rejected the request. Check model availability and the prompt. Try llama-3.3-70b-versatile.",
            400 | 404 | 422 => "Check the model ID, endpoint and request format.",
            500..=599 => "Provider temporarily unavailable. Try again later.",
            _ => "Provider rejected the request. Check the endpoint.",
        }
        .into());
    }
    let mut data = vec![];
    while let Some(b) = response
        .chunk()
        .await
        .map_err(|_| "Response interrupted.")?
    {
        if data.len() + b.len() > 2_000_000 {
            return Err("Response too long.".into());
        }
        data.extend_from_slice(&b)
    }
    let result: Value = serde_json::from_slice(&data).map_err(|_| "Expected a JSON response.")?;
    // A gateway may forward an upstream error in a successful HTTP envelope.
    // Never persist a key on an error or an incomplete verification response.
    if !result["error"].is_null() {
        return Err("Provider returned an error. Check the model and provider status.".into());
    }
    let choice = &result["choices"][0];
    match choice["finish_reason"].as_str() {
        Some("length") if verifying => {
            return Err("Verification reply was cut short. Check the model's output limit.".into());
        }
        Some("content_filter") => return Err("Provider filtered this response.".into()),
        Some("error") => return Err("Provider could not complete this request.".into()),
        _ => {}
    }
    choice["message"]["content"]
        .as_str()
        .filter(|s| !s.trim().is_empty())
        .map(String::from)
        .ok_or("Expected OpenAI-compatible chat completions.".into())
}
fn execute(root: &Path, rel: &str) -> Result<String, String> {
    let file = crate::files::resolve(root, rel)?;
    if !file.is_file() {
        return Err("Save the file first.".into());
    }
    python(
        concat!(include_str!("paths.py"), "\n", include_str!("run.py")),
        json!({"root":root,"file":file}),
        None,
    )
}
#[tauri::command]
pub async fn run_file(
    app: tauri::AppHandle,
    active: tauri::State<'_, crate::Active>,
    relative: String,
) -> Result<String, String> {
    let root = active
        .lock()
        .unwrap()
        .clone()
        .ok_or("Open a project first.")?;
    prepare(&app).await?;
    tauri::async_runtime::spawn_blocking(move || execute(&root, &relative))
        .await
        .map_err(|e| e.to_string())?
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn python_runner() {
        let d = tempfile::tempdir().unwrap();
        std::fs::write(d.path().join("hello.py"), "print(6 * 7)").unwrap();
        assert!(execute(d.path(), "hello.py").unwrap().contains("42"));
        assert!(execute(d.path(), "../outside.py").is_err());
    }
}
#[tauri::command]
pub async fn taskbar_x() -> Option<i32> {
    tauri::async_runtime::spawn_blocking(|| {
        let result = hidden("powershell.exe")
            .args([
                "-NonInteractive",
                "-NoProfile",
                "-Command",
                include_str!("taskbar.ps1"),
            ])
            .output()
            .ok()?;
        String::from_utf8_lossy(&result.stdout).trim().parse().ok()
    })
    .await
    .ok()
    .flatten()
}

pub(crate) static RUNTIME: std::sync::OnceLock<String> = std::sync::OnceLock::new();
pub(crate) async fn prepare(app: &tauri::AppHandle) -> Result<(), String> {
    use sha2::{Digest, Sha256};
    if !cfg!(windows) || RUNTIME.get().is_some() {
        return Ok(());
    }
    let base = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    let dest = base.join("cpython31216");
    let exe = dest.join("python.exe");
    if !exe.exists() {
        let _=app.emit("engine-progress",json!({"stage":"Preparing private Python 3.12","file":"22 MB","done":0,"total":0,"speed":0}));
        let mut response=reqwest::Client::new().get("https://github.com/astral-sh/python-build-standalone/releases/download/20261215/cpython-3.12.16%2B20261215-x86_64-pc-windows-msvc-install_only_stripped.tar.gz").timeout(Duration::from_secs(180)).send().await.and_then(|r|r.error_for_status()).map_err(|e|format!("Python download failed: {e}"))?;
        let total = response.content_length().unwrap_or(0);
        let mut data = Vec::new();
        let start = std::time::Instant::now();
        let mut last = 0;
        while let Some(chunk) = response.chunk().await.map_err(|e| e.to_string())? {
            data.extend_from_slice(&chunk);
            let elapsed = start.elapsed().as_millis() as u64;
            let done = data.len() as u64;
            if elapsed >= last + 180 || done == total {
                let _=app.emit("engine-progress",json!({"stage":"Downloading","file":"Python 3.12","done":done,"total":total,"speed":1000*done/elapsed.max(1)}));
                last = elapsed;
            }
        }
        if Sha256::digest(&data)
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect::<String>()
            != "51ce1061f62891598a63d3adefd55d4e6381ac82f2d2dbc7fe352511789831da"
        {
            return Err("Python archive verification failed".into());
        }
        std::fs::create_dir_all(&base).map_err(|e| e.to_string())?;
        let tmp = tempfile::tempdir_in(base).map_err(|e| e.to_string())?;
        let archive = tmp.path().join("python.tgz");
        std::fs::write(&archive, data).map_err(|e| e.to_string())?;
        let status = hidden("tar.exe")
            .arg("-xzf")
            .arg(archive)
            .arg("-C")
            .arg(tmp.path())
            .status()
            .map_err(|e| e.to_string())?;
        if !status.success() {
            return Err("Unable to unpack Python. Check disk space.".into());
        }
        if let Err(e) = std::fs::rename(tmp.path().join("python"), dest) {
            if !exe.exists() {
                return Err(e.to_string());
            }
        }
    }
    let _ = RUNTIME.set(exe.to_string_lossy().into_owned());
    Ok(())
}

#[tauri::command]
pub async fn utility(
    app: tauri::AppHandle,
    active: tauri::State<'_, crate::Active>,
    kind: String,
    args: Value,
) -> Result<Value, String> {
    let root = active.lock().unwrap().clone();
    let storage = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    let script = match kind.as_str() {
        "setup" => concat!(include_str!("paths.py"), "\n", include_str!("setup.py")),
        "vm" => concat!(include_str!("paths.py"), "\n", include_str!("vm.py")),
        "workspace" => concat!(include_str!("paths.py"), "\n", include_str!("workspace.py")),
        _ => return Err("Unknown tool".into()),
    };
    prepare(&app).await?;
    tauri::async_runtime::spawn_blocking(move || {
        let output = python(
            script,
            json!({"storage":storage,"root":root,"args":args}),
            None,
        )?;
        let data: Value = serde_json::from_str(&output).map_err(|e| e.to_string())?;
        if let Some(error) = data["error"].as_str() {
            return Err(error.into());
        }
        Ok(data["result"].clone())
    })
    .await
    .map_err(|e| e.to_string())?
}
