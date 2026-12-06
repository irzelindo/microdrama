# Mobile foundation

The first milestone is a runnable React Native app, using Expo SDK 58, TypeScript and Expo Router. Android is the initial target; Expo's web export is used for automated UI smoke tests. Native device testing remains a separate release check.

## Layout

- `apps/mobile/src/app`: discovery, search, library, profile, series details, watch routes and membership information.
- `apps/mobile/src/data/catalogue.ts`: episode metadata and upcoming concepts; released episodes require a video descriptor.
- `apps/mobile/src/data/video-manifest.json`: measured durations, codecs, dimensions and checksums of the rendered pilots.
- `apps/mobile/src/features/player`: native video playback, progress restoration, loading/retry states and episode completion.
- `apps/mobile/assets/videos`: the three complete audiovisual pilots, bundled for offline playback.
- `content/`: original scripts, generated image sources and prompts, voice credits and a reproducible offline render workflow.
- `apps/mobile/src/lib`: catalogue/access selectors, validated persistence and the library provider.
- `apps/mobile/tests`: Node unit tests for timelines, access rules, filtering and persisted data.
- `tests/e2e`: browser interaction tests at an Android-sized viewport.

## State and playback

AsyncStorage holds bookmarks and watch positions on the device. Schema version 2 preserves bookmarks from the original storyboard build and discards its incompatible playback offsets. The original storage key is retained for migration. Reads are validated and writes are ordered. No login, cross-device sync or analytics service is connected. The app shows a notice if local reads or writes fail.

Episodes play through `expo-video`. The media file contains the picture and sound together, so pausing or seeking moves both on the same timeline. Native controls handle seeking and fullscreen playback. English captions are burned into the pilots for reliable offline display. Device text-to-speech and the slideshow reader have been removed.

The player starts only on user action, pauses on backgrounding, saves actual playback time and restores it after loading. Completion offers the next released free episode; it never opens an unreleased or premium episode automatically. Released entries need either a recognised bundled video or an HTTPS remote video descriptor. Production scripts alone cannot make an episode playable.

## Subscription boundary

Membership is an informational, prelaunch screen. There is no checkout, simulated success, local premium toggle, account credential collection or real charge.

Production requires a backend before paid media is shipped. It must validate Google Play purchases on the server, process lifecycle events idempotently, handle renewals/refunds/revocations, expose entitlement status, and issue short-lived playback URLs only after authorisation. Premium scripts, image sets and media URLs must not be bundled in the client. The preview's route guard is a navigation rule, not a substitute for server authorisation.

Image generation, licensed speech synthesis and editorial approval belong in a server-side content workflow. Provider credentials must never enter an `EXPO_PUBLIC_*` variable or the mobile bundle.

## Native release dependencies

The Android package identifier is provisionally `com.irzelindo.microdrama`. Confirm ownership and store identity before production publishing. EAS profiles are provided, but linking an Expo project, signing an APK/AAB, store accounts, Play Billing products and payouts require the owner's configuration. iOS configuration is included for future development, without an App Store release claim.

References: [Expo SDK](https://docs.expo.dev/versions/v58.0.0/), [Expo Router](https://docs.expo.dev/router/introduction/), [Video](https://docs.expo.dev/versions/v58.0.0/sdk/video/).
