import cv2,numpy as np,os,sys,math
from functools import lru_cache
from inflate import inflate,over,Q
cv2.setNumThreads(1)
FPS=30;NF=300
OUT=(1080,1920) if '--full' in sys.argv else (432,768);K=OUT[0]/720
rd=lambda f:cv2.imread(f).astype(np.float32) if os.path.exists(f) else None
plate=rd('g/plate_x2.png');
if plate is None:plate=cv2.resize(rd('g/plate_1.png') if os.path.exists('g/plate_1.png') else rd('g/plate0.png'),(1440,2560),interpolation=cv2.INTER_CUBIC)
lamp=cv2.imread('g/lamp.png',-1);lamp=None if lamp is None else lamp.astype(np.float32)
def load(n):
    im=rd(f'g/{n}_1.png');a=cv2.imread(f'g/{n}_1_a.png',0)
    if im is None or a is None:return None
    a=a.astype(np.float32);return np.dstack([im*(a/255)[...,None],a])
ball=load('ball');glass=load('press')
ease=lambda x:(lambda u:u*u*(3-2*u))(min(max(x,0),1))
def kf(t,k):   # smooth (Catmull-Rom) keyframes: [(t,v...)]
    if t<=k[0][0]:return np.array(k[0][1:],float)
    if t>=k[-1][0]:return np.array(k[-1][1:],float)
    i=max(j for j in range(len(k)) if k[j][0]<=t);g=lambda j:np.array(k[min(max(j,0),len(k)-1)][1:],float)
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);u=(t-k[i][0])/(k[i+1][0]-k[i][0])
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
PUFF=[0,.5,1.,1.5]
def size(t):   # inflation while seated: four puffs with a rubbery overshoot
    s=0
    for i,p in enumerate(PUFF):
        x=t-p
        if x>0:s+=.25*(1+.75*math.exp(-x*9)*math.cos(x*30)-1.75*math.exp(-x*26))
    return s
def bump(t,at,d):return max(0,1-abs(t-at)/d)
blink=lambda t:max(ease(bump(t,3.2,.12)*1.6),ease(bump(t,8.95,.1)*1.6),ease(bump(t,9.45,.17)*2.2))
wide=lambda t:float(4.08<=t<4.6)
@lru_cache(8)
def cat(s,p,b,w):return inflate(s,p,b,w)
def sprite(t):
    q=lambda v,n=100:round(v*n)/n
    if t<2:x=max([math.exp(-((t-p-.06)/.07)**2) for p in PUFF]);return cat(q(max(size(t),0)),q(x*.8,20),q(blink(t),10),0.),0
    if t<4.5:
        w=cat(1.,q((.15+.15*math.sin(t*9))*ease((t-2)/.3),10),q(blink(t),10),q(wide(t),10));return w,1
    if t<7.5:return cat(q(1-ease((t-4.5)/2.9)*.95,20),.3,0.,1.),0
    return cat(0.,0.,q(blink(t),10),0.),0
FL=[(4.5,360,560,.92,0),(4.7,560,380,.72,35),(4.97,300,300,.62,150),(5.25,150,250,.46,300),(5.6,410,690,.72,385),(5.9,540,760,.66,500),(6.25,590,330,.46,650),(6.62,230,640,.70,735),(6.93,170,330,.42,900),(7.2,430,430,.40,1050),(7.5,360,640,3.3,1080)]
def pose(t):   # x,y of the sphere centre (scene units), scale, rot, sx, sy
    if t<2:return 362,870,1,0,1,1
    if t<4.5:
        u=t-2;h=272*ease(u/2.1)+7*math.sin(u*5)*ease(u);sq=.06*math.exp(-u*5)*math.sin(u*22)
        r=5*math.sin(u*2.1)*ease(u);j=0
        if t>4.1:j=2.2*math.sin(t*170);sq+=.05*math.sin(t*75)
        return 362+14*math.sin(u*1.5)*ease(u)+j,870-h,1-.06*ease(u/2),r,1+sq,1-sq
    if t<7.5:x,y,s,r=kf(t,FL);return x,y,s,r,.9,1.1
    if t<8.5:u=(t-8.17)/.33;return 362,870-1150*(1-u*u) if u>0 else -900,1,0,.93,1.09
    u=t-8.5;q=.30*math.exp(-u*7.5)*math.cos(u*27);return 362,870,1,0,1+q*.8,1-q
