"""Small command surface for OpenCode. No Python packages needed for init/doctor."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from importlib.util import find_spec
from .common import CACHE, OUT, RATE, command, save, write, frames
from .speech import VOICES, WEIGHTS, narrate, sentence, weights, check

SUGGEST = {
    "exploded_view":"soft_whoosh","press":"spring_compress","switch_pressed":"keyboard_click",
    "release":"spring_return","reassemble":"mechanical_slide","reveal":"soft_whoosh",
    "wipe":"hard_whoosh","case_rise":"reverse_swell","left_snap":"magnetic_snap",
    "right_snap":"magnetic_snap","lid_shut":"case_clack","light":"soft_pulse","origin":"paper_fold",
    "stop":"map_pin","depart":"route_move","arrival":"confirmation","impact":"rubber_bounce",
    "transfer":"felt_tap","launch":"wind_lift","zoom":"transition_sweep","pin":"map_pin",
    "spin":"air","brand":"soft_pulse","drop":"air","cutaway":"silk_sweep","route":"route_move"
}

def suggest(events):
    items=[]
    for name,t in sorted(events.items(),key=lambda x:x[1]):
        key=re.sub(r"_\d+$","",name)
        if key in SUGGEST and (not items or t-events[items[-1]["event"]]>=.32):
            items.append(dict(event=name,preset=SUGGEST[key],volumeDb=-16))
    return items

def setup(args):
    if args.offline:
        raise ValueError("Setup installs packages online. Use doctor --offline to check a prepared installation.")
    if Path(sys.prefix).resolve()!=Path(".venv").resolve():
        raise ValueError("Run npm run sound -- setup to create a project-specific environment.")
    files=["-r","audio/requirements.txt"]
    if args.voice:
        files+=["-r","audio/voices.txt"]
    elif args.fallback:
        files+=["espeakng-loader==0.2.4"]
    subprocess.run([sys.executable,"-m","pip","install","--disable-pip-version-check",*files],check=True)
    if args.voice:
        weights()

def doctor():
    print("Python",sys.version.split()[0], "in project" if Path(sys.prefix).resolve()==Path(".venv").resolve() else "outside .venv")
    missing=[]
    for binary in ("ffmpeg","ffprobe"):
        print(binary,shutil.which(binary) or "missing")
        if not shutil.which(binary):
            missing.append(binary)
    if shutil.which("ffmpeg"):
        filters=command("ffmpeg","-hide_banner","-filters")
        missing.extend(f for f in ("amix","alimiter","loudnorm","acompressor","aresample") if f not in filters)
        if " aac " not in command("ffmpeg","-hide_banner","-encoders"):
            missing.append("aac")
    for mod in ("numpy","scipy","espeakng_loader","kokoro_onnx"):
        ok=find_spec(mod) is not None
        print(mod,"ready" if ok else "missing")
        if not ok and mod in ("numpy","scipy"):
            missing.append(mod)
    for filename,digest in WEIGHTS.items():
        print(filename,"verified" if check(CACHE/filename,digest) else "optional download via setup --voice")
    if missing:
        raise ValueError("Missing "+", ".join(missing)+". Install FFmpeg and run npm run sound -- setup")

def preview(kind,offline):
    from .effects import FX,effect
    from .music import STYLES,music
    import numpy as np
    path=OUT/"previews"/kind
    path.mkdir(parents=True,exist_ok=True)
    clips=[]
    idx={}
    offset=0
    def add(name,y):
        nonlocal offset
        write(path/(name+".wav"),y)
        if y.ndim==1:
            y=np.column_stack([y,y])
        idx[name]={"start":round(offset/RATE,4),"seconds":len(y)/RATE}
        gap=np.zeros((frames(.35),2))
        clips.extend([y,gap])
        offset+=len(y)+len(gap)
    if kind=="effects":
        for k in FX:
            add(k,effect(k,seed=42))
    elif kind=="music":
        for k in STYLES:
            add(k,music(k,12,volumeDb=-3,intensity=.78,loop=True))
    elif kind in ("voices","fallback"):
        phrase="One small movement sets the entire mechanism in motion."
        if kind=="fallback":
            add("espeak",sentence(phrase,{"engine":"espeak"},offline))
        else:
            for style,(v,_) in VOICES.items():
                add(style+"-"+v,sentence(phrase,{"style":style},offline))
    else:
        raise ValueError("Use preview effects, music, voices or fallback")
    write(path.parent/(kind+".wav"),np.concatenate(clips))
    save(path/"index.json",idx)
    print(len(idx),kind,"in",path)

def main():
    p=argparse.ArgumentParser(prog="npm run sound --",description="Local sound for Greg Video Lab")
    p.add_argument("cmd",choices="setup doctor init suggest voice build verify preview list test".split())
    p.add_argument("name",nargs="?")
    p.add_argument("--layers",help="init only, comma separated voice,effects,music")
    p.add_argument("--voice",action="store_true",help="install Kokoro including verified models")
    p.add_argument("--fallback",action="store_true",help="install lightweight eSpeak")
    p.add_argument("--offline",action="store_true",help="never fetch models")
    p.add_argument("--width",type=int,default=1080,choices=(360,540,720,1080))
    p.add_argument("--cut",choices=["narrated","design","scored","all"])
    args=p.parse_args()
    cmd,name=args.cmd,args.name
    if args.layers is not None and cmd!="init":
        raise ValueError("Use --layers only with init. Edit the project JSON for a later change.")
    if cmd=="setup":
        setup(args)
        return doctor()
    if cmd=="doctor":
        return doctor()
    if cmd=="preview":
        return preview(name,args.offline)
    if cmd=="test":
        import unittest
        suite=unittest.defaultTestLoader.discover("audio/tests")
        sys.exit(0 if unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful() else 1)
    if cmd=="list":
        from .effects import FX
        from .music import STYLES
        print("Voices",VOICES,"\nMusic",list(STYLES))
        for preset,(duration,desc) in FX.items():
            print(preset,duration,desc)
        return
    plan=json.loads(os.environ["GREG_TIMELINE"])
    if not re.fullmatch("[a-z0-9-]+",name):
        raise ValueError("Use a film slug")
    path=Path("audio/projects")/(name+".json")
    if cmd=="suggest":
        print(json.dumps(suggest(plan["events"]),indent=2))
        return
    if cmd=="init":
        if path.exists():
            raise ValueError(f"{path} exists. Edit it directly.")
        layers=set((args.layers or "effects").split(","))
        if layers-{"voice","effects","music"}:
            raise ValueError("Use voice,effects,music with no spaces. For silence skip audio setup.")
        save(path,{"narration":{"enabled":"voice" in layers,"style":"educational","segments":[]},
                   "music":{"enabled":"music" in layers,"style":"cinematic_ambient","volumeDb":-18},
                   "effects":suggest(plan["events"]) if "effects" in layers else []})
        print("Created",path)
        return
    if not path.exists():
        raise ValueError(f"Run npm run sound -- init {name} first.")
    cfg=json.loads(path.read_text(encoding="utf8"))
    cfg=cfg.get("audio",cfg)
    if not cfg.get("enabled",True):
        print("Audio disabled. Use the silent video.")
        return
    nar=cfg.get("narration",{})
    if nar and 'captionMode' in plan:
        nar['subtitles']=plan['captionMode'] in ('srt','both')
    spoken=bool(nar) and nar.get("enabled",True)
    if cmd=="voice":
        if not spoken:
            raise ValueError(f"Enable narration and write segments in {path}.")
        narrate(nar,plan,OUT/"audio"/name,args.offline)
        return
    from .mix import build,verify,names
    mode=args.cut or ("narrated" if spoken else "scored" if cfg.get("music",{}).get("enabled",bool(cfg.get("music"))) else "design")
    for cut in (["narrated","design","scored"] if mode=="all" else [mode]):
        if cmd=="verify":
            silent,movie,_=names(name,args.width,cut)
            print(movie,verify(silent,movie,plan["duration"],cfg.get("targetLufs",-15)))
        else:
            build(name,plan,cfg,cut,args.width,args.offline)

if __name__=="__main__":
    start=time.monotonic()
    try:
        main()
    except (ImportError,ModuleNotFoundError) as exc:
        sys.exit(f"{exc}. Run npm run sound -- setup (add --voice for Kokoro, --fallback for eSpeak).")
    except (ValueError,OSError,KeyError,TypeError,subprocess.SubprocessError,RuntimeError) as exc:
        sys.exit(f"Sound error: {exc}. Check AUDIO.md and npm run sound -- doctor.")
    if sys.argv[1] in ("voice","build","preview"):
        print(f"Elapsed {time.monotonic()-start:.2f}s")
