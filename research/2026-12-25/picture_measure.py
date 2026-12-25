import cv2,sys,numpy as np
f=sys.argv[1]; c=cv2.VideoCapture(f); fps=c.get(5); n=int(c.get(7)); st=max(1,round(fps/8)); P=None; L=[];S=[];C=[];E=[];M=[];cut=[];i=0;dark=[]
while True:
    ok=c.grab()
    if not ok: break
    if i%st==0:
        _,x=c.retrieve(); x=cv2.resize(x,(180,320)); g=cv2.cvtColor(x,cv2.COLOR_BGR2GRAY); h=cv2.cvtColor(x,cv2.COLOR_BGR2HSV); L.append(g.mean());C.append(g.std());S.append(h[...,1].mean());E.append((cv2.Canny(g,60,140)>0).mean()*100)
        lab=cv2.cvtColor(x,cv2.COLOR_BGR2LAB).reshape(-1,3); dark.append(len(np.unique((lab//24),axis=0)))
        if P is not None:
            H=lambda a:cv2.normalize(cv2.calcHist([a],[0,1],None,[16,16],[0,180,0,256]),None,1,0,cv2.NORM_L1); d=cv2.compareHist(H(h),H(P[1]),cv2.HISTCMP_BHATTACHARYYA); cut.append(d>0.45)
            fl=cv2.calcOpticalFlowFarneback(P[0],g,None,.5,2,15,2,5,1.1,0); M.append(np.median(np.abs(fl).sum(2)) if not cut[-1] else np.nan)
        P=(g,h)
    i+=1
M=np.array(M); m=lambda v:np.nanmean(v); d=n/fps
print(f"{f.split('/')[-1][:22]:22} {d:5.1f}s luma {m(L):4.0f} contrast {m(C):3.0f} sat {m(S):4.0f} detail {m(E):4.1f}% colours {m(dark):3.0f} camera-moving {np.nanmean(M>0.12)*100:3.0f}% speed {np.nanmedian(M):.2f} cuts {sum(cut)} avg shot {d/(sum(cut)+1):.1f}s")
