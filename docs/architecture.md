# Mobile foundation

The first milestone is a runnable React Native app, using Expo SDK 58, TypeScript and Expo Router. Android is the initial target; Expo's web export is used for automated UI smoke tests. Native device testing remains a separate release check.

## Layout

- `apps/mobile/src/app`: discovery, search, library, profile, series details, watch routes and membership information.
- `apps/mobile/src/data/catalogue.ts`: original pilot scripts and upcoming concepts. Only three published storyboard chapters are playable.
- `apps/mobile/src/features/player`: storyboard playback, optional device text-to-speech, and a native video player for licensed published media.
- `apps/mobile/src/lib`: catalogue/access selectors, validated persistence and the library provider.
- `apps/mobile/tests`: Node unit tests for timelines, access rules, filtering and persisted data.
- `tests/e2e`: browser interaction tests at an Android-sized viewport.

## State and playback

AsyncStorage holds bookmarks and watch positions on the device. Reads are validated, unsupported schema versions are ignored and writes are ordered to avoid an older save overtaking a newer one. No login, cross-device sync or analytics service is connected. The app shows a notice if local reads or writes fail.

Storyboards do not autoplay. The timer pauses when the app goes into the background. Optional narration uses the device voice through `expo-speech`; on Android it stops and restarts the current scene when resuming, because Android TTS has no pause/resume API. Narrated scenes advance after speech finishes, avoiding truncation at the estimated scene duration. Leaving the player stops narration.

All released pilot chapters currently use procedural artwork and captions. These are clearly labelled previews. Adding an approved `videoUrl` to a free, released episode selects the `expo-video` path, including playback restoration and error presentation. No external sample film is bundled or presented as an original.

## Subscription boundary

Membership is an informational, prelaunch screen. There is no checkout, simulated success, local premium toggle, account credential collection or real charge.

Production requires a backend before paid media is shipped. It must validate Google Play purchases on the server, process lifecycle events idempotently, handle renewals/refunds/revocations, expose entitlement status, and issue short-lived playback URLs only after authorisation. Premium scripts, image sets and media URLs must not be bundled in the client. The preview's route guard is a navigation rule, not a substitute for server authorisation.

Image generation, licensed speech synthesis and editorial approval belong in a server-side content workflow. Provider credentials must never enter an `EXPO_PUBLIC_*` variable or the mobile bundle.

## Native release dependencies

The Android package identifier is provisionally `com.irzelindo.microdrama`. Confirm ownership and store identity before production publishing. EAS profiles are provided, but linking an Expo project, signing an APK/AAB, store accounts, Play Billing products and payouts require the owner's configuration. iOS configuration is included for future development, without an App Store release claim.

References: [Expo SDK](https://docs.expo.dev/versions/v58.0.0/), [Expo Router](https://docs.expo.dev/router/introduction/), [Speech](https://docs.expo.dev/versions/v58.0.0/sdk/speech/), [Video](https://docs.expo.dev/versions/v58.0.0/sdk/video/).
