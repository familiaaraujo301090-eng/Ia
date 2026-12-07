"""Demo: animacao desenhada quadro a quadro (silhueta), Davi e Golias. 5s, 24fps."""
import math, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
W, H, FPS, DUR = 540, 960, 24, 5.0
out = Path("frames"); out.mkdir(exist_ok=True)
PRETO = (12, 8, 14)

def ceu(d, t):
    for y in range(H):
        k = y / H
        r = int(250 - 120 * k); g = int(150 - 110 * k + 20 * math.sin(t)); b = int(60 + 40 * k)
        d.line([(0, y), (W, y)], fill=(r, max(g, 20), b))

def morro(d, base, amp, freq, fase, cor):
    pts = [(x, base + amp * math.sin(x * freq + fase)) for x in range(0, W + 10, 10)]
    d.polygon(pts + [(W, H), (0, H)], fill=cor)

def gigante(d, x, y, ang):
    # corpo como poligono girado em torno dos pes (queda)
    forma = [(-40, 0), (-35, -170), (-55, -175), (-50, -250), (-30, -270), (-18, -300), (18, -300),
             (30, -270), (50, -250), (55, -175), (35, -170), (40, 0), (12, 0), (8, -110), (-8, -110), (-12, 0)]
    c, s = math.cos(ang), math.sin(ang)
    d.polygon([(x + px * c - py * s, y + px * s + py * c) for px, py in forma], fill=PRETO)
    hx, hy = x + 0 * c - (-325) * s, y + 0 * s + (-325) * c
    d.ellipse([hx - 24, hy - 24, hx + 24, hy + 24], fill=PRETO)  # cabeca
    lx, ly = x + 60 * c - (-260) * s, y + 60 * s + (-260) * c   # lanca
    d.line([(lx, ly), (lx + 10 * c + 200 * s, ly + 10 * s - 200 * c)], fill=PRETO, width=6)

def menino(d, x, y, giro, solto):
    d.polygon([(x - 10, y), (x - 8, y - 50), (x - 14, y - 52), (x - 10, y - 85), (x + 10, y - 85),
               (x + 14, y - 52), (x + 8, y - 50), (x + 10, y), (x + 3, y), (x, y - 35), (x - 3, y)], fill=PRETO)
    d.ellipse([x - 11, y - 108, x + 11, y - 86], fill=PRETO)
    ox, oy = x + 8, y - 80
    if not solto:  # braco e funda girando
        ax, ay = ox + 30 * math.cos(giro), oy - 30 + 30 * math.sin(giro)
        d.line([(ox, oy), (ox + 6, oy - 30), (ax, ay)], fill=PRETO, width=5)
        d.ellipse([ax - 6, ay - 6, ax + 6, ay + 6], fill=PRETO)
    else:
        d.line([(ox, oy), (ox + 34, oy - 18)], fill=PRETO, width=5)

for i in range(int(DUR * FPS)):
    t = i / FPS
    im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
    ceu(d, t * 0.3)
    d.ellipse([W * 0.55 - 70, 420 - 70 - t * 6, W * 0.55 + 70, 420 + 70 - t * 6], fill=(255, 225, 150))  # sol
    morro(d, 600 + t * 2, 18, 0.012, t * 0.15, (120, 60, 70))   # fundo (move devagar)
    morro(d, 690, 12, 0.02, t * 0.4, (70, 35, 45))
    queda = max(0.0, min(1.0, (t - 3.3) / 1.0))
    gigante(d, 400, 760, -queda ** 2 * 1.35)
    lanc = 2.4
    menino(d, 120, 780, t * 18, t > lanc)
    if lanc < t < 3.3:  # pedra em arco
        p = (t - lanc) / (3.3 - lanc)
        px, py = 150 + p * 245, 690 - math.sin(p * math.pi) * 180 + p * -10
        d.ellipse([px - 5, py - 5, px + 5, py + 5], fill=PRETO)
    morro(d, 770, 6, 0.03, 0, PRETO)                             # chao (frente)
    for j in range(25):                                         # poeira subindo
        px = (j * 97 + t * 30 * (1 + j % 3)) % W; py = H - ((j * 53 + t * 40) % 300)
        d.ellipse([px, py, px + 2, py + 2], fill=(255, 200, 150))
    if queda > 0:                                              # impacto: poeira no chao
        for j in range(30):
            a = j / 30 * math.pi; r = queda * 120
            d.ellipse([380 + r * math.cos(a) * 1.5, 770 - r * math.sin(a) * 0.4, 386 + r * math.cos(a) * 1.5, 776 - r * math.sin(a) * 0.4], fill=(60, 30, 35))
    im.save(out / f"{i:04d}.png")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", "frames/%04d.png",
                "-vf", "scale=1080:1920:flags=lanczos,vignette=PI/5", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                "-crf", "18", "demo-davi-desenhado.mp4"], check=True)
print("ok")
