"""Paisagens no estilo 'bloco': contorno grosso, cores chapadas e vivas, camadas de profundidade.
Mesmas chaves e assinaturas de cenarios.FUNDOS."""
import math
import random

import cairo

from estilo_bloco import TINTA, brilho, escurece
from motor import H, W, cor, pinta

# paleta viva (estilo cartoon de jogo)
PAL = {
    "dia": ("#3fb8ff", "#9ee6ff"), "manha": ("#ff9a5a", "#ffd98a"), "por": ("#ff5e7e", "#ffb35a"),
    "noite": ("#1e1f6e", "#5a3ab0"), "tempestade": ("#2c3256", "#55618a"), "nublado": ("#7a9ac0", "#c4dcf0"),
}


def fpo(c, pts, h, lw=7, fechar=True):
    c.move_to(*pts[0])
    for p in pts[1:]:
        c.line_to(*p)
    if fechar:
        c.close_path()
    pinta(c, h)
    c.fill_preserve()
    c.set_line_width(lw)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    pinta(c, TINTA)
    c.stroke()


def fcurva(c, y_base, pts, h, lw=7, fundo=H + 20):
    """Faixa de terreno: curva suave passando pelos pontos, fechada ate o fundo da tela."""
    c.move_to(-20, fundo)
    c.line_to(-20, pts[0][1])
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        mx = (x0 + x1) / 2
        c.curve_to(mx, y0, mx, y1, x1, y1)
    c.line_to(W + 20, fundo)
    c.close_path()
    pinta(c, h)
    c.fill_preserve()
    c.set_line_width(lw)
    pinta(c, TINTA)
    c.stroke()


def ceu(c, t, hora="dia"):
    a, b = PAL.get(hora, PAL["dia"])
    g = cairo.LinearGradient(0, 0, 0, H * 0.7)
    g.add_color_stop_rgba(0, *cor(a))
    g.add_color_stop_rgba(1, *cor(b))
    c.set_source(g)
    c.paint()
    if hora == "noite":
        rnd = random.Random(4)
        for _ in range(18):
            brilho(c, rnd.uniform(40, 1040), rnd.uniform(60, 900), rnd.uniform(10, 22), t)
        c.arc(800, 330, 90, 0, 7)
        pinta(c, "#fff4c0")
        c.fill_preserve()
        c.set_line_width(7)
        pinta(c, TINTA)
        c.stroke()
        c.arc(840, 300, 70, 0, 7)
        pinta(c, a)
        c.fill()
    elif hora not in ("tempestade", "nublado"):
        c.arc(260, 360, 150, 0, 7)
        pinta(c, "#ffffff", 0.25)
        c.fill()
        c.arc(260, 360, 95, 0, 7)
        pinta(c, "#fff2a0" if hora == "dia" else "#ffe08a")
        c.fill_preserve()
        c.set_line_width(7)
        pinta(c, TINTA)
        c.stroke()
    nuvens(c, t, hora)


def nuvem(c, x, y, s, h="#ffffff"):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.new_path()
    for (dx, dy, r) in ((-90, 10, 55), (-30, -25, 70), (45, -10, 60), (100, 15, 45)):
        c.new_sub_path()
        c.arc(dx, dy, r, 0, 7)
    c.rectangle(-120, 10, 240, 50)
    pinta(c, TINTA)
    c.set_line_width(14)
    c.stroke_preserve()
    pinta(c, h)
    c.fill()
    c.restore()


def nuvens(c, t, hora):
    h = {"tempestade": "#5a6488", "nublado": "#e8f0f8", "noite": "#6a5ac0", "por": "#ffd0d8"}.get(hora, "#ffffff")
    rnd = random.Random(2)
    for i in range(4 if hora != "tempestade" else 7):
        x = (rnd.uniform(0, W) + t * 18 * (1 + i % 2)) % (W + 500) - 250
        nuvem(c, x, rnd.uniform(160, 760), rnd.uniform(0.7, 1.3), h)


def tufos(c, y, cor_, n=10, sem=1):
    rnd = random.Random(sem)
    for _ in range(n):
        x = rnd.uniform(0, W)
        yy = y + rnd.uniform(0, H - y - 40)
        fpo(c, [(x - 30, yy), (x - 18, yy - 46), (x - 4, yy - 10), (x + 8, yy - 54), (x + 18, yy - 8), (x + 32, yy - 40),
                (x + 36, yy)], cor_, 5)


