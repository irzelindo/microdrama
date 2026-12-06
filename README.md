# Microdrama

An English-language mobile app for original short fiction, built with React Native, Expo SDK 58 and TypeScript. Android is the first target.

The first milestone is a functional **storyboard preview**: three original chapters of *Tomorrow Has My Voice*, discovery, search, bookmarks, resume and optional device narration. Final generated illustrations, produced voice tracks, a backend and paid subscriptions are upcoming milestones.

## Run on your Android phone

Use Node.js 24 and npm. Until the initial PR is merged, check out `feature/mobile-foundation`.

```bash
git clone --branch feature/mobile-foundation https://github.com/irzelindo/microdrama.git
cd microdrama
npm ci
npm start
```

Install [Expo Go](https://expo.dev/go) on Android and scan the terminal QR code. The computer and phone should share a network. The app targets SDK 58; use a matching Expo Go version. For a browser preview, use `npm run web`. No provider keys or backend are needed for the included previews.

## What works

- Discovery with an original featured series and clearly labelled upcoming concepts.
- Search by story text and genre, with empty and missing-content states.
- Series details and a chapter list separating playable previews from future releases.
- Three storyboard chapters with English captions, play/pause, scene navigation and optional device text-to-speech.
- Resume, saved stories and watch history stored locally, with recovery from malformed data.
- History deletion that preserves bookmarks.
- A native video player path for approved published video assets.
- Membership information that clearly states purchases are not yet available. There is no fake checkout or premium unlock.

## Checks

```bash
npm run check
npm run export:web
npm run export:android
npx playwright install chromium
npm run test:e2e
```

`check` runs TypeScript, ESLint and unit tests. Browser tests use an Android-sized Chromium viewport and the exported web app. They do not replace testing an Android binary on a physical phone. GitHub Actions runs the same checks and both export targets.

## Android builds

Profiles are in `apps/mobile/eas.json`. After configuring the owner's Expo project and signing credentials:

```bash
cd apps/mobile
npx eas-cli@latest build --platform android --profile preview
```

The preview profile requests an installable APK; production requests an AAB. These builds require an Expo account/configuration and may use paid build capacity. A signed binary is not included in this source milestone.

## Project layout and next steps

The npm workspace lives in `apps/mobile`. See [architecture](docs/architecture.md), [content production](docs/content-production.md) and the [delivery roadmap](docs/roadmap.md).

Paid access requires server-side purchase validation, entitlement management and protected media delivery. Client flags are not an authorisation mechanism. All generation and billing secrets must remain on the server.
