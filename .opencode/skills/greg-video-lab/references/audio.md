# Local sound in one pass

Run `npm run sound -- doctor`. If needed, install once with `npm run sound -- setup` for music/effects or add `--voice` for local Kokoro. Use `--fallback` for explicitly requested lightweight eSpeak. Use `--offline` after setup. No API. For an authorized finished track see README.

1. Set meaningful seconds in `timeline.events`. Confirm `npm run sound -- events NAME`. Initialize from the gallery's exact nonempty list, e.g. `npm run sound -- init NAME --layers effects,music`. Never reinitialize an existing project. Edit `audio/projects/NAME.json`. Use the enabled flags and an empty effects array to omit layers. Init suggestions are a starting point. For effects alone include at least one audible cue.
2. Voice works well for a causal claim, music for sustained mood, effects for touch and direction. Let pictures carry a revealing action. Keep gaps for the click or impact. Start around two words per second with a shorter final line. Aim for one thought per segment. Choose educational (US woman), documentary (UK man), energetic (US man), commercial (US woman) or technical (UK woman).
3. For a Short with clear US narration, try `energetic` at 1.08. The mix below reduces effects by 5 dB and lowers them by another 7 dB during speech. Keep any voice and level choices the creator already made. This example assumes a `reveal` event.

```json
{
  "effectsGainDb":-5, "effectsDuckDb":7, "duckDb":8,
  "narration":{"style":"energetic","speed":1.08,"segments":[
    {"start":0.18,"text":"Watch the metal tab.","pause":0.3},
    {"event":"reveal","offset":0.2,"text":"It opens the latch."}
  ]},
  "effects":[{"event":"reveal","preset":"mechanical_click","volumeDb":-12}],
  "music":{"style":"cinematic_ambient","volumeDb":-20,"seed":42}
}
```

4. Run `npm run sound -- voice NAME --offline` if spoken. Read `renders/audio/NAME/timing.json`. Shorten lines, move events or extend the shot and rerun if needed. Remove demo caption arrays when relying on measured speech. Use original words for captions, even with `pronounce` overrides.
5. Cut redundant effects. One impact per contact, a quiet movement under the approach, then space. Start at −16 dB and listen. See `audio/CATALOG.md` only for more presets. Run `npm run sound -- suggest NAME` to refresh suggestions without overwriting.
6. Render the picture. Build and verify with matching width. Omitting `--cut` follows enabled layers. A 1080 master yields `renders/NAME-narrated.mp4` with speech, `-scored.mp4` for music without speech, `-design.mp4` for effects alone. Inspect the report in `renders/audio/NAME/CUT/`. Detailed controls in `AUDIO.md`.
