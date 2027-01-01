"""Local post-production. Export only after checking the encoded file."""
import json
import math
from pathlib import Path
import re
import tempfile
import numpy as np
from scipy import ndimage
from .common import RATE,OUT,frames,write,command,save,bounded,peak,fade,db
from .effects import arrange
from .speech import narrate
from .music import music

def duck(bed,voice,amount=7):
    # 10 ms analysis, look ahead 90 ms, hang 240 ms through syllable gaps.
    step=RATE//100
    level=np.max(np.abs(voice),axis=1)
    blocks=np.pad(level,(0,-len(level)%step)).reshape(-1,step)
    active=np.sqrt(np.mean(blocks**2,axis=1))>.009
    hold=ndimage.maximum_filter1d(active,size=34,origin=7,mode="constant")
    smoothed=ndimage.gaussian_filter1d(hold.astype(float),sigma=5.5,mode="nearest")
    gain=10**(-smoothed*bounded("duckDb",amount,0,18)/20)
    envelope=np.interp(np.arange(len(level)),np.arange(len(gain))*step,gain)
    measured=20*np.log10(np.min(envelope))
    return bed*envelope[:,None],round(float(measured),3)

def mix_effects(effects, voice, cfg):
    """Trim the FX bus after cue summation, then ease it under spoken words."""
    gain=bounded("effectsGainDb",cfg.get("effectsGainDb",0),-60,0)
    amount=bounded("effectsDuckDb",cfg.get("effectsDuckDb",0),0,18)
    if gain:
        effects=effects*db(gain)
    if amount and peak(voice)>0:
        return duck(effects,voice,amount)
    return effects,0

def streams(file):
    return json.loads(command("ffprobe","-v","error","-show_streams","-of","json",file))["streams"]

def fingerprint(file):
    return command("ffmpeg","-v","error","-i",file,"-map","0:v:0","-c:v","copy","-f","hash","-hash","sha256","-").strip()

def meter(file,target=-15,tp=-2):
    result=command("ffmpeg","-hide_banner","-nostats","-i",file,"-map","0:a:0",
                   "-af",f"loudnorm=I={target}:TP={tp}:LRA=9:print_format=json","-f","null","-")
    data=json.loads(result[result.rindex("{"):result.rindex("}")+1])
    if not math.isfinite(float(data["input_i"])):
        raise ValueError("No measurable loudness. Enable an audible layer or use the silent render.")
    return data

def levels(file):
    data=meter(file)
    return {"LUFS":float(data["input_i"]),"dBTP":float(data["input_tp"])}

def verify(video,movie,seconds,target=-15,strict=True):
    meta=streams(movie)
    v=next(s for s in meta if s["codec_type"]=="video")
    a=next(s for s in meta if s["codec_type"]=="audio")
    if (len(meta)!=2 or a["codec_name"]!="aac" or int(a["sample_rate"])!=RATE or
        a["channels"]!=2 or any(frames(float(s["duration"]))!=frames(seconds) for s in (v,a))):
        raise ValueError("Expected matching video and 48 kHz stereo AAC durations.")
    digest=fingerprint(movie)
    if digest!=fingerprint(video):
        raise ValueError("The H.264 stream changed.")
    command("ffmpeg","-v","error","-xerror","-i",movie,"-map","0","-f","null","-")
    info=levels(movie)
    info.update(duration=seconds,samples=frames(seconds),video=digest,frames=int(v["nb_frames"]),
                dimensions=[v["width"],v["height"]],audio="AAC stereo 48000",decoded=True)
    if strict and (info["dBTP"]>-1 or abs(info["LUFS"]-target)>1):
        raise ValueError(f"Out of spec: {info}. Adjust the mix.")
    return info

def master_trim(info,wav,target):
    """Return a gain for a missed target, reserving headroom for AAC peaks."""
    error=target-info["LUFS"]
    highest=max(info["dBTP"],wav["dBTP"])
    if abs(error)<=1 and highest<=-1:
        return 0
    return min(error,-1.55-highest)