def cam(t):   # centre x,y, zoom, roll
    z=1.05;cx,cy=360,640;ro=0
    if t<2:
        for p in PUFF:z+=.075*ease((t-p)/.09);cy_=650
        cy=640+ (30*ease(t/1.6))
    elif t<4.5:e=ease((t-2)/1.4);z=1.35-.27*e+.12*ease((t-3.7)/.7);cy=670-55*e-60*ease((t-3.7)/.7)
    elif t<7.5:
        x,y,_,_=kf(t-.07,FL);z=1.2;cx=360+(x-360)*.16;cy=640+(y-640)*.14;ro=2.6*math.sin((t-4.5)*4.4)*ease((t-4.5)/.3)*ease((7.5-t)/.3)
    else:z=1.05+.15*(1-ease((t-7.5)/.5))+.05*ease((t-8.75)/.5)*ease((9.98-t)/.45)
    for at,a in((0,5),(.5,6),(1,7),(1.5,9),(4.5,16),(5.25,13),(6.25,15),(7.5,30),(8.5,26)):
        u=t-at
        if 0<=u<.5:cx+=a*.5*math.sin(u*95)*math.exp(-u*11);cy+=a*math.sin(u*78)*math.exp(-u*11)
    w=2*math.pi*t/10;cx+=2.4*math.sin(3*w)+1.2*math.sin(7*w);cy+=2.2*math.sin(4*w+1)                 # handheld, periodic for the loop
    m=1/z;cx=min(max(cx,360*m+8),720-360*m-8);cy=min(max(cy,640*m+4),1280-640*m-4);return cx,cy,z,ro
def cmat(t):
    cx,cy,z,ro=cam(t);a=math.radians(ro);z*=K*(1+abs(a)*1.1);c,s=math.cos(a)*z,math.sin(a)*z
    return np.array([[c,-s,OUT[0]/2-c*cx+s*cy],[s,c,OUT[1]/2-s*cx-c*cy],[0,0,1]])
def draw(src,M,interp=cv2.INTER_AREA):
    return cv2.warpAffine(src,M[:2],OUT,flags=cv2.INTER_CUBIC if abs(np.linalg.det(M[:2,:2]))>.5 else cv2.INTER_LINEAR,borderValue=0).clip(0,255)
def smat(x,y,s,r,sx,sy,ax,ay,k=1.):
    a=math.radians(r);c,n=math.cos(a)*s,math.sin(a)*s
    return np.array([[c,-n,x],[n,c,y],[0,0,1]])@np.diag([sx,sy,1])@np.array([[k,0,-ax],[0,k,-ay],[0,0,1]])
def shadow(bg,C,x,w,h,g):
    if g<=.01:return bg
    L=np.zeros((320,180),np.float32);cv2.ellipse(L,(int(x/4),285),(int(w/4),int(h/4)),0,0,360,1.,-1);L=cv2.GaussianBlur(L,(0,0),6)
    m=cv2.warpAffine(L,(C@np.diag([4,4,1]))[:2],OUT);return bg*(1-g*m[...,None]*np.array([.98,.9,.8],np.float32))