def pedras(c, y, n=5, sem=2, h="#b8a6c8"):
    rnd = random.Random(sem)
    for _ in range(n):
        x = rnd.uniform(40, W - 40)
        yy = y + rnd.uniform(40, H - y - 60)
        r = rnd.uniform(30, 60)
        fpo(c, [(x - r, yy), (x - r * 0.7, yy - r * 0.8), (x + r * 0.3, yy - r), (x + r, yy - r * 0.3), (x + r * 0.9, yy)], h, 6)


def palmeira(c, x, y, s, t):
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.move_to(-22, 0)
    c.curve_to(-10, -200, -40, -400, 0, -560)
    c.line_to(36, -556)
    c.curve_to(0, -400, 30, -200, 24, 0)
    c.close_path()
    pinta(c, "#c07a3a")
    c.fill_preserve()
    c.set_line_width(7)
    pinta(c, TINTA)
    c.stroke()
    for i in range(6):
        a = -math.pi / 2 + (i - 2.5) * 0.55 + math.sin(t * 1.5 + i) * 0.04
        c.save()
        c.translate(18, -560)
        c.rotate(a)
        fpo(c, [(0, 0), (90, -40), (200, -10), (250, 30), (150, 20), (60, 26)], "#3ecf5a" if i % 2 else "#2aa84a", 6)
        c.restore()
    c.restore()


def piramides(c, noite=False):
    for (px, py, ps) in ((780, 1090, 330), (430, 1110, 220)):
        fpo(c, [(px - ps, py), (px, py - ps * 0.95), (px + ps, py)], "#ffc95a" if not noite else "#5a4a9a", 7)
        fpo(c, [(px, py - ps * 0.95), (px + ps, py), (px, py)], "#f0a43a" if not noite else "#46387e", 7)


def f_deserto(c, t, hora="dia", rio=None):
    ceu(c, t, hora)
    noite = hora == "noite"
    fcurva(c, 0, [(-20, 1060), (300, 1020), (700, 1070), (1100, 1030)], "#f9d37a" if not noite else "#4a3a8a", 6)
    piramides(c, noite)
    if rio:
        fcurva(c, 0, [(-20, 1200), (400, 1170), (800, 1230), (1100, 1190)], rio, 7)
        for i in range(5):
            x0 = (i * 230 + t * 50) % (W + 200) - 100
            c.move_to(x0, 1300 + (i % 2) * 70)
            c.line_to(x0 + 90, 1300 + (i % 2) * 70)
            c.set_line_width(8)
            pinta(c, "#ffffff", 0.5)
            c.stroke()
        fcurva(c, 0, [(-20, 1480), (500, 1450), (1100, 1500)], "#ffc95a" if not noite else "#3a2c72", 7)
    else:
        fcurva(c, 0, [(-20, 1300), (500, 1260), (1100, 1320)], "#ffc95a" if not noite else "#3a2c72", 7)
    pedras(c, 1450, 4, h="#e8a85a" if not noite else "#2c2260")


def f_mar(c, t, hora="dia", agitado=0.0, terra=False):
    ceu(c, t, hora)
    if terra:
        fcurva(c, 0, [(-20, 1050), (300, 960), (600, 1040), (900, 950), (1100, 1040)], "#5ac85a", 6)
    escuro = hora in ("noite", "tempestade")
    camadas = (["#2bb6f0", "#1d93d8", "#1572b8"] if not escuro else ["#2a4aa0", "#203a86", "#182c6a"])
    amp = 14 + 60 * agitado
    for k, h in enumerate(camadas):
        y0 = 1100 + k * 230
        pts = [(x, y0 + math.sin(x / 140 + t * (1.4 + agitado * 2) + k * 1.3) * amp * (0.6 + k * 0.3))
               for x in range(-20, W + 60, 60)]
        c.move_to(-20, H + 20)
        for p in pts:
            c.line_to(*p)
        c.line_to(W + 40, H + 20)
        c.close_path()
        pinta(c, h)
        c.fill_preserve()
        c.set_line_width(7)
        pinta(c, TINTA)
        c.stroke()
        for x in range(30, W, 180):  # espuma
            yy = y0 + math.sin(x / 140 + t * (1.4 + agitado * 2) + k * 1.3) * amp * (0.6 + k * 0.3)
            c.move_to(x, yy + 26)
            c.line_to(x + 60, yy + 26)
            c.set_line_width(7)
            pinta(c, "#ffffff", 0.7)
            c.stroke()


