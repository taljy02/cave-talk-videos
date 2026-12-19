"""Writes keyframes.json + keyframes.md: shot-by-shot motion keyframes for the mosquito Short (owner's Shots 1-20; long shots split a/b/c),
timed from timing.json (the real Will narration). Times inside a shot are fractions of the shot (0 = first frame, 1 = cut), the same local
clock scenes.js uses (lt/2). Feed keyframes.json to an AI video tool or read keyframes.md as a dope sheet; scenes.js is the rendered version."""
import json, pathlib
HERE = pathlib.Path(__file__).parent; T = json.loads((HERE / "timing.json").read_text()); W = json.loads((HERE / "vo/hype/words.json").read_text())
SH = {c: (a, b) for c, a, b, l in T["shots"]}
# case: (owner shot, light, camera [start, end, ease], keyframes [(frac, pose/action, ease/overshoot note)], sfx [(frac, cue)])
K = {
 1:   ("1", "LAMP>BLUE", ["foot of bed, low, wide", "closer on the nightstand, head on pillow in frame", "inOut push-in"],
       [(0.0, "head on pillow, smile; arm out of duvet hovering over lamp button", ""), (0.15, "arm lifts 3 cm (anticipation)", "4 f"), (0.3, "palm slams button down 8 mm", "in-cubic"),
        (0.3, "lamp light cuts to moonlight; camera shake 1 %", "1 f snap"), (0.45, "eyes shut, relieved smugshut smile", "hold to cut")], [(0.3, "plastic CLICK"), (0.4, "whispered 'Finally…' (optional)")]),
 2:   ("2", "BLUE", ["pointed off to the side", "extreme close-up on ear and face", "whip-pan out-cubic in the first 0.17"],
       [(0.0, "eyes shut; mosquito enters frame left", ""), (0.2, "figure-eight loop 1 past the ear, roll ±0.3", "sine path"), (0.45, "eyes SNAP open to dread, brows up", "2 f, hold"),
        (0.5, "mosquito face goes smug > manic", ""), (1.0, "loop 2 exits frame right", "")], [(0.15, "bzzzz-ZING panned L>R"), (0.45, "tiny eye-snap tick")]),
 3:   ("3", "BLUE", ["low, beside bed, looking at chest", "tilted up to the pillow", "out-cubic upward tilt"],
       [(0.0, "smug grin, duvet at chest", ""), (0.08, "duvet dips 2 cm (anticipation)", "3 f"), (0.08, "duvet whips up, billows like a parachute 0.35 m", "sine lift"),
        (0.45, "grin still visible over the edge", "hold 3 f"), (0.55, "duvet lands over the head, head lump forms", "back-out settle"), (0.55, "camera shake 0.8 %", "")], [(0.1, "fabric FWIP"), (0.6, "muffled 'Nice try.' (optional)")]),
 4:   ("4", "BLUE", ["side-track beside her as she drifts", "follows her down to the sheet seam", "out-cubic"],
       [(0.0, "mosquito high near ceiling, manic eyes", ""), (0.2, "breath wisps curl out of the sheet gap (cyan)", "drift"), (0.4, "antennae twitch like radar ±0.15", "14 rad/s"),
        (1.0, "she locks onto the trail, 30 cm above the seam", "")], [(0.2, "low radar-ping hum"), (0.6, "ping")]),
 5:   ("5", "BLUE", ["mid-room", "pulled out wide high in the corner, then snapped back to the mattress", "sine out then in-cubic snap"],
       [(0.0, "plume revealed snaking from the sheet to the window/door", ""), (0.1, "she starts down the trail (scale 1.8 for the wide)", "inOut"), (0.85, "wings fold, missile dive", ""),
        (0.93, "tap on the fabric at the sheet gap; camera shake", "1 f")], [(0.1, "accelerating jet whine"), (0.93, "sharp tap on fabric")]),
 6:   ("6", "RIM", ["low on the floor near the chair", "rising toward the fan dial", "inOut tracking pan"],
       [(0.0, "hero at fan, focus brows, hand cocked back", ""), (0.25, "hand dips back (anticipation)", "3 f"), (0.4, "palm slaps dial to HIGH, knob turns 2.2 rad", "in-cubic, shake 1.2 %"),
        (0.4, "face snaps to shout/determined", ""), (0.4, "blades spin up (in-cubic), curtains start whipping", "")], [(0.4, "heavy plastic CLACK-CLACK-CLACK"), (0.42, "fan roar spin-up")]),
 71:  ("7a", "RIM", ["handheld macro 0.8 m from her", "drifts with her", "jitter 1 cm, 23 rad/s"],
       [(0.0, "she hits the invisible wind wall", ""), (0.0, "tumble starts, roll 4.5 rad/lt, dizzy eyes", "out-cubic travel 0.55 m back"), (0.5, "legs flail ±0.5 at 30 rad/s", ""), (1.0, "still tumbling, lint streaks past", "")],
       [(0.05, "tiny panicked whine, doppler away")]),
 72:  ("7b", "RIM", ["orbit start −0.9 rad", "orbit end +0.9 rad", "inOut orbit 1.6 m"],
       [(0.0, "hero stands in the gale, arms crossed, smugshut", ""), (0.0, "tuft bent back 0.9 rad, flutter 20 Hz", "continuous"), (0.5, "duvet ripples like a flag behind him", ""), (1.0, "hold smug", "")],
       [(0.9, "'Stay out.' (optional, Option A gap)")]),
 81:  ("8a", "RIM", ["at mattress height", "craned down to the floor gap", "inOut crane"],
       [(0.0, "she tucks wings (fold), nose-down roll −1.2, stretch y 1.25", ""), (0.0, "dive", "in-cubic"), (0.65, "brakes into hover", "back-out, squash 0.85 > 1.0"), (0.65, "face manic > smug", "")],
       [(0.0, "dive whoosh"), (0.65, "wind roar muffles to near-silence")]),
 82:  ("8b", "RIM", ["floor level, 0.65 m out", "closer along the frame", "linear slow dolly"],
       [(0.0, "she hovers calm beside the bed frame, smug, slow blink", "bob ±1 cm"), (0.0, "wind streaks rush above", ""), (1.0, "tiny smirk held", "")], [(0.0, "muffled eerie quiet, faint wind above")]),
 83:  ("8c", "RIM", ["cross-section, left", "cross-section, right", "inOut lateral dolly"],
       [(0.0, "airflow lines stream from the fan and split over the bed", "linear flow"), (0.0, "still bubble ring beside the mattress pulses ±4 %", ""), (0.0, "she lounges in it, happy eyes (scale 1.5)", "")], [(0.0, "steady wind bed")]),
 9:   ("9", "RIM>WHITE", ["on the wall switch", "tilted up to his squinting face", "inOut whip-tilt from 0.3"],
       [(0.0, "hand on switch, focus face", ""), (0.25, "palm slams switch UP", "in-cubic"), (0.25, "1-frame white flash, room floods white", "flash 0.7 > 0 in 0.12"), (0.3, "face snaps to frown/squint, spots her", "hold")],
       [(0.25, "wall-switch SNAP"), (0.35, "growled 'Got you.' (optional)")]),
 10:  ("10", "WHITE", ["low angle, right of him", "low angle, left (tracks the arc)", "linear truck"],
       [(0.0, "stance wide, pillow in hand", ""), (0.0, "wind-up over the shoulder like a bat", "out-cubic to 0.3"), (0.35, "swing", "in-cubic, 0.22 of shot"),
        (0.5, "pillow stretched 1.6x / squashed 0.75 (smear), lean −0.15", "impact frame, shake 1 %"), (0.5, "feathers burst", "")], [(0.35, "deep rushing WHOOSH"), (0.45, "grunt 'HNGH!'")]),
 111: ("11a", "WHITE", ["extreme close-up 0.42 m", "0.30 m", "linear slow push-in"],
       [(0.0, "slow motion: wings sharp, beating 3 Hz, halo rings", ""), (0.0, "pillow passes beneath her right to left", "linear"), (0.0, "she floats up 2 cm, smug", "out-cubic"), (0.5, "feather drifts past", "")],
       [(0.0, "high THRRRR hum pitched down (slow motion)")]),
 112: ("11b", "WHITE", ["medium", "wide pull-out", "inOut"],
       [(0.05, "pillow slams the nightstand", "in-cubic"), (0.2, "lamp tips 0.9 rad + slides 12 cm", "back-out, stays tipped"), (0.2, "camera shake 1.4 %", ""), (0.25, "hero frozen, disbelief face, arms still extended", "hold"),
        (0.5, "she hovers smugly above, untouched", "")], [(0.05, "comedic WHACK"), (0.2, "lamp clatter")]),
 12:  ("12", "AMBER", ["at his feet", "at his chest, then crash-zoom", "inOut tilt to 0.65, in-cubic crash-zoom 0.7-0.9"],
       [(0.0, "navy tee + shorts", ""), (0.12, "SWAP: squash-stretch pop 0.88/1.12, red pajamas on", "back-out"), (0.25, "collar pop, thumbs-up, proud", ""), (0.6, "grin", "hold")],
       [(0.12, "crisp cloth SNAP"), (0.6, "whispered 'Invisible.' (optional)")]),
 13:  ("13", "POV dark", ["behind her, 2 m out", "1.65 m", "out-cubic point-of-view push-in"],
       [(0.0, "room darkens, only the red pajamas glow (emissive 0.9)", ""), (0.0, "red vignette fades up", ""), (0.1, "reticle shrinks from 1.6x to 0.8x onto his chest", "out-cubic, locks at 0.6"),
        (0.6, "her eyes are red bullseyes, glowing", "")], [(0.1, "BEEP"), (0.6, "lock-on BEEP-BEEP")]),
 14:  ("14", "AMBER", ["tight on forearm and face", "slight drift", "slow drift + hit"],
       [(0.0, "she darts onto the red cuff", "out-cubic, lands at 0.3"), (0.35, "his free hand winds back (anticipation)", "3 f"), (0.43, "SLAP: hand onto his own arm", "in-cubic, shake 1.5 %"),
        (0.45, "face to shout/wince, dust puff off the sleeve", "")], [(0.43, "loud palm SLAP"), (0.48, "'OW—!' (optional, Option A gap)")]),
 15:  ("15", "AMBER", ["low, left-front of nightstand", "closer", "inOut push-in"],
       [(0.0, "tired face, match in hand", ""), (0.18, "match strikes, flame pops", "1 f flare"), (0.3, "match to the wick", "out-cubic"), (0.45, "candle lights, flame dances 19 Hz", ""),
        (0.45, "thick smoke curls up like a shield", "out-cubic build")], [(0.18, "match SCRATCH-WHOOSH"), (0.5, "tired exhale 'Stay back.' (optional)")]),
 161: ("16a", "AMBER", ["high angle 1.6 m", "crash-zoom to 0.8 m", "out-cubic crash-zoom in first 0.18"],
       [(0.0, "she arrows in at his neck", "out-cubic"), (0.35, "lands, proboscis jab", "impact frame, shake 1.6 %"), (0.4, "his eyes bulge (disbelief)", "hold")], [(0.35, "tiny stab 'tk'"), (0.38, "sting zing")]),
 162: ("16b", "AMBER", ["orbit low at the flame", "spiral up into the heat", "inOut spiral"],
       [(0.0, "heat shimmer ribbon + sparks rise", ""), (0.0, "she spirals in, radius 0.35 > 0.12 m, happy eyes", "out-cubic radius, inOut height"), (1.0, "she basks above the flame", "")], [(0.0, "soft crackling wick"), (0.5, "triumphant tiny zzz")]),
 17:  ("17", "AMBER", ["whip onto wrist", "tilt to face", "out-cubic whip in first 0.15, inOut tilt 0.35-0.8"],
       [(0.08, "red bump swells on the wrist", "back-out pop"), (0.4, "eyes drift down to it, weary", ""), (0.4, "shoulders slump, chest −4 cm", "out-cubic")], [(0.1, "tiny ting"), (0.5, "flat 'Seriously?' (optional, Option A gap)")]),
 18:  ("18", "NIGHT", ["wide behind-right", "closer", "inOut tracking"],
       [(0.0, "trudges to the window (3 bouncing steps)", "inOut to 0.4"), (0.4, "both hands shove the sash up", "out-cubic, shake 0.8 % at 0.58"), (0.6, "tired waiter wave", "9 rad/s"),
        (0.6, "she zips out into the night", "linear"), (0.6, "curtains flare inward", "")], [(0.45, "window CREAK"), (0.58, "THUD"), (0.7, "weak 'Go. Be free.' (optional)")]),
 19:  ("19", "NIGHT", ["over his shoulder, high", "pulled back", "inOut pull-back, focus racks to the swarm"],
       [(0.0, "three mosquitoes enter in a V (scale 1.5), manic", "inOut"), (0.5, "they pass over his unaware head toward the bed", ""), (0.0, "curtains flared inward", "")], [(0.0, "three layered rising BZZZ chords")]),
 20:  ("20", "PHONE", ["1.5 m from his face", "1.0 m", "linear deadpan push-in"],
       [(0.0, "sitting up in bed, scrolling, face lit blue, tired", ""), (0.15, "mosquito 1 descends", "out-cubic"), (0.23, "mosquito 2", "out-cubic"), (0.3, "mosquito 3", "out-cubic"),
        (0.5, "he freezes, disbelief, stares into the lens, no blinks", "hold to the end"), (1.0, "HARD CUT to black", "")], [(0.2, "soft notification DING"), (0.3, "triple bzzz chorus")]),
}
out = []
for c, a, b, li in T["shots"]:
    os_, light, cam, keys, sfx = K[c]; d = b - a; vo = " ".join(w["w"] for w in W if a - 0.05 <= w["s"] < b - 0.05)
    out.append({"owner_shot": os_, "case": c, "start": round(a, 3), "end": round(b, 3), "dur": round(d, 2), "vo": vo, "light": light,
                "camera": {"from": cam[0], "to": cam[1], "move": cam[2]},
                "keys": [{"t": round(a + f * d, 2), "frac": f, "action": x, "timing": e} for f, x, e in keys], "sfx": [{"t": round(a + f * d, 2), "cue": s} for f, s in sfx]})
