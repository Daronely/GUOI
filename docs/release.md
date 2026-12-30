# Windows releases
Use the original updater key corresponding to plugins.updater.pubkey. Store its content in the repository Actions secret TAURI_SIGNING_PRIVATE_KEY. Set TAURI_SIGNING_PRIVATE_KEY_PASSWORD for encrypted keys. Never commit either. Before first distribution, if replacing the key, generate it with npx tauri signer generate -w <private-path> and set the matching public key in src-tauri/tauri.conf.json. Replacing the trust root after distribution requires a migration signed with the original key or manual reinstall.

Keep the version in Cargo.toml, tauri.conf.json, package.json, package-lock.json and the UI consistent. Refresh Cargo.lock. Update CHANGELOG.md. Push a matching vX.Y.Z tag. The Windows job tests, builds NSIS and publishes the signed installer and latest.json for windows-x86_64. The workflow token needs contents write. Test a real upgrade in a clean Windows VM, checking offline launch, successful relaunch and rejection of altered packages. Keep updater signatures separate from Authenticode signing.

The 0.3.1 release starts a new signing key. Clients through 0.2.1 need a manual installation. Keep the current signing key for all subsequent releases. When signing a package separately, pass the exact release version with `--app-version`.

## Versioning and installed checks

Use the independent counters in [AGENTS.md](../AGENTS.md). Run `npm run bump -- feature` for one capability or `npm run bump -- fix` for a bug fix. Include one argument per change. Use `major` only on an explicit owner request.

After publication, fetch the public installer from the latest manifest. Verify the updater signature and its signed version locally with the public key from tauri.conf.json. Calculate the SHA-256 of that verified file. Run **Test downloaded Windows release** in Actions with the version and digest. It downloads the same installer again on a fresh runner, checks the digest and exercises the installed controls. Review the screenshots and log before reporting success.
