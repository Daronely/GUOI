# Architecture
```mermaid
flowchart LR
  Releases -->|HTTPS manifest + signed installer|Launcher
  Launcher --> React
  React -->|typed IPC|Rust
  Rust --> Adapter --> Git
  React --> LocalStorage
```
Tauri 2 hosts React + TypeScript for typed component boundaries and shared state. One process and two sequential views avoid mismatched launcher versions. Windows first. Isolate blocking Git and directory reads from rendering. Use installed Git for existing config, hooks, submodules and credential helpers. Only open trusted repositories. Future provider APIs sit outside the Git adapter. No custom repository metadata.

## Starlight clearing

Preferences, guide, Git views, desk, world, sky and machines are separate React modules. Desk keeps per-project tabs, dirty drafts and bounded local history in IndexedDB. WebView storage is local and unencrypted. VM metadata lives in local storage and qcow2 disks live under app-local data.

Native commands select a fixed Python helper and supply a root from active Rust state. Plugins are declarative. The four runner IDs enable built-in adapters. Compilers, Git and terminal commands run as the current user. Only the terminal accepts explicit shell input. The companion can propose new items for approval. It has no connection to the terminal.