def f_colina(c, t, hora="dia"):
    ceu(c, t, hora)
    fcurva(c, 0, [(-20, 1000), (260, 900), (560, 980), (860, 880), (1100, 960)], "#9be07a" if hora != "noite" else "#3a6a8a", 6)
    fcurva(c, 0, [(-20, 1150), (400, 1080), (800, 1160), (1100, 1100)], "#5fd35a" if hora != "noite" else "#2a5a7a", 7)
    fcurva(c, 0, [(-20, 1400), (500, 1340), (1100, 1420)], "#3fb64a" if hora != "noite" else "#1e4a6a", 7)
    tufos(c, 1430, "#2e9e3e", 9)


def f_vale(c, t, hora="dia"):
    ceu(c, t, hora)
    fpo(c, [(-60, 1150), (240, 760), (560, 1150)], "#b08ae0", 6)
    fpo(c, [(480, 1150), (820, 720), (1160, 1150)], "#9a72d0", 6)
    fcurva(c, 0, [(-20, 1150), (500, 1110), (1100, 1160)], "#f2c46a", 7)
    for i in range(9):
        for lado, h_ in ((0, "#4a5ac0"), (1, "#d04a4a")):
            x = (40 if lado == 0 else 830) + i * 24
            c.rectangle(x - 9, 1110 - (i % 3) * 6, 18, 30)
            pinta(c, h_)
            c.fill()
    fcurva(c, 0, [(-20, 1380), (500, 1330), (1100, 1400)], "#e0a84a", 7)
    pedras(c, 1420, 5, h="#c88a3a")


def f_caverna(c, t, hora="noite"):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *cor("#2a1f5a"))
    g.add_color_stop_rgba(1, *cor("#4a2f7a"))
    c.set_source(g)
    c.paint()
    rnd = random.Random(5)
    for i in range(9):
        x = rnd.uniform(-60, W)
        y = rnd.uniform(0, 1400)
        r = rnd.uniform(90, 200)
        fpo(c, [(x - r, y), (x - r * 0.5, y - r * 0.7), (x + r * 0.4, y - r * 0.8), (x + r, y - r * 0.1), (x + r * 0.6, y + r * 0.5),
                (x - r * 0.6, y + r * 0.5)], "#3c2c72" if i % 2 else "#33266a", 6)
    for k in range(6):  # estalactites
        x = 80 + k * 190
        fpo(c, [(x - 50, -10), (x + 50, -10), (x, 180 + (k % 3) * 60)], "#5a44a0", 6)
    g = cairo.RadialGradient(540, 250, 20, 540, 250, 900)
    g.add_color_stop_rgba(0, 0.7, 0.85, 1, 0.35)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(g)
    c.paint()
    fcurva(c, 0, [(-20, 1480), (500, 1440), (1100, 1500)], "#5a4090", 7)
    pedras(c, 1500, 5, h="#7a5ab8")


def f_palacio(c, t, hora="dia", ouro=True):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *cor("#8a2a5a"))
    g.add_color_stop_rgba(1, *cor("#c84a4a"))
    c.set_source(g)
    c.paint()
    for x in (110, 970):
        c.rectangle(x - 70, 260, 140, 1300)
        pinta(c, "#ffcf5a")
        c.fill_preserve()
        c.set_line_width(8)
        pinta(c, TINTA)
        c.stroke()
        c.rectangle(x + 10, 260, 60, 1300)
        pinta(c, "#f0a83a")
        c.fill()
        for yy in (230, 1540):
            c.rectangle(x - 95, yy, 190, 50)
            pinta(c, "#ffdf7a")
            c.fill_preserve()
            pinta(c, TINTA)
            c.stroke()
    c.rectangle(0, 1560, W, H)
    pinta(c, "#b0603a")
    c.fill_preserve()
    pinta(c, TINTA)
    c.stroke()
    fpo(c, [(360, 1560), (720, 1560), (900, H + 20), (180, H + 20)], "#e0303a", 7)  # tapete
    if ouro:
        for i in range(10):
            ang = i / 10 * 2 * math.pi + t * 0.2
            c.move_to(540, 380)
            c.line_to(540 + math.cos(ang - 0.08) * 1400, 380 + math.sin(ang - 0.08) * 1400)
            c.line_to(540 + math.cos(ang + 0.08) * 1400, 380 + math.sin(ang + 0.08) * 1400)
            c.close_path()
        c.set_source_rgba(1, 0.9, 0.5, 0.08)
        c.fill()


