# 10 s loop, 120 bpm. Everything synthesised here (original), rendered circularly so tails wrap into the start.
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
import soundfile as sf
SR=48000;T=10.0;N=int(SR*T);R=np.random.default_rng(7)
out={k:np.zeros((N,2)) for k in('mus','sfx')}
def put(b,x,t,g=1,pan=0.):
    i=(int(t*SR)+np.arange(len(x)))%N
    p=np.broadcast_to(np.asarray(pan,float),x.shape);a=(p+1)*np.pi/4
    np.add.at(out[b],(i,0),x*g*np.cos(a)*1.41);np.add.at(out[b],(i,1),x*g*np.sin(a)*1.41)
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def tt(d):return np.arange(int(d*SR))/SR
def env(t,a,d):return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
mf=lambda m:440*2**((m-69)/12)
def pizz(m,d=.7):
    f=mf(m);t=tt(d);s=sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t*(5+3.2*k))/k**1.1 for k in range(1,9))
    return (s+bp(R.standard_normal(len(t)),900,3000)*np.exp(-t*160)*.5)*np.minimum(t/.002,1)
def tuba(m,d=.32):
    f=mf(m);t=tt(d+.12);v=1-.03*np.exp(-t*30);ph=2*np.pi*np.cumsum(f*v)/SR
    s=sum(np.sin(k*ph)*a for k,a in zip(range(1,8),(1,.8,.55,.3,.18,.1,.05)))
    e=np.minimum(t/.018,1)*np.where(t<d,.75+.25*np.exp(-t*12),(.75)*np.exp(-(t-d)*40));return lp(s*e,900)
def bell(m,d=1.4):
    f=mf(m);t=tt(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*3.5)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*25))*np.minimum(t/.002,1)
# --- music (C major) ---
M=lambda x,t,g,p=0:put('mus',x,t,g,p)
for i,(b,ch) in enumerate([(36,(60,64)),(43,(62,65)),(36,(60,64)),(43,(59,65))]):   # puffs: oom-pah
    M(tuba(b),i*.5,.34);[M(pizz(c),i*.5+.25,.16,.25) for c in ch]
for i,m in enumerate([67,69,71,74]):M(pizz(m),i*.5,.24,-.2)
for t,m in [(2.0,79),(2.25,83),(2.5,86),(3.0,84),(3.25,81),(3.5,79)]:M(bell(m),t,.15,.3);M(bell(m-12),t+.02,.06,-.3)   # float: music box
for t,m in [(2.0,55),(2.5,59),(3.0,53),(3.5,57)]:M(pizz(m,1.),t,.2,-.1)
mel=[79,78,79,76,72,76,79,84,83,81,79,77,76,74,71,74,72,76,79,84,86,84,83,81]            # chase: gallop in 1/8 notes
for i,m in enumerate(mel):M(pizz(m,.3),4.5+i*.125,.25,-.25 if i%2 else .25)
for i in range(12):M(tuba([36,43][i%2]+(5 if 4<=i<8 else 0),.13),4.5+i*.25,.33);M(pizz(60+(5 if 4<=i<8 else 0),.2),4.625+i*.25,.13)
M(tuba(36,.5),8.5,.42)
for t,m in [(9.0,67),(9.25,64),(9.5,62),(9.75,59)]:M(pizz(m),t,.26)
M(tuba(43,.2),9.5,.3)
# --- effects ---
S=lambda x,t,g,p=0.:put('sfx',x,t,g,p)
for i in range(4):   # puff: breath + rubber stretch
    d=.24;t=tt(d);e=np.sin(np.pi*np.minimum(t/d,1))**.6
    S(bp(R.standard_normal(len(t)),700+250*i,2600+500*i)*e,i*.5-.02,.55)
    f=(430+130*i)*(1+.55*(t/d)**1.3)*(1+.03*np.sin(2*np.pi*47*t));ph=2*np.pi*np.cumsum(f)/SR
    S(np.tanh(2.2*np.sin(ph)+.8*np.sin(2.01*ph))*e*(.65+.35*np.sin(2*np.pi*61*t)),i*.5,.13)
