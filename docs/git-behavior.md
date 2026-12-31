# Git state
No repository → browse or explicit init. Existing → inspect until the user chooses a Git operation. Distinguish unborn HEAD, named branch and detached HEAD. Porcelain XY records represent index and worktree separately. ?? means untracked, U or AA/DD means conflict. Upstream counts describe cached tracking refs only. No upstream means unknown, never assume pushed.
```mermaid
graph LR
 Folder --> Changes --> Stage --> Commit --> Push
```
Stage changes the index. Commit records the index locally. Only a confirmed remote update counts as delivery.

Git porcelain v1 with -z reports the new name first. Keep both paths for review and reset. Before staging, GUOI can pair an unambiguous deleted blob with a byte-identical untracked file. Ambiguous matches, directory-only entries, line-ending conversions or edits may require staging. The UI paginates patches. Push uses the configured upstream, pull is fast-forward only and stash apply keeps the stash. Merge review edits a draft for the user to save and stage.
