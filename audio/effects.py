"""Procedural one-shots. Seconds, semitones, dB, normalized pan and timbre."""
import numpy as np
from scipy import signal
from .common import RATE, bounded, db, frames, pan as stereo, peak, fade, position

# Default duration and the design intent, also used by the catalog generator.
FX = {
    "soft_whoosh": (.83,"Wide, airy reveal"), "hard_whoosh": (.43,"Fast wipe with a sharp front"),
    "cinematic_riser": (1.9,"Octave climb into a reveal"), "reverse_swell": (1.3,"Sucked-in glass tail"),
    "sub_impact": (1.1,"Bass drop with a midrange edge"), "mechanical_click": (.18,"Latch and rebound"),
    "keyboard_click": (.24,"Plastic bottom-out and a short case ring"), "key_up": (.16,"Light top-out"),
    "metal_tick": (.36,"Small resonant part"), "spring_compress": (.87,"Progressive coil friction"),
    "spring_return": (.72,"Damped steel rebound"), "magnetic_snap": (.26,"Pull, contact and seat"),
    "mechanical_slide": (.91,"Moving teeth on a rail"), "hinge": (.66,"Low friction and pivot creak"),
    "case_clack": (.34,"Lid on a hollow shell"), "interface_click": (.09,"Soft button edge"),
    "digital_beep": (.17,"Brief gated signal"), "map_pin": (.42,"Hollow plop with a bell tail"),
    "route_move": (1.85,"Brushed paper and rolling rhythm"), "confirmation": (.85,"Two ascending tones"),
    "transition_sweep": (.73,"Wide filtered pass"), "air": (1.2,"Low pressure wash"),
    "soft_pulse": (1.02,"Round sine bloom"), "electronic_texture": (2.2,"Slowly beating partials"),
    "ambient_drone": (3.1,"Deep evolving air bed"), "silk_sweep": (1.17,"Thin stereo shimmer"),
    "contact_arc": (.16,"Tiny electrical crackle"), "stamp": (.22,"Stamp on paper"),
    "paper_fold": (.41,"Dry crease and rustle"), "parcel_drop": (.47,"Dull carton and floor reflection"),
    "shutter": (.29,"Paired curtains"), "ratchet": (.57,"Accelerating pawl"),
    "sonar": (1.38,"Single ping with delayed returns"), "rubber_bounce": (.55,"Hollow ball rebound"),
    "felt_tap": (.26,"Felt meeting rubber"), "wind_lift": (1.14,"Accelerating updraft"),
    "turbofan_spool": (5.2,"Jet fan accelerating over a low exhaust rumble")
}

