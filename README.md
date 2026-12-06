# Microdrama

An English-language mobile app for original short fiction, built with React Native, Expo SDK 58 and TypeScript. Android is the first target.

Each released episode is a **short audiovisual video**. The first three episodes of *Tomorrow Has My Voice* include original AI imagery with camera movement, pre-recorded English neural narration, ambient sound, effects and synchronised captions. They are bundled MP4 files and work without a voice-generation service at playback time. Backend services and paid subscriptions are upcoming milestones.

## Run on your Android phone

Use Node.js 24 and npm. Development changes are published directly to `main`.

```bash
git clone https://github.com/irzelindo/microdrama.git
cd microdrama
npm ci
npm start
```

Install [Expo Go](https://expo.dev/go) on Android and scan the terminal QR code. The computer and phone should share a network. The app targets SDK 58; use a matching Expo Go version. For a browser preview, use `npm run web`. No provider keys or backend are needed for the included previews.

## What works

- Discovery with an original featured series and clearly labelled upcoming concepts.
- Search by story text and genre, with empty and missing-content states.
- Series details and an episode list separating released videos from future productions.
- Three vertical 720p videos with H.264 picture, AAC audio, English captions, native playback controls and next-episode navigation.
- Resume, saved stories and watch history stored locally, with recovery from malformed data.
- History deletion that preserves bookmarks.
- A native audiovisual player using `expo-video`, with loading, retry and end-of-episode states.
- Membership information that clearly states purchases are not yet available. There is no fake checkout or premium unlock.

## Checks

```bash
npm run check
npm run export:web
npm run export:android
npx playwright install chromium
npm run test:e2e
```

`check` runs TypeScript, ESLint, unit tests and media validation. Each bundled MP4 is checked for its actual video/audio tracks and checksum. Browser tests load the real videos, exercise playback, seek, pause, resume and next-episode navigation at an Android-sized viewport. They do not replace testing an Android binary on a physical phone. GitHub Actions runs these checks and both export targets.

## Included audiovisual pilots

| Episode | Video | Running time |
| --- | --- | --- |
| 1. Do Not Open | [tomorrow-1.mp4](apps/mobile/assets/videos/tomorrow-1.mp4) | 1m51s |
| 2. The Spare Key | [tomorrow-2.mp4](apps/mobile/assets/videos/tomorrow-2.mp4) | 1m32s |
| 3. Room 6B | [tomorrow-3.mp4](apps/mobile/assets/videos/tomorrow-3.mp4) | 1m44s |

These are narrated motion-image pilots, using one English narrator and original generated scenes. The source scripts, image prompts and reproducible render workflow are in `content/`. See [media credits](content/tomorrow/MEDIA_CREDITS.md). Larger production catalogues should use managed streaming rather than shipping video files in the app.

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
