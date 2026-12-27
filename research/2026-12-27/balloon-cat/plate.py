import torch,cv2,numpy as np
torch.set_num_threads(2)
im=cv2.imread('g/cat_1.png')[:,:,::-1].copy();a=cv2.imread('g/cat_1_a.png',0)
k=cv2.dilate((a>8).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(45,45)))
k[1040:1215,90:600]=1   # contact shadow
m=torch.jit.load('m/lama/big-lama.pt',map_location='cpu').eval()
with torch.no_grad():o=m(torch.from_numpy(im).permute(2,0,1)[None].float()/255,torch.from_numpy(k)[None,None].float())
o=(o[0].permute(1,2,0).numpy()*255).clip(0,255).astype(np.uint8);cv2.imwrite('g/plate0.png',o[:,:,::-1])
