// Only the native process reads credentials for normal chat. A user can
// explicitly reveal a saved key. Neither URLs nor key values enter logs.
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
fn target(endpoint: &str, model: &str) -> Vec<u16> {
    let digest = Sha256::digest(format!("{endpoint}\0{model}"));
    let hex = digest
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect::<String>();
    format!("GUOI:chat:{hex}\0").encode_utf16().collect()
}
#[cfg(windows)]
mod vault {
    use windows_sys::Win32::Security::Credentials::*;
    const ERROR: &str = "Windows Credential Manager is unavailable. Nothing was changed.";
    pub fn read(name: &[u16]) -> Result<Option<String>, String> {
        let mut entry = std::ptr::null_mut();
        // The target is terminated by target(). Windows owns the returned block.
        unsafe {
            if CredReadW(name.as_ptr(), CRED_TYPE_GENERIC, 0, &mut entry) == 0 {
                return if std::io::Error::last_os_error().raw_os_error() == Some(1168) {
                    Ok(None)
                } else {
                    Err(ERROR.into())
                };
            }
            let item = &*entry;
            let data = if item.CredentialBlobSize == 0 {
                Vec::new()
            } else {
                std::slice::from_raw_parts(item.CredentialBlob, item.CredentialBlobSize as usize)
                    .to_vec()
            };
            CredFree(entry.cast());
            String::from_utf8(data).map(Some).map_err(|_| ERROR.into())
        }
    }
    pub fn write(name: &mut [u16], value: &str) -> Result<(), String> {
        let mut data = value.as_bytes().to_vec();
        let entry = CREDENTIALW {
            Type: CRED_TYPE_GENERIC,
            TargetName: name.as_mut_ptr(),
            CredentialBlobSize: data.len() as u32,
            CredentialBlob: data.as_mut_ptr(),
            Persist: CRED_PERSIST_LOCAL_MACHINE,
            ..Default::default()
        };
        // Both buffers live until the synchronous call returns. Never roam keys.
        if unsafe { CredWriteW(&entry, 0) } == 0 {
            return Err(ERROR.into());
        }
        Ok(())
    }
    pub fn remove(name: &[u16]) -> Result<(), String> {
        if unsafe { CredDeleteW(name.as_ptr(), CRED_TYPE_GENERIC, 0) } == 0
            && std::io::Error::last_os_error().raw_os_error() != Some(1168)
        {
            return Err(ERROR.into());
        }
        Ok(())
    }
}
#[cfg(not(windows))]
mod vault {
    pub fn read(_: &[u16]) -> Result<Option<String>, String> {
        Ok(None)
    }
    pub fn write(_: &mut [u16], _: &str) -> Result<(), String> {
        Err("Windows Credential Manager required.".into())
    }
    pub fn remove(_: &[u16]) -> Result<(), String> {
        Err("Windows Credential Manager required.".into())
    }
}
pub fn saved(endpoint: &str, model: &str) -> Result<String, String> {
    vault::read(&target(endpoint, model))?
        .ok_or_else(|| "Test and save this connection first.".to_string())
}
#[tauri::command]
pub async fn connection(
    action: String,
    endpoint: String,
    model: String,
    key: Option<String>,
) -> Result<Value, String> {
    let mut name = target(&endpoint, &model);
    match action.as_str() {
        "status" => Ok(json!(vault::read(&name)?.is_some())),
        "reveal" => Ok(json!(saved(&endpoint, &model)?)),
        "delete" => {
            vault::remove(&name)?;
            Ok(json!(false))
        }
        "verify" => {
            let value = match key {
                Some(k) => k.trim().to_owned(),
                None => saved(&endpoint, &model)?,
            };
            let url = reqwest::Url::parse(&endpoint).map_err(|_| "Enter a valid URL.")?;
            let value = if url.host_str() == Some("api.groq.com") {
                groq_key(&value)
            } else {
                value
            };
            if value.is_empty()
                && !matches!(url.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))
            {
                return Err("Enter an API key.".into());
            }
            if value.len() > 2500 || !value.bytes().all(|c| c.is_ascii_graphic()) {
                return Err("Check your key for spaces or invalid characters.".into());
            }
            if model.trim().is_empty() {
                return Err("Enter a model ID.".into());
            }
            crate::tools::request(
                endpoint,
                value.clone(),
                model,
                json!([{"role":"user","content":"Reply with OK only."}]),
                true,
            )
            .await?;
            vault::write(&mut name, &value)?;
            Ok(json!(true))
        }
        _ => Err("Unknown connection action.".into()),
    }
}
#[cfg(all(test, windows))]
#[test]
fn credential_lifecycle() {
    let url = format!("http://localhost/{}", std::process::id());
    let mut id = target(&url, "sample");
    vault::write(&mut id, "temporary-test").unwrap();
    assert_eq!(saved(&url, "sample").unwrap(), "temporary-test");
    assert_ne!(id, target(&url, "other"));
    assert_ne!(id, target("https://example.org", "sample"));
    vault::remove(&id).unwrap();
    assert!(saved(&url, "sample").is_err());
}