def effect(preset, duration=None, intensity=.75, pitch=0, brightness=.5, pan=0,
           volumeDb=-9, seed=1):
    if preset not in FX:
        raise ValueError(f"Unknown preset {preset}. Run npm run sound -- list.")
    length=bounded("duration",FX[preset][0] if duration is None else duration,.025,120)
    bounded("pan",pan,-1,1)
    bounded("brightness",brightness,0,1)
    bounded("intensity",intensity,0,1)
    p=2**(bounded("pitch",pitch,-24,24)/12)
    n=frames(length)
    t=np.arange(n)/RATE
    x=t/length
    r=np.random.default_rng(seed)
    def tone(hz, phase=0):
        freq=np.minimum(19500,np.asarray(hz)*p)
        angle=freq*t if freq.ndim==0 else np.cumsum(freq)/RATE
        return np.sin(2*np.pi*angle+phase)
    def noise(lo,hi):
        # Fixed-seed acoustic exciters, filtered in second-order sections.
        band=np.clip(np.array([lo,hi])*p**.55*(.65+.7*brightness),18,19500)
        y=signal.sosfilt(signal.butter(2,band,"bandpass",fs=RATE,output="sos"),r.standard_normal(n))
        return y/max(np.std(y),1e-6)
    def strike(at, decay, attack=.00032):
        q=np.maximum(t-at*length,0)
        return (1-np.exp(-q/attack))*np.exp(-q/decay)
    def bell(hz):
        return tone(hz)+.38*tone(2.017*hz)+.13*tone(3.81*hz)
    def click(at,hz,body,hard=1):
        return (strike(at,.0037)*noise(1700,8500)*hard*1.32+
                strike(at,body*.81)*(.49*tone(hz)+.29*tone(1.636*hz)+.21*tone(3.37*hz)+.35*noise(hz*.7,hz*1.4))+
                strike(at,.012)*.53*noise(220,1250))
    def swell(center,width):
        return np.exp(-((x-center)/width)**2)
    def window(a=1):
        return np.sin(np.pi*x)**a
    k=preset
    motion=0
    if k=="soft_whoosh":
        y=(noise(110,560)+.21*noise(900,3600)*x)*swell(.43,.23)
        motion=.59*(2*x-1)
    elif k=="hard_whoosh":
        y=(noise(150,1150)+.65*noise(2000,7800)+2*tone(55+210*(1-x)**4))*swell(.4,.15)
        y+=strike(.39,.08)*tone(85)*1.4
        motion=.83*np.tanh(6*(x-.4))
    elif k=="cinematic_riser":
        y=(tone(54*2**(1.28*x))+.22*tone(110*2**(1.28*x))+.72*noise(200,1800)+.71*x*noise(800,5200))*x**1.65
    elif k=="reverse_swell":
        y=(bell(218)+.65*bell(327)+noise(290,2250)*.86)*np.exp(-4.5*(1-x))
    elif k=="sub_impact":
        f=48+113*np.exp(-t/.036)
        y=(tone(f)+.4*tone(2*f)+.15*tone(3*f))*strike(0,length*.26)+.28*noise(110,830)*strike(0,.04)
    elif k=="mechanical_click":
        y=click(0,655,.014)+.62*click(.105,1270,.012)+.22*click(.24,720,.009)
    elif k=="keyboard_click":
        y=.6*click(0,1510,.007)+click(.046,368,.025)+.46*tone(183)*strike(.045,.044)
        y+=.24*noise(550,2700)*strike(.05,.031)
    elif k=="key_up":
        y=click(0,1075,.009,.58)+.51*click(.15,582,.022,.4)+.16*tone(2107)*strike(.12,.042)
    elif k=="metal_tick":
        y=click(0,2085,.024,.6)+(.52*tone(2741)+.18*tone(4981))*strike(0,.077)
    elif k in ("spring_compress","spring_return"):
        u=x if k=="spring_compress" else 1-x
        # Tiny slip events excite a short, inharmonic metal response. No
        # continuous pitch sweep. A return starts under tension and dies away.
        env=np.zeros(n)
        for v in np.linspace(.04,.92,19)+r.uniform(-.023,.023,19):
            env+=r.uniform(.16,.74)*swell(v,r.uniform(.003,.035))
        y=(.78*noise(370,1680)+.34*noise(2100,4190))*env*(.6+.4*u)
        for freq in [733,1268,2183]:
            b,a=signal.iirpeak(freq*p,24,fs=RATE)
            y+=.55*signal.lfilter(b,a,y)
        y+=.13*noise(215,815)*window()
        if k=="spring_return":
            y+=.5*click(0,877,.014,.52)+.12*tone(1783)*strike(.014,.046)
    elif k=="magnetic_snap":
        y=.22*noise(180,840)*swell(.022,.023)+click(.019,455,.026,.85)+.63*click(.081,1276,.009,.54)
        y+=.52*tone(133+62*np.exp(-t/.04))*strike(.019,.04)
    elif k=="mechanical_slide":
        y=(.56*noise(210,870)+.29*noise(1100,3010)+.2*noise(1600,5400))*window(2)
        y*=.49+.51*np.sin(2*np.pi*(4*x+3*x*x))**14
        y+=.74*click(.84,457,.018,.7)+.66*click(.93,523,.013,.7)
    elif k=="hinge":
        y=(tone(161+26*window())+.29*tone(337+52*window())+1.1*noise(180,900))*window(.6)
        y+=.33*noise(1240,3420)*swell(.65,.12)
    elif k=="case_clack":
        y=click(0,280,.044)+.8*click(.032,908,.021,.57)+1.25*tone(118)*strike(.013,.052)
    elif k=="interface_click":
        y=strike(0,.013)*(tone(844-271*x)+noise(1200,3550)*.28)
    elif k=="digital_beep":
        y=tone(997)*(.85+.15*tone(13))+.17*tone(1994)
        fade(y,.009,.032)
    elif k=="map_pin":
        y=tone(613-378*np.exp(-t/.023))*strike(0,.053)+.28*bell(925)*strike(.065,.091)
    elif k=="route_move":
        y=noise(270,1040)*(.31+.24*np.sin(28*t)+.26*np.cos(67*t)**8)
        y+=.14*noise(1330,3610)*(.5+.5*np.sin(9*t))
        y*=window(.55)
        motion=.34*np.sin(2*np.pi*(x-.23))
    elif k=="confirmation":
        y=bell(659.25)*strike(0,.13,.009)+.94*bell(987.77)*strike(.21,.19,.011)
    elif k=="transition_sweep":
        y=(noise(240,1920)+.38*noise(2400,6100)*window()+.4*tone(92+300*window()))*window(2)
        motion=.8*np.cos(np.pi*x)
    elif k=="air":
        y=(noise(62,395)+.093*noise(1400,4200))*window(1.6)
    elif k=="soft_pulse":
        y=(tone(98)+.49*tone(196.6)+.26*tone(295))*strike(0,length*.3,.064)
    elif k=="electronic_texture":
        y=sum(tone(f,i)*(.6+.4*np.cos(2*np.pi*t*(.31+.23*i))) for i,f in enumerate((196,197.1,294,392.1,587.3)))
        y=(y+.2*noise(1700,6200))*window()
        motion=.28*tone(.35)
    elif k=="ambient_drone":
        y=(tone(65.41)+.46*tone(98.1)+.62*tone(130.67)+.26*noise(66,216))*(.76+.24*tone(.45))*window(.7)
    elif k=="silk_sweep":
        y=(noise(2600,6900)*.33+noise(620,1970))*swell(.61,.24)*window()
        motion=.56*np.sin(np.pi*(x-.5))
    elif k=="contact_arc":
        y=noise(2000,9100)*sum(strike(at,.002) for at in [0,.048,.08,.225,.372])+.19*tone(2100)*strike(0,.028)
    elif k=="stamp":
        y=click(0,169,.024,.26)+.72*noise(160,580)*strike(0,.023)+.26*noise(1130,3040)*strike(.3,.018)
    elif k=="paper_fold":
        y=noise(740,4380)*sum(swell(at,r.uniform(.008,.062)) for at in r.uniform(.04,.9,13))*.45
        y+=.58*noise(170,790)*window()
    elif k=="parcel_drop":
        y=1.35*tone(93+53*np.exp(-t/.021))*strike(0,.065)+noise(97,580)*strike(0,.051)
        y+=.41*noise(690,2340)*(strike(.02,.031)+strike(.29,.056))
    elif k=="shutter":
        y=click(0,1135,.017)+.52*click(.22,420,.019)+.8*click(.51,961,.011)+.35*noise(360,1570)*window()
    elif k=="ratchet":
        y=sum(click((j/10)**.69,716+(j%3)*72,.008,.5)*r.uniform(.5,1) for j in range(10))
    elif k=="sonar":
        y=tone(783.99)*sum(strike(i*.207,.15,.012)*.38**i for i in range(4))
    elif k=="rubber_bounce":
        y=(tone(144-25*x)+.49*tone(278)+.26*tone(451))*strike(0,.085)+.67*noise(95,810)*strike(0,.015)
    elif k=="felt_tap":
        y=.67*noise(280,1420)*strike(0,.018)+tone(463+51*np.exp(-t/.03))*strike(0,.029)
    elif k=="turbofan_spool":
        # A rising blade-pass note and two detuned partials over a turbulent
        # low-pressure bed. Integrate frequency to keep the pitch glide smooth.
        u=np.clip((x-.015)/.68,0.,1.)
        rpm=u*u*(3-2*u)
        f=28+32*rpm+.27*tone(1.13)+.12*tone(3.1)
        blade=tone(f*18)+.30*tone(f*18.06)+.2*tone(f*36)
        hub=.34*tone(f*1.5)+.16*tone(f*3)+.12*tone(f*4.06)
        rush=noise(39,164)*.69+noise(170,520)*.26+noise(580,3200)*(.056+.09*rpm)
        env=np.minimum(1.,x*9)*np.minimum(1.,(1.-x)*4)
        y=(rush*(.92+.08*tone(f)) + hub + blade*(.076+.19*brightness))
        y*=env*(.49+.51*rpm)
        motion=.24*(x-.5)
    elif k=="wind_lift":
        y=(noise(210,720)*window()+.44*noise(1020,4160)*swell(.8,.23))*x
    else:
        raise ValueError(k)
    # A soft saturation stage changes transient shape with intensity.
    y=signal.sosfilt(signal.butter(2,2000+brightness*15200,fs=RATE,output="sos"),y)
    y=np.tanh(y/peak(y)*(.85+.7*intensity))
    fade(y,min(.0005,length/20),min(.033,length*.19))
    y=y/peak(y)*db(bounded("volumeDb",volumeDb,-90,0))*intensity
    return stereo(y,pan+(1-abs(pan))*motion)

def arrange(items,plan,seed=11):
    out=np.zeros((frames(plan["duration"]),2))
    log=[]
    for i,item in enumerate(items):
        if not item.get("enabled",True):
            continue
        at=position(item,plan["events"])
        if not 0<=at<len(out):
            raise ValueError(f"Effect starts outside the film: {item}")
        params={k:v for k,v in item.items() if k not in ("event","start","offset","enabled","until")}
        if "until" in item:
            params["duration"]=plan["events"][item["until"]]-at/RATE
        y=effect(**{"seed":seed+i,**params})
        tail=len(out)-at
        if len(y)>tail:
            y=fade(y[:tail],0,.05)
        out[at:at+len(y)]+=y
        log.append(dict(event=item.get("event"),preset=item["preset"],sample=at,start=at/RATE,seconds=len(y)/RATE))
    if peak(out)>.95:
        out*=.95/peak(out)
    return out,log
