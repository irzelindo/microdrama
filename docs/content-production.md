# Original content workflow

The application targets international English-speaking viewers with original fiction using generated imagery and synthetic voice performances. The starter stories are original project concepts. Titles are provisional; availability has not been checked.

## First series: Tomorrow Has My Voice

An audio editor receives warnings in her own voice from the next day. Each complete warning erases a memory. Mara Reed's missing brother Daniel and her neighbour Owen connect the messages to an abandoned recording facility. The planned season resolves its central mystery.

Twelve chapter titles and the first three playable scripts are in `apps/mobile/src/data/catalogue.ts`. Later chapters are explicitly in production; the app does not advertise them as watchable finished media. The first three scripts can be reviewed with captions or device narration before spending on final production.

## Production recipe

1. Review the script, timing and narrative continuity in English.
2. Approve references for Mara, her apartment, her watch and the door. Maintain the same face, clothes and setting between shots.
3. Generate approximately eight approved images per episode. Budget for rejected variations. Add readable phone messages, clock numbers and labels during editing rather than depending on image-generated lettering.
4. Generate dialogue using commercially licensed synthetic voices. Use the same voice identity for present and future Mara with different performances; do not imitate an identifiable performer.
5. Assemble restrained movement, dialogue, licensed ambience and effects. Produce captions against the final audio rather than draft scene timings.
6. Review consistency, legibility and audio on a phone. Export the vertical master, captions, cover, rights record and release metadata.
7. Upload through the future administrative workflow. Publish only approved media and retain the relevant provider terms and asset-generation records.

Provider API keys belong on the production server. Nothing in the starter app calls a paid image or voice provider. Device TTS is a clearly labelled review aid, not a final studio voice performance.