#[cfg(all(test, windows))]
#[test]
fn only_successful_completions_replace_the_saved_key() {
    use std::{
        io::{Read, Write},
        net::TcpListener,
    };
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let endpoint = format!(
        "http://{}/v1/chat/completions",
        listener.local_addr().unwrap()
    );
    let server = std::thread::spawn(move || {
        for (status, token) in [
            (200, "test-ok"),
            (401, "test-no"),
            (429, "test-limited"),
            (302, "redirect"),
            (408, "timeout"),
            (413, "oversize"),
            (200, "gateway"),
            (200, "filtered"),
            (200, "short"),
            (200, "empty"),
            (200, "invalid"),
            (200, "test-ok"),
        ] {
            let (mut socket, _) = listener.accept().unwrap();
            let mut buf = Vec::new();
            let mut bytes = [0; 2048];
            while !buf.ends_with(b"}") {
                let n = socket.read(&mut bytes).unwrap();
                if n == 0 {
                    break;
                }
                buf.extend_from_slice(&bytes[..n]);
            }
            assert!(String::from_utf8_lossy(&buf).contains(&format!("Bearer {token}")));
            let body = match token {
                "gateway" => {
                    r#"{"error":{"message":"private"},"choices":[{"message":{"content":"bad"}}]}"#
                }
                "filtered" => {
                    r#"{"choices":[{"finish_reason":"content_filter","message":{"content":"bad"}}]}"#
                }
                "short" => {
                    r#"{"choices":[{"finish_reason":"length","message":{"content":"partial"}}]}"#
                }
                "empty" => r#"{"choices":[{"message":{"content":"  "}}]}"#,
                "invalid" => "<html>Not JSON</html>",
                _ => r#"{"choices":[{"message":{"content":"OK"}}]}"#,
            };
            write!(
                socket,
                "HTTP/1.1 {status} Test\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            )
            .unwrap();
        }
    });
    tauri::async_runtime::block_on(async {
        let verify = |k: &str| {
            connection(
                "verify".into(),
                endpoint.clone(),
                "sample".into(),
                Some(k.into()),
            )
        };
        verify("test-ok").await.unwrap();
        assert!(verify("test-no").await.unwrap_err().contains("401"));
        assert!(verify("test-limited").await.unwrap_err().contains("Quota"));
        for (token, expected) in [
            ("redirect", "redirected"),
            ("timeout", "timed out"),
            ("oversize", "too large"),
            ("gateway", "returned an error"),
            ("filtered", "filtered"),
            ("short", "cut short"),
            ("empty", "OpenAI-compatible"),
            ("invalid", "JSON"),
        ] {
            let error = verify(token).await.unwrap_err();
            assert!(error.contains(expected));
            assert!(!error.contains("private"));
            assert_eq!(saved(&endpoint, "sample").unwrap(), "test-ok");
        }
        assert_eq!(
            crate::tools::ask(endpoint.clone(), "sample".into(), json!([]))
                .await
                .unwrap(),
            "OK"
        );
        vault::remove(&target(&endpoint, "sample")).unwrap();
    });
    server.join().unwrap();
}

fn groq_key(input: &str) -> String {
    let trim = |c: char| {
        c.is_whitespace()
            || matches!(
                c,
                '\'' | '"' | '\u{feff}' | '\u{200e}' | '\u{200f}' | '\u{200b}'
            )
    };
    let mut key = input.trim_matches(trim);
    for prefix in ["export ", "GROQ_API_KEY=", "Authorization:", "Bearer "] {
        if key
            .get(..prefix.len())
            .is_some_and(|v| v.eq_ignore_ascii_case(prefix))
        {
            key = key[prefix.len()..].trim_matches(trim)
        }
    }
    key.to_owned()
}
#[test]
fn groq_header_formats() {
    for value in [
        "  gsk_example  ",
        "export GROQ_API_KEY=\"gsk_example\"",
        "Authorization: Bearer gsk_example",
        "\u{200f}Bearer gsk_example\u{200e}",
    ] {
        assert_eq!(groq_key(value), "gsk_example")
    }
}
