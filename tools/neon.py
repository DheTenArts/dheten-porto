"""Lampu Kota · DheTen. Original score and offline stereo synthesizer.
Run with Python, numpy, scipy and ffmpeg. No samples or browser synthesis.
"""
import os
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

rate, beat = 32000, .8
rng = np.random.default_rng(185)
# Bass, then the four keys of each voicing.
chords = {
    'Eb': (39,55,62,65,70), 'Cm': (36,55,58,62,63),
    'Ab': (32,55,60,63,70), 'Bb': (34,53,60,62,68),
    'Fm': (41,56,60,63,67), 'Gm': (43,53,58,62,65),
    'G7': (31,53,59,62,68), 'Db': (37,53,60,63,68),
    'Bbs': (34,53,56,60,63), 'C7': (36,52,58,62,67),
}
# Dusk, platform, windows, rain break, skyline, return, last tram.
score = [
    'Ab Gm Fm Bbs Eb Cm Fm Bb',
    'Ab Gm Cm Eb Ab Gm Fm Bb',
    'Eb Gm Ab Bb Gm C7 Fm Bbs',
    'Db Ab Eb Cm Db Ab Fm G7',
    'Cm Gm Ab Eb Fm Gm Ab Bb',
    'Ab Gm Cm Eb Ab Gm Fm Bb',
    'Eb C7 Fm Bb Ab Gm Fm Eb'
]
bars = ' '.join(score).split()
# Melody cells. Each event is a swung eighth, MIDI pitch and hold in eighths.
cells = [
    [],
    [(1,72,2),(4,70,1),(5,67,2)],
    [(0,65,3),(5,62,1),(6,65,1)],
    [(0,67,3),(3,70,1),(5,74,2)],
    [(1,75,3),(5,74,1),(6,70,2)],
    [(0,72,4),(6,67,1),(7,70,1)],
    [(0,70,2),(3,67,2),(6,65,1)],
    [(1,63,2),(4,65,1),(5,67,2)],
    [(0,65,3),(5,62,2)],
    [(0,70,2),(2,74,1),(3,75,3),(7,74,1)],
    [(0,74,4),(6,70,1)],
    [(1,72,1),(2,75,1),(4,79,2),(6,75,1)],
    [(0,77,3),(4,74,1),(6,72,2)],
    [(1,70,2),(4,67,3)],
    [(0,67,2),(3,64,1),(5,62,2)],
    [(0,63,4),(6,60,2)],
    [(0,68,3),(4,63,2)],
    [(1,67,2),(4,63,1),(5,62,2)],
    [(0,62,2),(4,59,3)],
    [(0,75,3),(4,72,1),(5,70,2)],
    [(1,67,1),(2,70,1),(3,74,2),(6,77,1)],
    [(0,75,2),(3,70,1),(4,67,3)],
    [(0,72,2),(3,68,2),(6,67,1)],
    [(1,65,1),(2,67,2),(5,70,2)],
    [(0,67,3),(4,65,1),(5,63,3)]
]
lines = [
    [0,0,0,0,13,0,7,0], [1,2,3,4,5,6,7,8],
    [9,10,11,12,13,14,15,0], [16,0,17,0,16,1,15,18],
    [19,20,11,21,22,23,5,12], [1,2,3,9,19,6,7,8],
    [13,14,15,0,1,2,7,24]
]
length = round(len(bars)*4*beat*rate)
mix = np.zeros((length+rate*5,2),np.float32)
send = np.zeros_like(mix)
tau = 2*np.pi

def put(at, wave, level, pan=0, wet=0):
    i = round(at*rate)
    out = (wave*level)[:,None] * np.sqrt([1-pan,1+pan])
    mix[i:i+len(wave)] += out
    if wet:
        send[i:i+len(wave)] += out*wet

