"""thumbnail.png (1080x1920): a frame of shot 5 (she rides the slipper, he looks the wrong way) + the title. Run after build.py."""
import re, pathlib, subprocess
H = pathlib.Path(__file__).parent; h = (H / "hf/index.html").read_text()
h = re.sub(r'<div class="tag clip".*?</div>\n?', "", h); h = re.sub(r"const CAPS = .*?;\n", "const CAPS = [];\n", h)
T = '<div id="hook" style="top:130px;left:0;right:0;white-space:nowrap;line-height:.95;letter-spacing:-2px"><div style="font-size:190px;color:#fff;-webkit-text-stroke:30px #14181f">WHERE</div><div style="font-size:230px;color:#ffe14a;-webkit-text-stroke:34px #14181f;transform:rotate(-2deg)">IS SHE?!</div></div>'
import json; T5 = [x for x in json.loads((H / "timing.json").read_text())["shots"] if x[0] == 5][0][1] + 1.9
h = re.sub(r'<div id="hook">.*?</div>', T, h); h = re.sub(r'tl\.to\("#hook".*?\n', "\n", h); (H / "hf/thumb.html").write_text(h)
JS = """const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [d,o]=process.argv.slice(1);
const s=http.createServer((q,r)=>fs.readFile(path.join(d,q.url.split('?')[0]),(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':/js$/.test(q.url.split('?')[0])?'text/javascript':/html/.test(q.url)?'text/html':'application/octet-stream'});r.end(b)})).listen(8766,async()=>{
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:8766/thumb.html');
await p.waitForFunction(()=>window.__hf&&window.__hf.buildReady&&window.__hf.buildReady.kit3d,null,{timeout:20000});await p.evaluate(()=>Promise.all(Object.values(window.__hf.buildReady)));await p.evaluate(()=>{window.dispatchEvent(new CustomEvent('hf-seek',{detail:{time:TIME}}))});await p.screenshot({path:o});await b.close();s.close()})""".replace("TIME", str(T5))
subprocess.run(["node", "-e", JS, "--", str(H / "hf"), str(H / "thumbnail.png")], check=True); (H / "hf/thumb.html").unlink()
