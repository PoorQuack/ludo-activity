# Audio credits

## Music

| File | Title | Author | Source | License |
|------|-------|--------|--------|---------|
| music-lofi-2.mp3 | lofi hip hop | omfgdude | https://opengameart.org/content/lofi-hip-hop | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| music-jazz.mp3 | Wallpaper | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Wallpaper.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-energetic.mp3 | Faster Does It | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Faster%20Does%20It.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-lofi-chill.mp3 | Chill Lofi | omfgdude | https://opengameart.org/content/chill-lofi-inspired | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| music-lofi-again.mp3 | Lofi again | omfgdude | https://opengameart.org/content/lofi-again | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| music-lofi-quickie.mp3 | Quickie Trix | iamoneabe | https://opengameart.org/content/quickie-trix | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| music-jazz-lobby.mp3 | Lobby Time | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Lobby%20Time.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-jazz-bossa.mp3 | Bossa Antigua | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Bossa%20Antigua.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-jazz-hepcats.mp3 | Hep Cats | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Hep%20Cats.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-energetic-monkeys.mp3 | Monkeys Spinning Monkeys | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-energetic-polka.mp3 | Pixel Peeker Polka - faster | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Pixel%20Peeker%20Polka%20-%20faster.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| music-energetic-amok.mp3 | Run Amok | Kevin MacLeod | https://incompetech.com/music/royalty-free/mp3-royaltyfree/Run%20Amok.mp3 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

CC-BY attribution line (also shown in game, "How to play" → Music & sounds):
"Wallpaper", "Faster Does It", "Lobby Time", "Bossa Antigua", "Hep Cats", "Monkeys Spinning Monkeys",
"Pixel Peeker Polka - faster" and "Run Amok" — Kevin MacLeod (incompetech.com), CC-BY 4.0.

Each genre (sounds.json) plays its songs one after another; ⏮ ⏭ skip songs within the genre.

Note: the file names are historical — music-energetic.mp3 ("Faster Does It") is the slow jazz track and music-jazz.mp3 ("Wallpaper") the energetic one; sounds.json maps each to the right button. Files keep their names because browsers cache them for a week.

## Sound effects

- `revenge.mp3`, `double.mp3`, `rampage.mp3`, `unstoppable.mp3`: Original arcade finisher announcer voice effects synthesized via Gemini TTS (Algenib voice) with arena stereo delay and sub-bass harmonics. Original and uncopyrighted.
- `taunt-violin.mp3`: Acoustic solo sad violin performance of the classic "Hearts and Flowers" melancholy motif (Alphons Czibulka, 1893, Public Domain), sampled from FluidR3_GM (Public Domain / CC0).

Files were converted to MP3 (128 kbps stereo, loudness-normalised to about -20 LUFS).
No changes were made to the underlying works beyond format conversion, trimming and
loudness adjustment.

## Taunt sound effects

Made for this game (Antigravity, Nov 2026). The voices are Gemini text-to-speech, Puck voice, so
every voiced taunt is the same character; the sound effects are synthesised in code (numpy);
trimmed and loudness-normalised with ffmpeg (mono MP3, 44.1 kHz, about -16 LUFS).
- `taunt-bonk.mp3`: mallet "BONK!", then "Ohhh... oww!"
- `taunt-bye.mp3`: sing-song "Bye-byeee!", then a quieter slide whistle
- `taunt-chicken.mp3`: rubber chicken squeak, then "Bawk! Bawk bawk!"
- `taunt-clown.mp3`: clown horn honks, then a goofy laugh
- `taunt-l.mp3`: a smug "L.", then a trombone fail
- `taunt-cackle.mp3`: evil cartoon cackle "Mwah ha ha ha!"
- `taunt-fireworks.mp3`: firework whistle and pop, then a crowd "Oooooh!"
- `taunt-ggez-v2.mp3`: slide whoosh, sunglasses click, sparkle chord and a smug "GG... EZ!"
- `taunt-skill-v2.mp3`: stamp slam and a high-pitched "Skill issue!"
- `taunt-violin.mp3`: an original mock-sad violin phrase (synthesised, no voice)
