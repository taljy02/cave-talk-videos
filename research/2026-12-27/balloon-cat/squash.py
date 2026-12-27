import cv2,numpy as np
im=cv2.imread('g/glass_1.png').astype(np.float32);W,H=720,1280
Y,X=np.mgrid[-300:H,0:W].astype(np.float32)
sx=(X-360)*.70+370;sy=(Y-690)*.66+700                 # crop in (taller = pulled up)
cx,cy=370,725
d=np.sqrt(((sx-cx)/215)**2+((sy-cy)/200)**2);k=np.exp(-d**2.6)
sx=sx-(sx-cx)*.50*k-26*k*np.sin((sy-cy)/70);sy=sy-(sy-cy)*.30*k+20*k   # nose and lips spread sideways and smear
sx+=9*np.sin(sy/31)*np.exp(-((sy-880)/70)**2)
sx=np.where(sy<520,sx,sx);o=cv2.remap(im,sx,sy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
p=np.exp(-((((X-365)/265)**2+((Y-745)/215)**2)**3))[...,None]          # contact patch: paler, brighter
o=o*(1-.13*p)+np.array([222,222,240],np.float32)*.13*p+6*p
f=np.exp(-((((X-365)/330)**2+((Y-760)/290)**2)**2))-np.exp(-((((X-365)/265)**2+((Y-745)/215)**2)**3));f=cv2.GaussianBlur(np.clip(f,0,1),(0,0),14)[...,None]
o=o*(1-.42*f)+235*.42*f                                                 # breath fog ring
cv2.imwrite('g/press.png',o.clip(0,255).astype(np.uint8))
a=cv2.imread('g/glass_1_a.png',0).astype(np.float32)
yy,xx=np.mgrid[0:1280,0:720];rim=np.sqrt(((xx-372)/392.)**2+((yy-640)/545.)**2)          # stay inside the round glass, soft edge
a*=np.where(yy<420,np.clip((1.0-rim)/.07,0,1),1);a=cv2.remap(a.astype(np.float32),sx,sy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);a[560:]=255
cv2.imwrite('g/press_1_a.png',a.clip(0,255).astype(np.uint8));cv2.imwrite('g/press_1.png',o.clip(0,255).astype(np.uint8))
