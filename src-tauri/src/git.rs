use std::{
    path::Path,
    process::{Command, Output},
};
pub fn run(root: &Path, args: &[&str]) -> Result<Output, String> {
    let mut command = Command::new("git");
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    command
        .current_dir(root)
        .env("GIT_OPTIONAL_LOCKS", "0")
        .env("GIT_TERMINAL_PROMPT", "0")
        .args(["-c", "core.fsmonitor=false", "--literal-pathspecs"])
        .args(args)
        .output()
        .map_err(|_| "Install Git for Windows and check folder permissions.".into())
}
pub fn read(root: &Path, args: &[&str]) -> Result<String, String> {
    let out = run(root, args)?;
    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr).trim().to_owned());
    }
    Ok(String::from_utf8_lossy(&out.stdout)
        .trim_end_matches('\n')
        .to_owned())
}
pub fn repository(root: &Path) -> Result<bool, String> {
    let out = run(root, &["rev-parse", "--is-inside-work-tree"])?;
    if out.status.success() {
        if out.stdout.starts_with(b"true") {
            return Ok(true);
        }
        return Err("Open the project root.".into());
    }
    if root.ancestors().any(|p| p.join(".git").exists()) {
        return Err(String::from_utf8_lossy(&out.stderr).into_owned());
    }
    Ok(false)
}
pub fn init(root: &Path) -> Result<(), String> {
    if repository(root)? || root.join(".git").symlink_metadata().is_ok() {
        return Err("This folder already belongs to a repository.".into());
    }
    read(root, &["init", "-b", "main"])?;
    Ok(())
}
pub fn changes(root: &Path) -> Result<Vec<(String, String, Option<String>)>, String> {
    let raw = read(
        root,
        &[
            "status",
            "--porcelain=v1",
            "--find-renames",
            "-z",
            "--untracked-files=normal",
        ],
    )?;
    let mut records = raw.split_terminator('\0');
    let mut list = Vec::new();
    while let Some(row) = records.next() {
        if row.len() < 4 {
            continue;
        }
        let old = if row[..2].contains(['R', 'C']) {
            records.next().map(String::from)
        } else {
            None
        };
        list.push((row[..2].into(), row[3..].into(), old));
    }
    Ok(list)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn lifecycle() {
        let p = std::env::temp_dir().join(format!("guoi-test-{}", std::process::id()));
        std::fs::create_dir(&p).unwrap();
        assert!(!repository(&p).unwrap());
        init(&p).unwrap();
        assert!(init(&p).is_err());
        std::fs::write(p.join("گوی a.txt"), "one").unwrap();
        assert_eq!(
            changes(&p).unwrap()[0],
            ("??".into(), "گوی a.txt".into(), None)
        );
        read(&p, &["add", "."]).unwrap();
        std::fs::write(p.join("گوی a.txt"), "two").unwrap();
        assert_eq!(changes(&p).unwrap()[0].0, "AM");
        read(
            &p,
            &[
                "-c",
                "user.name=Test",
                "-c",
                "user.email=test@example.org",
                "commit",
                "-m",
                "base",
            ],
        )
        .unwrap();
        read(&p, &["mv", "گوی a.txt", "new.txt"]).unwrap();
        assert_eq!(changes(&p).unwrap()[0].2.as_deref(), Some("گوی a.txt"));
        std::fs::remove_dir_all(p).unwrap();
    }
}
