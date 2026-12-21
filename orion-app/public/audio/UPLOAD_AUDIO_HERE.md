# Audio asset — Rubu' Ibadat / Kitab Shalat Episode 01

Upload the supplied voice-over file into this folder using this exact filename:

`bab_sholat.mp3`

Expected path:
`orion-app/public/audio/bab_sholat.mp3`

The Remotion composition references this file through:
`staticFile("audio/bab_sholat.mp3")`

Do not rename the file unless the path in `src/narrative/KitabShalatEpisode01.tsx` is updated too.


## Bab 07 — Akal yang Sehat

Upload the original voice-over attachment `teman_baik.mp3` into this folder with this exact filename:

`teman_baik.mp3`

Expected path:
`orion-app/public/audio/teman_baik.mp3`

The ORION V3.3 composition references it through `staticFile("audio/teman_baik.mp3")`. The CI checks the actual audio duration (approximately 49.19 seconds) before rendering. Do not substitute the legacy `vo-akal.mp3` clip; it is only about 20.19 seconds long.