puffs=[(4.52+i*.085,) for i in range(33)]
bl=np.zeros((64,64),np.float32);yy,xx=np.mgrid[-1:1:64j,-1:1:64j];bl=(np.clip(1-(xx**2+yy**2),0,1)**1.6*255).astype(np.float32);bl=np.dstack([bl*.97,bl*.98,bl,bl])
def one(t,spr,isball):
    C=cmat(t);bg=cv2.warpAffine(plate,(C@np.diag([.5,.5,1]))[:2],OUT,flags=cv2.INTER_AREA if K<1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    if lamp is not None:
        u=t-5.25;an=17*math.exp(-u*.95)*math.sin(u*7.5) if u>0 else 0.;an*=ease((9.9-t)/.8)
        bg=over(draw(lamp,C@smat(38,-60,1,an,1,1,38,-60)),np.dstack([bg,np.full(bg.shape[:2],255,np.float32)]))[...,:3]
    x,y,s,r,sx,sy=pose(t);S=size(t) if t<2 else(1 if t<4.5 else 0)
    if t<4.5 or t>8.17:
        lift=(870-y)/300;g=max(0,1-lift*.8);bg=shadow(bg,C,x-8,(185+135*S)*(1+.25*lift),30+16*lift,.62*g);bg=shadow(bg,C,x,130+60*S,12,.55*max(0,1-lift*7))
    for(p,)in puffs:
        a=t-p
        if 0<a<.65 and p<7.3:
            px,py,ps,_=kf(p,FL);R_=ps*(28+95*a);q=draw(bl*(.34*(1-a/.65)**1.5),C@smat(px,py,R_/32,0,1,1,32,32));bg=bg*(1-q[...,3:]/255)+q[...,:3]
    if t<7.5 or t>=8.17:
        k=1
        if t<4.5 or t>=8.17:M=smat(x,y+335*s-(0),s,r,sx,sy,362,870+335)if t>=8.17 or t<2.15 else smat(x,y,s,r,sx,sy,362,870)
        else:M=smat(x,y,s,r,sx,sy,362,800-270*ease((t-6.9)/.3))
        if t<2.15 and t>=2:M=smat(x,y+335*s,s,r,sx,sy,362,1205)
        c=draw(spr,C@M@np.diag([1/Q,1/Q,1]));bg=bg*(1-c[...,3:]/255)+c[...,:3]
    if 7.5<=t<8.2 and glass is not None:
        u=t-7.5;sl=ease((u-.22)/.46)**1.5*1330+26*ease(u/.2);w=.10*math.exp(-u*11)*math.cos(u*40)
        c=draw(glass,np.diag([K,K,1])@smat(360+5*math.sin(u*40)*ease(u*5),640+sl,1.12-.05*ease(u*8),2.5*math.sin(u*9),1+w,1-w+.10*ease((u-.22)/.4),360,940));bg=bg*(1-c[...,3:]/255)+c[...,:3]
    return bg
rng=np.random.default_rng(3);GR=[rng.normal(0,1.6,(OUT[1],OUT[0],1)).astype(np.float32) for _ in range(5)]
def frame(i):
    t=i/FPS;spr,b=sprite(t);n=12 if 4.5<=t<7.5 else(9 if 8.17<=t<8.5 else 1)
    f=sum(one(t+j/n/FPS*.5 if n>1 else t,spr,b) for j in range(n))/n
    return (f+GR[i%5]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    from multiprocessing import Pool
    ids=range(NF)
    if '--sheet' in sys.argv:
        ts=[float(x) for x in sys.argv[sys.argv.index('--sheet')+1].split(',')]
        with Pool(3) as p:fr=p.map(frame,[int(t*FPS+.01) for t in ts])
        n=8;fr=[cv2.resize(f,(250,444),interpolation=cv2.INTER_AREA) for f in fr];fr+=[fr[0]*0]*(-len(fr)%n)
        cv2.imwrite('sheet.png',np.vstack([np.hstack(fr[j:j+n]) for j in range(0,len(fr),n)]))
    else:
        import subprocess
        v=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','%dx%d'%OUT,'-r','30','-i','-','-i','mix.wav','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-t','10','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
        with Pool(4) as p:
            for f in p.imap(frame,ids,chunksize=4):v.stdin.write(f.tobytes())
        v.stdin.close();v.wait()