def f_janela(c, t, hora="dia"):
    f_palacio(c, t, ouro=False)
    c.save()
    c.arc(540, 640, 210, math.pi, 2 * math.pi)
    c.line_to(750, 1000)
    c.line_to(330, 1000)
    c.close_path()
    c.clip_preserve()
    ceu(c, t, hora)
    c.restore()
    c.arc(540, 640, 210, math.pi, 2 * math.pi)
    c.line_to(750, 1000)
    c.line_to(330, 1000)
    c.close_path()
    c.set_line_width(14)
    pinta(c, TINTA)
    c.stroke()


def tabuas(c, cor_, y0=0, y1=H, passo=150):
    c.rectangle(0, y0, W, y1 - y0)
    pinta(c, cor_)
    c.fill()
    for y in range(int(y0), int(y1), passo):
        c.move_to(0, y)
        c.line_to(W, y)
        c.set_line_width(7)
        pinta(c, TINTA, 0.8)
        c.stroke()
        c.move_to(0, y + 12)
        c.line_to(W, y + 12)
        c.set_line_width(6)
        pinta(c, escurece(cor_, 1.15) if False else "#ffffff", 0.12)
        c.stroke()


def f_casa(c, t, hora="dia"):
    tabuas(c, "#f2a65a" if hora != "noite" else "#7a4a8a", 0, 1550, 130)
    c.save()
    c.rectangle(620, 360, 320, 380)
    c.clip()
    ceu(c, t, hora)
    c.restore()
    c.rectangle(620, 360, 320, 380)
    c.set_line_width(18)
    pinta(c, TINTA)
    c.stroke()
    c.move_to(780, 360)
    c.line_to(780, 740)
    c.move_to(620, 550)
    c.line_to(940, 550)
    c.set_line_width(12)
    c.stroke()
    fpo(c, [(80, 520), (300, 520), (300, 760), (80, 760)], "#5ac8f0", 8)  # quadro
    fpo(c, [(130, 700), (190, 600), (250, 700)], "#ffd84a", 6)
    tabuas(c, "#c0703a" if hora != "noite" else "#4a2a6a", 1550, H + 20, 120)
    c.move_to(0, 1550)
    c.line_to(W, 1550)
    c.set_line_width(9)
    pinta(c, TINTA)
    c.stroke()


def f_escola(c, t, hora="dia"):
    c.rectangle(0, 0, W, H)
    pinta(c, "#ffe08a")
    c.fill()
    fpo(c, [(110, 360), (970, 360), (970, 900), (110, 900)], "#2fa86a", 14)
    for k in range(4):
        c.move_to(200, 470 + k * 100)
        c.line_to(560 + (k % 2) * 220, 470 + k * 100)
        c.set_line_width(9)
        pinta(c, "#ffffff", 0.8)
        c.stroke()
    tabuas(c, "#d08a4a", 1550, H + 20, 120)
    c.move_to(0, 1550)
    c.line_to(W, 1550)
    c.set_line_width(9)
    pinta(c, TINTA)
    c.stroke()


def f_cidade(c, t, hora="dia"):
    ceu(c, t, hora)
    rnd = random.Random(8)
    cores = ["#ff8a5a", "#ffc95a", "#5ac8f0", "#b08ae0", "#7ad87a", "#ff6a8a"]
    noite = hora == "noite"
    for camada, (y0, esc) in enumerate(((1150, 0.75), (1290, 1.0))):
        for i in range(7):
            w_ = rnd.uniform(150, 230) * esc
            h_ = rnd.uniform(220, 420) * esc
            x = i * 165 - 30 + camada * 70
            h = cores[(i + camada * 3) % len(cores)]
            if noite:
                h = escurece(h, 0.45)
            fpo(c, [(x, y0), (x, y0 - h_), (x + w_, y0 - h_), (x + w_, y0)], h, 7)
            fpo(c, [(x - 10, y0 - h_), (x + w_ / 2, y0 - h_ - 60 * esc), (x + w_ + 10, y0 - h_)], "#e0503a" if not noite else "#5a2a4a", 6)
            for k in range(2):
                fpo(c, [(x + 25 + k * w_ * 0.45, y0 - h_ + 60), (x + 25 + k * w_ * 0.45 + 40, y0 - h_ + 60),
                        (x + 25 + k * w_ * 0.45 + 40, y0 - h_ + 110), (x + 25 + k * w_ * 0.45, y0 - h_ + 110)],
                    "#fff2a0" if noite else "#9ee6ff", 5)
    fcurva(c, 0, [(-20, 1300), (500, 1290), (1100, 1310)], "#e8c07a" if not noite else "#3a2c6a", 7)


