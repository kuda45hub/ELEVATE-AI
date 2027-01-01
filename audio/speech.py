"""Generate and measure before editing picture. No model access for silent projects."""
import ctypes as C
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import os
import re
import subprocess
import shutil
import textwrap
import urllib.request
from .common import RATE, CACHE, bounded, db, frames, pan, peak, position, write, fade, save

VOICES = {
    "educational": ("af_heart",1.02), "documentary": ("bm_george",0.99),
    "commercial": ("af_bella",0.94), "energetic": ("am_puck",1.08),
    "technical": ("bf_emma",0.98)
}
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
WEIGHTS = {
    "kokoro-v1.0.onnx": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}

def check(path, digest):
    if path.exists():
        with path.open("rb") as f:
            return hashlib.file_digest(f,"sha256").hexdigest()==digest
    return False

def weights(offline=False):
    CACHE.mkdir(exist_ok=True)
    for name, digest in WEIGHTS.items():
        dst=CACHE/name
        if check(dst,digest):
            continue
        if offline:
            raise ValueError(f"Missing or corrupt {dst}. Run npm run sound -- setup --voice while online.")
        tmp=dst.with_suffix(f".{os.getpid()}.part")
        print("Fetching and verifying",name,flush=True)
        try:
            if shutil.which("curl"):
                subprocess.run(["curl","-fsSL","--retry","2","--proto","=https",BASE+name,"-o",str(tmp)],check=True)
            else:
                with urllib.request.urlopen(BASE+name,timeout=120) as src,tmp.open("wb") as dest:
                    shutil.copyfileobj(src,dest)
            if not check(tmp,digest):
                raise ValueError("Model integrity check failed for "+name)
            tmp.replace(dst)
        finally:
            tmp.unlink(missing_ok=True)

@lru_cache(maxsize=1)
def kokoro(offline):
    from kokoro_onnx import Kokoro
    import onnxruntime as ort
    ort.disable_telemetry_events()
    weights(offline)
    opts=ort.SessionOptions()
    opts.intra_op_num_threads=min(os.cpu_count() or 2,5)
    sess=ort.InferenceSession(str(CACHE/next(iter(WEIGHTS))),sess_options=opts,providers=["CPUExecutionProvider"])
    return Kokoro.from_session(sess,str(CACHE/"voices-v1.0.bin"))

@lru_cache(maxsize=1)
def espeak():
    """Tiny synchronous fallback. No sound device, files, network or neural weights."""
    import espeakng_loader as loader
    lib=loader.load_library()
    if not lib:
        raise ValueError("eSpeak NG library missing. Run setup --fallback")
    rate=lib.espeak_Initialize(2,0,os.fsencode(Path(loader.get_data_path()).parent),0)
    if rate<=0:
        raise ValueError("eSpeak NG initialization failed.")
    return lib,rate

def robotic(text,voice,speed):
    import numpy as np
    lib,rate=espeak()
    parts=[]
    @C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
    def collect(buf,n,_):
        if buf and n>0:
            parts.append(C.string_at(buf,n*2))
        return 0
    lib.espeak_SetSynthCallback(collect)
    if lib.espeak_SetVoiceByName(voice.encode())!=0:
        raise ValueError("Unknown eSpeak voice. Try en-us or en-gb.")
    lib.espeak_SetParameter(1,round(165*speed),0)
    line=text.encode("utf8")
    if lib.espeak_Synth(line,C.c_size_t(len(line)+1),0,1,0,1, None,None):
        raise ValueError("eSpeak synthesis failed.")
    return np.frombuffer(b"".join(parts),dtype="<i2").astype(float)/32768,rate

