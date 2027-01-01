// Only compatible data weights can be refreshed independently. Executables,
// Python packages and engine scripts remain pinned by the signed application.
use serde::Deserialize;
use serde_json::json;
use sha2::{Digest, Sha256};
use std::{
    io::Write,
    path::Path,
    time::{Duration, Instant},
};
use tauri::{Emitter, Manager};
#[derive(Deserialize)]
struct Release {
    revision: u32,
    commit: String,
    sha256: String,
}
fn weights(id: &str) -> Result<(&'static str, &'static str, &'static str), String> {
    match id {
        "gooya" => Ok((
            "gooya.onnx",
            "Reza2kn/Gooya-RizehPizeh-v2",
            "gooya-rizehpizeh-v2.onnx",
        )),
        "speak" => Ok((
            "amir.onnx",
            "rhasspy/piper-voices",
            "fa/fa_IR/amir/medium/fa_IR-amir-medium.onnx",
        )),
        "chat" => Ok((
            "qwen.gguf",
            "Qwen/Qwen2.5-1.5B-Instruct-GGUF",
            "qwen2.5-1.5b-instruct-q4_k_m.gguf",
        )),
        _ => Err("Unknown model".into()),
    }
}
fn current(root: &Path, name: &str) -> u32 {
    std::fs::read_to_string(root.join(format!("{name}.revision")))
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(1)
}
#[tauri::command]
pub async fn model_updates(
    app: tauri::AppHandle,
    install: Option<String>,
) -> Result<Vec<String>, String> {
    let root = app
        .path()
        .app_local_data_dir()
        .map_err(|e| e.to_string())?
        .join("engines");
    let mut pending = Vec::new();
    let mut releases = std::collections::HashMap::<String, Release>::new();
    for id in ["gooya", "speak", "chat"] {
        let (file, repo, asset) = weights(id)?;
        if !root.join(file).is_file() || install.as_deref().is_some_and(|s| s != id) {
            continue;
        }
        if releases.is_empty() {
            let spec = crate::plugins::catalogue(
                "https://raw.githubusercontent.com/Daronely/GUOI/main/models.json".into(),
            )
            .await?;
            releases = serde_json::from_str(&spec).map_err(|_| "Invalid model catalog")?;
        }
        let Some(r) = releases.get(id) else { continue };
        if r.revision <= current(&root, file) {
            continue;
        }
        if install.is_none() {
            pending.push(id.to_string());
            continue;
        }
        if r.commit.len() != 40
            || r.sha256.len() != 64
            || !r
                .commit
                .bytes()
                .chain(r.sha256.bytes())
                .all(|c| c.is_ascii_hexdigit())
        {
            return Err("Invalid model release".into());
        }
        let url = format!("https://huggingface.co/{repo}/resolve/{}/{asset}", r.commit);
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(1200))
            .build()
            .map_err(|_| "Network unavailable")?;
        let mut res = client
            .get(url)
            .send()
            .await
            .and_then(|r| r.error_for_status())
            .map_err(|_| "Model download failed")?;
        let mut tmp = tempfile::NamedTempFile::new_in(&root).map_err(|_| "No temporary storage")?;
        let mut sha = Sha256::new();
        let mut done = 0u64;
        let total = res.content_length().unwrap_or_default();
        let start = Instant::now();
        let mut last = start;
        while let Some(bytes) = res.chunk().await.map_err(|_| "Download interrupted")? {
            done += bytes.len() as u64;
            if done > 2_147_483_648 {
                return Err("Model exceeds 2 GiB".into());
            }
            tmp.write_all(&bytes).map_err(|_| "Disk full")?;
            sha.update(&bytes);
            if last.elapsed().as_millis() > 300 || done == total {
                last = Instant::now();
                let _=app.emit("engine-progress",json!({"stage":"Downloading","file":file,"done":done,"total":total,"speed":done as f64/start.elapsed().as_secs_f64().max(0.01)}));
            }
        }
        if sha
            .finalize()
            .iter()
            .map(|b| format!("{b:02x}"))
            .collect::<String>()
            != r.sha256
        {
            return Err("Model checksum mismatch".into());
        }
        tmp.persist(root.join(file))
            .map_err(|_| "Close the model and try again")?;
        std::fs::write(
            root.join(format!("{file}.revision")),
            r.revision.to_string(),
        )
        .map_err(|_| "Cannot save model revision")?;
    }
    Ok(pending)
}
