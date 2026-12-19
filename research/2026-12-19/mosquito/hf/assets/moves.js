// moves.js: the movement library for the mosquito Short. Every move is a pure function of time (seek-safe, deterministic),
// so scenes.js can call it on any frame and the showcase reel (moves.html) can preview it.
// HERO[name](t) -> { pose, expr, over, blink, look, dx, dy, rot, sx, sy, headX, headY, chest, outfit }   (t in seconds, loops every 2 s)
//   pose/over: stick.js poses and hand/foot targets (metres from the shoulder/hip: x to the character's right, y up)
//   dx/dy/rot: root offset (m) and roll (rad); sx/sy: squash-stretch of the whole rig; headX/headY: nod/turn (rad); chest: chest drop (m)
// BUG[name](t) -> { p: [x,y,z], expr, flap, roll, facing, glow, sx, sy, n }   (n = how many mosquitoes; p is the leader)
const S = Math.sin, C = Math.cos, PI = Math.PI, cl = (x) => Math.min(1, Math.max(0, x)), ph = (t) => (t % 2) / 2;
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2), out = (x) => 1 - (1 - x) ** 3, inn = (x) => x * x * x;
const seg = (k, a, b) => cl((k - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const FOOT = 0.086; // drawn legs reach 3.7 cm below the body centre at scale 1, x2.3
const backOut = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
const stand = { l: [-0.03, -0.41], r: [0.03, -0.41], lf: [-0.02, -0.64], rf: [0.02, -0.64] };
const gait = (t, f, stride, lift, swing) => { const w = t * f * 2 * PI; return {
  lf: [-0.03 + stride * S(w), -0.64 + lift * Math.max(0, C(w))], rf: [0.03 - stride * S(w), -0.64 + lift * Math.max(0, -C(w))],
  l: [-0.05 - swing * S(w), -0.4 + Math.abs(swing * S(w)) * 0.3], r: [0.05 + swing * S(w), -0.4 + Math.abs(swing * S(w)) * 0.3], bob: Math.abs(S(w)) }; };

export const HERO = {
  "idle breathe":   (t) => ({ pose: "stand", expr: "neutral" }),
  "blink":          (t) => ({ pose: "stand", expr: "neutral", blink: ph(t) > 0.45 && ph(t) < 0.52 ? 1 : 0 }),
  "look around":    (t) => ({ pose: "stand", expr: "focus", look: S(t * PI) , headY: S(t * PI) * 0.3 }),
  "nod yes":        (t) => ({ pose: "stand", expr: "smile", headX: S(t * 9) * 0.18 * (ph(t) < 0.6 ? 1 : 0) }),
  "shake no":       (t) => ({ pose: "stand", expr: "frown", headY: S(t * 11) * 0.4 * (ph(t) < 0.6 ? 1 : 0) }),
  "walk":           (t) => { const g = gait(t, 1, 0.12, 0.06, 0.12); return { pose: "stand", expr: "neutral", over: { l: g.l, r: g.r, lf: g.lf, rf: g.rf }, dy: 0.02 * g.bob }; },
  "run":            (t) => { const g = gait(t, 2, 0.2, 0.12, 0.22); return { pose: "stand", expr: "shout", over: { l: [g.l[0], g.l[1] + 0.15], r: [g.r[0], g.r[1] + 0.15], lf: g.lf, rf: g.rf, lean: -0.14 }, dy: 0.05 * g.bob }; },
  "trudge":         (t) => { const g = gait(t, 0.6, 0.06, 0.02, 0.03); return { pose: "stand", expr: "tired", over: { l: g.l, r: g.r, lf: g.lf, rf: g.rf, head: 0.1 }, dy: 0.01 * g.bob, chest: 0.04 }; },
  "tiptoe sneak":   (t) => { const g = gait(t, 0.7, 0.14, 0.1, 0); return { pose: "stand", expr: "sly", over: { l: [0.08, -0.05], r: [-0.08, -0.05], lf: g.lf, rf: g.rf, hipY: -0.08, lean: 0.06 }, dy: 0.03 * g.bob }; },
  "jump":           (t) => { const k = ph(t), crouch = S(PI * seg(k, 0, 0.25)), air = S(PI * seg(k, 0.25, 0.75)), land = S(PI * seg(k, 0.75, 0.9));
                        return { pose: "stand", expr: air > 0.1 ? "grin" : "focus", over: { hipY: -0.12 * crouch - 0.08 * land, l: [-0.2 * air - 0.05, -0.41 + 0.7 * air], r: [0.2 * air + 0.05, -0.41 + 0.7 * air] }, dy: 0.32 * air, sy: 1 + 0.15 * air - 0.12 * (crouch + land), sx: 1 - 0.08 * air + 0.08 * (crouch + land) }; },
  "wave":           (t) => ({ pose: "stand", expr: "smile", over: { r: [0.22 + 0.1 * S(t * 10), 0.3] } }),
  "point":          (t) => ({ pose: "point", expr: "focus" }),
  "thumbs up":      (t) => ({ pose: "stand", expr: "proud", over: { r: [0.18, 0.12 + 0.03 * backOut(seg(ph(t), 0, 0.2))] } }),
  "arms crossed":   (t) => ({ pose: "cross", expr: "smugshut" }),
  "hands on hips":  (t) => ({ pose: "hips", expr: "proud" }),
  "shrug":          (t) => { const k = S(PI * seg(ph(t), 0.1, 0.7)); return { pose: "stand", expr: k > 0.3 ? "worried" : "neutral", over: { l: [-0.3 * k - 0.03, -0.41 + 0.3 * k], r: [0.3 * k + 0.03, -0.41 + 0.3 * k], head: 0.12 * k }, chest: -0.03 * k }; },
  "facepalm":       (t) => ({ pose: "facepalm", expr: "tired" }),
  "cheer":          (t) => { const j = Math.abs(S(t * 6)); return { pose: "stand", expr: "laugh", over: { l: [-0.15, 0.38], r: [0.15, 0.38] }, dy: 0.08 * j, sy: 1 + 0.05 * j }; },
  "pillow swing":   (t) => { const k = ph(t), wind = out(seg(k, 0, 0.35)), sw = inn(seg(k, 0.4, 0.6)), back = seg(k, 0.8, 1);
                        return { pose: "stand", expr: "shout", prop: "pillow", over: { l: [0.18 * wind - 0.6 * sw * (1 - back), -0.41 + 0.7 * wind - 0.5 * sw * (1 - back)], r: [0.25 * wind - 0.6 * sw * (1 - back), -0.41 + 0.75 * wind - 0.5 * sw * (1 - back)], lean: 0.08 * wind - 0.15 * sw * (1 - back) }, propStretch: S(PI * seg(k, 0.4, 0.65)) }; },
  "slap own arm":   (t) => { const s = seg(ph(t), 0.35, 0.45); return { pose: "stand", expr: s > 0.5 ? "shout" : "worried", over: { r: [0.3, -0.15], l: [lerp(-0.1, 0.42, s), lerp(-0.2, -0.12, s)] }, hit: s > 0.99 && ph(t) < 0.5 }; },
  "scratch itch":   (t) => ({ pose: "stand", expr: "worried", over: { l: [0.25, -0.2], r: [-0.12 + 0.05 * S(t * 30), -0.18] } }),
  "flinch":         (t) => { const k = out(seg(ph(t), 0.1, 0.25)) * (1 - seg(ph(t), 0.7, 1)); return { pose: "stand", expr: k > 0.3 ? "surprise" : "neutral", over: { lean: 0.15 * k, l: [-0.1, -0.41 + 0.6 * k], r: [0.1, -0.41 + 0.6 * k] }, dx: -0.05 * k }; },
  "slump defeat":   (t) => { const k = out(seg(ph(t), 0.1, 0.5)); return { pose: "giveup", expr: "weary", chest: 0.05 * k, headX: 0.2 * k }; },
  "reach up switch":(t) => ({ pose: "tap", expr: "focus", over: { r: [0.38, lerp(0.05, 0.14, out(seg(ph(t), 0.2, 0.4)))] } }),
  "press down":     (t) => ({ pose: "tap", expr: "focus", over: { r: [0.3, lerp(-0.1, -0.25, inn(seg(ph(t), 0.3, 0.45)))] } }),
  "shiver scared":  (t) => ({ pose: "stand", expr: "dread", over: { l: [0.06, -0.15], r: [-0.06, -0.15] }, dx: 0.008 * S(t * 90) }),
  "yawn stretch":   (t) => { const k = S(PI * seg(ph(t), 0.05, 0.85)); return { pose: "stand", expr: k > 0.4 ? "laugh" : "tired", over: { l: [-0.2 * k - 0.03, -0.41 + 0.8 * k], r: [0.2 * k + 0.03, -0.41 + 0.8 * k] }, sy: 1 + 0.06 * k }; },
  "fall flop":      (t) => { const k = inn(seg(ph(t), 0.1, 0.45)), land = S(PI * seg(ph(t), 0.45, 0.6)); return { pose: "stand", expr: k > 0.5 ? "disbelief" : "surprise", rot: -1.45 * k, dy: 0.12 * k, sy: 1 - 0.15 * land, over: { l: [-0.3, 0.1], r: [0.3, 0.1] } }; },
  "outfit swap pop":(t) => { const k = ph(t), p = S(PI * seg(k, 0.4, 0.55)); return { pose: "stand", expr: k > 0.5 ? "proud" : "neutral", outfit: k > 0.47 ? "red" : "navy", sx: 1 - 0.12 * p, sy: 1 + 0.12 * p }; },
};

export const BUG = {
  "hover":            (t) => ({ p: [0, 0, 0], expr: "smug" }),
  "cruise":           (t) => ({ p: [lerp(-0.35, 0.35, ph(t)), 0.02 * S(t * 6), 0], expr: "smug", facing: 1 }),
  "figure eight":     (t) => { const a = t * PI; return { p: [0.28 * S(a), 0.1 * S(2 * a), 0.05 * C(a)], expr: "smug", facing: C(a) > 0 ? 1 : -1, roll: 0.3 * C(a) }; },
  "erratic zigzag":   (t) => { const k = ph(t), i = Math.floor(k * 6), f = k * 6 - i, xs = [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3, 0.3], ys = [0, 0.12, -0.08, 0.1, -0.12, 0.05, 0.05];
                          return { p: [lerp(xs[i], xs[i + 1], io(f)), lerp(ys[i], ys[i + 1], io(f)), 0], expr: "manic", facing: 1, roll: (ys[i + 1] - ys[i]) * 3 }; },
  "dive":             (t) => { const k = ph(t), d = inn(seg(k, 0, 0.6)), b = backOut(seg(k, 0.6, 0.85)); return { p: [0.1 * d, lerp(0.25, -0.2, d) + 0.03 * (1 - b) * (k > 0.6), 0], expr: k < 0.6 ? "manic" : "smug", flap: k < 0.6 ? "fold" : "blur", roll: k < 0.6 ? -1.1 : 0, sy: k < 0.6 ? 1.15 : 1 }; },
  "climb":            (t) => ({ p: [0.05 * S(t * 3), lerp(-0.25, 0.25, io(ph(t))), 0], expr: "focus", roll: 0.6 }),
  "tumble":           (t) => ({ p: [lerp(0.3, -0.3, out(ph(t))), 0.05 * S(t * 7), 0], expr: "dizzy", roll: t * 9 }),
  "stall and drop":   (t) => { const k = ph(t), drop = inn(seg(k, 0.2, 0.55)), rec = out(seg(k, 0.55, 0.9)); return { p: [0, 0.15 - 0.3 * drop + 0.2 * rec, 0], expr: k < 0.55 ? "wow" : "smug", flap: k > 0.2 && k < 0.55 ? "fold" : "blur", roll: k > 0.2 && k < 0.55 ? 0.8 * S(t * 12) : 0 }; },
  // landing: feet (not the body) meet the floor. FOOT = body-centre height above the floor when standing (legs of the drawn body at scale 2.3)
  "land":             (t) => { const k = ph(t), a = seg(k, 0, 0.45), x = lerp(-0.32, 0, out(a)), y = lerp(0.22, 0, io(a)) + 0.05 * S(PI * a), touch = k >= 0.45,
                          sq = S(PI * seg(k, 0.45, 0.55)), bounce = 0.012 * S(PI * seg(k, 0.53, 0.66)), settle = touch ? 0.003 * S(t * 3) : 0;
                          return { p: [x, -0.16 + FOOT + (touch ? bounce + settle : y), 0], expr: touch ? "smug" : "focus", flap: k < 0.45 ? "blur" : k < 0.6 ? "slow" : "fold", tScale: k < 0.45 ? 1 : 2.5,
                            roll: touch ? 0 : -0.25 * (1 - a), sy: 1 - 0.16 * sq, sx: 1 + 0.08 * sq, puff: k - 0.45, ground: true, noJitter: touch }; },
  "take off":         (t) => { const k = ph(t), c = S(PI * seg(k, 0.1, 0.25)), u = out(seg(k, 0.25, 0.85)); return { p: [0.12 * u, -0.16 + FOOT + 0.36 * u - 0.006 * c, 0], expr: k < 0.25 ? "focus" : "happy", flap: k < 0.12 ? "fold" : k < 0.25 ? "slow" : "blur",
                          tScale: k < 0.25 ? 2.5 : 1, roll: 0.3 * S(PI * seg(k, 0.25, 0.6)), sy: 1 - 0.12 * c + 0.1 * S(PI * seg(k, 0.25, 0.4)), sx: 1 + 0.06 * c, puff: k - 0.25, ground: true, noJitter: k < 0.25 }; },
  "bite jab":         (t) => { const k = ph(t), a = out(seg(k, 0, 0.35)), j = S(PI * seg(k, 0.4, 0.55)), r = seg(k, 0.7, 1); return { p: [lerp(-0.25, -0.05, a) + 0.03 * j - 0.15 * r, lerp(0.15, 0.0, a) + 0.1 * r, 0], expr: "manic", roll: -0.35 * a * (1 - r) - 0.2 * j, facing: 1, target: true }; },
  "dodge sidestep":   (t) => { const k = ph(t), s = backOut(seg(k, 0.4, 0.5)); return { p: [0, 0.08 * s, 0], expr: "smug", swat: k }; },
  "spiral up":        (t) => { const a = t * 4; return { p: [0.18 * C(a), lerp(-0.25, 0.25, ph(t)), 0.18 * S(a)], expr: "happy", facing: S(a) > 0 ? 1 : -1 }; },
  "loop de loop":     (t) => { const a = ph(t) * 2 * PI; return { p: [0.18 * S(a), 0.18 - 0.18 * C(a) - 0.12, 0], expr: "happy", roll: a, facing: 1 }; },
  "smug blink":       (t) => ({ p: [0, 0.01 * S(t * 2), 0], expr: "smug", blink: ph(t) > 0.5 && ph(t) < 0.56 }),
  "target lock":      (t) => ({ p: [0, 0, 0], expr: "target", glow: 0.6 + 0.6 * S(t * 8) }),
  "slow motion wings":(t) => ({ p: [0, 0.01 * S(t), 0], expr: "smug", flap: "slow", tScale: 0.35 }),
  "blown back":       (t) => ({ p: [lerp(0.3, -0.35, out(ph(t))), 0.04 * S(t * 9), 0], expr: "dizzy", roll: 0.6 * S(t * 14), wind: true }),
  "squashed and pop": (t) => { const k = ph(t), f = seg(k, 0.3, 0.35) * (1 - seg(k, 0.7, 0.85)); return { p: [0, -0.05 * f, 0], expr: f > 0.5 ? "dizzy" : "smug", sy: 1 - 0.8 * f, sx: 1 + 0.5 * f, slap: k > 0.25 && k < 0.4 }; },
  "swarm formation":  (t) => ({ p: [lerp(-0.3, 0.3, ph(t)), 0.05, 0], expr: "manic", facing: 1, n: 3 }),
};