def sentence(text, config, offline=False):
    import numpy as np
    from scipy import signal
    from scipy.io import wavfile
    style=config.get("style","educational")
    voice,speed=VOICES[style]
    engine=config.get("engine","kokoro")
    if engine not in ("kokoro","espeak"):
        raise ValueError("Engine must be kokoro or espeak")
    voice=config.get("voice",voice if engine=="kokoro" else ("en-us" if voice[0]=="a" else "en-gb"))
    speed=bounded("speed",config.get("speed",speed),.75,1.25)
    for old,new in config.get("pronounce",{}).items():
        text=re.sub(r"(?<!\w)"+re.escape(old)+r"(?!\w)",lambda _:new,text,flags=re.I)
    if not 0<len(text.strip())<=360:
        raise ValueError("Use one sentence of 1–360 characters per segment.")
    key=hashlib.sha256(json.dumps([2,text,engine,voice,speed]).encode()).hexdigest()
    path=CACHE/"takes"/(key+".wav")
    if path.exists():
        return wavfile.read(path)[1].astype(float)
    if engine=="kokoro":
        model=kokoro(offline)
        if voice not in model.get_voices() or voice[:2] not in ("af","am","bf","bm"):
            raise ValueError("Use a supported English voice. See AUDIO.md.")
        y,rate=model.create(text,voice=voice,speed=speed,lang="en-us" if voice[0]=="a" else "en-gb",trim=False)
    else:
        y,rate=robotic(text,voice,speed)
    # Trim ONLY external silence, retaining breaths and consonants.
    hot=np.flatnonzero(np.abs(y)>.002)
    if not len(hot):
        raise ValueError("No speech generated. Check words and pronunciation.")
    y=y[max(0,hot[0]-round(.045*rate)):hot[-1]+round(.085*rate)]
    y=signal.resample_poly(y,RATE,rate)
    y=signal.sosfilt(signal.butter(2,68,"highpass",fs=RATE,output="sos"),y)
    fade(y,.004,.009)
    y*=min(.81/peak(y),.127/max(np.sqrt(np.mean(y*y)),1e-8))
    write(path,y,True)
    return y.astype("float32").astype(float)

def stamp(n):
    s,ms=divmod(round(n*1000/RATE),1000)
    return f"{s//3600:02d}:{s//60%60:02d}:{s%60:02d},{ms:03d}"

def narrate(cfg, plan, folder, offline=False):
    import numpy as np
    total=frames(plan["duration"])
    rows,clips,captions,issues=[],[],[],[]
    if not cfg.get("segments"):
        raise ValueError("Add narration.segments or choose --cut design.")
    cursor=0
    for i,item in enumerate(cfg["segments"],1):
        t=position(item,plan["events"],cursor/RATE)
        if t<cursor or t<0:
            issues.append(f"Line {i} starts at {t/RATE:.3f}s. Earliest free time {cursor/RATE:.3f}s.")
        y=sentence(item["text"],{**cfg,**item},offline)
        end=t+len(y)
        pause=bounded("pause",item.get("pause",0 if i==len(cfg["segments"]) else .12),0,120)
        cursor=end+frames(pause)
        print(f"{i}  {t/RATE:.3f}–{end/RATE:.3f}s  {item['text']}")
        rows.append(dict(start=t/RATE,end=end/RATE,seconds=len(y)/RATE,text=item["text"]))
        clips.append((t,y))
        captions.append(f"{i}\n{stamp(t)} --> {stamp(end)}\n"+textwrap.fill(item["text"],width=35)+"\n")
    if cursor>total:
        issues.append(f"Needs at least {cursor/RATE:.3f}s including final pause. Picture is {total/RATE:g}s.")
    save(folder/"timing.json",{"lines":rows,"issues":issues})
    if issues:
        raise ValueError(" ".join(issues)+" Shorten the script or extend the film. Nothing was cut.")
    voice=np.zeros((total,2))
    for t,y in clips:
        voice[t:t+len(y)]=pan(y,0)*db(cfg.get("volumeDb",0))
    write(folder/"narration.wav",voice)
    srt=folder/"narration.srt"
    if cfg.get("subtitles",True):
        srt.write_text("\n".join(captions),encoding="utf8")
    else:
        srt.unlink(missing_ok=True)
    return voice
