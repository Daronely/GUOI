use serde_json::{json, Value};
use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
};
const LIMIT: usize = 16 * 1024 * 1024;
pub(crate) fn resolve(root: &Path, rel: &str) -> Result<PathBuf, String> {
    let mut path = root.to_owned();
    if rel.is_empty() {
        return Ok(path);
    }
    for name in rel.split('/') {
        let stem = name.split('.').next().unwrap().to_ascii_uppercase();
        if name.is_empty()
            || name.ends_with(['.', ' '])
            || name.eq_ignore_ascii_case(".git")
            || name.contains(['\\', ':', '*', '?', '"', '<', '>', '|'])
            || name.chars().any(char::is_control)
            || matches!(stem.as_str(), "CON" | "AUX" | "PRN" | "NUL")
            || ((stem.starts_with("COM") || stem.starts_with("LPT"))
                && stem.len() == 4
                && stem.as_bytes()[3].is_ascii_digit())
        {
            return Err("Choose a valid name without paths or reserved characters.".into());
        }
        path.push(name);
        match fs::symlink_metadata(&path) {
            Ok(m) => {
                #[cfg(windows)]
                {
                    use std::os::windows::fs::MetadataExt;
                    if m.file_attributes() & 0x400 != 0 {
                        return Err("Linked items are not supported.".into());
                    }
                }
                if m.file_type().is_symlink() {
                    return Err("Linked items are not supported.".into());
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e.to_string()),
        }
    }
    Ok(path)
}
fn read(path: &Path) -> Result<String, String> {
    let f = fs::File::open(path).map_err(|e| e.to_string())?;
    if !f.metadata().map_err(|e| e.to_string())?.is_file() {
        return Err("Select a regular file.".into());
    }
    let mut bytes = Vec::new();
    f.take(LIMIT as u64 + 1)
        .read_to_end(&mut bytes)
        .map_err(|e| e.to_string())?;
    if bytes.len() > LIMIT {
        return Err("Editor limit is 16 MiB.".into());
    }
    if bytes.starts_with(&[255, 254]) || bytes.starts_with(&[254, 255]) {
        if bytes.len() % 2 != 0 {
            return Err("Incomplete UTF-16".into());
        }
        let words: Vec<_> = bytes[2..]
            .chunks_exact(2)
            .map(|x| {
                if bytes[0] == 255 {
                    u16::from_le_bytes([x[0], x[1]])
                } else {
                    u16::from_be_bytes([x[0], x[1]])
                }
            })
            .collect();
        return String::from_utf16(&words).map_err(|e| e.to_string());
    }
    if bytes.contains(&0) {
        return Err("Binary file. Open a UTF-8 text file instead.".into());
    }
    String::from_utf8(bytes).map_err(|_| "This editor supports UTF-8 text only.".into())
}
pub fn operate(
    root: &Path,
    op: &str,
    rel: &str,
    text: Option<String>,
    original: Option<String>,
) -> Result<Value, String> {
    let path = resolve(root, rel)?;
    match op {
        "list" => {
            let mut items = vec![];
            for item in fs::read_dir(path).map_err(|e| e.to_string())? {
                let entry = item.map_err(|e| e.to_string())?;
                if entry.file_name() == ".git" {
                    continue;
                }
                let name = entry
                    .file_name()
                    .into_string()
                    .map_err(|_| "Invalid file name encoding.")?;
                items.push((name, entry.file_type().map_err(|e| e.to_string())?.is_dir()))
            }
            items.sort_by_cached_key(|(name, d)| (!d, name.to_lowercase()));
            return Ok(json!(items));
        }
        "read" => return Ok(json!(read(&path)?)),
        "file" => {
            fs::File::create_new(path).map_err(|e| e.to_string())?;
        }
        "folder" => fs::create_dir(path).map_err(|e| e.to_string())?,
        "save" | "copy" => {
            let text = text.ok_or("Missing content.")?;
            if text.len() > LIMIT || text.contains('\0') {
                return Err("Save a UTF-8 file under 16 MiB.".into());
            }
            let mut tmp = tempfile::NamedTempFile::new_in(path.parent().ok_or("Invalid path")?)
                .map_err(|e| e.to_string())?;
            let mut bom = [0; 2];
            if op == "save" {
                let _ = fs::File::open(&path)
                    .map_err(|e| e.to_string())?
                    .read_exact(&mut bom);
            }
            let encoded = match bom {
                [255, 254] | [254, 255] => bom
                    .into_iter()
                    .chain(text.encode_utf16().flat_map(|c| {
                        if bom[0] == 255 {
                            c.to_le_bytes()
                        } else {
                            c.to_be_bytes()
                        }
                    }))
                    .collect::<Vec<_>>(),
                _ => text.as_bytes().to_vec(),
            };
            if encoded.len() > LIMIT {
                return Err("Encoded file exceeds 16 MiB".into());
            }
            tmp.write_all(&encoded).map_err(|e| e.to_string())?;
            tmp.as_file().sync_all().map_err(|e| e.to_string())?;
            if op == "copy" {
                tmp.persist_noclobber(path).map_err(|e| e.to_string())?;
                return Ok(Value::Null);
            }
            let permissions = fs::metadata(&path)
                .map_err(|e| e.to_string())?
                .permissions();
            if permissions.readonly() {
                return Err("This file is read-only.".into());
            }
            fs::set_permissions(tmp.path(), permissions).map_err(|e| e.to_string())?;
            if read(&path)? != original.ok_or("Missing original.")? {
                return Err("File changed on disk. Copy your edits before reopening it.".into());
            }
            tmp.persist(path).map_err(|e| e.to_string())?;
        }
        _ => return Err("Unknown file operation.".into()),
    }
    Ok(Value::Null)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn wide_text_roundtrip() {
        let dir = tempfile::tempdir().unwrap();
        for little in [true, false] {
            let encode = |s: &str| {
                std::iter::once(0xfeffu16)
                    .chain(s.encode_utf16())
                    .flat_map(|x| {
                        if little {
                            x.to_le_bytes()
                        } else {
                            x.to_be_bytes()
                        }
                    })
                    .collect::<Vec<_>>()
            };
            let path = dir.path().join("wide.txt");
            fs::write(&path, encode("سلام")).unwrap();
            assert_eq!(read(&path).unwrap(), "سلام");
            operate(
                dir.path(),
                "save",
                "wide.txt",
                Some("🌷".into()),
                Some("سلام".into()),
            )
            .unwrap();
            assert_eq!(fs::read(path).unwrap(), encode("🌷"));
        }
        let path = dir.path().join("large.txt");
        fs::write(&path, "a".repeat(3 * 1024 * 1024)).unwrap();
        assert_eq!(read(&path).unwrap().len(), 3 * 1024 * 1024);
    }
    #[test]
    fn live_listing_and_conflicts() {
        let dir = tempfile::tempdir().unwrap();
        let run = |op: &str, name: &str| operate(dir.path(), op, name, None, None);
        assert_eq!(run("list", "").unwrap(), json!([]));
        run("folder", "src").unwrap();
        run("file", "src/index.ts").unwrap();
        assert_eq!(run("list", "src").unwrap(), json!([["index.ts", false]]));
        assert!(run("file", "src/index.ts").is_err());
        let save = || {
            operate(
                dir.path(),
                "save",
                "src/index.ts",
                Some("let a=1;\r\n".into()),
                Some(String::new()),
            )
        };
        save().unwrap();
        assert!(save().is_err());
        let copy = || {
            operate(
                dir.path(),
                "copy",
                "src/copy.ts",
                Some("new draft".into()),
                None,
            )
        };
        copy().unwrap();
        assert!(copy().is_err());
        assert_eq!(run("read", "src/copy.ts").unwrap(), "new draft");
        assert_eq!(run("read", "src/index.ts").unwrap(), "let a=1;\r\n");
        for path in [
            "../test",
            ".Git/config",
            "D:/file",
            "a\\b",
            "nul.txt",
            "file:stream",
        ] {
            assert!(run("file", path).is_err())
        }
        fs::write(dir.path().join("binary"), [0, 1, 2]).unwrap();
        assert!(run("read", "binary").is_err());
    }
    #[cfg(unix)]
    #[test]
    fn cannot_follow_links() {
        let d = tempfile::tempdir().unwrap();
        std::os::unix::fs::symlink(d.path(), d.path().join("alias")).unwrap();
        assert!(resolve(d.path(), "alias/target").is_err());
    }
}
