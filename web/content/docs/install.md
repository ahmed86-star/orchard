# Install

Orchard has no signed release yet, so for now you build it from source on a Mac.

## What you need

- An Apple Silicon Mac with macOS 15 or later
- 64 GB of memory or more. 96 GB or more suits coding agents
- 51 GiB to 583 GiB of free disk space, depending on the model
- Xcode Command Line Tools: run `xcode-select --install`
- macOS 26.2 or later if you want Thunderbolt 5 RDMA

## Build the app

```sh
git clone https://github.com/ahmed86-star/orchard.git
cd orchard
make dmg
open app/Orchard.dmg
```

Drag **Orchard** to Applications and open it. The Setup Wizard helps you add other Macs and download a model that fits.

## Sign it with your own Apple ID

A plain build is signed for local use only. To share it with other people's Macs, use your own Developer ID and Team ID:

```sh
make -C app dmg SIGN_ID="Developer ID Application: Your Name (TEAMID)" TEAM_ID=TEAMID
```

Joining Macs through the same Apple Account also needs your own iCloud provisioning profile. SSH, AirDrop and the 6-digit code don't.