def tone(at, note, hold, kind, level, pan=0):
    tail = dict(keys=.72,lead=.25,bass=.095,star=.36,pad=.94)[kind]
    t = np.arange(int(rate*(hold+tail)))/rate
    f = 440*2**((note-69)/12)
    phase = tau*f*t
    release = np.exp(-7*np.maximum(0,t-hold)/tail)
    if kind=='keys':
        # Detuned electric piano tines with a short, bright attack.
        p = phase+.004*f*np.sin(3.1*t)*.04
        v = np.sin(p+.72*np.exp(-7*t)*np.sin(2*p))+.19*np.sin(2.004*p)*np.exp(-2*t)
        v = (v+.21*np.sin(phase*.998))*np.exp(-1.05*t)
        attack, wet = .009,.35
    elif kind=='bass':
        v = (np.sin(phase)+.23*np.sin(2*phase)+.08*np.sin(3*phase))*np.exp(-.65*t)
        attack, wet = .016,0
    elif kind=='pad':
        v = np.sin(phase*.997)+np.sin(phase*1.003)
        attack, wet = .42,.4
    else:
        # Rounded pulse and triangle harmonics, like a distant handheld console.
        p = phase+.16*np.sin(31*t)*np.minimum(t*2,1)
        v = np.sin(p)+.21*np.sin(3*p)+.095*np.sin(5*p)+.046*np.sin(7*p)
        v = (.79*v+.21*np.sin(2*p))*np.exp(-t*(7 if kind=='star' else 1.2))
        attack, wet = .013,.86
    put(at, v*release*np.minimum(1,t/attack),level,pan,wet)

def noise(seconds,cutoff):
    t = np.arange(int(rate*seconds))/rate
    v = sosfilt(butter(2,cutoff,btype='bandpass',fs=rate,output='sos'),rng.normal(size=len(t)))
    return t,v
t,hiss = noise(.2,[5300,9600])
hat = hiss*np.exp(-42*t)
t,s = noise(.35,[800,5600])
snare = s*np.exp(-20*t)+.36*np.sin(tau*196*t)*np.exp(-32*t)
t = np.arange(int(.47*rate))/rate
kick = np.sin(tau*(52*t+2.2*(1-np.exp(-41*t))))*np.exp(-11*t)*np.minimum(1,t/.004)

for b,name in enumerate(bars):
    section,i = divmod(b,8)
    bass,*keys = chords[name]
    def pos(eighth):
        return beat*(4*b+.5*eighth+.055*(eighth%2))+.02
    full = section in (1,2,4,5)
    last = b==len(bars)-1
    for j,n in enumerate(keys):
        tone(pos(0)+j*.019,n,2.65 if not full else 1.56,'keys',.093-j*.009,(j-1.5)*.23)
        if section in (2,3,4) or last:
            tone(pos(0),n,2.95,'pad',.012,(1.5-j)*.31)
    if not last:
        for j in (1,2,3):
            tone(pos(5 if i%2 else 4)+j*.026,keys[j],.81,'keys',.043,.22-j*.16)
    tone(pos(0),bass,1.78,'bass',.18)
    if full:
        tone(pos(5),bass+12 if i%2 else bass,.74,'bass',.108)
        if i%4==3:
            tone(pos(7),chords[bars[b+1]][0]+2,.27,'bass',.09)
    for start,n,dur in cells[lines[section][i]]:
        voice = 'keys' if section in (0,3,6) else 'lead'
        tone(pos(start)+.025,n,.35*dur,voice,.098 if dur>1 else .077,-.1)
    if (i%2 or section==4) and not last:
        for j,k in enumerate([1,2,3,2]):
            tone(pos(6)+j*.188,keys[k]+12,.115,'star',.039-j*.004,.48)
    if full or 4<=b<8 or 48<=b<52:
        for e in ([0,3,5] if full and i%2 else [0,5]):
            put(pos(e),kick,.265 if e==0 else .18)
        for e in (2,6):
            put(pos(e)+.026,snare,.106,.07,.21)
        for e in range(1,8,1 if full else 2):
            put(pos(e)+rng.uniform(-.008,.008),hat,rng.uniform(.029,.047) if e%2 else .016,-.32)
    if section==3 or b<4:
        _,rain=noise(3.2,[1200,6400])
        put(pos(0),rain*np.sin(np.linspace(0,np.pi,len(rain))),.004,.2)

# Stereo tape repeats and a short diffuse room. Fold tails into the opening.
for seconds,amount in [(.052,.11),(.087,.08),(.6,.23),(1.2,.105),(1.8,.047)]:
    delay=round(rate*seconds)
    mix[delay:]+=send[:-delay,::-1]*amount
mix[:rate*5]+=mix[length:]
out=np.tanh(mix[:length]*1.48).astype('<f4')
print('Duration',length/rate,'peak',np.max(abs(out)),'rms',np.std(out))
subprocess.run([os.environ.get('FFMPEG','ffmpeg'),'-loglevel','error','-y','-f','f32le',
                '-ar',str(rate),'-ac','2','-i','pipe:0','-c:a','aac','-b:a','80k',
                '-metadata','title=Lampu Kota','-metadata','artist=DheTen',
                '-movflags','+faststart','assets/audio/lampu-kota.m4a'],input=out.tobytes(),check=True)
