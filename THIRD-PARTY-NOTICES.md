# Third-party notices and asset provenance

This download contains the project source, generated previews and public-domain geographic derivatives. It excludes installed libraries, downloaded fonts, voice weights, Python wheels and executables. For any added components, check their terms and notices before redistribution.

## Files included here

| Material | Origin and status |
|---|---|
| `assets/world.jpg`, `europe.jpg` and `south.jpg` | Rescaled and cropped from [Natural Earth II 1:10m shaded relief with water](https://naturalearth.s3.amazonaws.com/10m_raster/NE2_HR_LC_SR_W_DR.zip). Natural Earth data are [public domain](https://www.naturalearthdata.com/about/terms-of-use/). |
| `assets/land.js` | Simplified and quantized [Natural Earth 1:50m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson) for the procedural globe. Same public-domain terms. |
| `assets/regions.js` and index | Simplified exterior outlines and identifiers from [Natural Earth 1:10m countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson). Same public-domain terms. Some territories, interiors and boundaries are generalized. |
| Code, diagrams, characters of the PULSE wordmark, 3D objects, icon drawings, schematic town and example scripts | Made for Greg Video Lab. No source video, creator screenshot, ripped character, channel mark or extracted sound is included. The product is fictional. The project is intended for free use and adaptation for videos. |
| Effects, scores, stems, previews and final audio | The sounds and instrumental parts are made by [effects.py](audio/effects.py) and [music.py](audio/music.py). Original scripts were spoken by local Kokoro presets. No sampled music, stock Foley or voice cloning. Generated speech is not presented as CC0 or an endorsement. |

## Speech assets fetched separately

[Hexgrad Kokoro](https://github.com/hexgrad/kokoro) and the [82M model card](https://huggingface.co/hexgrad/Kokoro-82M) declare Apache-2.0. The runtime uses `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the [model-files-v1.1 release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1). The inference software's MIT license is separate. Presets use [official voice IDs](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) af_heart, af_bella, am_puck, bm_george and bf_emma. I found no independent license statement for each voice embedding in the converted archive. No weight or voice bank is redistributed. Check upstream terms before bundling them yourself. File hashes are pinned in [speech.py](audio/speech.py).

## Installed software

[Node.js](https://github.com/nodejs/node/blob/main/LICENSE) and npm run locally. Browser choice is separate from Puppeteer Core. [Chromium](https://chromium.googlesource.com/chromium/src/+/HEAD/LICENSE) has BSD-style and other component terms. Chrome has its own terms. The renderer calls [FFmpeg and ffprobe](https://ffmpeg.org/legal.html) as external programs. FFmpeg licensing depends on configuration. Common libx264-enabled builds are GPL builds. Neither executable nor an encoder library is bundled. Python is installed separately under its [PSF terms](https://docs.python.org/3/license.html). OpenCode and any chosen coding model are separate.

### Python dependencies

Version ranges for NumPy and SciPy allow platform-appropriate wheels. The table lists reference versions. Metadata, wheel notices and the linked sources take precedence. Keep any licenses for included native code such as BLAS when repackaging wheels.

| Package | Version | Declared license or source |
|---|---|---|
| numpy | 2.6.0 | BSD-3-Clause, 0BSD, MIT and CC0-1.0 |
| scipy | 1.18.1 | BSD-3-Clause and bundled component notices |
| onnxruntime | 1.32.0 | MIT, additional third-party notices |
| kokoro-onnx | 0.7.0 | [MIT](https://github.com/thewh1teagle/kokoro-onnx/blob/main/LICENSE) |
| espeakng-loader | 0.2.4 | Loader source [MIT](https://github.com/thewh1teagle/espeakng-loader). Wheel metadata omits a license field. The included [eSpeak NG library](https://github.com/espeak-ng/espeak-ng) has GPL-3.0 and component terms. |
| phonemizer | 3.6.0 | GPL-3.0 |
| dlinfo | 2.0.0 | MIT |
| typing_extensions | 4.16.0 | PSF-2.0 |
| attrs | 26.1.0 | MIT |
| flatbuffers | 26.12.11 | Apache-2.0 |
| packaging | 26.4 | Apache-2.0 OR BSD-2-Clause |
| joblib | 1.6.0 | BSD-3-Clause |
| cloudpickle | 3.1.3 | BSD-3-Clause |
| protobuf | 7.37.1 | BSD-3-Clause |
| pip (installer) | 24.3.1 | MIT with vendor notices |

### When sharing modified packages

Keep copyright, license, attribution and disclaimer texts for permissive code as required. Apache-2.0 distributions should retain applicable notices and mark changes. Preserve applicable NOTICE files. For [SIL OFL fonts](https://openfontlicense.org/open-font-license-official-text/), keep their license and respect reserved names if distributing font files or modifications. Rendered lettering is part of the pictures. For GPL-covered libraries or programs, including any redistributed integrated build, evaluate the [GPL terms](https://www.gnu.org/licenses/gpl-3.0.html) and provide the corresponding source and notices when required. This inventory does not grant new rights in upstream material. Keep original licenses with dependencies, and review any extra materials you add.

### npm inventory

Package-by-package declarations from [the locked install](package-lock.json). DM Sans, Outfit, DM Mono and Instrument Serif are installed through Fontsource. The font data remain in the install. Each row identifies a locked dependency.

| Package | Version | Declared license |
|---|---|---|
| @fontsource-variable/dm-sans | 5.3.1 | OFL-1.1 |
| @fontsource-variable/outfit | 5.3.1 | OFL-1.1 |
| @fontsource/dm-mono | 5.3.1 | OFL-1.1 |
| @fontsource/instrument-serif | 5.3.1 | OFL-1.1 |
| @puppeteer/browsers | 2.11.2 | Apache-2.0 |
| @tootallnate/quickjs-emscripten | 0.23.0 | MIT |
| @types/node | 26.6.12 | MIT |
| @types/yauzl | 2.10.3 | MIT |
| agent-base | 7.1.4 | MIT |
| ansi-regex | 5.0.1 | MIT |
| ansi-styles | 4.3.0 | MIT |
| ast-types | 0.13.4 | MIT |
| b4a | 1.9.1 | Apache-2.0 |
| bare-buffer | 3.7.4 | Apache-2.0 |
| bare-events | 2.10.3 | Apache-2.0 |
| bare-fs | 4.10.0 | Apache-2.0 |
| bare-path | 3.1.3 | Apache-2.0 |
| bare-stream | 2.13.4 | Apache-2.0 |
| bare-url | 2.7.0 | Apache-2.0 |
| basic-ftp | 6.2.8 | MIT |
| buffer-crc32 | 0.2.13 | MIT |
| chromium-bidi | 13.0.1 | Apache-2.0 |
| cliui | 8.0.1 | ISC |
| color-convert | 2.0.1 | MIT |
| color-name | 1.1.4 | MIT |
| data-uri-to-buffer | 6.0.2 | MIT |
| debug | 4.4.3 | MIT |
| degenerator | 5.0.1 | MIT |
| devtools-protocol | 0.0.1551306 | BSD-3-Clause |
| emoji-regex | 8.0.0 | MIT |
| end-of-stream | 1.4.5 | MIT |
| escalade | 3.2.0 | MIT |
| escodegen | 2.1.0 | BSD-2-Clause |
| esprima | 4.0.1 | BSD-2-Clause |
| estraverse | 5.3.0 | BSD-2-Clause |
| esutils | 2.0.3 | BSD-2-Clause |
| events-universal | 1.0.1 | Apache-2.0 |
| extract-zip | 2.0.1 | BSD-2-Clause |
| fast-fifo | 1.3.2 | MIT |
| fd-slicer | 1.1.0 | MIT |
| get-caller-file | 2.0.5 | ISC |
| get-stream | 5.2.0 | MIT |
| get-uri | 6.0.6 | MIT |
| http-proxy-agent | 7.0.2 | MIT |
| https-proxy-agent | 7.0.7 | MIT |
| ip-address | 10.7.8 | MIT |
| is-fullwidth-code-point | 3.0.0 | MIT |
| lru-cache | 7.18.3 | ISC |
| mitt | 3.0.1 | MIT |
| ms | 2.1.3 | MIT |
| netmask | 2.1.3 | MIT |
| once | 1.4.0 | ISC |
| pac-proxy-agent | 7.2.0 | MIT |
| pac-resolver | 7.0.1 | MIT |
| pend | 1.2.0 | MIT |
| progress | 2.0.3 | MIT |
| proxy-agent | 6.5.0 | MIT |
| proxy-from-env | 1.1.0 | MIT |
| pump | 3.0.4 | MIT |
| puppeteer-core | 24.36.1 | Apache-2.0 |
| require-directory | 2.1.1 | MIT |
| semver | 7.8.6 | ISC |
| smart-buffer | 4.2.0 | MIT |
| socks | 2.8.11 | MIT |
| socks-proxy-agent | 8.0.5 | MIT |
| source-map | 0.6.1 | BSD-3-Clause |
| streamx | 2.28.1 | MIT |
| string-width | 4.2.3 | MIT |
| strip-ansi | 6.0.1 | MIT |
| tar-fs | 3.1.5 | MIT |
| tar-stream | 3.3.0 | MIT |
| teex | 1.0.1 | MIT |
| text-decoder | 1.2.7 | Apache-2.0 |
| three | 0.186.1 | MIT |
| tslib | 2.9.1 | 0BSD |
| typed-query-selector | 2.12.4 | MIT |
| undici-types | 8.9.0 | MIT |
| webdriver-bidi-protocol | 0.4.0 | Apache-2.0 |
| wrap-ansi | 7.0.0 | MIT |
| wrappy | 1.0.2 | ISC |
| ws | 8.23.4 | MIT |
| y18n | 5.0.8 | ISC |
| yargs | 17.7.3 | MIT |
| yargs-parser | 21.1.1 | ISC |
| yauzl | 2.10.0 | MIT |
| zod | 3.25.76 | MIT |