def f_arca(c, t, hora="tempestade"):
    tabuas(c, "#c0703a", 0, 1550, 140)
    for x in (170, 910):
        fpo(c, [(x - 34, -10), (x + 34, -10), (x + 34, 1560), (x - 34, 1560)], "#8a4a2a", 7)
    g = cairo.RadialGradient(540, 700, 20, 540, 700, 750)
    g.add_color_stop_rgba(0, 1, 0.85, 0.5, 0.3)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(g)
    c.paint()
    tabuas(c, "#8a4a2a", 1550, H + 20, 110)
    c.move_to(0, 1550)
    c.line_to(W, 1550)
    c.set_line_width(9)
    pinta(c, TINTA)
    c.stroke()


def f_baleia(c, t, hora="noite"):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *cor("#7a1a4a"))
    g.add_color_stop_rgba(1, *cor("#c03a5a"))
    c.set_source(g)
    c.paint()
    for i in range(7):
        c.arc(540, 200 + i * 230 + 900, 1000, math.pi * 1.22, math.pi * 1.78)
        c.set_line_width(46)
        pinta(c, TINTA)
        c.stroke_preserve()
        c.set_line_width(32)
        pinta(c, "#ff8aa8")
        c.stroke()
    fcurva(c, 0, [(-20, 1560 + math.sin(t * 2) * 12), (500, 1530), (1100, 1570)], "#e0607a", 7)


def f_babel(c, t, hora="dia", altura=1.0):
    ceu(c, t, hora)
    fcurva(c, 0, [(-20, 1260), (500, 1230), (1100, 1270)], "#f9d37a", 7)
    for k in range(int(2 + 6 * altura)):
        wd = 760 - k * 80
        y = 1300 - (k + 1) * 130
        fpo(c, [(540 - wd / 2, y + 135), (540 - wd / 2, y), (540 + wd / 2, y), (540 + wd / 2, y + 135)],
            "#ff9a5a" if k % 2 else "#f07a3a", 7)
        for j in range(int(wd / 90)):
            fpo(c, [(540 - wd / 2 + 22 + j * 90, y + 100), (540 - wd / 2 + 22 + j * 90, y + 40),
                    (540 - wd / 2 + 58 + j * 90, y + 40), (540 - wd / 2 + 58 + j * 90, y + 100)], "#7a3a2a", 5)


def f_jerico(c, t, hora="dia", caida=0.0):
    ceu(c, t, hora)
    fcurva(c, 0, [(-20, 1250), (500, 1230), (1100, 1260)], "#f9d37a", 7)
    rnd = random.Random(2)
    for i in range(10):
        x = 40 + i * 105
        af = caida * rnd.uniform(0.6, 1.0) * (0 if i == 8 else 1)
        c.save()
        c.translate(x + 50, 1260)
        c.rotate(af * rnd.uniform(-0.6, 0.6))
        c.translate(0, af * 260)
        fpo(c, [(-52, 0), (-52, -420), (52, -420), (52, 0)], "#ffb05a" if i % 2 else "#f59a4a", 7)
        for (a0, a1) in ((-52, -22), (22, 52)):
            fpo(c, [(a0, -420), (a0, -470), (a1, -470), (a1, -420)], "#ffb05a", 6)
        c.restore()
    if caida > 0:
        for i in range(10):
            nuvem(c, 100 + i * 100, 1200 - caida * 120 * (i % 3), 0.6 * caida, "#f2dcb0")


def f_jardim(c, t, hora="manha", aberto=0.0):
    ceu(c, t, hora)
    fcurva(c, 0, [(-20, 1150), (500, 1110), (1100, 1170)], "#5fd35a", 7)
    c.move_to(70, 1560)
    c.curve_to(70, 560, 1010, 560, 1010, 1560)
    c.close_path()
    pinta(c, "#b8a8d8")
    c.fill_preserve()
    c.set_line_width(9)
    pinta(c, TINTA)
    c.stroke()
    c.save()
    c.translate(540, 1350)
    c.scale(170, 210)
    c.arc(0, 0, 1, 0, 7)
    c.restore()
    pinta(c, "#1a1430")
    c.fill()
    x = 540 + aberto * 330
    c.arc(x, 1360, 220, 0, 7)
    pinta(c, "#9a8ac0")
    c.fill_preserve()
    c.set_line_width(9)
    pinta(c, TINTA)
    c.stroke()
    fcurva(c, 0, [(-20, 1560), (500, 1530), (1100, 1570)], "#3fb64a", 7)
    tufos(c, 1580, "#2e9e3e", 7)