def master(inputs,video,movie,folder,seconds,target):
    """Compress dialogue gently, add stems, constrain transients and measure twice."""
    length=frames(seconds)
    trim=f"aresample={RATE},apad=whole_len={length},atrim=end_sample={length}"
    target=bounded("targetLufs",target,-24,-12)
    ff=["ffmpeg","-v","error","-y","-xerror"]
    with tempfile.TemporaryDirectory(dir=folder) as td:
        pre,limited,final,temp=[Path(td)/x for x in ("pre.wav","limited.wav","master.wav","test.mp4")]
        def encode():
            command(*ff,"-i",video,"-i",final,"-map","0:v:0","-map","1:a:0","-c:v","copy",
                    "-c:a","aac","-b:a","256k","-movflags","+faststart",temp)
            return levels(temp),levels(final)
        cmd=ff.copy()
        for file in inputs:
            cmd+=["-i",file]
        graph=("[0:a]highpass=f=77,acompressor=threshold=0.14:ratio=2:attack=12:release=130:makeup=1.15[v];"
               f"[v][1:a][2:a]amix=inputs=3:normalize=0:duration=longest,{trim}[a]")
        command(*cmd,"-filter_complex",graph,"-map","[a]","-c:a","pcm_f32le",pre)
        raw=meter(pre,target)
        # Sparse transients can need much more crest control than continuous dialogue.
        gain=target-float(raw["input_i"])
        for attempt in range(3):
            tp=-2.0-attempt*.55
            limit=f"volume={gain:.4f}dB,alimiter=limit=0.74:attack=5:release=84:level=0:latency=1,{trim}"
            command(*ff,"-i",pre,"-af",limit,"-c:a","pcm_f32le",limited)
            m=meter(limited,target,tp)
            normal=(f"loudnorm=I={target}:TP={tp}:LRA=9:linear=true:"
                    f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
                    f"measured_thresh={m['input_thresh']}:offset={m['target_offset']},{trim}")
            command(*ff,"-i",limited,"-af",normal,"-ar",RATE,"-c:a","pcm_s24le",final)
            info,wav=encode()
            # For sparse speech, loudnorm can switch to dynamic mode and miss
            # the target. Trim the lossless mix once and remeasure the actual AAC.
            correction=master_trim(info,wav,target)
            if abs(correction)>.01:
                corrected=Path(td)/"trimmed.wav"
                command(*ff,"-i",final,"-af",f"volume={correction:.4f}dB","-c:a","pcm_s24le",corrected)
                corrected.replace(final)
                info,wav=encode()
            if max(info["dBTP"],wav["dBTP"])<=-1 and abs(info["LUFS"]-target)<=1:
                result=verify(video,temp,seconds,target)
                result.update(master=wav,target=target,attempts=attempt+1)
                final.replace(folder/"mix.wav")
                temp.replace(movie)
                return result
            gain+=max(.5,target-info["LUFS"])
    raise ValueError(f"Master failed loudness or true peak checks: {info}. Adjust source levels.")

def names(name,width,cut):
    tag=name if width==1080 else f"{name}-{width}"
    return OUT/f"{name}-{width}.mp4",OUT/f"{tag}-{cut}.mp4",OUT/"audio"/name

def build(name,plan,cfg,cut,width=1080,offline=False):
    length=plan["duration"]
    silent,movie,root=names(name,width,cut)
    total=frames(length)
    if not cfg.get("enabled",True):
        print("Audio disabled.",silent)
        return
    nar=cfg.get("narration",{})
    voice=np.zeros((total,2))
    if cut=="narrated":
        if not nar.get("enabled",True):
            raise ValueError("Narration disabled. Use --cut scored or --cut design.")
        voice=narrate(nar,plan,root,offline)
    if not silent.exists():
        raise ValueError(f"Run npm run lab -- render {name} --width {width} first.")
    v=streams(silent)
    if len(v)!=1 or v[0]["codec_name"]!="h264" or frames(float(v[0]["duration"]))!=total:
        raise ValueError("Need a current silent H.264 master matching timeline.duration. Render again.")
    folder=root/((str(width)+"-")*(width!=1080)+cut)
    folder.mkdir(parents=True,exist_ok=True)
    effects,cues=arrange(cfg.get("effects",[]),plan,cfg.get("seed",11))
    effects,fx_reduction=mix_effects(effects,voice,cfg)
    bed=np.zeros_like(voice)
    score=dict(cfg.get("music",{}))
    if cut!="design" and score and score.pop("enabled",True):
        bed=music(duration=length,**score)
        if score.get("loop"):
            fade(bed,.012,.048)
    ducked,reduction=duck(bed,voice,cfg.get("duckDb",7))
    # Preserve the dry score for re-editing. The premix uses the ducked stem.
    for name_,data in [("narration",voice),("music",bed),("ducked",ducked),("effects",effects)]:
        if peak(data)>1e-8:
            write(folder/(name_+".wav"),data)
        else:
            (folder/(name_+".wav")).unlink(missing_ok=True)
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        paths=[Path(tmp)/f"{i}.wav" for i in range(3)]
        for path,y in zip(paths,[voice,ducked,effects]):
            write(path,y,True)
        info=master(paths,silent,movie,folder,length,cfg.get("targetLufs",-15))
    save(folder/"report.json",dict(**info,cues=cues,minMusicGainDb=reduction if peak(bed)>1e-8 else 0,
                                        effectsGainDb=cfg.get("effectsGainDb",0),minEffectsDuckDb=fx_reduction))
    print(f"{movie}   {info['LUFS']} LUFS   {info['dBTP']} dBTP   {length}s   decoded, picture identical")
