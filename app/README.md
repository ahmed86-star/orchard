# Orchard — the Launcher

Thin macOS menu bar app (Swift, macOS 15+) that owns the supervisor's lifetime, opens the web console in a `WKWebView`, and hands off staged app updates. Bundle structure, launch argv, adoption, staged updates, and Thunderbolt RDMA setup live in [`docs/APP_BUNDLE.md`](../docs/APP_BUNDLE.md); Apple Account iCloud trust lives in [`docs/CLUSTER.md`](../docs/CLUSTER.md); `LauncherState` lives in [`docs/STATES.md`](../docs/STATES.md).

## Building & Testing

```sh
make -C app app              # build Orchard.app (bundles supervisor + ds4 + console + OMP)
make -C app dmg              # build Orchard.dmg
make -C app test             # launcher contract & policy tests
app/scripts/install-dmg.sh [--local] app/Orchard.app
```

Dev overrides: `DS4_ENGINE=<path>` bundles an alternate engine checkout; `DS4_SERVER=<path>` overrides the supervisor binary for dev runs (`LaunchContract.swift`). `app/Resources/Info.plist` contract keys (`LSUIElement`, `NSAllowsLocalNetworking`, `CFBundleIdentifier`, `_ds4._tcp`) are checked by `scripts/repo-lint.py`.

## UX & Window Decisions

- **Console is the only UI:** Keep the launcher deliberately thin — no native settings panels, model pickers, or status dashboards. Hide inapplicable menu rows rather than greying them out.
- **First-run marker (`~/.orchard/.setup-shown`):** Stored beside `~/.orchard` rather than `UserDefaults` so clearing `~/.orchard` cleanly resets first-run state.
- **Console window lifecycle:** Closing the window destroys the `WKWebView` (halting background polling and reclaiming WebKit RAM) while preserving `localStorage`. Dynamic zoom clamps between 100% and 150% while maintaining at least 1024 CSS px width. Confirmation dialogs attach as window sheets, never app-modal alerts.
- **Command-Q vs Quit:** Command-Q with a window open prompts to keep running in the background; Quit from the menu bar stops the supervisor and exits cleanly.
- **AirDrop bundle sharing:** Available whenever `Orchard.app.zip` exists or running from a `.app` bundle (zips on the fly if needed); raw `swift build` dev binaries offer none.
- **Local Network permission:** Requires `NSAllowsLocalNetworking` and `NSLocalNetworkUsageDescription` in `Info.plist`; unsigned/ad-hoc dev builds can silently lose peer LAN access under macOS `socketfilterfw` (see `docs/PROXY.md`).
