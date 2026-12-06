# Original content workflow

The application targets international English-speaking viewers with original fiction using generated imagery and synthetic voice performances. The starter stories are original project concepts. Titles are provisional; availability has not been checked.

## First series: Tomorrow Has My Voice

An audio editor receives warnings in her own voice from the next day. Each complete warning erases a memory. Mara Reed's missing brother Daniel and her neighbour Owen connect the messages to an abandoned recording facility. The planned season resolves its central mystery.

Twelve episode titles are listed in `apps/mobile/src/data/catalogue.ts`. The first three are now complete audiovisual pilots in `apps/mobile/assets/videos/`. Their original scripts are retained in `content/tomorrow/episode-scripts.json`, outside the mobile playback interface. Later episodes are explicitly in production.

## Production recipe

1. Review the script, timing and narrative continuity in English.
2. Approve references for Mara, her apartment, her watch and the door. Maintain the same face, clothes and setting between shots.
3. Generate approximately eight approved images per episode. Budget for rejected variations. Add readable phone messages, clock numbers and labels during editing rather than depending on image-generated lettering.
4. Generate dialogue using commercially licensed synthetic voices. Use the same voice identity for present and future Mara with different performances; do not imitate an identifiable performer.
5. Assemble restrained movement, dialogue, licensed ambience and effects. Produce captions against the final audio rather than draft scene timings.
6. Review consistency, legibility and audio on a phone. Export the vertical master, captions, cover, rights record and release metadata.
7. Upload through the future administrative workflow. Publish only approved media and retain the relevant provider terms and asset-generation records.

The pilot images were generated from a shared character reference. English narration was generated offline with Piper's `en_US-ljspeech-medium` voice, whose model card identifies a public-domain dataset and training from scratch. The source and model hashes are recorded in the [media credits](../content/tomorrow/MEDIA_CREDITS.md). The soundtrack includes original synthesised ambience and effects. The render script produces captioned H.264/AAC MP4 files; it does not generate voices on the viewer's phone.

## Reproduce the render (Linux or WSL)

Install FFmpeg with libx264/libass and Python 3.12, then:

```bash
python3 -m pip install -r content/requirements.txt
python3 -m piper.download_voices en_US-ljspeech-medium --data-dir .local/voices
python3 content/render_episodes.py --model .local/voices/en_US-ljspeech-medium.onnx --work .local/render-work
npm run verify:media
```

The generated MP4 files and manifest are committed for the pilot. Model weights and temporary rendering files are excluded from Git. Larger catalogues should be transcoded and streamed from managed storage. Provider API keys belong on the production server.
