---
name: greg-video-lab
description: Create, edit and render original videos and Shorts locally. Show visual choices, ask about captions, animate maps, 3D explainers or product films and add optional narration, music and effects.
---

# Greg Video Lab

Work in the folder with `STYLES.html` and `package.json`. Run commands there. Paths under `references/` are beside this file.

## First, let the creator choose

For a new film with any undecided style, caption or sound option, say you are opening the previews and run `npm run choose` with a 270000 ms tool timeout. Works before npm install. Prefill only known choices, e.g. `npm run choose -- --style relief-map --audio effects,music`. Flags include `--captions off|on|srt|both` and `--audio silent`. The person can play every reference. Wait for the returned JSON. Respect explicit choices. Never silently pick a style or assume captions. Keep current settings on edits.

If the browser cannot open or no choice returns, show `assets/styles.jpg` inline and link `STYLES.html` by absolute path. In a terminal give both paths. Ask in chat, using the question tool if available, for missing answers and wait.

1. Which visual style? 01 Relief maps (`relief-map`, GeoGlobeTales direction), 02 3D Shorts (`action-short`, Zack D Films direction), 03 Technical 3D (`technical-3d`), 04 Product ads (`product-motion`), 05 Route stories (`documentary-map`), 06 Globe & flights (`geo-short`).
2. Do you want captions? None (`off`), on screen (`on`), separate SRT (`srt`), or both (`both`). This never hides place names or diagram labels.
3. Which sound layers? Narration (`voice`), effects (`effects`), music (`music`), any combination, or silence. Ask for the topic if missing.

## Write Shorts the way people talk

Start with the thing we can see. Use everyday words, contractions and one thought per breath. Say what moved, why it moved and what happened next. “The big ball hits it from below” beats “They collide, transferring energy.” Show unfamiliar terms in action first. Keep names and numbers accurate. Cut hype, filler, fancy words and repeated points. Read aloud once. Make the voice, captions and labels clear to a first-time viewer. When captions are off, the pictures still need to tell the story.

## Build only the chosen style

- Read just `references/STYLE.md`. Use `references/runtime.md` for helper signatures. Install missing JS packages with `npm ci --ignore-scripts`. Run `npm run lab -- doctor`.
- For a new lowercase slug run `npm run lab -- new STYLE NAME` then `npm run lab -- captions NAME MODE`. Edit `examples/NAME.js`. Leave demos intact. For edits change captions only when requested and render picture again.
- Sketch a hook, visible cause, consequence and payoff in timed beats. Verify facts. Replace geometry or geography, camera and staging to fit this topic. Preserve the reference's visual grammar with original content. Every pose depends only on seconds. Share `timeline.events` with sound.
- For chosen sound read `references/audio.md`. Use `npm run sound -- init NAME --layers voice,effects,music` once with ONLY the chosen layers. Edit the JSON. Speak short lines first and measure with `npm run sound -- voice NAME` before locking timing. Never trim speech to fit. Use restrained event cues. For silence skip all sound commands.
- For captions use measured speech automatically or write fresh `timeline.captions` for hand timing or silent picture. Remove obsolete template phrases. Use empty text to clear.

## Check and deliver

Run `npm run lab -- still NAME 0,2,5 --width 540` with valid times, then `npm run lab -- check NAME --width 540`. Render `npm run lab -- render NAME --width 720` then `npm run lab -- sheet NAME --width 720`. Inspect, fix collisions, check caption readability. Repeat at 1080 for delivery when feasible. For audio run `npm run sound -- build NAME --width 1080 --offline` then `npm run sound -- verify NAME --width 1080` at the actual width. Review the result with sound if possible. Report paths, dimensions, duration, chosen layers, requested SRT and any unverified steps. See `README.md` for errors.
