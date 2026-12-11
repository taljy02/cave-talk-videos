"""Makes hf/vertical.html (1080x1920, TikTok/Shorts) from hf/index.html: same timing, scenes and audio;
text moved clear of the right-side buttons and the bottom caption area."""
import pathlib
s = pathlib.Path("hf/index.html").read_text()
def R(a, b):
    global s
    assert a in s, a[:80]; s = s.replace(a, b)
R('content="width=1920, height=1080"', 'content="width=1080, height=1920"')
R("html, body {{ width: 1920px; height: 1080px;".replace("{{", "{"), "html, body { width: 1080px; height: 1920px;")
R("#root { position: relative; width: 1920px; height: 1080px;", "#root { position: relative; width: 1080px; height: 1920px;")
R("#gl { position: absolute; inset: 0; width: 1920px; height: 1080px; }", "#gl { position: absolute; inset: 0; width: 1080px; height: 1920px; }")
R('data-width="1920" data-height="1080"', 'data-width="1080" data-height="1920"')
R('width="1920" height="1080"></canvas>', 'width="1080" height="1920"></canvas>')
R('<script src="assets/gsap.min.js"></script>', '<script>window.VERT = true;</script>\n    <script src="assets/gsap.min.js"></script>')
R(".sub { position: absolute; left: 260px; right: 260px; bottom: 70px;", ".sub { position: absolute; left: 60px; right: 170px; bottom: 430px;")
R(".chapter { position: absolute; left: 80px; top: 70px; }", ".chapter { position: absolute; left: 60px; top: 170px; }")
R('style="top: 230px; font-size: 150px;"', 'style="top: 330px; font-size: 128px;"')
R('style="top: 250px; font-size: 120px; color: var(--cream);"', 'style="top: 330px; font-size: 84px; color: var(--cream);"')
R('<div class="big" style="left: 1580px; right: auto; top: 470px; font-size: 96px; text-align: left;"><span id="hN">0</span> m<small style="font-size: 30px; text-align:left;">',
  '<div class="big" style="top: 330px; font-size: 120px;"><span id="hN">0</span> m<small style="font-size: 40px;">')
R('style="left: 120px; top: 200px;"><h3>TALLEST', 'style="left: 60px; top: 1130px;"><h3>TALLEST')
R('style="left: 1450px; top: 150px; width: 360px;', 'style="left: 60px; top: 330px; width: 360px;')
R('style="left: 120px; top: 200px; max-width: 560px;"', 'style="left: 60px; top: 330px; max-width: 800px;"')
for a, b in [("left: 1140px; top: 170px;", "left: 60px; top: 330px;"), ("left: 1140px; top: 242px;", "left: 60px; top: 402px;"),
             ("left: 1240px; top: 230px; width: 560px;", "left: 160px; top: 390px; width: 700px;"),
             ("left: 1140px; top: 322px;", "left: 60px; top: 482px;"), ("left: 1240px; top: 310px; width: 560px;", "left: 160px; top: 470px; width: 700px;")]:
    R(a, b)
R('tl.to("#fWet", { width: 280,', 'tl.to("#fWet", { width: 350,')
s = s.replace('style="left: 120px; top: 200px;"><h3>HATNUB', 'style="left: 60px; top: 330px;"><h3>HATNUB').replace('style="left: 120px; top: 200px;"><h3>GRANITE', 'style="left: 60px; top: 330px;"><h3>GRANITE')
R('style="top: 190px; font-size: 130px;"><span id="ageN">', 'style="top: 330px; font-size: 128px;"><span id="ageN">')
pathlib.Path("hfv/index.html").write_text(s)  # hfv/ = vertical project folder; its assets/ is a copy of hf/assets
print("hfv/index.html written")
