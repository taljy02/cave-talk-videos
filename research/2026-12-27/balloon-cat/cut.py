import sys,torch,cv2,numpy as np
from transformers import AutoModelForImageSegmentation
torch.set_num_threads(2)
m=AutoModelForImageSegmentation.from_pretrained('m/bi',trust_remote_code=True).float().eval()
for f in sys.argv[1:]:
    im=cv2.imread(f'g/{f}.png')[:,:,::-1];h,w=im.shape[:2]
    x=torch.from_numpy(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA).copy()).permute(2,0,1).float()/255
    x=(x-torch.tensor([.485,.456,.406])[:,None,None])/torch.tensor([.229,.224,.225])[:,None,None]
    with torch.no_grad():a=m(x[None])[-1].sigmoid()[0,0].numpy()
    a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1);cv2.imwrite(f'g/{f}_a.png',(a*255).astype(np.uint8));print(f,a.mean())
