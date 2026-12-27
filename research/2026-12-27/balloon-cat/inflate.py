# inflate(s): cat cutout -> premultiplied BGRA float, same canvas; s=0 is the untouched photo, s=1 a sphere
import cv2,sys,os,numpy as np
Q=2 if '--full' in sys.argv else 1     # 2 = work at double resolution
im=cv2.imread('g/cat_1_x2.png' if Q==2 else 'g/cat_1.png').astype(np.float32);A=cv2.imread('g/cat_1_a.png',0).astype(np.float32)/255
z=A[540:690,:207];z[cv2.erode((z>.9).astype(np.uint8),np.ones((3,3)))==0]*=.0;A[540:690,:207]=cv2.GaussianBlur(z,(0,0),1.)
PAD=0
H,W=A.shape;A1=A;A=cv2.resize(A,None,fx=Q,fy=Q,interpolation=cv2.INTER_CUBIC).clip(0,1) if Q>1 else A
Y,X=np.mgrid[0:H*Q,0:W*Q].astype(np.float32)/Q
P=np.dstack([im*A[...,None],A*255])
body=(A1>.5).copy();body[:, :135]=False                          # ignore tail for the profile
xs=[np.where(r)[0] for r in body]
l=np.array([x[0] if len(x) else np.nan for x in xs]);r=np.array([x[-1] if len(x) else np.nan for x in xs])
ok=~np.isnan(l);yy=np.arange(H);l=np.interp(yy,yy[ok],l[ok]);r=np.interp(yy,yy[ok],r[ok])
g=lambda v:cv2.GaussianBlur(v.astype(np.float32).reshape(-1,1),(1,61),0).ravel()
c=g((l+r)/2);w=g((r-l)/2)+6;w[990:]=w[990];c[990:]=c[990]
Y0=np.arange(H)
hm=np.clip((672-Y-.00125*(X-365)**2*-1)/46,0,1)                  # head keeps its shape, lower edge follows the ruff
hm=hm*hm*(3-2*hm)
def warp(src,mx,my):return cv2.remap(src,mx.astype(np.float32)*Q,my.astype(np.float32)*Q,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0).clip(0,255)
def over(a,b):return a+b*(1-a[...,3:4]/255)
import os
EY=np.zeros(X.shape,np.float32)
for ex,ey in((303,501),(422,499)):EY=np.maximum(EY,np.exp(-(((X-ex)/43)**2+((Y-ey)/36)**2)**3))
def _pt(n):
    f=f'g/{n}_1.png'
    if not os.path.exists(f):return None
    o=P.copy();o[350*Q:700*Q,187*Q:537*Q,:3]=cv2.resize(cv2.imread(f),(350*Q,350*Q),interpolation=cv2.INTER_AREA);return o
SH,WD=_pt('shut'),_pt('wide')
def eyes(shut,wide):
    q=P
    for pt,k in((WD,wide),(SH,shut)):
        if k>0 and pt is not None:
            m=(EY*k)[...,None];q=q.copy();q[...,:3]=q[...,:3]*(1-m)+pt[...,:3]*m
    return q
def inflate(s,puff=0.,shut=0.,wide=0.):
    if s<=0 and puff==0 and shut==0 and wide==0:return P.copy()
    R=335.;cy=870.;yb=1168.
    # body: rows stretched to a sphere, feet stay planted at the bottom
    yy=np.arange(H*Q)/Q;cc=np.interp(yy,Y0,c);w0=np.interp(yy,Y0,w)
    half=np.sqrt(np.maximum(R*R-(yy-cy)**2,0));tgt=w0+(np.maximum(half,60)-w0)*s;tgt=np.where(yy>yb,w0+0,tgt);fd=np.clip((1165-yy)/110,0,1);tgt=np.where(yy>1000,w0+(np.maximum(half,w0)-w0)*s*fd*fd*(3-2*fd),tgt)
    ct=cc+(362-cc)*s;u=(X-ct[:,None])/tgt[:,None]
    f=u*(1-.35*s)+.35*s*np.where(np.abs(u)<1,2/np.pi*np.arcsin(np.clip(u,-1,1)),u)
    v=(Y-cy)/R;sy=Y+s*28*np.sin(np.clip(v,-1,1)*np.pi)
    lo=668+(Y-560)*.35;e_=min(s/.3,1);sy=(sy+((sy+lo+np.sqrt((sy-lo)**2+900))/2-sy)*e_).astype(np.float32)
    b=warp(P,np.interp(sy,Y0,c)+f*np.interp(sy,Y0,w),sy)
    b*=np.clip((Y-(560-30*s))/60,0,1)[...,None]
    lx=-.45;ly=-.55;nz=np.sqrt(np.clip(1-u*u-v*v,0,1));sh=np.clip((u*lx+v*ly+nz*.75),-.3,1.1)
    b[...,:3]*=(1+s*(.42*sh-.24)*np.clip((yb-Y)/80,0,1))[...,None]
    # head: lifted a little, cheeks puffed
    hx,hy=362,520;k=1+.05*s;x=(X-hx)/k+hx;y=(Y-hy+34*s)/k+hy
    q=np.exp(-(((x-hx)/150)**2+((y-600)/75)**2)**2)*(.16*s+.22*puff);x=x-(x-hx)*q
    h=warp(eyes(shut,wide)*hm[...,None],x,y)
    return over(h,b)
if __name__=='__main__':
    bg=np.full((H,W,3),(205,208,210),np.float32);o=[]
    for s,p,bl in((0,0,0),(.35,.6,0),(.7,.3,1),(1,0,0)):
        a=inflate(s,p,bl,float(s==1));o.append(a[...,:3]+bg*(1-a[...,3:]/255))
    cv2.imwrite('g/warp1.png',np.clip(inflate(1)[...,:3]+bg*(1-inflate(1)[...,3:]/255),0,255).astype(np.uint8));cv2.imwrite('t.png',cv2.resize(np.hstack(o),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
