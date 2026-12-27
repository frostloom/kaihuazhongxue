"""《清水湾的风》 · 原创无歌词配乐，按成片秒数生成 48 kHz 立体声 WAV。

python 工程/score.py 48.8 考据/过程截图/清水湾的风.wav
"""
from argparse import ArgumentParser
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy import signal

# The acoustic model is band-limited below 9 kHz. Oversample the final mix for video.
SR = 24000
TAU = 2*np.pi
# D major. Each voicing has a bass note and an open right-hand chord, low to high.
CHORDS = {
    'D':   (38, 45, 54, 57, 62), 'D9':  (38, 45, 52, 54, 62),
    'D/F': (42, 50, 54, 57, 62), 'A/C': (37, 45, 52, 57, 61),
    'Bm':  (35, 42, 50, 54, 57), 'Bm9': (35, 42, 50, 57, 61),
    'G':   (43, 50, 55, 59, 62), 'G9':  (43, 50, 54, 59, 62),
    'Em':  (40, 47, 52, 55, 62), 'Em9': (40, 47, 54, 55, 62),
    'F#m': (42, 49, 52, 57, 61), 'As':  (33, 45, 52, 57, 62),
    'A':   (33, 45, 52, 57, 61), 'A7':  (33, 45, 52, 55, 61),
    'G/B': (35, 43, 50, 55, 59), 'G/A': (33, 43, 50, 55, 59),
    'C9':  (36, 43, 52, 55, 62),
}

# Two harmonies per bar, intensity, then melody (beat, MIDI pitch, held beats).
# The opening fifth returns after the sports sequence, a quiet echo in the coda.
OPEN = [
    ('D9','D',.39, [(.12,69,1.38),(1.58,66,.72),(2.37,64,.72),(3.18,62,1.33)]),
    ('G9','As',.43, [(1.13,59,.64),(1.88,62,.79),(2.76,64,.64),(3.48,69,.40)]),
    ('D','A/C',.61, [(0,66,1.27),(1.47,69,.39),(2,73,1.30),(3.46,71,.47)]),
    ('Bm','G9',.72, [(0,69,.64),(.79,66,.91),(1.95,62,.93),(3,64,.44),(3.53,66,.39)]),
    ('D/F','Em9',.69, [(0,69,1.15),(1.27,66,.63),(2.02,67,.74),(2.93,66,.43),(3.47,64,.47)]),
    ('G/A','A',.62, [(0,62,1.23),(1.52,59,.41),(2,61,.78),(2.91,64,1.07)]),
    ('Bm9','F#m',.50, [(.13,66,1.44),(1.71,64,.32),(2.17,61,1.07),(3.43,57,.38)]),
    ('G9','D/F',.58, [(0,59,.88),(1,62,.45),(1.55,66,1.15),(2.82,69,.43),(3.42,71,.50)]),
    ('Em9','As',.71, [(0,67,1.39),(1.52,66,.40),(2.01,64,.51),(2.63,62,.60),(3.37,69,.50)]),
    ('G9','A',.76, [(0,71,.88),(1.04,74,1.05),(2.32,73,.64),(3.05,69,.80)]),
]
# Thresholds for the optional transitions keep the dramatic arc when the edit changes.
LIFT = [
    (17,('Bm','D/F',.91, [(.03,74,1.31),(1.48,73,.41),(2,69,.69),(2.78,66,.61),(3.5,69,.43)])),
    (18,('G9','A/C',.88, [(0,71,.79),(.96,74,.88),(2.03,76,1.03),(3.36,73,.55)])),
    (16,('G','D/F',.95, [(0,74,1.11),(1.22,71,.62),(2.07,69,.63),(2.76,66,.54),(3.4,64,.55)])),
    (19,('Em9','Bm',.83, [(0,67,.96),(1,71,.68),(1.88,74,.72),(2.82,73,.48),(3.47,71,.40)])),
    (20,('C9','G/B',.86, [(0,67,.83),(.97,64,.83),(1.98,62,.78),(2.87,67,.49),(3.45,71,.40)])),
    (21,('G9','As',.72,[(.09,71,1.21),(1.45,69,.63),(2.25,66,.91),(3.42,64,.53)])),
    (22,('D','A/C',.68,[(0,62,.78),(1,66,.53),(1.72,69,1.53),(3.4,73,.47)])),
    (23,('Bm','G9',.75,[(.12,71,1.17),(1.56,69,.55),(2.32,67,1.19)])),
    (24,('G9','A',.83,[(0,62,.76),(.92,67,.44),(1.51,71,.69),(2.27,73,1.32)])),
    (25,('D/F','Bm',.72,[(0,74,1.53),(1.76,73,.46),(2.33,71,.71),(3.1,69,.79)])),
    (26,('Em9','As',.66,[(.08,67,1.12),(1.52,64,.81),(2.57,62,.61),(3.31,64,.45)])),
]
HOME = [
    ('Em','G/A',.83, [(0,71,.91),(.98,67,.67),(1.76,62,.76),(2.66,64,.58),(3.42,67,.43)]),
    ('D','A/C',.73, [(0,69,1.32),(1.5,66,.72),(2.36,64,.65),(3.18,61,.62)]),
    ('Bm','G9',.60, [(0,62,1.46),(1.69,66,.72),(2.54,67,.64),(3.48,71,.47)]),
    ('Em9','A7',.48, [(0,67,1.15),(1.33,66,.49),(2.08,64,.81),(3.13,61,.68)]),
    ('D','D',.40, [(.03,62,3.5),(.38,69,2.74)]),
]


