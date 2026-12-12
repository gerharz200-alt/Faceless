#!/usr/bin/env python3
"""Render one interactive horror episode (vertical 1080x1920).

Usage: render_episode.py episode.json out.mp4

episode.json:
{
  "series": "ROOM 13", "part": 1,
  "audio": "voice.mp3",
  "segments": [
    {"text": "...", "image": "s1.png", "top": "3:07 AM", "zoom": "in", "sfx": "ring"},
    ...,
    {"text": "What do you do? A: ... B: ... C: ...", "image": "s5.png", "choice": ["Walk in", "Call", "Hide"]},
    {"text": "Comment A, B or C ...", "image": "s5.png", "choice": [...], "cta": true}
  ]
}
Segment boundaries are found from pauses in the narration, snapped near the
position expected from the text length. Captions are timed proportionally.
"""
import json, os, re, subprocess, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

W, H, FPS = 1080, 1920, 30
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_S = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"


def dur(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", path]).strip())


def silences(path):
    out = subprocess.run(["ffmpeg", "-i", path, "-af",
                          "silencedetect=noise=-38dB:d=0.28", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return [((a + b) / 2, b - a) for a, b in zip(st, en)]


def clean(t):
    return re.sub(r"\[[^\]]*\]", "", t).strip()


def boundaries(segs, total, gaps):
    lens = [max(1, len(clean(s["text"]))) for s in segs]
    tot = sum(lens)
    # speech starts ~0.2s in, ends near total
    res = [0.0]
    acc = 0
    used = set()
    for i in range(len(segs) - 1):
        acc += lens[i]
        exp = total * acc / tot
        best = None
        for j, (mid, d) in enumerate(gaps):
            if j in used or mid <= res[-1] + 0.8:
                continue
            score = abs(mid - exp) - 0.8 * d
            if best is None or score < best[0]:
                best = (score, j, mid)
        if best and abs(best[2] - exp) < 4.0:
            used.add(best[1]); res.append(best[2])
        else:
            res.append(max(exp, res[-1] + 0.8))
    res.append(total)
    return res


def fit_cover(img, w, h):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r + 1), int(img.height * r + 1)), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def text_layer(lines, font, size, fill, stroke=8, y=0.5, maxw=940, box=None):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = ImageFont.truetype(font, size)
    wrapped = []
    for line in lines:
        words, cur = line.split(), ""
        for wd in words:
            t = (cur + " " + wd).strip()
            if d.textlength(t, font=f) > maxw and cur:
                wrapped.append(cur); cur = wd
            else:
                cur = t
        if cur:
            wrapped.append(cur)
    lh = int(size * 1.18)
    y0 = int(H * y - lh * len(wrapped) / 2)
    if box:
        pad = 28
        wmax = max(d.textlength(t, font=f) for t in wrapped)
        d.rounded_rectangle([(W - wmax) / 2 - pad, y0 - pad, (W + wmax) / 2 + pad,
                             y0 + lh * len(wrapped) + pad / 2], 22, fill=box)
    for i, t in enumerate(wrapped):
        tw = d.textlength(t, font=f)
        d.text(((W - tw) / 2, y0 + i * lh), t, font=f, fill=fill,
               stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    return layer


def choice_layer(opts, active, cta):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    fl = ImageFont.truetype(FONT_B, 92)
    ft = ImageFont.truetype(FONT_B, 50)
    head = ImageFont.truetype(FONT_S, 82)
    t = "WHAT DO YOU DO?"
    d.text(((W - d.textlength(t, font=head)) / 2, 300), t, font=head,
           fill=(235, 40, 40, 255), stroke_width=8, stroke_fill=(0, 0, 0, 255))
    colors = [(200, 40, 40), (210, 160, 30), (40, 140, 210)]
    for i, o in enumerate(opts):
        y = 560 + i * 300
        on = active is None or i <= active
        a = 235 if on else 70
        col = colors[i] + (a,)
        d.rounded_rectangle([90, y, W - 90, y + 240], 30, fill=(10, 10, 14, int(a * 0.8)),
                            outline=col, width=7)
        d.text((130, y + 70), "ABC"[i], font=fl, fill=col)
        # wrap option text
        words, cur, rows = o.split(), "", []
        for wd in words:
            tt = (cur + " " + wd).strip()
            if d.textlength(tt, font=ft) > 700 and cur:
                rows.append(cur); cur = wd
            else:
                cur = tt
        rows.append(cur)
        yy = y + 120 - len(rows) * 30
        for r in rows:
            d.text((250, yy), r, font=ft, fill=(255, 255, 255, a))
            yy += 60
    if cta:
        t = "COMMENT  A,  B  OR  C"
        f2 = ImageFont.truetype(FONT_B, 70)
        d.text(((W - d.textlength(t, font=f2)) / 2, 1520), t, font=f2,
               fill=(255, 230, 90, 255), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        t2 = "Most votes decide Part {}"
        return layer, t2
    return layer, None


def chunks(text, n=3):
    words = clean(text).split()
    out, cur = [], []
    for wd in words:
        cur.append(wd)
        if n == 1 or wd.endswith((".", "?", "!", "...")) or len(cur) >= n or (wd.endswith(",") and len(cur) >= 2):
            out.append(" ".join(cur)); cur = []
    if cur:
        out.append(" ".join(cur))
    return out


def main(spec_path, out_path):
    base = os.path.dirname(os.path.abspath(spec_path))
    spec = json.load(open(spec_path))
    audio = os.path.join(base, spec["audio"])
    total = dur(audio) + 0.6
    segs = spec["segments"]
    words = None
    if spec.get("words"):
        words = json.load(open(os.path.join(base, spec["words"])))
        words = [w for w in words if not w[0].startswith("[")]
        bnd, k = [0.0], 0
        seg_words = []
        for s in segs:
            n = len(clean(s["text"]).split())
            seg_words.append(words[k:k + n]); k += n
            bnd.append(words[min(k, len(words)) - 1][2] + 0.12)
        bnd = [0.0] + bnd[1:-1] + [total]
        for i, s in enumerate(segs):
            s["_words"] = seg_words[i]
    else:
        bnd = boundaries(segs, total - 0.6, silences(audio))
        bnd[-1] = total
    print("segment starts:", [round(b, 2) for b in bnd])

    yy, xx = np.mgrid[0:H, 0:W]
    vign = 1 - 0.75 * (((xx - W / 2) / (W / 1.3)) ** 2 + ((yy - H / 2) / (H / 1.3)) ** 2)
    vign = np.clip(vign, 0.15, 1)[..., None].astype(np.float32)
    rng = np.random.default_rng(1)
    grains = [rng.normal(0, 9, (H // 2, W // 2, 1)).astype(np.float32).repeat(2, 0).repeat(2, 1)
              for _ in range(6)]

    class Clip:
        def __init__(self, path):
            self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf",
                f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
                "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
            self.last = None
        def next(self):
            b = self.p.stdout.read(W * H * 3)
            if len(b) == W * H * 3:
                self.last = Image.frombytes("RGB", (W, H), b)
            return self.last
    clips = {}

    imgs = {}
    def load(name):
        if name not in imgs:
            im = Image.open(os.path.join(base, name)).convert("RGB")
            imgs[name] = fit_cover(im, int(W * 1.25), int(H * 1.25))
        return imgs[name]

    font_top = FONT_S
    bright = spec.get("style") == "bright"
    if bright:
        vign = np.ones_like(vign)
        grains = [np.zeros((1, 1, 1), np.float32)]
    cache = {}
    part = spec.get("part", 1)
    series = spec.get("series", "")

    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "medium", "-b:v", "4500k", "-maxrate", "5500k", "-bufsize", "11M",
                           "-pix_fmt", "yuv420p", os.path.join(base, "_video.mp4")],
                          stdin=subprocess.PIPE)
    nframes = int(total * FPS)
    random.seed(3)
    flick = [1.0] * nframes
    i = 0
    while i < nframes:
        if not bright and random.random() < 0.025:
            L = random.randint(2, 6)
            for k in range(L):
                if i + k < nframes:
                    flick[i + k] = random.uniform(0.45, 0.8)
            i += L
        i += 1

    for fi in range(nframes):
        t = fi / FPS
        si = max(0, min(len(segs) - 1, np.searchsorted(bnd, t, side="right") - 1))
        s = segs[si]
        s0, s1 = bnd[si], bnd[si + 1]
        p = (t - s0) / max(0.01, s1 - s0)
        if s.get("video"):
            vk = s["video"]
            if vk not in clips:
                clips[vk] = Clip(os.path.join(base, vk))
            vf = clips[vk].next()
            frame = vf
        else:
            frame = None
        src = None if frame is not None else load(s["image"])
        z = s.get("zoom", "in")
        zf = 1.0 + 0.12 * p if z == "in" else 1.12 - 0.12 * p
        if frame is None:
            cw, ch = int(W * 1.2 / zf), int(H * 1.2 / zf)
            shake = 4 if s.get("shake") else 1.5
            cx = src.width * s.get("focus_x", 0.5) + np.sin(t * 1.7) * shake * 3 + (s.get("pan", 0) * (p - 0.5) * 120)
            cy = src.height / 2 + np.cos(t * 1.3) * shake * 3
            cx = min(max(cx, cw / 2), src.width - cw / 2)
            box = (int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))
            frame = src.crop(box).resize((W, H), Image.BILINEAR)
        if s.get("choice"):
            frame = ImageEnhance.Brightness(frame.filter(ImageFilter.GaussianBlur(6))).enhance(0.45)
        arr = np.asarray(frame, dtype=np.float32)
        arr = arr * vign * flick[fi] + grains[fi % len(grains)]
        # fade in from black on segment start
        same = si > 0 and s.get("video") and segs[si - 1].get("video") == s.get("video")
        fade = 1.0 if same else (min(1.0, (t - s0) / 0.25) if si > 0 else min(1.0, t / 0.4))
        arr *= 0.35 + 0.65 * fade
        frame = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")

        # series badge
        key = ("badge",)
        if not series:
            cache[key] = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        if key not in cache:
            cache[key] = text_layer([f"{series}  ·  PART {part}"], FONT_B, 44, (255, 255, 255, 230),
                                    stroke=0, y=0.075, box=(170, 20, 20, 220))
        frame.alpha_composite(cache[key])

        if s.get("choice"):
            opts = s["choice"]
            if s.get("cta"):
                act = None
            else:
                # reveal options in order of reading
                if s.get("_words"):
                    ts = [w[1] for w in s["_words"] if w[0] in ("A:", "B:", "C:")]
                    act = sum(1 for q in ts if t >= q - 0.1) - 1
                else:
                    txt = clean(s["text"])
                    pos = [max(0, txt.find(f"{L}:")) for L in "ABC"]
                    act = sum(1 for q in pos if p * len(txt) >= q - 2) - 1
                act = None if act >= 2 else max(0, act)
            k = ("choice", si, act)
            if k not in cache:
                cache[k] = choice_layer(opts, act, s.get("cta"))[0]
            frame.alpha_composite(cache[k])
            if s.get("cta"):
                k2 = ("cta2", si)
                if k2 not in cache:
                    cache[k2] = text_layer([f"Most votes decide Part {part + 1}"], FONT_B, 54,
                                           (255, 255, 255, 255), stroke=6, y=0.86)
                frame.alpha_composite(cache[k2])
        else:
            if s.get("top"):
                k = ("top", si)
                if k not in cache:
                    cache[k] = text_layer([s["top"]], font_top, 86, (235, 40, 40, 255), stroke=8, y=0.19)
                frame.alpha_composite(cache[k])
            cs = chunks(s["text"], 1 if bright else 3)
            if s.get("_words"):
                # time chunks by real word starts
                starts, k = [], 0
                for c in cs:
                    starts.append(s["_words"][min(k, len(s["_words"]) - 1)][1]); k += len(c.split())
                ci = max(0, sum(1 for st in starts if t >= st - 0.05) - 1)
            else:
                ci = min(len(cs) - 1, int(p * len(cs)))
            k = ("cap", si, ci)
            if k not in cache:
                if bright:
                    cache[k] = text_layer([cs[ci].strip('.,!?"').lower()], FONT_B, 96, (255, 255, 255, 255), stroke=10, y=0.5)
                else:
                    cache[k] = text_layer([cs[ci].upper()], FONT_B, 78, (255, 255, 255, 255), stroke=9, y=0.70)
            frame.alpha_composite(cache[k])
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close(); ff.wait()

    # ---- audio: narration + drone + sfx ----
    sfx_inputs, filt, idx = [], [], 2
    for si, s in enumerate(segs):
        sf = s.get("sfx")
        if not sf:
            continue
        at = bnd[si] + s.get("sfx_at", 0.0)
        if sf == "ring":
            src = ("aevalsrc=0.25*(sin(2*PI*440*t)+sin(2*PI*480*t))*lt(mod(t\\,3)\\,1.6)"
                   "*(0.5+0.5*sin(2*PI*20*t)):d=3.6:s=44100")
        elif sf == "hit":
            src = "aevalsrc=0.9*sin(2*PI*(45+30*exp(-4*t))*t)*exp(-2.2*t):d=2.5:s=44100"
        elif sf == "heartbeat":
            src = ("aevalsrc=0.8*sin(2*PI*55*t)*(exp(-25*mod(t\\,0.9))+exp(-25*mod(t-0.22\\,0.9)))"
                   ":d=8:s=44100")
        else:
            continue
        sfx_inputs += ["-f", "lavfi", "-i", src]
        ms = int(at * 1000)
        filt.append(f"[{idx}:a]adelay={ms}|{ms},aformat=channel_layouts=stereo[s{idx}]")
        idx += 1
    if bright:
        drone = (f"aevalsrc=0.035*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*0.25*t))+0.03*sin(2*PI*277.2*t)+0.025*sin(2*PI*329.6*t)"
                 f"|0.035*sin(2*PI*220.5*t)+0.03*sin(2*PI*277.6*t)+0.025*sin(2*PI*330.2*t):d={total}:s=44100[bg]")
    else:
      drone = (f"anoisesrc=color=brown:amplitude=0.06:d={total},lowpass=f=300,"
             f"aformat=channel_layouts=stereo[n];"
             f"aevalsrc=0.05*sin(2*PI*48*t)*(0.7+0.3*sin(2*PI*0.15*t))|0.05*sin(2*PI*48.6*t):d={total}:s=44100[dr];"
             f"[n][dr]amix=inputs=2:normalize=0[bg]")
    mixins = "[v][bg]" + "".join(f"[s{k}]" for k in range(2, idx))
    fc = (drone + ";" + f"[0:a]aformat=channel_layouts=stereo,volume=1.0,apad=pad_dur=0.6[v];"
          + ";".join(filt) + (";" if filt else "")
          + f"{mixins}amix=inputs={idx}:normalize=0,alimiter=limit=0.95[a]")
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", audio, "-f", "lavfi", "-i", "anullsrc=r=44100"] + sfx_inputs
    # input 1 is placeholder so sfx start at index 2
    cmd += ["-filter_complex", fc, "-map", "[a]", "-t", str(total), "-c:a", "aac", "-b:a", "192k",
            os.path.join(base, "_audio.m4a")]
    subprocess.check_call(cmd)
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(base, "_video.mp4"),
                           "-i", os.path.join(base, "_audio.m4a"), "-c", "copy", "-shortest",
                           "-movflags", "+faststart", out_path])
    print("done", out_path, round(total, 1), "s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
