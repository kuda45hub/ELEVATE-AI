# Audio research and listening notes

## What was available

I could inspect public video listings, descriptions and some chapter markers. I could not reliably hear the five channel references in this environment. The times below are listening suggestions. Chapter starts are marked separately. The sound ideas are decisions for these original films. There are no claims about the references’ actual instruments, volumes, accents or exact cue timing. No audio was sampled from them.

| Reference | Where to listen | What to compare in an original edit |
|---|---|---|
| [Apple · iPhone Duo spot](https://www.youtube.com/watch?v=6DPaNzHxq-w) | Suggested 00:00–00:05 and 00:30–00:35 | Compare the space around the first image and last brand beat. For PULSE, use a low swell, one heavy reveal, two narrow magnetic clicks, then a pause for the name. |
| [Zack D. Films · Ohio’s 1986 Balloon Disaster](https://www.youtube.com/watch?v=_XV6Jz3Xg18) | Suggested 00:00–00:10 | Check how soon a listener could identify the subject. For stacked balls, keep the first line short. Contrast the hollow floor bounce with a much lighter tap. |
| [Branch Education · The 3-Nanometer Air Gap Inside Every Hard Drive](https://www.youtube.com/watch?v=ZZTC_dXcC2o) | Listed topics at 00:32, 00:42 and 02:01 | Compare movement, clearance and component detail. For the switch, change texture with scale and put the click on the exact electrical contact. |
| [Vox · One state fixed gerrymandering. Here’s how.](https://www.youtube.com/watch?v=VRtwUd0jwZA) | Listed topics at 03:04 and 03:41 | Compare an illustrated explanation and a statistic. Keep a quiet route rhythm, separate marker sounds and a pause before the result. |
| [fern · The iPhone Battery Conspiracy](https://www.youtube.com/watch?v=grBaH7LMnEY) | Suggested 00:00–00:15 | Listen for room for a spoken question. In the train Short, reserve the broadest movement for the descent into the map. Drop the wash before the final line. |

## Engineering choices

- Compared [Kokoro](https://github.com/hexgrad/kokoro), the [model card](https://huggingface.co/hexgrad/Kokoro-82M), [voice inventory](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) and [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). ONNX CPU inference keeps the neural backend small and avoids requiring a GPU or a PyTorch environment. Native Kokoro was reviewed from documentation. There was no cross-platform quality or speed contest.
- Reviewed [Piper](https://github.com/OHF-Voice/piper1-gpl) and a [Lessac voice card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/lessac/low/MODEL_CARD). Piper has its own installation and voice-specific terms. [eSpeak NG](https://github.com/espeak-ng/espeak-ng) already supplies a compact local speech path through the pronunciation library. The tested fallback synthesizes PCM without a playback device. It is suitable for rough timing.
- [SciPy signal processing](https://docs.scipy.org/doc/scipy/reference/signal.html) informed filtering and resampling. [FFmpeg filter documentation](https://ffmpeg.org/ffmpeg-filters.html) informed the compressor, limiter with latency compensation, summing and measured loudness passes. We check the encoded AAC again because lossy coding can change peaks.
- [Freesound](https://freesound.org/) hosts sounds with a range of licenses. The [CC0 dedication](https://creativecommons.org/publicdomain/zero/1.0/) is one option for an independently sourced addition. This release uses no Freesound recordings or downloaded music. All one-shots and score parts are synthesized from code.

## Listening to this release

I auditioned locally rendered audio including the switch, PULSE, parcel, two relief stories, globe and ball clips. Early spring and slide effects needed less ringing. A sweep covered a word in the tunnel story, so it now lands later and lower. The ball replay was clearer after reducing the wind and replacing a very short line. The Lesotho voice uses an explicit pronunciation spelling while captions retain the place name. Compare final sound against the isolated stems before republishing with a different voice. No voice clone or source soundtrack is required.