def pitch(key):
    return 440 * 2**((key-69)/12)


def filter_audio(x, cutoff, mode='lowpass', order=2):
    return signal.sosfilt(signal.butter(order, cutoff, fs=SR, btype=mode, output='sos'), x, axis=0)


@lru_cache(maxsize=100)
def piano(key, bright):
    """Felt attack, progressively stretched partials and coupled strings."""
    rng = np.random.default_rng(key*73+bright)
    f = pitch(key)
    t = np.arange(5*SR, dtype=np.float32)/SR
    stretch = .00012+.00023*((key-47)/24)**2
    y = np.zeros_like(t)
    strings = [-.49,.49] if key < 47 else [-1.32,0,1.25]
    for partial in range(1, min(24, int(9000/f)+1)):
        hz = partial*f*np.sqrt((1+stretch*partial**2)/(1+stretch))
        # Hammer location and soundboard colour reduce the pure sine quality.
        strength = abs(np.sin(.375*partial))/partial**1.59
        strength *= np.exp(-hz/(2380+630*bright)-.038*partial)
        strength *= rng.uniform(.84,1.16)
        strength *= 1+.31*np.exp(-((hz-438)/175)**2)
        life = 1.41*(220/f)**.33/partial**.46
        n = min(t.size, int(SR*life*5))
        phase = t[:n]*np.float32(TAU*hz)
        wave = np.zeros(n,dtype=np.float32)
        offset = rng.uniform(-2.48,2.48)
        for cents in strings:
            wave += np.cos(phase*np.float32(2**(cents/1200))+offset+rng.uniform(-.18,.18))
        env = .61*np.exp(-t[:n]*2.1/life)+.39*np.exp(-t[:n]*.69/life)
        # A hammer transient, brighter than the string's sustained spectrum.
        env += (.105+.034*bright)*partial*np.exp(-t[:n]*(9+hz/360))
        y[:n] += strength*env*wave/len(strings)
    # Felt and short wooden resonance decay independently of the strings.
    h = t[:SR//4]
    noise = filter_audio(rng.normal(size=h.size), [390, 3600+470*bright], 'bandpass')
    y[:h.size] += .126*noise*np.exp(-h*85)+.107*np.sin(141*TAU*h)*np.exp(-h*54)
    y[:h.size] += .051*np.sin(325*TAU*h)*np.exp(-h*36)
    y *= 1-np.exp(-t/(.0028-.00034*bright))
    return y/np.sqrt(np.mean(y[:SR//3]**2))


def bow(key, seconds, rng):
    """A small section, with independent bow pressure, tuning and vibrato."""
    f = pitch(key)
    t = np.arange(round(seconds*SR),dtype=np.float32)/SR
    y = np.zeros_like(t)
    for cents in (-5.4,-1.5,1.9,5.5):
        speed = rng.uniform(4.4,5.6)
        fluct = .0032*np.sin(TAU*speed*t+rng.uniform(0,TAU))*(1-np.exp(-3*t))
        drift = .0016*np.sin(3.3*t+rng.uniform(0,TAU))
        cycles = np.cumsum(f*(2**(cents/1200)+fluct+drift)/SR, dtype=np.float64)
        phase = ((cycles+rng.uniform())*TAU).astype(np.float32)
        player = np.zeros_like(t)
        for harmonic in range(1,min(17,int(4800/f)+1)):
            hz = f*harmonic
            colour = .69+.54*np.exp(-((hz-470)/170)**2)+.39*np.exp(-((hz-1120)/353)**2)
            player += colour*harmonic**-1.13*np.sin(phase*harmonic)
        y += player*(.84+.16*np.sin(t*rng.uniform(3,5)+rng.uniform(0,TAU)))
    y += .074*filter_audio(rng.normal(size=t.size),[800,4500],'bandpass')
    y = filter_audio(y,2550)
    y /= np.sqrt(np.mean(y*y))
    fade = np.minimum(1,np.minimum(t/.47,(seconds-t)/.52))
    return y*(.5-.5*np.cos(np.pi*fade))


def write_mix(duration, path):
    rng = np.random.default_rng(1944)
    bars = min(26, max(12, round(duration/4)))
    # Keep the cadence and a full bar per location for the shorter cut.
    if bars<16:
        score=OPEN[:bars-len(HOME)]+HOME
    else:
        score=OPEN+[phrase for threshold,phrase in LIFT if bars>=threshold]+HOME
    bar = duration/bars
    mix = np.zeros((int(np.ceil(SR*duration)),2),np.float64)

    def add(samples, start, gain, pan):
        i=round(start*SR)
        a,b=max(0,i),min(len(mix),i+len(samples))
        if b>a:
            mix[a:b] += samples[a-i:b-i,None]*gain*np.sqrt([1-pan,1+pan])

    def play(key, beat, length, energy, lead=False):
        start = at(beat)+rng.normal(0,.012)+(.013 if lead else 0)
        attack = int(lead)+int(energy>.64)
        raw = piano(key,attack)
        held = min(len(raw)-1,round(length*bar/4*SR))
        count = min(len(raw),held+round(.38*SR))
        note=raw[:count].copy()
        note[held:] *= np.cos(np.linspace(0,np.pi/2,count-held))**2
        pan = np.clip((key-56)*.012,-.28,.25)
        add(note,start,energy*rng.uniform(.95,1.05),pan)

    for i,(left,right,energy,melody) in enumerate(score):
        last = i==bars-1
        # Expressive timing inside each shot without accumulating sync error.
        def at(beat):
            sway=.068*np.sin(beat*np.pi/2)+.022*np.sin(beat*np.pi)
            if i in (0,1,bars-2):sway-=.09*np.sin(beat*np.pi/4)
            return (i+(beat+sway)/4)*bar+.095
        for beat,key,length in melody:
            play(key,beat,length,.85*energy+.21,True)
        if last:
            for key,delay,level in [(38,0,.49),(45,.07,.24),(54,.13,.34),(57,.23,.27)]:
                play(key,delay,3.8,level)
        else:
            for half,chord in enumerate([left,right]):
                beat=2*half
                tones=CHORDS[chord]
                play(tones[0],beat,2.04,.52*energy+.064)
                pattern=[1,2,3] if (i+half)%3 else [2,3,1]
                if i<2 or i==bars-2:pattern=[2,3]
                for j,index in enumerate(pattern):
                    play(tones[index],beat+.5*(j+1),1.84-.43*j,(.45-.048*j)*energy)
                if .75<energy and (i+half)%2:
                    play(tones[4],beat+.728,.75,.245*energy)
        # A low cello line arrives under the entrance, the violas at the first turn.
        # Tie common tones across both half-bars, keeping the release legato.
        for voice,pan,level in [(0,-.21,.221),(2,.39,.155),(3,-.34,.139),(4,.16,.098)]:
            if i<1 or (i<3 and voice>2) or (i==bars-2 and voice>2):continue
            a,b=CHORDS[left][voice],CHORDS[right][voice]
            attacks=[(0,a)] if a==b else [(0,a),(2,b)]
            for beat,key in attacks:
                if key<38:key+=12
                stop=beat+(4 if a==b else 2)
                start=at(beat)-.27+rng.normal(0,.033)
                length=at(stop)-start+(.19 if not last else -.62)
                add(bow(key,length,rng),start,level*(energy+.025)*energy,pan)
    mix=filter_audio(mix,41,'highpass')
    # Stereo early reflections and a band-limited diffuse tail.
    room=np.zeros_like(mix)
    t=np.arange(int(SR*3.8))/SR
    for channel in range(2):
        ir=rng.normal(size=t.size)*np.exp(-t*2.54)*np.clip((t-.024)/.075,0,1)
        ir=filter_audio(ir,5350)
        ir/=np.linalg.norm(ir)
        for delay,gain in [(.017,.21),(.028,.15),(.052,.135),(.081,.091)]:
            ir[int(SR*(delay+rng.uniform(0,.006)))]+=gain
        feed=.7*mix[:,channel]+.3*mix[:,1-channel]
        room[:,channel]=signal.oaconvolve(feed,ir)[:len(feed)]
    mix += .29*room
    out=np.tanh(mix*(.145/np.sqrt(np.mean(mix**2))))
    # A held final chord decays into silence inside the requested clip length.
    tail=round(min(2.4,bar*.62)*SR)
    out[-tail:] *= (.5+.5*np.cos(np.linspace(0,np.pi,tail)))[:,None]
    out=signal.resample_poly(out,2,1,axis=0)[:round(duration*48000)]
    out *= .878/np.max(np.abs(out))
    path.parent.mkdir(exist_ok=True,parents=True)
    wavfile.write(path,48000,np.rint(32767*out).astype(np.int16))


if __name__=='__main__':
    parser=ArgumentParser(description='给校园宣传片生成一版《清水湾的风》')
    parser.add_argument('seconds',type=float)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    if not np.isfinite(args.seconds) or args.seconds<=0:
        parser.error('请输入正的成片秒数。')
    write_mix(args.seconds,args.output)
