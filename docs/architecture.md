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
