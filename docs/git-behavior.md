# Git state
No repository → browse or explicit init. Existing → inspect only. Distinguish unborn HEAD, named branch and detached HEAD. Porcelain XY records represent index and worktree separately. ?? means untracked, U or AA/DD means conflict. Upstream counts describe cached tracking refs only. No upstream means unknown, never assume pushed.
```mermaid
graph LR
 Folder --> Changes --> Stage --> Commit --> Push
```
Stage changes the index. Commit records the index locally. Only a confirmed remote update counts as delivery.
