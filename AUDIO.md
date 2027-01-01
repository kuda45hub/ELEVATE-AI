# Local sound for Greg Video Lab

The picture can render in silence. Narration, effects and music are separate choices. Select all, some or none in [the visual chooser](STYLES.html). For quick listening the ten gallery previews include sound. For full-quality files run the commands below.

## Install just what you need

Start in the extracted folder with Node 22.14+, `npm ci --ignore-scripts`, FFmpeg with ffprobe, AAC and libx264, and Python 3.11–3.14 with pip and venv. Use `npm run lab -- doctor` for the browser. Choose **one** initial sound setup.

| What you need | Command |
|---|---|
| Music, effects and mixing | `npm run sound -- setup` |
| The above plus local English Kokoro voices | `npm run sound -- setup --voice` |
| The base plus compact synthetic eSpeak NG | `npm run sound -- setup --fallback` |
| Check tools, filters, packages and model files | `npm run sound -- doctor` |

A setup can be upgraded by rerunning with the extra flag. The wrapper looks for `GREG_PYTHON`, then Python on PATH, and installs inside `.venv`. Use an executable path without arguments. Windows also tries the py launcher. On Linux install python3-venv if needed. On macOS use a native 64-bit Python. Windows and Linux need compatible wheels for your CPU and version. If a wheel is unavailable try 64-bit Python 3.12 or 3.13 in a fresh project folder. No sound card or GPU is needed for audio. For short films a recent CPU, 8 GB or more RAM and several GB of free scratch space are sensible starting points. Rendering needs a WebGL 2 browser for the 3D looks.

Initial installation uses the internet for npm, Python packages and any requested model files. Kokoro uses a 325,505,369-byte ONNX model and 28,214,398-byte voice bank, about 354 MB total before packages. The downloader checks both against the SHA-256 values in [speech.py](audio/speech.py) before replacing files in `.models`. It runs on voice setup or a cache miss requiring Kokoro. `--offline` refuses model downloads. No key, usage credits, remote TTS or model server needed. The coding model you choose for OpenCode is separate. A cached take may play with the model absent. Run doctor to confirm new speech can be generated.

## First film

After the setup above, run `npm run lab -- new relief-map islands`, `npm run lab -- captions islands both` and `npm run sound -- init islands --layers voice,effects,music`. Use this as the entire contents of `audio/projects/islands.json`.

```json
{
  "narration": {
    "style": "educational",
    "segments": [
      {"start": 0.1, "text": "Do these islands share a flag?"},
      {"event": "reveal", "text": "This is Corsica."},
      {"start": 5.5, "text": "Just south of it is Sardinia."},
      {"event": "compare", "text": "One is French. The other is Italian."}
    ]
  },
  "music": {"style":"playful_educational","volumeDb":-20,"seed":19},
  "effects": [
    {"event":"zoom","preset":"air","volumeDb":-19},
    {"event":"pin","preset":"map_pin","volumeDb":-16},
    {"event":"route","preset":"route_move","until":"arrival","volumeDb":-23},
    {"event":"arrival","preset":"map_pin","pitch":3,"volumeDb":-16}
  ]
}
```

```sh
npm run sound -- events islands
npm run sound -- voice islands --offline
npm run lab -- check islands --width 540
npm run lab -- render islands --width 720
npm run lab -- sheet islands --width 720
npm run sound -- build islands --width 720 --offline
npm run sound -- verify islands --width 720 --offline
```

Listen to `renders/audio/islands/narration.wav` before locking the camera. `timing.json` records worded lines, starts, ends and issues. First fix any overlaps and leave a beat for the viewer to look. Then inspect the sheet and play the mixed file. If delivering at 1080, repeat the render, sheet, build and verify at width 1080. Do not put a width on one command and omit it from the others. The picture command defaults to 720, the audio command to 1080.

## Write it for a person

Open with what the viewer can see. Use everyday verbs. “The spring pushes the key back up.” Give each sentence one job. A number is easier to understand when the next image shows what it means. Say the place name twice if “it” could refer to two places. Read the lines aloud in order, remove repeated points, then measure them in the chosen voice. Keep breaths and short gaps. Two words per second leaves space in most Shorts. Start from [these example requests](prompts/audio.md).

| Preset | English voice | Default speed | Typical use |
|---|---|---|---|
| `educational` | af_heart · US woman | 1.02 | Everyday explanations |
| `documentary` | bm_george · UK man | 0.99 | A route or a reveal |
| `commercial` | af_bella · US woman | 0.94 | A few words with room between |
| `energetic` | am_puck · US man | 1.08 | Quick visual questions |
| `technical` | bf_emma · UK woman | 0.98 | Calm step-by-step action |

`narration` accepts `enabled`, `engine` (kokoro or espeak), `style`, `voice`, `speed` (0.75–1.25), `volumeDb`, `pronounce` and `segments`. The default engine is Kokoro. Choose an English voice in the downloaded pack, or use eSpeak with `voice` set to en-us or en-gb. Fallback selection is explicit. It sounds robotic and is useful for timing a rough cut. Set `"pronounce":{"ARC 01":"Ark zero one"}` to change speech while preserving text. Spellings are case-insensitive whole-word replacements. Check names by ear. Segment options can change the voice, engine, pronunciation or pace for one line.

Use short lines of 1–360 characters and `pause` in seconds after a line. The default is 0.12 s, zero on the last line. With no time a line starts after the previous pause. A line can instead set `start` or `event` plus a signed `offset`. These times are absolute on the composition clock. Overlap or overrun stops the build and reports the time required. Fix the script, extend the beat, or increase duration by whole video frames. Never solve an overrun by cutting off speech. Recreate the picture after changing dialogue-driven captions. Voice takes are cached under `.models/takes`. Keep them private. They include audible speech.

