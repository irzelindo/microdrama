# Delivery roadmap

## Milestone 1: mobile foundation (this change)

English discovery and search, series details, local bookmarks and resume, honest prelaunch membership information, EAS profiles and automated checks.

## Milestone 2: audiovisual pilots (implemented)

Three original episodes now have complete vertical 720p MP4 files with generated images, neural English narration, original ambience/effects and synchronised captions. The app uses native video playback for every released episode. Scripts and render sources are retained in `content/`. Next, review the pilots on physical Android devices, test audience interest and improve voice performances, visual motion and pacing before expanding the catalogue.

## Milestone 3: backend and publishing workflow

FastAPI/PostgreSQL catalogue and account service, administration for versioned media/captions, managed transcoding/delivery, server-controlled release dates and staged access. Add authentication, recovery, account deletion, cross-device progress and observability when the service is ready to handle personal data.

## Milestone 4: subscriptions

Configure the owner's Google Play merchant account and subscription product. Integrate Play Billing and server purchase validation, real-time lifecycle notifications, entitlement reconciliation, restored purchases, cancellation links, refunds and expiry. Test with licence testers before releasing a paid build. The proposed US$4.99 monthly price remains an experiment until confirmed in the store.

## Milestone 5: release

Complete the content catalogue and release calendar. Verify signed Android builds on physical devices, accessibility, slow networks, offline errors, lifecycle/audio handling and storefront disclosures. Complete privacy, support and content rights records. Publish only after these dependencies are met.
