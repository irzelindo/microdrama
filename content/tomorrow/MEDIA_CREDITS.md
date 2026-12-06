# Pilot media provenance

Prepared on 6 December 2026 for the original series *Tomorrow Has My Voice*.

- **Story and dialogue:** original project writing; the three source scripts are in `episode-scripts.json`.
- **Images:** six fictional scene images generated with the built-in image-generation tool, using an original character reference. Sources are in `images/`; exact prompts are in `image-prompts.json`. These are generated scenes rather than photographs of real actors.
- **Narration:** Piper TTS 1.9.0, model `en_US-ljspeech-medium`, a single US English female synthetic narrator. The model card states that the voice was trained from scratch on LJ Speech and identifies its dataset as public domain. Model SHA-256: `6f52a751e2349abe7a76735eb09dc1875298c77ea2342ffd2fef79ff81b87f22`. Model weights and the synthesis engine are not bundled in the mobile app.
- **Sound design:** original deterministic synthetic rain, low atmospheric tones, knocks and a door click created in `../render_episodes.py`. No commercial music track or sample film is used.
- **Edit and captions:** FFmpeg camera motion, scene cuts, fades and timed captions, encoded as 720 x 1280 H.264 video with AAC audio. Checksums and measured runtimes are in `apps/mobile/src/data/video-manifest.json` at the repository root.

Sources checked on 6 December 2026:

- [Voice model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD)
- [LJ Speech dataset and published licence information](https://keithito.com/LJ-Speech-Dataset/)
- [Piper synthesis engine](https://github.com/OHF-Voice/piper1-gpl)

The pilots use motion over generated still images and one narrator. Character animation, additional performances and a larger content catalogue are production refinements for later releases.
