"""DSP and editing tests. No voice weights or network are needed."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import numpy as np
from audio.effects import FX,effect,arrange
from audio.music import STYLES,music
from audio.mix import duck, mix_effects, master_trim
from audio.common import frames, RATE, position, peak
from audio.speech import weights,narrate
from audio.cli import suggest

class LocalAudio(unittest.TestCase):
    def test_every_preset(self):
        unique=set()
        for name,(length,_) in FX.items():
            with self.subTest(preset=name):
                y=effect(name,seed=123)
                self.assertEqual(y.shape,(frames(length),2))
                self.assertTrue(np.isfinite(y).all())
                self.assertTrue(.03<peak(y)<.8)
                self.assertTrue(np.array_equal(y,effect(name,seed=123)))
                unique.add(hashlib.sha256(y.tobytes()).hexdigest())
                x=effect(name,.14,seed=19,pitch=2,pan=-1,intensity=.53,brightness=.9,volumeDb=-17)
                self.assertEqual(x.shape,(6720,2))
                self.assertLess(peak(x[:,1]),1e-6)
        self.assertGreaterEqual(len(unique),30)
        self.assertEqual(len(unique),len(FX))
        self.assertFalse(np.array_equal(effect("soft_whoosh",seed=3),effect("soft_whoosh",seed=4)))

    def test_original_scores(self):
        self.assertGreaterEqual(len(STYLES),5)
        hashes=set()
        for style in STYLES:
            a=music(style,3.8,bpm=93,seed=54)
            hashes.add(hashlib.sha256(a.tobytes()).hexdigest())
            self.assertTrue(np.array_equal(a,music(style,3.8,bpm=93,seed=54)))
            self.assertFalse(np.array_equal(a,music(style,3.8,bpm=93,seed=55)))
            self.assertTrue(np.allclose(a[[0,-1]],0))
            y=music(style,4,loop=True)
            self.assertEqual(y.shape,(4*RATE,2))
            self.assertTrue(np.isfinite(y).all())
            self.assertTrue(.01<peak(y)<.25)
            self.assertLess(float(np.max(abs(y[-1]-y[0]))),.02)
        self.assertEqual(len(hashes),len(STYLES))

    def test_moving_event_moves_sound(self):
        for t in (.65,1.2):
            p={"duration":2,"events":{"touch":t}}
            y,log=arrange([dict(event="touch",offset=.05,preset="keyboard_click",seed=7)],p)
            i=frames(t+.05)
            self.assertEqual(log[0]["sample"],i)
            self.assertFalse(np.any(y[:i]))
            self.assertGreater(peak(y[i:i+200]),.001)
            self.assertEqual(len(y),96000)
            self.assertEqual(position({"start":t,"offset":.05},{}),i)
        with self.assertRaises(ValueError):
            position({"event":"missing"},{})
        with self.assertRaises(ValueError):
            position({"event":"touch","start":0},p["events"])

    def test_suggestions_leave_space(self):
        self.assertEqual([x["event"] for x in suggest(dict(pin=.1,impact=.12,arrival=2,blank=5))],["pin","arrival"])

    def test_duck_and_release(self):
        bed=np.ones((3*RATE,2))*.08
        v=np.zeros_like(bed)
        v[RATE:RATE*2]=.12
        y,g=duck(bed,v)
        self.assertAlmostEqual(g,-7,places=2)
        self.assertAlmostEqual(y[72000,0]/bed[72000,0],10**(-7/20),places=3)
        self.assertAlmostEqual(y[0,0],y[-1,0])
        self.assertTrue(np.array_equal(bed,duck(bed,v,0)[0]))

    def test_short_mix_headroom(self):
        info={"LUFS":-16.07,"dBTP":-3.06}
        self.assertAlmostEqual(master_trim(info,{"dBTP":-3.1},-15),1.07)
        self.assertAlmostEqual(master_trim(info,{"dBTP":-2.0},-15),.45)
        self.assertEqual(master_trim({"LUFS":-15.4,"dBTP":-1.1},info,-15),0)
        self.assertAlmostEqual(master_trim({"LUFS":-15,"dBTP":-.9},info,-15),-.65)

    def test_voice_over_effects(self):
        fx=np.full((3*RATE,2),.125)
        v=np.zeros_like(fx)
        v[RATE:2*RATE]=.15
        cfg={"effectsGainDb":-5,"effectsDuckDb":7}
        self.assertTrue(np.array_equal(mix_effects(fx,v,{})[0],fx))
        y,g=mix_effects(fx,v,cfg)
        self.assertAlmostEqual(g,-7,places=2)
        self.assertAlmostEqual(y[0,0]/fx[0,0],10**(-5/20))
        self.assertAlmostEqual(y[72000,0]/fx[72000,0],10**(-12/20))
        self.assertAlmostEqual(y[0,0],y[-1,0])
        self.assertEqual(mix_effects(fx,np.zeros_like(v),cfg)[1],0)
        with self.assertRaises(ValueError):
            mix_effects(fx,v,{"effectsDuckDb":19})

    def test_no_silent_truncation(self):
        with TemporaryDirectory() as tmp,patch("audio.speech.sentence",return_value=np.full(24000,.05)):
            plan={"duration":1.5,"events":{}}
            opts={"segments":[{"text":"One","pause":.25},{"text":"Two"}]}
            folder=Path(tmp)
            v=narrate(opts,plan,folder,True)
            self.assertEqual(v.shape,(72000,2))
            self.assertFalse(np.any(v[24000:36000]))
            self.assertIn("00:00:00,750",(folder/"narration.srt").read_text())
            opts["subtitles"]=False
            narrate(opts,plan,folder,True)
            self.assertFalse((folder/"narration.srt").exists())
            for t in [.1,1.1]:
                opts["segments"][1]["start"]=t
                with self.assertRaisesRegex(ValueError,"Nothing was cut"):
                    narrate(opts,plan,folder,True)
                self.assertTrue(json.loads((folder/"timing.json").read_text())["issues"])

    def test_offline_failure(self):
        with TemporaryDirectory() as tmp,patch("audio.speech.CACHE",Path(tmp)):
            with self.assertRaisesRegex(ValueError,"setup --voice"):
                weights(True)
