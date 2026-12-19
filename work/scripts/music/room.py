"""Lightweight room and time map for three short acoustic cues at 48 kHz."""
from samples import BANK, extra
import numpy as np
from scipy import signal
from instruments import freq, load, times, filt, ms, smooth, R, biquad, chamber, stroke
from functools import lru_cache
from fractions import Fraction

# Uncompressed stereo during performance; each player has a fixed physical seat.
SOURCES={}
def midi(x):
    return 12*(1+int(x[-1]))+'C D EF G A B'.index(x[0].upper())+x[1:].count('#')-x[1:].count('b')+x[1:].count('s')

for name in extra:
    sample=BANK/name
    name,key=sample.stem.split('-')
    SOURCES.setdefault(name,{})[int(key)]=sample

@lru_cache(96)
def take(name,n):
    x=load(SOURCES[name][n])
    start,attack,end=times(x)
    cents,peak,_=freq(x,n)
    x=x[max(0,int((start-7)*R/1000)):]
    x=filt(x,35 if name in ('gtr','bass','pluck') else 95,'highpass')
    if name=='reed':
        x=biquad(x,1560,1.04,-2.4)
    if name in ('tip','pluck','short'):
        x=biquad(x,3200,1.2,-2.65)
    x=ms(x,.78)
    block=round(.064*R)
    a=x[:min(len(x)//block,18)*block].reshape(-1,block*2)
    lev=np.sqrt(np.mean(a*a,axis=1))
    ref=np.percentile(lev,82) if name=='reed' else np.max(lev)
    return x/max(.0001,ref),cents

def voiced(name,n,seconds,v,rng):
    root=min(SOURCES[name], key=lambda k:abs(n-k))
    x,tuning=take(name,root)
    f=2**((n-root-.01*tuning+rng.uniform(-.011,.011))/12)
    wind=name=='reed'
    if wind:
        skip=int(rng.uniform(0,.026)*R)
        x=x[skip:]
    tail={'gtr':.41,'bell':1.9,'reed':.137,'short':.11,'bass':.38,'tip':.19,'pluck':.3}[name]
    attack={'gtr':.0017,'bell':.003,'reed':.058,'short':.012,'bass':.004,'tip':.003,'pluck':.003}[name]
    limit=min(seconds+tail,(len(x)/R-.003)/f*.996)
    t=np.arange(int(limit*R),dtype='f')/R
    if wind:
        pitch=.0013*np.sin(t*31.8)*smooth(t/.46)-.004*np.exp(-t/.04)
        pos=(t+np.cumsum(pitch)/R)*f*R
        j=np.minimum(pos.astype('i'),len(x)-2)
        y=x[j]+(x[j+1]-x[j])*(pos-j)[:,None]
        y=y.astype('f')
    else:
        frac=Fraction(float(1/f)).limit_denominator(560)
        y=signal.resample_poly(x[:round(limit*f*R)+20],frac.numerator,frac.denominator,axis=0)[:len(t)]
        t=t[:len(y)]
    gain=smooth(t/attack)
    if wind:
        gain*=smooth((limit-t)/tail)*(.81+.16*np.sin(np.pi*t/limit))
    else:
        gain*=np.exp(-np.maximum(t-seconds,0)*4.7/tail)*smooth((limit-t)/.029)
    if name in ('gtr','bell','tip','pluck'):
        edge={'gtr':6400,'bell':4780,'tip':5050,'pluck':4800}[name]
        y=filt(y,edge*(.77+.49*v),'lowpass')
    return y*gain[:,None]

# Offset (s), placement, stage send, nominal gain.
SEATS={
 'reed':(-.043,.075,.399,.59),'short':(-.025,.075,.4,.53),
 'gtr':(-.001,-.18,.28,1.0),'guitar':(-.003,-.13,.29,.85),
 'bass':(-.005,.17,.23,.629),'pluck':(-.012,.27,.33,.82),'tip':(-.015,-.32,.34,.715),
 'bell':(-.009,.21,.56,.4),'box':(-.005,.04,.45,.63),
 'p':(.01,.02,.36,.94),'h':(.003,.35,.46,.76),'f':(-.065,.085,.566,.46),
 'c':(-.20,.215,.41,.4),'v':(-.20,-.27,.51,.37),'s':(-.22,-.13,.57,.42),
 'bow':(-.225,.06,.45,.49),'mist':(-.25,-.38,.72,.235)
}

class Piece:
    def __init__(self,name,num,bpms,pulses,division=1,room=1,rubato=.018):
        self.title,self.no=name,num
        self.room=room
        self.seats=SEATS.copy()
        rng=self.rng=np.random.default_rng(1827*num)
        self.events=[]
        self.marks=[.36]
        self.pulses=pulses
        for bar,bpm in enumerate(bpms):
            for j in range(pulses):
                a=1+rng.uniform(-rubato,rubato)
                if j%division==0:a+=rubato*.42
                self.marks.append(self.marks[-1]+(60/bpm/division)*a)
        self.grid=np.arange(len(self.marks))
        self.duration=self.marks[-1]+5.7
    def sec(self,t):
        if t>len(self.grid)-1:return self.marks[-1]+(t+1-len(self.grid))*(self.marks[-1]-self.marks[-2])
        return np.interp(t,self.grid,self.marks)
    def note(self,i,bar,beat,n,d,v,roll=.023):
        if n=='-':return
        at=(bar-1)*self.pulses+beat
        time=self.sec(at)
        hold=self.sec(at+d)-time
        for j,p in enumerate(str(n).split('+')):
            k=int(p) if p.isnumeric() else midi(p)
            assert 27<=k<=102 and v>0 and hold>0,(i,bar,p,hold)
            self.events.append((time+j*roll,i,k,hold,v-j*1.5))
    def at(self,i,bar,notes,gain=1):
        for item in notes.split():
            b,n,d,v=item.split(':')
            self.note(i,bar,float(b),n,float(d),float(v)*gain)
    def perform(self):
        rng=self.rng
        size=int(R*self.duration)
        dry=np.zeros((size,2),'f')
        send=np.zeros_like(dry)
        for at,i,n,dyn,val in self.events:
            ahead,pan,wet,level=self.seats[i]
            v=val*.01
            lane={'bow':'c','mist':'s','guitar':'gtr'}.get(i,i)
            if lane=='reed' and dyn<.155:lane='short'
            if lane=='box':
                # One quiet struck tine with a wooden resonator underneath.
                x=voiced('bell',n,dyn,v,rng)
                body=stroke('h',n,dyn*.66,v,rng)
                overlap=min(len(x),len(body))
                x*=.615
                x[:overlap]+=.37*body[:overlap]
                x=biquad(x,3060,.79,-3.8)
                x=filt(x,4650,'lowpass')
                x[:720]*=np.linspace(.11,1,720)[:,None]
                if n>=81:level*=.93
                pan+=.012*(n-75)
            elif lane in SOURCES:
                x=voiced(lane,n,dyn,v,rng)
                if lane=='gtr':
                    level*=np.interp(n,[40,52,61,73,80],[.835,.94,1,.83,.66])*np.interp(n,[60,64,70,72,73,75,76,77],[1,.88,1,1,.83,1,.84,.95])
                if lane=='reed':level*=np.interp(n,[50,60,71,79],[.87,.94,.9,.78])
            else:
                x=stroke(lane,n,dyn,v,rng)
                if lane=='f':level*=np.interp(n,[62,70,76,84],[1.11,.98,.91,.69])
                if lane=='h':level*=np.interp(n,[40,60,71,77,85],[.87,.97,.88,.55,.4])
                if lane=='p':level*=np.interp(n,[32,51,72,84,92],[.86,.92,.98,.75,.57])
            if self.no==2 and lane in ('v','c'):level*=.71
            if self.no==4:
                if lane in ('s','v','c'):
                    x=biquad(x,2140,.9,-1.53)
                    level*=.824
                if lane=='bell': level*=.82
                if lane=='h' and n>67:level*=.88
            jitter=rng.normal(0,.006 if self.no==2 else .011)
            idx=max(0,int((at+ahead+jitter)*R))
            x=x[:max(0,size-idx)]
            x*=v**1.28*level*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])
            dry[idx:idx+len(x)]+=x
            send[idx:idx+len(x)]+=x*wet*self.room
        y=dry+chamber(send,744+self.no)
        y=filt(biquad(y,260,.88,-1.07),36,'highpass')
        y=filt(y,15400,'lowpass')
        return y
