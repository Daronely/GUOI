// Only download small, declarative packages from the official catalogue.
const ROOT: &str = "https://raw.githubusercontent.com/Daronely/GUOI/main/plugins";
fn path(id: Option<&str>) -> Result<String, String> {
    match id {
        None => Ok(format!("{ROOT}/index.json")),
        Some(s)
            if !s.is_empty()
                && s.len() <= 40
                && s.bytes()
                    .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-') =>
        {
            Ok(format!("{ROOT}/{s}/plugin.json"))
        }
        _ => Err("Invalid plugin ID.".into()),
    }
}

#[tauri::command]
pub async fn plugin_fetch(id: Option<String>) -> Result<String, String> {
    catalogue(path(id.as_deref())?).await
}
pub(crate) async fn catalogue(url: String) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(15))
        .build()
        .map_err(|e| e.to_string())?;
    let mut response = client
        .get(url)
        .send()
        .await
        .map_err(|_| "Could not reach the GitHub plugin folder.")?;
    if !response.status().is_success() {
        return Err(format!("GitHub returned {}.", response.status()));
    }
    let mut data = Vec::new();
    while let Some(bytes) = response
        .chunk()
        .await
        .map_err(|_| "Download interrupted.")?
    {
        if data.len() + bytes.len() > 65536 {
            return Err("Plugin exceeds 64 KiB.".into());
        }
        data.extend_from_slice(&bytes);
    }
    String::from_utf8(data).map_err(|_| "Expected UTF-8.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn restrict_paths() {
        for id in ["", "../escape", "a/b", "a?b", "a%2fb", "a\\b"] {
            assert!(path(Some(id)).is_err());
        }
        assert_eq!(
            path(Some("pets")).unwrap(),
            format!("{ROOT}/pets/plugin.json")
        );
    }
}
