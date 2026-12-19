import numpy as np, os, math, shutil
from scipy import signal
from pathlib import Path
import subprocess as sp
from functools import lru_cache
from samples import BANK, ROOT, manifest

FF = os.environ.get('FFMPEG') or next((str(p) for p in
    (ROOT / '.cache/fflib/imageio_ffmpeg/binaries').glob('*.exe')), None) or shutil.which('ffmpeg')
if not FF:
    raise RuntimeError('Set FFMPEG to your FFmpeg executable before rendering audio.')
R=48000
def rms(x):
    return np.mean(x*x)**.5
def fq(n):
    return 440 * 2**((n-69)/12)
def load(p):
    b=sp.check_output([FF,'-v','error','-i',str(p),'-t','8','-ar',str(R),'-ac','2','-f','f32le','pipe:1'])
    return np.frombuffer(b,'<f4').reshape(-1,2)
def times(x):
    chunk=int(.005*R)
    levels=np.sqrt(np.mean(x[:len(x)//chunk*chunk].reshape(-1,chunk*2)**2,1))
    m=levels.max();start=np.argmax(levels>.08*m)
    attack=np.argmax(levels>.62*m)
    last=len(levels)-np.argmax(levels[::-1]>.42*m)
    return int(start*5),int(attack*5),int(last*5)
def freq(x,k):
    y=x[:int(R*2.25)].mean(axis=1)
    amps=np.abs(np.fft.rfft(y*np.hanning(len(y)),n=R*5))
    f=fq(k)
    hits=[]
    for i in (1,2,3,4):
        l=int(f*i*5*.967)
        pos=l+np.argmax(amps[l:int(f*i*5*1.035)+1])
        hits.append((amps[pos],round(1200*math.log2(pos/(5*i*f)),1)))
    hits.sort(reverse=True)
    return hits[0][1],round(np.argmax(amps)/5),round(hits[0][0]/amps.max(),2)

# The keys use a different velocity layer for the two hands. Leave some
# stretch in the piano, but tune the sharp and flat harp strings by ear range.
def smooth(x):
    t=np.clip(x,0,1)
    return t*t*(3-2*t)
def filt(x,f,b,order=2):
    return signal.sosfilt(signal.butter(order,f,fs=R,btype=b,output='sos'),x,axis=0).astype('f')
def ms(x,k):
    return x*k+x.mean(axis=1,keepdims=True)*(1-k)
def biquad(x,hz,q,db):
    w=2*np.pi*hz/R
    alpha=np.sin(w)/(2*q)
    a=10**(db/40)
    cs=-2*np.cos(w)
    return signal.lfilter([1+alpha*a,cs,1-alpha*a],[1+alpha/a,cs,1-alpha/a],x,axis=0).astype('f')

available={}
for name in manifest:
    inst,root=Path(name).stem.split('-')
    available.setdefault(inst,{})[int(root)]=BANK/name

@lru_cache(92)
def get(voice,root):
    x=load(available[voice][root])
    start,attack,last=times(x)
    detune,_,_=freq(x,root)
    piano=voice[0]=='p'
    sustained=voice in ('c','s','v')
    x=filt(x,36 if piano else 45 if voice in ('h','c') else 104,'highpass')
    if piano:
        detune*=.4
        x=ms(x,.66)
        x=biquad(x,2450,.74,-1.75)
    if sustained:
        # Use the quiet bow, not the accent much further into the take.
        start=max(start,min(700,attack*.49))
        x=filt(x,7150,'lowpass')
        x=ms(x,.85)
    if voice=='f':
        x=filt(x,7800,'lowpass')
        x=ms(x,.56)
    if voice=='h':
        x=ms(x,.62)
        x=biquad(x,3200,1.35,-2)
    x=x[max(0,round((start-8)*R/1000)):]
    # Reference loudness at the hammer, or on the held portion of a bow.
    n=int(.68*R if (piano or voice=='h') else 2.45*R)
    blocks=x[:n].reshape(-1,2)
    frame=round(.056*R)
    rms56=np.mean(blocks[:(len(blocks)//frame)*frame].reshape(-1,2*frame)**2,1)**.5
    scale=np.percentile(rms56,91) if sustained else max(rms56)
    x/=max(.0001,scale)
    return x,detune


def stroke(inst,note,seconds,touch,rng):
    piano=inst=='p'
    harp=inst=='h'
    wind=inst=='f'
    voice=('p3' if touch<.62 else 'p6') if piano else inst
    root=min(available[voice],key=lambda n:abs(n-note))
    src,detune=get(voice,root)
    ratio=2**((note-root - detune/100 + rng.normal(0,.002 if piano else .009))/12)
    if wind:
        skip=int(rng.uniform(0,.038)*R)
        src=src[skip:]
    if not piano and not harp and not wind:
        src=src[round(rng.uniform(.03,.24)*R):]
    # Sustain-pedal damping time is additional to the notated hold.
    if piano or harp:
        tau=(.145 if piano else .29)*2**((60-note)/60)
        tail=tau*5.3
        attack=.004
    else:
        tail=.19 if wind else .62
        attack=min(seconds*.52,rng.uniform(.065,.111) if wind else rng.uniform(.42,.73))
    dur=min(seconds+tail,(len(src)/R-.004)/ratio*.997)
    t=np.arange(int(dur*R),dtype='f')/R
    if wind:
        # A slight breath scoop on the attack and vibrato only on the sustained note.
        phase=t*(rng.uniform(4.62,5.14)*np.pi*2)+rng.uniform(0,6.28)
        vibr=.0025*np.sin(phase)*smooth((t-.19)/.58)
        bend=-.0067*np.exp(-t/.047)+vibr-.0022*smooth((t-seconds+.12)/.23)
        off=(t+np.cumsum(bend)/R)*(ratio*R)
        idx=off.astype('i')
        x=src[idx]+(src[idx+1]-src[idx])*(off-idx)[:,None]
        x=x.astype('f')
    else:
        from fractions import Fraction
        rat=Fraction(float(1/ratio)).limit_denominator(670)
        x=signal.resample_poly(src[:round(dur*R*ratio)+12],rat.numerator,rat.denominator,axis=0)[:len(t)]
        t=t[:len(x)]
    env=smooth(t/attack)
    if piano or harp:
        env*=np.exp(-np.maximum(0,t-seconds)/tau)
        env*=smooth((dur-t)/.046)
        x=filt(x, (5300+6200*touch) if piano else 9500,'lowpass')
    elif wind:
        env*=smooth((dur-t)/tail)
        env*=.86+.12*np.sin(np.pi*t/dur)+.036*np.sin(phase+.29)
    else:
        env*=smooth((dur-t)/tail)
        env*=.68+.34*np.sin(np.pi*t/dur)
    return x*env[:,None]

def chamber(send,seed=495):
    # Early wall returns followed by a diffuse tail with a softer high end.
    length=round(4.9*R)
    rng=np.random.default_rng(seed)
    t=np.arange(length,dtype='f')/R
    sides=np.zeros_like(send)
    for ch in (0,1):
        ir=np.zeros(length,dtype='f')
        for lo,hi,t60,amp in [(110,405,3.42,.48),(405,2360,3.15,.74),(2360,9450,1.96,.52)]:
            x=filt(rng.standard_normal(length,dtype='f'),(lo,hi),'bandpass')
            x*=np.exp(-6.907*t/t60)*smooth((t-.021)/.065)
            ir+=x*(amp/np.sqrt(np.sum(x*x)))
        for delay,amp in [(.021,.24),(.032,.31),(.042,.16),(.056,.19),(.071,.105),(.093,.086)]:
            ir[int((delay+rng.uniform(-.0044,.0044))*R)]+=amp
        sides[:,ch]=signal.oaconvolve(.73*send[:,ch]+.27*send[:,1-ch],ir)[:len(send)]
    return sides
