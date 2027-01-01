"""Small generative arrangements. Build phrases with independent musical layers."""
import numpy as np
from .common import RATE, bounded, db, frames, pan, peak, fade

# tempo, bass notes, intervals above the bass, accents within each bar
STYLES = {
    "minimal_luxury": (96, [(38,[12,19,26,29]),(34,[12,19,26,33]),(41,[12,16,23,31]),(36,[12,19,28,33])],
                       [0,1.75,2.5,3.75]),
    "cinematic_ambient": (68, [(33,[12,19,27,34]),(29,[12,19,28,33]),(36,[12,19,26,28]),(31,[12,19,29,33])],
                          [.25,2.75]),
    "documentary_tension": (90, [(35,[12,19,26,27]),(31,[12,19,23,28]),(38,[12,19,28,33]),(33,[12,19,26,29])],
                             [0,.75,1.5,2.5,3.25]),
    "playful_educational": (104, [(41,[12,19,26,28]),(36,[12,19,24,28]),(38,[12,19,27,34]),(34,[12,19,28,33])],
                            [0,.66,1.5,2.33,3]),
    "futuristic_technology": (112, [(40,[12,19,27,34]),(36,[12,19,28,35]),(31,[12,19,26,33]),(38,[12,19,26,31])],
                               [0,.75,1.75,2,2.75,3.5])
}

def music(style,duration,bpm=None,seed=17,intensity=.58,volumeDb=-16,
          fadeIn=.38,fadeOut=.88,loop=False):
    if style not in STYLES:
        raise ValueError(f"Unknown score {style}. Use {', '.join(STYLES)}")
    speed,changes,accents=STYLES[style]
    beat=60/bounded("bpm",speed if bpm is None else bpm,40,205)
    level=bounded("intensity",intensity,0,1)
    seconds=bounded("duration",duration,.2,600)
    n=frames(seconds)
    out=np.zeros((n,2),dtype=np.float32)
    r=np.random.default_rng(seed)
    ambient=style=="cinematic_ambient"
    light=style=="playful_educational"
    tense=style=="documentary_tension"
    tech=style=="futuristic_technology"
    bars=max(1,round(seconds/(4*beat))) if loop else int(np.ceil(seconds/(4*beat)))
    if loop:
        beat=seconds/(bars*4)  # quantize whole bars and wrap every release
    def place(start,y,pos):
        a=frames(start)
        clip=pan(y,pos)
        while len(clip):
            if loop:
                a%=n
            if a>=n:
                break
            count=min(n-a,len(clip))
            out[a:a+count]+=clip[:count]
            clip=clip[count:]
            a+=count

    def instrument(start,midi,length,gain,pos,kind):
        t=np.arange(frames(length))/RATE
        a=2*np.pi*440*2**((midi-69)/12)*t
        if kind=="pad":
            y=(np.sin(a)+.47*np.sin(a*1.003+.45)+.19*np.sin(a*1.996))
            y*=np.sin(np.pi*t/length)**1.65
        elif kind=="bass":
            y=(np.sin(a)+.23*np.sin(2*a)+.065*np.sin(3*a))*np.exp(-t/(length*.64))
            fade(y,.031,length*.32)
        elif kind=="pluck":
            h=2.985 if light else 2.001
            y=np.sin(a+.48*np.exp(-t/.06)*np.sin(a*h))+.24*np.sin(2.002*a)*np.exp(-t/.17)
            if light:
                y+=.25*np.sin(a*4.07)*np.exp(-t/.06)
            y*=np.exp(-t/(length*.236))
            fade(y,.004 if light else .012,length*.26)
        elif kind=="kick":
            y=np.sin(2*np.pi*(54*t+1.7*(1-np.exp(-t/.023))))*np.exp(-t/.079)
            fade(y,.003,.06)
        else:
            air=r.standard_normal(len(t))
            y=(air-.76*np.roll(air,1))*np.exp(-t/.018)
            fade(y,.004,.024)
        place(start,y*gain,pos)

    rotation=int(r.integers(4))
    for j in range(bars):
        base,voicing=changes[(j+rotation)%4]
        start=j*4*beat
        breadth=.5+.15*np.sin(j*.84)
        for i,note in enumerate(voicing):
            instrument(start+i*.047,base+note,beat*(6.2 if ambient else 5),.18 if not light else .081,
                       (-1)**i*breadth,"pad")
        instrument(start,base,beat*(3.95 if ambient else 2.74),.47,0,"bass")
        if not ambient:
            instrument(start+beat*(2.75 if tech else 2.5),base+(7 if j%3==0 else 12),beat*1.34,.28,0,"bass")
        for i,u in enumerate(accents):
            if i and r.random()>.47+level*.5:
                continue
            step=int(r.choice([0,1,2,3] if not tense else [0,0,1,2]))
            note=base+voicing[step]+(12 if light or i==0 and not tense else 0)
            at=start+beat*u
            v=(.19+level*.24)*r.uniform(.73,1.05)
            where=r.uniform(-.42,.42)
            sustain=beat*(1.08 if light else 3.6 if ambient else 1.88)
            instrument(at,note,sustain,v,where,"pluck")
            if not light and i%2==0:
                instrument(at+.75*beat,note,sustain*.84,v*.21,-where,"pluck")
        if not ambient:
            for u in ([0,2.5] if not tech else [0,1.75,3]):
                instrument(start+beat*u,24,.39,(.38 if light else .77)*level,0,"kick")
            for i in range(4):
                if r.random()<.65+level*.33:
                    instrument(start+(i+(.65 if light else .5))*beat,60,.13,
                               level*r.uniform(.039,.096),(-1)**i*.38,"brush")
    if not loop:
        fade(out,bounded("fadeIn",fadeIn,0,600),bounded("fadeOut",fadeOut,0,600))
    out*=level*db(bounded("volumeDb",volumeDb,-90,0))/peak(out)
    return out
