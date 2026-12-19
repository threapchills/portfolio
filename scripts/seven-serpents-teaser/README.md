# Seven Serpents teaser

How `video/seven-serpents/teaser.mp4` was cut (19 December 2026). Run from a
working folder that holds these scripts.

- Sources: the seven gameplay clips and six paintings in Mike's
  `portfolio/SevenSerpents/` folder (not in this repo; the paths at the top of
  `edl.py` and `title.py` point at wherever they are staged).
- `edl.py`: the edit list. Every cut sits on a 0.6 s beat (100 bpm).
- `plates.py` then `build.py`: one file per scene, 1920 x 1080, 30 fps, with
  the grade, letterbox, pushes, shake and the three lines of text.
- `title.py`: the title card over the dragon painting.
- `audio.py`: the game's own audio, cut to the same list (two clips have none).
- `score.js`: the score, rendered with the Kalymba engine
  (`threapchills/Kalimba-VST`, `ui/engine.js`): a drone on D and two falling
  notes, B flat then A. Mike's brief: subtle, under the game audio.
- Join the scenes with ffmpeg's concat demuxer and `-c copy`, mix the score
  about 4 dB under the game audio (lifted where a clip is silent), bring the
  mix to -16 LUFS, then encode `teaser.mp4` (CRF 27) and the 720p
  `teaser-m.mp4` for phones. `poster.webp` is the frame at 19.45 s.
- Fonts: Cormorant Garamond and Space Grotesk, converted to TTF from
  `templates/cv-assets/`.