t=tt(.35);S(np.sin(2*np.pi*np.cumsum(1500+300*np.sin(2*np.pi*9*t))/SR)*env(t,.01,.12),1.78,.05)
t=tt(1.9);S(bp(R.standard_normal(len(t)),250,900)*np.sin(np.pi*t/1.9)**2,2.0,.12)          # lift-off air
def rasp(d,f0,f1,fl=.18,seed=1):
    r=np.random.default_rng(seed);t=tt(d);w=lp(r.standard_normal(len(t)),14)
    w/=np.abs(w).max();f=(f0+(f1-f0)*(t/d))*(1+fl*w+.12*np.sin(2*np.pi*6.5*t))
    ph=np.cumsum(f)/SR;p=(ph%1);pulse=np.exp(-p*7)-.14
    n=r.standard_normal(len(t));x=pulse*(1+.5*n)
    return np.tanh((bp(x,180,520)*1.5+bp(x,800,1700)*1.3+bp(x,2300,4200)*.5)*2)
t=tt(.13);S(rasp(.13,150,230,seed=3)*np.sin(np.pi*t/.13),4.08,.32)                            # the tiny warning pip
d=3.0;t=tt(d);x=rasp(d,120,250,seed=5);sq=np.sin(2*np.pi*np.cumsum(620+230*np.sin(2*np.pi*1.33*t)+90*np.sin(2*np.pi*31*t))/SR)
gate=np.where(t>2.35,(np.sin(2*np.pi*(9-2*(t-2.35))*t)>-.2),1.);gate=lp(gate,60)
e=np.minimum(t/.012,1)*np.minimum((d-t)/.03,1)*(1-.25*t/d)*gate
S((x*.8+sq*.16*(t<2.4)+bp(R.standard_normal(len(t)),2500,7000)*.12)*e,4.5,.34,.75*np.sin(2*np.pi*t/1.0))
for tk,p in [(5.25,-.6),(6.25,.6)]:                                                           # bonks: lamp, cupboard
    t=tt(.6);S((np.sin(2*np.pi*(523 if p<0 else 170)*t)+.5*np.sin(2*np.pi*(1411 if p<0 else 340)*t))*np.exp(-t*(7 if p<0 else 22)),tk,.42,p)
t=tt(.3);S((np.sin(2*np.pi*np.cumsum(150*np.exp(-t*14)+45)/SR)*1.2+bp(R.standard_normal(len(t)),400,2200)*.8)*np.exp(-t*17),7.5,.75)   # splat
d=.62;t=tt(d);f=880-330*(t/d)+60*np.sin(2*np.pi*5*t);ss=np.sin(2*np.pi*np.cumsum(f)/SR+1.6*np.sin(2*np.pi*np.cumsum(f*1.01)/SR))
S(bp(ss*(.6+.4*np.sign(np.sin(2*np.pi*38*t+2*np.sin(2*np.pi*3*t)))),500,5000)*np.sin(np.pi*t/d)**.5,7.72,.17)                         # nose down the glass
t=tt(.4);S(np.sin(2*np.pi*np.cumsum(95*np.exp(-t*9)+48)/SR)*np.exp(-t*11)+lp(R.standard_normal(len(t)),700)*np.exp(-t*45)*1.4,8.5,.85)  # landing
for i in range(5):t=tt(.12);S(np.sin(2*np.pi*(2100+430*(i%3))*t)*np.exp(-t*45),8.56+i*.075-i*i*.004,.07*(1-i*.15),.5)                    # crockery rattle
t=tt(.34);S(np.sin(2*np.pi*np.cumsum(500+500*(t/.34)**2+25*np.sin(2*np.pi*22*t))/SR)*np.minimum(t/.03,1)*np.minimum((.34-t)/.01,1),4.17,.09)   # pressure rising
t=tt(.34);S(np.sin(2*np.pi*np.cumsum(1700-1150*(t/.34))/SR)*np.minimum(t/.03,1)*np.minimum((.34-t)/.01,1),8.16,.10)                              # falling whistle
# room
L=int(.5*SR);ir=R.standard_normal((L,2))*np.exp(-np.arange(L)/SR*13)[:,None];ir=np.stack([bp(ir[:,c],250,5500) for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
def room(x,g):
    y=np.stack([fftconvolve(np.tile(x[:,c],2),ir[:,c])[N:2*N] for c in(0,1)],1);return x+g*y
m=room(out['mus'],.16)*.85+room(out['sfx'],.13)
tone=np.stack([lp(np.tile(R.standard_normal(N),2),350)[N:] for _ in(0,1)],1);x=np.arange(N)/N
m+=tone*.006
m=np.tanh(m*1.1);m*=.8/np.abs(m).max();sf.write('mix_raw.wav',m,SR)
