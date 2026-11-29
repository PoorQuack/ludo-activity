# Incoming Sound Assets (Taunt Voices)

## Remake (`antigravity/taunt-puck`, 29 Nov 2026)

- `sounds/taunt-bonk.mp3` -> cartoon mallet "BONK!" hit followed by dizzy "Ohhh... oww!" (1.60 s, 19.6 KB, -18.16 LUFS, -1.46 dBTP) -> `taunt-bonk` -> `numpy` hollow mallet synth + Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, +6% pitch, gentle wobble) + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-chicken.mp3` -> rubber chicken squeak followed by "Bawk! Bawk bawk!" (1.41 s, 17.2 KB, -16.47 LUFS, -3.71 dBTP) -> `taunt-chicken` -> `numpy` reedy rubber chicken synth + Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, +8% pitch) + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-clown.mp3` -> double clown horn honk followed by goofy cartoon laugh (1.59 s, 19.3 KB, -16.44 LUFS, -2.32 dBTP) -> `taunt-clown` -> `numpy` dual-reed clown horn synth + Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, +7% pitch) + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-l.mp3` -> smug "L." followed by short 4-note trombone fail (1.68 s, 20.6 KB, -16.44 LUFS, -1.56 dBTP) -> `taunt-l` -> Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, +5% pitch) + `numpy` muted trombone synth + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-cackle.mp3` -> evil cartoon cackle "Mwah ha ha ha!" (1.96 s, 23.9 KB, -17.77 LUFS, -1.17 dBTP) -> `taunt-cackle` -> Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, +6% pitch) + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-fireworks.mp3` -> firework rising whistle & pop/crackle followed by crowd "Oooooh!" (2.32 s, 27.9 KB, -16.45 LUFS, -1.50 dBTP) -> `taunt-fireworks` -> `numpy` firework whoosh/pop/crackle synth + Gemini TTS 3-voice crowd (`gemini-3.8-flash-tts`, `Puck` + `Kore` + `Charon`) + `ffmpeg` (`silenceremove`, `loudnorm`)

## Remake (`antigravity/taunt-bye`, 29 Nov 2026)

- `sounds/taunt-bye.mp3` -> cheeky sing-song "Bye-byeee!" (0.95 s) followed by a quieter descending slide whistle (1.72 s total, 20.9 KB, -16.65 LUFS, -1.11 dBTP) -> `taunt-bye` -> Gemini TTS (`gemini-3.8-flash-tts`, `Puck` voice with `speech_metadata`, gentle +7% pitch) + `numpy` slide whistle synth + `ffmpeg` (`silenceremove`, `loudnorm`)

Wired in by Claude on 29 Nov 2026: moved to client/public/sounds/ (credits in its CREDITS.md).

- `sounds/taunt-bonk.mp3` -> cartoon "BONK!" hit plus short dizzy voice "Ohhh, oww!" (0.88 s, 11.1 KB) -> `taunt-bonk` -> `edge-tts` (`en-US-AnaNeural`, pitch-shifted/wobbled) + `numpy` hollow mallet synth + `ffmpeg` (`silenceremove`, `acompressor`, `loudnorm`)
- `sounds/taunt-bye.mp3` -> cheeky sing-song "Bye... byeee!" with descending slide whistle (0.80 s, 10.1 KB) -> `taunt-bye` -> `edge-tts` (`en-GB-MaisieNeural`, pitch-shifted) + `numpy` slide whistle synth + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-chicken.mp3` -> rubber chicken squeak followed by "Bawk! Bawk bawk!" (1.68 s, 20.6 KB) -> `taunt-chicken` -> `edge-tts` (`en-US-GuyNeural`, pitch-shifted) + `numpy` reedy rubber chicken synth + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-violin.mp3` -> original mock-sad descending minor violin phrase with vibrato and sighing slide (2.25 s, 27.3 KB) -> `taunt-violin` -> `numpy` bowed-string formant synthesis + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-clown.mp3` -> double clown horn honk plus goofy cartoon laugh (1.46 s, 17.8 KB) -> `taunt-clown` -> `edge-tts` (`en-US-EricNeural`, pitch-shifted) + `numpy` dual-reed clown horn synth + `ffmpeg` (`silenceremove`, `acompressor`, `loudnorm`)
- `sounds/taunt-l.mp3` -> smug voice saying "L." followed by a 4-note wah-wah trombone fail (1.66 s, 20.2 KB) -> `taunt-l` -> `edge-tts` (`en-US-JennyNeural`, pitch-shifted) + `numpy` muted trombone synth + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-ggez.mp3` -> shades click & sparkle chime plus smug "G G, E Z!" (1.01 s, 12.6 KB) -> `taunt-ggez` -> `edge-tts` (`en-US-AndrewNeural`, pitch-shifted) + `numpy` click/chime synth + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-skill.mp3` -> heavy rubber stamp slam plus cheeky "Skill... issue!" (0.74 s, 9.5 KB) -> `taunt-skill` -> `edge-tts` (`en-US-AvaNeural`, pitch-shifted) + `numpy` stamp slam synth + `ffmpeg` (`silenceremove`, `acompressor`, `loudnorm`)
- `sounds/taunt-cackle.mp3` -> layered evil cartoon cackle "Mwah ha ha! Ha ha ha ha!" (1.44 s, 17.5 KB) -> `taunt-cackle` -> `edge-tts` (`en-US-AriaNeural` + `en-US-GuyNeural` shadow, pitch-shifted) + `ffmpeg` (`silenceremove`, `loudnorm`)
- `sounds/taunt-fireworks.mp3` -> firework rising whistle, booming pop & crackle, plus layered crowd "Oooooh!" (1.51 s, 18.4 KB) -> `taunt-fireworks` -> `edge-tts` (3-voice layered crowd) + `numpy` firework whoosh/pop/crackle synth + `ffmpeg` (`silenceremove`, `acompressor`, `loudnorm`)

Wired in by Claude on 29 Nov 2026: the remade taunt-bye.mp3 (Gemini TTS, Puck) is in client/public/sounds/.
Wired in by Claude on 29 Nov 2026: the six Puck remakes (bonk, chicken, clown, L, cackle, fireworks) are in client/public/sounds/.
