"""Gera hero.mp4: zoom lento periódico + névoa procedural no chão, em loop perfeito.
uso: python3 hero_fog.py <imagem> <saida.mp4> [preview_dir]
"""
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
PREV = sys.argv[3] if len(sys.argv) > 3 else None
W, H, FPS = 1920, 1080, 24
L, C = 10.0, 2.0                     # duração do loop e do crossfade da névoa (s)
NL, NC = int(L * FPS), int(C * FPS)
ZOOM = 0.06                          # zoom máximo (6%)
FOCUS = (0.66, 0.60)                 # ponto de foco do zoom (a cadeira)

rng = np.random.default_rng(7)
base = Image.open(SRC).convert("RGB")
cover = max(W / base.width, H / base.height)
B = np.asarray(base).astype(np.float32) / 255

def frame_bg(t):
    z = 1 + ZOOM * (1 - np.cos(2 * np.pi * t / L)) / 2
    cw, ch = W / cover / z, H / cover / z
    cx = FOCUS[0] * base.width; cy = FOCUS[1] * base.height
    # mantém o foco na mesma posição relativa da tela
    x0 = cx - FOCUS[0] * cw; y0 = cy - FOCUS[1] * ch
    x0 = min(max(x0, 0), base.width - cw); y0 = min(max(y0, 0), base.height - ch)
    im = base.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))
    return np.asarray(im).astype(np.float32) / 255

# --- névoa: duas camadas de ruído suave que deslizam em sentidos opostos
FH = int(H * 0.55)                   # altura da faixa de névoa
def noise_layer(width, scale, blur):
    small = rng.random((max(2, FH // scale), max(2, width // scale))).astype(np.float32)
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((width, FH), Image.BICUBIC)
    im = im.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(im).astype(np.float32) / 255
    return (a - a.min()) / (a.max() - a.min() + 1e-6)

SPEED1, SPEED2 = 38, -22             # px/s
span = int(abs(SPEED1) * (L + C)) + 40
L1 = 0.65 * noise_layer(W + span, 90, 40) + 0.35 * noise_layer(W + span, 30, 14)
L2 = 0.6 * noise_layer(W + span, 120, 55) + 0.4 * noise_layer(W + span, 45, 18)

yy = np.linspace(0, 1, FH)[:, None]          # 0 = topo da faixa, 1 = chão
vmask = np.clip((yy - 0.05) / 0.95, 0, 1) ** 1.6

def fog_raw(t):
    o1 = int(SPEED1 * t); o2 = int(-SPEED2 * t)
    a = L1[:, o1:o1 + W]
    b = L2[:, span - 40 - o2: span - 40 - o2 + W]
    f = np.clip((0.55 * a + 0.45 * b) * 1.8 - 0.45, 0, 1) ** 1.15
    return f * vmask

def fog(i):
    t = i / FPS
    if i < NC:                       # crossfade com o "futuro" para fechar o loop
        k = i / NC
        return fog_raw(t) * k + fog_raw(t + L) * (1 - k)
    return fog_raw(t)

STRENGTH = 0.62
cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "19", "-tune", "film", "-preset", "slow",
       "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i in range(NL):
    img = frame_bg(i / FPS)
    f = fog(i) * STRENGTH
    band = img[H - FH:]
    tint = np.array([0.86, 0.86, 0.88], np.float32)
    img[H - FH:] = 1 - (1 - band) * (1 - f[..., None] * tint)   # screen
    out = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    if PREV and i in (0, NL // 3, 2 * NL // 3, NL - 1):
        Image.fromarray(out).save(f"{PREV}/hf_{i}.jpg", quality=85)
    p.stdin.write(out.tobytes())
p.stdin.close(); p.wait()
print("ok", NL, "frames")
