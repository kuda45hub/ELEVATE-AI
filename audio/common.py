"""Stereo float processing at video-friendly 48 kHz. Final exports use PCM."""
import json
import math
from pathlib import Path
import subprocess

RATE = 48000
OUT = Path("renders")
CACHE = Path(".models")
def frames(seconds):
    return round(seconds * RATE)

def db(n):
    return 10 ** (n / 20)

def bounded(name, x, lo, hi):
    if not isinstance(x,(float,int)) or not lo <= x <= hi:
        raise ValueError(f"{name} must be {lo} to {hi}. Got {x}")
    return x

def save(path, value):
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False)+"\n",encoding="utf8")

def command(*args):
    p = subprocess.run(list(map(str,args)), capture_output=True, encoding="utf8", errors="replace")
    if p.returncode:
        raise ValueError(f"{args[0]} failed\n{p.stderr[-1400:]}")
    return p.stdout + p.stderr

def position(item, events, default=0):
    if "event" in item and "start" in item:
        raise ValueError("Set event OR start, with optional offset.")
    if "event" in item and item["event"] not in events:
        raise ValueError(f"Unknown event {item['event']}. Available: {', '.join(events)}")
    t = events[item["event"]] if "event" in item else item.get("start",default)
    return frames(t+item.get("offset",0))

def write(path, wave, floating=False):
    import numpy as np
    from scipy.io import wavfile
    if not np.all(np.isfinite(wave)) or not len(wave):
        raise ValueError(f"Invalid samples in {path}")
    if not floating and np.max(np.abs(wave))>1.00001:
        raise ValueError(f"Overload in {path}. Lower the track gain.")
    path.parent.mkdir(exist_ok=True, parents=True)
    wavfile.write(path,RATE,wave.astype('float32') if floating else np.rint(wave*32767).astype('<i2'))

def pan(y, pos):
    import numpy as np
    a=(np.clip(pos,-1,1)+1)*math.pi/4
    return np.column_stack((y*np.cos(a),y*np.sin(a)))

def peak(y):
    import numpy as np
    return max(float(np.max(np.abs(y))),1e-9)

def fade(y, a, b):
    import numpy as np
    for piece, sec in [(y,a),(y[::-1],b)]:
        n=min(frames(sec),len(y))
        if n>0:
            curve=np.sin(np.linspace(0,np.pi/2,n))**2
            piece[:n]*=curve if y.ndim==1 else curve[:,None]
    return y