def f_fornalha(c, t, hora="noite", calor=1.0):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgba(0, *cor("#6a1a2a"))
    g.add_color_stop_rgba(1, *cor("#ff6a2a"))
    c.set_source(g)
    c.paint()
    for i in range(11):
        x = i * 105
        h_ = 520 + 240 * math.sin(t * 6 + i * 1.7) * calor
        fpo(c, [(x - 70, H + 20), (x - 30, H - h_ * 0.6), (x, H - h_), (x + 30, H - h_ * 0.6), (x + 70, H + 20)],
            "#ffb03a" if i % 2 else "#ff7a2a", 7)
        fpo(c, [(x - 30, H + 20), (x, H - h_ * 0.45), (x + 30, H + 20)], "#ffe46a", 5)


FUNDOS = {"deserto": f_deserto, "mar": f_mar, "vale": f_vale, "colina": f_colina, "caverna": f_caverna,
          "palacio": f_palacio, "janela": f_janela, "arca": f_arca, "baleia": f_baleia, "babel": f_babel,
          "jerico": f_jerico, "jardim": f_jardim, "cidade": f_cidade, "casa": f_casa, "escola": f_escola,
          "fornalha": f_fornalha}


def arca(c, x, y, s, t):
    c.save(); c.translate(x, y); c.rotate(math.sin(t * 1.2) * 0.02); c.scale(s, s)
    fpo(c, [(-480, -160), (480, -160), (400, 60), (-400, 60)], "#c0703a", 8)
    for k in range(3):
        c.move_to(-460 + k * 20, -100 + k * 50); c.line_to(460 - k * 20, -100 + k * 50)
        c.set_line_width(6); pinta(c, TINTA, 0.7); c.stroke()
    fpo(c, [(-300, -160), (-300, -380), (300, -380), (300, -160)], "#e08a4a", 8)
    fpo(c, [(-340, -380), (340, -380), (0, -530)], "#a0502a", 8)
    fpo(c, [(160, -200), (160, -320), (230, -320), (230, -200)], "#5a2a1a", 6)
    c.restore()


def barco(c, x, y, s, t, balanco=0.05):
    c.save(); c.translate(x, y); c.rotate(math.sin(t * 1.8) * balanco); c.scale(s, s)
    fpo(c, [(14, -120), (14, -620), (-6, -620), (-6, -120)], "#8a4a2a", 6)
    fpo(c, [(20, -600), (280, -250), (20, -250)], "#fff6e0", 7)
    fpo(c, [(-390, -130), (390, -130), (300, 40), (-300, 40)], "#d0803a", 8)
    c.restore()


def agua_abre(c, t, k):
    gap = 80 + 520 * k
    if k > 0:
        fpo(c, [(540 - gap + 20, 1000), (540 + gap - 20, 1000), (540 + gap - 20, H + 20), (540 - gap + 20, H + 20)], "#f9d37a", 6)
    for lado in (-1, 1):
        x0 = 540 + lado * gap
        xb = -20 if lado < 0 else W + 20
        pts = [(xb, 250), (x0 + lado * 40 * math.sin(t * 2), 250)]
        for yy in range(300, H + 40, 80):
            pts.append((x0 + lado * 18 * math.sin(yy / 90 + t * 3), yy))
        pts.append((xb, H + 20))
        fpo(c, pts, "#1d93d8", 9)
        for i in range(6):
            yy = 380 + i * 250 + (t * 120) % 250
            c.move_to(x0 + lado * 30, yy); c.line_to(x0 + lado * 130, yy + 30)
            c.set_line_width(9); pinta(c, "#bff0ff", 0.8); c.stroke()


def multidao(c, t, n=8, y=1350, s=0.4, tipos=("egipcio", "hebreia", "trabalhador"), anda=0):
    from estilo_bloco import personagem
    rnd = random.Random(2)
    for i in range(n):
        x = (i + 0.5) * W / n + rnd.uniform(-30, 30) + anda * t
        personagem(c, x % (W + 100) - 50, y + rnd.uniform(-20, 20), s * 0.62, t, rnd.choice(tipos),
                   rnd.choice(["neutro", "feliz", "surpreso"]), sem=i)
