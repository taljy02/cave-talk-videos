# usage: gen.py jobs.json  ([{name,prompt,w,h,seeds}]) ; encodes text first, then frees it
import torch,json,sys,gc,time
from diffusers import ZImageImg2ImgPipeline,ZImagePipeline,ZImageTransformer2DModel,AutoencoderKL,FlowMatchEulerDiscreteScheduler
from transformers import AutoTokenizer,AutoModel
torch.set_num_threads(4);D=torch.bfloat16
jobs=json.load(open(sys.argv[1]))
tok=AutoTokenizer.from_pretrained('m/z/tokenizer');te=AutoModel.from_pretrained('m/z/text_encoder',dtype=D)
p=ZImagePipeline(scheduler=None,vae=None,text_encoder=te,tokenizer=tok,transformer=None)
E={}
with torch.no_grad():
    for j in jobs:E[j['name']]=p.encode_prompt(j['prompt'],device='cpu',do_classifier_free_guidance=False)[0]
del te,p;gc.collect();print('encoded',flush=True)
tr=ZImageTransformer2DModel.from_single_file('m/zt/split_files/diffusion_models/z_image_turbo_bf16.safetensors',config='m/z/transformer',torch_dtype=D)
vae=AutoencoderKL.from_pretrained('m/z/vae',torch_dtype=torch.float32)
_e=vae.encode
vae.encode=lambda x,*a,**k:_e(x.float(),*a,**k)
s=FlowMatchEulerDiscreteScheduler.from_pretrained('m/z/scheduler')
p=ZImagePipeline(scheduler=s,vae=vae,text_encoder=None,tokenizer=None,transformer=tr)
from PIL import Image
q=ZImageImg2ImgPipeline(scheduler=s,vae=vae,text_encoder=None,tokenizer=None,transformer=tr)
for j in jobs:
    for sd in j['seeds']:
        t=time.time()
        X=dict(image=Image.open(j['init']).convert('RGB'),strength=j['strength']) if 'init' in j else {}
        im=(q if X else p)(**X,prompt_embeds=E[j['name']],width=j['w'],height=j['h'],num_inference_steps=j.get('steps',8),guidance_scale=0.0,generator=torch.Generator().manual_seed(sd)).images[0]
        im.save(f"g/{j['name']}_{sd}.png");print(j['name'],sd,round(time.time()-t),'s',flush=True)
