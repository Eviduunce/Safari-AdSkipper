<div align="center">
<img src="assets/logo.svg" width="96" alt="">

# AdSkipper for Safari

A Safari extension for macOS that skips ads, intros, recaps and credits on the big streaming services.

</div>

## Features

- **Ads**: jumps over ad breaks, or plays them muted at high speed where a service does not allow seeking
- **Intros & recaps**: presses "Skip intro" / "Skip recap" for you (the first episode keeps its intro on most services)
- **Credits**: starts the next episode as soon as the credits roll
- **"Are you still watching?"**: answered automatically on Netflix
- Everything can be switched off per feature and per service, and the whole extension can be paused, from the toolbar popup

<p align="center">
<picture>
	<source media="(prefers-color-scheme: dark)" srcset="assets/popup-dark.png">
	<img src="assets/popup-light.png" width="300" alt="The AdSkipper popup: switches for ads, intros and recaps, credits and Netflix's 'Are you still watching?' prompt, and a toggle for each streaming service">
</picture>
</p>

## Supported services

| Service | Ads | Intros & recaps | Credits |
| --- | :-: | :-: | :-: |
| Netflix | ✓ (sped up) | ✓ | ✓ |
| Prime Video | ✓ | ✓ | ✓ |
| Disney+ (also Hotstar, Star+) | ✓ | ✓ | ✓ |
| HBO Max | | ✓ | ✓ |
| Paramount+ | ✓ | ✓ | ✓ |
| Crunchyroll | | ✓ | ✓ |

## Install

### Download

1. Download **AdSkipper-*version*.zip** from the [latest release](https://github.com/Eviduunce/Safari-AdSkipper/releases/latest) and unzip it.
2. Move **AdSkipper** to your Applications folder and open it once.
3. In Safari, open **Settings → Extensions** and turn on **AdSkipper**.
4. Allow it on the streaming sites (**Always Allow on These Websites**).

AdSkipper needs macOS 13 or later and runs on Apple silicon and Intel Macs. The app is signed with a Developer ID and notarized by Apple.

### Build from source

AdSkipper is not on the App Store. To build it yourself, you need:

- macOS 13 or later with a recent Safari
- Xcode 14 or later
- Node.js 22 or later

```sh
git clone https://github.com/Eviduunce/Safari-AdSkipper.git
cd Safari-AdSkipper
npm ci
npm run build
open safari-app/AdSkipper/AdSkipper.xcodeproj
```

In Xcode, choose your own team under **Signing & Capabilities** for both targets (*AdSkipper* and *AdSkipper Extension*), then press **Run**. A free personal team is enough. If Xcode says the bundle identifier is taken, change `online.leisengang.AdSkipper` to one of your own in both targets (the extension's must start with the app's) and in `ViewController.swift`.

Then in Safari:

1. Open **Settings → Extensions** and turn on **AdSkipper**.
2. Allow it on the streaming sites (**Always Allow on These Websites**).

Without a signing team, you can choose **Sign to Run Locally** instead. Safari then only loads the extension while **Develop → Developer Settings → Allow unsigned extensions** is on, which resets every time Safari quits.

## Development

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the extension into `dist/`, which the Xcode project bundles into the app |
| `npm run app` | Builds the extension and the app (Release) with `xcodebuild` |
| `npm test` | Runs the unit tests |
| `npm run typecheck` | Checks the TypeScript |
| `npm run icons` | Renders the PNG icons from `assets/*.svg` (needs `rsvg-convert`) |

After changing anything in `src/`, run `npm run build` and then build the app in Xcode again; Safari picks up the new version. If the build adds a new file to `dist/`, add it to the *AdSkipper Extension* target in Xcode as well; `npm run build` tells you when one is missing.

- `src/content-script/` has one script per service. Each one watches the page and clicks the service's own skip buttons, or moves the video past an ad.
- `src/popup/` is the toolbar popup. `src/shared/settings.ts` defines the settings it stores, which the content scripts read and follow without a page reload.
- `safari-app/` is the macOS app that carries the extension; Safari only installs extensions that come inside an app.

Streaming sites change their pages often. When something stops being skipped, the selector for that button in the service's content script usually needs updating. Look at the browser console on the page (**Develop → Show Web Inspector**): AdSkipper logs each skip there.

## Support

AdSkipper is free and open source. If it saves you time, you can buy me a coffee:

<a href="https://buymeacoffee.com/theappstudio"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy me a coffee" height="44"></a>

## Credits and license

AdSkipper is a modified version of [Streaming enhanced](https://github.com/Dreamlinerm/Netflix-Prime-Auto-Skip) (Netflix-Prime-Auto-Skip) by Marvin Krebber, licensed under the GNU General Public License v3.0. The skipping logic comes from that project, and its git history is kept in this repository.

Changes from the original, made in December 2026: built for Safari only, reduced to the skipping features, a new popup and settings, new name and icons, and a new build without Vite and Vue.

AdSkipper is licensed under the GNU General Public License v3.0 as well. See [License](License).

AdSkipper is not affiliated with or endorsed by Netflix, Amazon, Disney, Warner Bros. Discovery, Paramount or Crunchyroll. Their names are trademarks of their owners. Skipping ads may be against a service's terms of use.