## Tie sound to motion

Export `timeline = {duration, events}` from `examples/NAME.js`. Measure times in seconds. Use a positive whole number of 30 fps frames, ideally whole seconds. Import-time code runs in Node too, so create browser-only objects inside the default factory. Use the same event to drive a pose and schedule a sound. `components/cues.js` supplies the switch, PULSE and route timings. A change to one should move both pictures and sound. `npm run sound -- suggest NAME` prints editable suggestions. `init` writes them only for selected effects, leaving existing plans alone. They are based on familiar event names. Add custom ones by hand. A repeated sound is useful when two separate objects land.

Each effect needs a `preset`. Give it `event` or `start` and optionally `offset`, `until` (end event), `duration` (0.025–120 s), `pitch` (−24 to 24 semitones), `intensity` and `brightness` (0–1), `pan` (−1 left to 1 right), `volumeDb` (−90 to 0), `seed` and `enabled`. A missing time starts at zero. `until` overrides duration. The project seed plus item index is used without an explicit seed. Movement effects can start a little before the visual. Align hard hits to contact. Tails beyond picture end fade quickly. Speech is handled separately. See the [37-effect catalog](audio/CATALOG.md).

`music` takes `style`, `bpm` (40–205), `intensity` (0–1), `volumeDb`, `seed`, `fadeIn`, `fadeOut`, `loop` and `enabled`. Duration follows the film, 0.2–600 s. Choose `minimal_luxury`, `cinematic_ambient`, `documentary_tension`, `playful_educational` or `futuristic_technology`. These are original, deliberately small synthesized arrangements. Keep the music behind the voice. A loop nudges BPM to fit whole bars and wraps note releases instead of applying fades. Use `music(style,seconds,loop=True)` from [music.py](audio/music.py) to generate raw loops. The film mixer adds tiny edge fades to a loop used in a finite film.

## Mix, inspect and export

```sh
npm run sound -- list
npm run sound -- preview voices --offline
npm run sound -- preview effects --offline
npm run sound -- preview music --offline
npm run sound -- preview fallback --offline
npm run sound -- build switch --cut all --width 1080 --offline
npm run sound -- verify switch --cut all --width 1080 --offline
```

Use previews for engines you installed. Each writes an audition WAV, individual WAVs and an index of times under `renders/previews`. The last two commands need an existing silent 1080 master and an enabled plan for all three layers.

| Requested cut | Included layers | Result at 1080 |
|---|---|---|
| `narrated` | Voice plus any enabled music and effects | `renders/NAME-narrated.mp4` |
| `design` | Effects only | `renders/NAME-design.mp4` |
| `scored` | Music and any effects, no voice | `renders/NAME-scored.mp4` |
| `all` | Each of those in turn | Three files |
| Silent | Skip the sound commands | `renders/NAME-1080.mp4` |

Skip `--cut` to use the enabled layers. Set `effects` to [] to omit them. `{"enabled":false}` at the top disables audio. Avoid an empty mix. At widths below 1080 the width appears before the cut name. A picture master is required and its length must match. The sound command leaves it untouched. Before delivery repeat `verify` with the same arguments.

In `renders/audio/NAME/CUT/` find `report.json`, a 24-bit `mix.wav`, and active 48 kHz stereo PCM stems for voice, music, ducked music and effects. Smaller previews use `WIDTH-CUT`. Do not add both dry and ducked music together. The sentence WAV and measurements are one level above. For srt or both, `narration.srt` contains whole lines and `renders/NAME-WIDTH.srt` holds the picture phrases. See [caption controls](README.md). Rebuilding a cut replaces its generated outputs.

To keep mechanical effects clear of spoken words, set `effectsGainDb` and `effectsDuckDb` at the top level of a project's JSON. Both default to zero. The first reduces all effects by a fixed amount (−60 to 0 dB). The second lowers them during speech (0 to 18 dB). For example, `"effectsGainDb": -5, "effectsDuckDb": 7` lowers effects by 5 dB in gaps and up to 12 dB under the narrator. The exported effects stem includes both changes. These settings leave other projects unchanged.

Speech level analysis lowers music by up to `duckDb` (default 7 dB, range 0–18). FFmpeg gently high-passes and compresses dialogue, combines stems, limits peaks and runs measured normalization. `targetLufs` defaults to −15, range −24 through −12. The encoder writes 256 kbps stereo AAC and copies H.264. The verifier requires the same video stream hash, matched sample durations, full decode, integrated level within 1 LU of the target and true peak at or below −1 dBTP. Mastering retries with headroom if AAC pushes the peak high. Loudness alone cannot detect a masked word. Listen on headphones and a phone.

## Fixes

- If the tool cannot find Three.js, install npm packages from this folder. Missing Python modules need the applicable setup above. If setup cannot verify a model, retry with internet access or place the two unmodified [release files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1) in `.models`. Run doctor and confirm verified status.
- If the voice was changed, measure and render again. If labels move correctly but phrases are old, remove the example's hand-timed `timeline.captions`. Confirm the mode with `examples/NAME.captions.json`. Rebuild audio after rendering a new picture.
- For a missing event, compare `events NAME` with your JSON. Keep only one of `event` and `start`. Use negative offsets carefully. Reduce loud foreground hits if speech gets lost. Avoid enabling the same cue on multiple nearby events.
- A silent or very sparse mix can fail loudness verification. Use enough audible material, reduce the loudness target or deliver the silent master. Never substitute a failed temporary file for an export.
- To bring in an authorized finished recording see [the single-track workflow](README.md). No imported Foley or sample service is required. Keep the source, author, date and permission for additions. This tool doesn't include voice cloning.
