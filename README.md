# Greg Video Lab V2

Make vertical videos from an idea, a working scene and a few local tools. Preview six looks, choose captions, then pick any mix of narration, sound effects and original music. Everything from picture to final audio can run on your computer.

[**Start here**](START-HERE.txt) · [Open the visual chooser](STYLES.html) · [Sound setup](AUDIO.md) · [OpenCode skill](.opencode/skills/greg-video-lab/SKILL.md) · [Checks and limitations](VALIDATION.md)

![All six video styles and caption choices](assets/styles.jpg)

The project is free to use and adapt for your own videos. Rendering uses local software. It needs no model account, video API, stock service or cloud renderer. A coding assistant such as DeepSeek Flash is optional. Model access and any associated costs depend on the provider you choose.

## Start here

1. Extract the ZIP and open **the entire `greg-video-lab` folder**. Keep the hidden `.opencode` directory. This download includes the skill, tools, six starter templates, ten editable examples and their playable previews. It generates high-resolution videos and separate audio tracks locally.
2. Install [Node.js](https://nodejs.org/) 22.14 or newer with npm, a local Chrome or Chromium browser with WebGL 2, and [FFmpeg](https://ffmpeg.org/download.html) with ffprobe and the libx264 encoder. The browser must be an installed executable. Chromium is an open-source option. H.264 playback support varies by browser build.
3. Open a terminal in the folder containing `package.json`. Run the commands below. The first command fetches pinned npm packages, including local font files. Keep `node_modules` in place for offline use.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run lab -- doctor
npm test
npm run lab -- preview switch --width 540
```

For sound, install Python 3.11–3.14 with venv and follow [the audio walkthrough](AUDIO.md). A first-time voice setup fetches about 354 MB of verified weights, plus packages. No weights are needed for sound effects or music. No setup is needed to open `STYLES.html` in a recent browser with H.264 support.

Open the local address printed by the preview command. Choose a composition, press Play or drag the frame slider. Refresh after editing. Stop the preview server with Ctrl+C. Rendering uses its own temporary server on 127.0.0.1 and a separate headless browser profile.

On macOS with Homebrew, `brew install node ffmpeg` provides the command-line tools. On Windows, install Node and a full FFmpeg build, add the FFmpeg bin directory to PATH, and restart your terminal. On Linux, install the distribution’s FFmpeg and Chromium packages and check that your Node version is recent enough. See the browser path examples below.

## Use with OpenCode

Open this project in [OpenCode](https://opencode.ai/) and select your configured coding model. The [project skill](.opencode/skills/greg-video-lab/SKILL.md) lives at the project path described in the [OpenCode skills guide](https://opencode.ai/docs/skills/). Give OpenCode a moment to load the project. In a new chat, ask it to load the `greg-video-lab` skill and list the six styles.

Try this in OpenCode with your chosen model, including DeepSeek Flash.

> Use Greg Video Lab to make a Short about why two islands so close together belong to different countries. Show me the looks first, ask me about captions and sound, and explain it in plain English.

Use the **Next** button in the Relief maps, 3D Shorts and Technical 3D previews to see the other examples. The project instruction in `AGENTS.md` directs the model to the small skill. It should launch `npm run choose` when choices are missing. Click a picture to play a clip with sound, choose the style, then answer **Do you want captions?** Choose **No captions**, **On screen**, **SRT file** or **Both**. Turn individual sound layers on or off. Click **Use in OpenCode** to return your selection. The script prints a single JSON choice and closes the local connection. The agent uses that choice to start the film. A selection alone never starts a render. Existing edits retain their choices.

If the browser cannot open, open [STYLES.html](STYLES.html) directly, click **Copy selection**, then paste the choice alongside your brief. You can also open [the contact sheet](assets/styles.jpg) and reply in chat, for example “01, both, voice and effects.” The gallery uses local files only. Its command times out after four minutes without a choice. Launch again or use the static file. Model behavior varies. The gallery and all production commands work without any AI service.

## Pick a style

| Style and guide | Full-length previews with sound | Starter for a new topic | Prompt |
|---|---|---|---|
| 01 [Relief maps](styles/relief-map/GUIDE.md) | [Train under the sea](assets/showcase/channel.mp4) · [Lesotho](assets/showcase/kingdom.mp4) · [Greenland and Africa](assets/showcase/greenland.mp4) | Corsica and Sardinia | [Map prompts](prompts/relief-map.md) |
| 02 [3D Shorts](styles/action-short/GUIDE.md) | [Two balls](assets/showcase/bounce.mp4) · [Bicycle](assets/showcase/freehub.mp4) | Domino chain | [Action prompts](prompts/action-short.md) |
| 03 [Technical 3D](styles/technical-3d/GUIDE.md) | [Keyboard switch](assets/showcase/switch.mp4) · [Jet engine](assets/showcase/turbofan.mp4) | Coil suspension | [Mechanisms](prompts/technical-3d.md) |
| 04 [Product ads](styles/product-motion/GUIDE.md) | [PULSE earbuds](assets/showcase/pulse.mp4) | Portable speaker | [Products](prompts/product-motion.md) |
| 05 [Route stories](styles/documentary-map/GUIDE.md) | [Parcel delivery](assets/showcase/parcel.mp4) | Sailing route | [Illustrated maps](prompts/documentary-map.md) |
| 06 [Globe and flights](styles/geo-short/GUIDE.md) | [San Francisco to Tokyo](assets/showcase/pacific.mp4) | Cape Town to Perth | [Globe prompts](prompts/geo-short.md) |

The editable examples live in `examples/`, with matching sound plans in `audio/projects/`. The gallery shows each finished film with its own caption settings. Your selection applies to your new film. The bicycle and jet engine examples use the `energetic` voice at 1.08. The engine mix also lowers effects under speech. See [its settings](audio/projects/turbofan.json) and [the mixing guide](AUDIO.md).

## Make one manually

Create a new file under `examples/`. Keep the demo names for the originals. The first command below makes a working 12-second island story. Edit the other files for alternative starters. Pick a different unique name for each new film.

```sh
npm run lab -- new relief-map islands
npm run lab -- captions islands both
npm run sound -- setup --voice
npm run sound -- init islands --layers voice,effects,music
```

Use [this ready-to-run script and score](AUDIO.md) in `audio/projects/islands.json`. Adjust `examples/islands.js` if you want to change the locations, timing or story. The other style IDs are `action-short`, `technical-3d`, `product-motion`, `documentary-map` and `geo-short`. The generated JS imports the reusable components. The per-style guide, storyboard, reference JPGs and scene code live under `styles/`.

```sh
npm run sound -- voice islands --offline
npm run lab -- check islands --width 540
npm run lab -- render islands --width 720
npm run lab -- sheet islands --width 720
npm run sound -- build islands --width 720 --offline
npm run sound -- verify islands --width 720 --offline
```

Inspect `renders/islands-720-sheet.jpg` and play `renders/islands-720-narrated.mp4`. Adjust the wording or camera as needed. Repeat the last four commands with `--width 1080`. At full resolution the finished file is `renders/islands-narrated.mp4`. For a silent film skip the sound commands and use `off` for captions or supply your own phrases.

## Change captions without changing the scene

Run `npm run lab -- captions NAME off`, replacing `off` with `on`, `srt` or `both` when wanted. Render the picture again and rebuild any sound cut. This creates `examples/NAME.captions.json` overriding the example setting. Choose `off` for a clean picture with all map pins, model labels and brand titles intact. On-screen text is baked into the new picture. `srt` produces a separate `renders/NAME-WIDTH.srt` to upload. `both` includes both. Avoid enabling a second copy in the player if the text is already visible.

For voice, run `sound -- voice` first. The automatic captioner estimates phrase times inside measured lines. For silent videos or tighter sync, add this to the JS after defining the timeline.

```js
timeline.captions = [[0.1, 'Watch the latch.'], [1.6, ''], [2.3, 'It clicks shut.', true], [3.6, '']]
timeline.captionLook = { y: 1480, size: 65, accent: '#ffdf49' }
```

Each row starts at a time in seconds. Empty text clears the line. The last flag highlights a key phrase in the bold style. Use `{style:'map',y:1382,size:49}` for the smaller white map captions. Manual phrases take priority. Remove them after changing the dialogue to use measured speech again. The renderer retires unchanged generated SRTs when switching a width off. It preserves edited sidecars and their text. Move them before exporting another SRT at that path. A small `.srt.sha256` file tracks ownership.

## Render and review

```sh
npm run lab -- still switch 0,4,6.9,9.2,13.8 --width 540
npm run lab -- check switch --width 540
npm run lab -- render switch --width 720
npm run lab -- sheet switch --width 720
npm run lab -- render switch --width 1080
npm run lab -- verify switch --width 1080
npm run lab -- playback switch --width 1080
```

All outputs go to `renders/`. Use widths 360, 540, 720 or 1080. Height follows the 9∶16 aspect ratio. The default is 720 × 1280. The 1080 picture master is 1080 × 1920 at 30 fps, H.264, yuv420p, with no audio track.

- `still` saves PNGs at the nearest frame. Time values are seconds separated by commas. The end time itself is excluded.
- `check` compares pixels at six times after jumping backwards and forwards. It also checks that the samples show change. A different graphics driver can produce slightly different pixels.
- `render` streams lossless frames to FFmpeg, checks the expected frame count and metadata, and decodes the whole file before replacing a previous MP4 of that name and width. Keep a copy before overwriting a finished edit.
- `sheet` makes a 12-frame JPG from the actual MP4. Inspect labels, contact points, masks, silhouette and arrival timing. Use `still` for extra close looks between sheet samples.
- `verify` rechecks a silent master. `playback` separately plays the MP4 muted in a temporary browser and reports whether it reached the end and how many frames the player dropped. For a finished mix, append e.g. `--cut narrated`.
- `npm run lab -- help` lists commands. To regenerate the reference JPGs from the seven original 1080 masters, run `node tools/frames.mjs`.

## Add your own recording

Put audio you created or have permission to use in `assets/`. Adjust the shot timings to match it before rendering. To mux one local recording or a finished audio mix starting at zero, run this after the matching video exists.

```sh
npm run lab -- audio pulse "assets/narration.wav" --width 1080
```

This writes `renders/pulse-1080-audio.mp4` with AAC audio. It preserves the silent master and copies the video stream. Short audio receives silence at the end. A recording longer than the picture is rejected. Extend the picture or edit your recording. The live preview shows the silent scene.

## How the parts fit

`index.html` and `tools/view.js` provide one player and one rendering surface. A scene factory creates assets once and returns a duration and a draw function. On export, frame `i` is evaluated at `i / 30`, independent of playback speed. Three.js supplies the studio, physically based materials, shadows and perspective. The map uses the browser’s SVG path measurement and Canvas 2D. Puppeteer Core controls your browser. FFmpeg encodes locally.

Read the [small API reference](.opencode/skills/greg-video-lab/references/runtime.md) before writing a new scene. The [reference notes](REFERENCE-NOTES.md) explain the design research. The [test guide](VALIDATION.md) explains how to check your installation.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Skill missing | Open the extracted folder that contains `package.json`. Confirm `.opencode/skills/greg-video-lab/SKILL.md` exists. Reopen the whole project and wait for it to load. If the skill tool is disabled, ask OpenCode to read the skill file directly. Copying only SKILL.md leaves the renderer and examples behind. |
| Browser missing | Set `CHROME_PATH` to the browser executable before running the commands. Example settings are below. |
| WebGL 2 unavailable | Try `npm run lab -- still switch 4 --width 360 --cpu`. The software path uses Chromium’s SwiftShader for the temporary renderer and can take much longer. The paper route style uses Canvas 2D. Relief and globe views require WebGL 2. |
| Browser cannot play H.264 | Use `verify` to test the file with FFmpeg and open it with a local H.264 player. For the browser playback check use a browser build with H.264 support. |
| Missing modules, wrong fonts or blank preview | Use the pinned install command in the project root. Use the server address for the composition player. The style chooser also opens directly. The bundled font dependencies use Latin subsets. Add a local font with the needed characters when changing languages. |
| FFmpeg or encoder missing | Run `ffmpeg -version`, `ffprobe -version` and `npm run lab -- doctor` in the same terminal. Install a build that includes libx264. |
| Slow or uneven live preview | Reduce preview width to 360. The export renders every frame offline. Check the MP4 before changing the timing. |
| Preview port occupied | Append `--port 4201` to the preview command. The renderer picks an available port independently. |
| Leg misses a stop | Match its SVG start and end coordinates to the adjacent stops, then check its timing and the last arrival against duration. |
| Seek test fails | Remove cumulative rotation, frame counters, timers and unseeded randomness. Set every position, opacity and visibility from the requested time. Compare the saved first and seek PNGs. A one-level channel difference may be a rasterization issue. Rerun with the software option to help distinguish it from a state error. |
| Interrupted render | Check available storage and correct the reported error. Rerun the same command. Only a verified file replaces the previous master. |

Example browser location on macOS, in a shell.

```sh
export CHROME_PATH="/Applications/Chromium.app/Contents/MacOS/Chromium"
```

Example on Windows, in PowerShell.

```powershell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

## What is included

The example scripts, models, fictional PULSE identity, set dressing, icons, illustrated town, procedural effects and synthesized soundtracks were created for this project. The switch and ball models simplify real mechanics. The tunnel route is schematic. The relief and globe films use [public-domain Natural Earth data](https://www.naturalearthdata.com/about/terms-of-use/). The toolkit contains no third-party channel footage, stock sounds, user screenshots, login information or voice weights.

The ten included previews are 360 × 640. Render a project to generate its full-resolution MP4 and optional audio tracks. See the [third-party notices](THIRD-PARTY-NOTICES.md), [audio research](AUDIO-REFERENCES.md) and [sample briefs](prompts/audio.md).
