# Check your installation

Run these commands in the project folder after following [setup](README.md). The [style gallery](STYLES.html) works before installation. The renderer uses your installed browser and FFmpeg.

| Check | What to expect |
| --- | --- |
| `npm run lab -- doctor` | FFmpeg, ffprobe, browser location and ten examples on a fresh copy |
| `npm test` | Checks of scene timing, geometry, map calculations, captions, templates and skill structure |
| `npm run test:chooser` | Chrome opens every preview in the local chooser and tests returning a choice to the agent |
| `npm run test:audio` | After the base sound setup, checks synthesis, timing, speech gaps and effects levels |
| `npm run sound -- doctor --offline` | Installed sound packages and the status of optional speech files |
| OpenCode | Open this project and ask the agent to load `greg-video-lab` and list its six styles |

## Try an export

This creates a new 12-second scene. Pick a fresh name if you already have a project called `first-test`.

```sh
npm run lab -- new technical-3d first-test
npm run lab -- captions first-test off
npm run lab -- check first-test --width 360
npm run lab -- render first-test --width 360
npm run lab -- verify first-test --width 360
npm run lab -- playback first-test --width 360
```

Open `renders/first-test-360.mp4`. It should show the moving suspension in a vertical frame. The seek check revisits frames out of order. The verifier fully decodes the picture. The browser check plays it muted and reports dropped frames. For an example with sound, use the [audio walkthrough](AUDIO.md).

## Scope

The downloadable examples are compressed previews with local synthetic narration. The ten editable examples and six templates can render at 1080 × 1920. Playback smoothness, render speed and color can vary across devices. Check compatibility on your own operating system. A coding model can change the scene in unexpected ways. Check the pictures, facts and final mix before publishing. The [visual](REFERENCE-NOTES.md) and [audio](AUDIO-REFERENCES.md) notes describe the reference material and limits of the research.