(HERE / "keyframes.json").write_text(json.dumps({"title": "Why You Can't Out-Smart a Mosquito", "fps": 30, "end": T["end"], "shots": out}, indent=1, ensure_ascii=False))
md = ["# Mosquito Short: shot keyframes (dope sheet)", "", f"Generated by `keyframes.py` from the real voiceover timing (Will, hype take). Total {T['end']} s at 30 fps. Owner Shots 1-20; long ones split a/b/c. Easing names: out-cubic, in-cubic, inOut cubic, back-out (overshoot ≈1.7). Optional hero lines are marked.", ""]
for s in out:
    md += [f"## Shot {s['owner_shot']}  ({s['start']:.2f}–{s['end']:.2f} s, {s['dur']} s, {s['light']})", f"VO: \"{s['vo']}\"", "", f"Camera: {s['camera']['from']} → {s['camera']['to']} ({s['camera']['move']})", "", "| t (s) | action | timing |", "|---|---|---|"]
    md += [f"| {k['t']:.2f} | {k['action']} | {k['timing']} |" for k in s["keys"]]
    md += ["", "SFX: " + "; ".join(f"{x['t']:.2f} s {x['cue']}" for x in s["sfx"]), ""]
(HERE / "keyframes.md").write_text("\n".join(md)); print(len(out), "shots ->", "keyframes.json, keyframes.md")
