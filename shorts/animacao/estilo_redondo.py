"""Estilo 'historia': bonecos simples (cabeca redonda, corpo de pilula com botoes, contorno preto) em
ambientes escuros e cinematograficos (luz de abajur, poeira no ar, sombras), camera lenta e cortes secos."""
import math
import random

import cairo

from motor import H, W, cor, pinta

TINTA = "#111111"
LW = 7


def fp(c, h, lw=LW, a=1.0):
    pinta(c, h, a)
    c.fill_preserve()
    c.set_line_width(lw)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    pinta(c, TINTA)
    c.stroke()


def rr(c, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    c.close_path()


def grad(c, x0, y0, x1, y1, cores):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for i, h in enumerate(cores):
        g.add_color_stop_rgba(i / (len(cores) - 1), *cor(h))
    c.set_source(g)


def brilho(c, x, y, r, rgb=(1, 0.82, 0.55), a=0.5):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *rgb, a)
    g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g)
    c.paint()


def sombrear(c, caminho, cx, cy, r, luz=(-0.6, -0.8), rim=(1.0, 0.8, 0.55)):
    """Volume: brilho do lado da luz, sombra do lado oposto e luz de recorte (rim) na borda."""
    c.save()
    caminho()
    c.clip()
    g = cairo.RadialGradient(cx + luz[0] * r * 0.5, cy + luz[1] * r * 0.5, r * 0.1, cx, cy, r * 1.25)
    g.add_color_stop_rgba(0, 1, 1, 1, 0.22)
    g.add_color_stop_rgba(0.55, 1, 1, 1, 0.0)
    g.add_color_stop_rgba(0.85, 0, 0, 0.05, 0.18)
    g.add_color_stop_rgba(1, 0, 0, 0.05, 0.42)
    c.set_source(g)
    c.paint()
    g = cairo.LinearGradient(cx + r * 0.6, 0, cx + r, 0)
    g.add_color_stop_rgba(0, *rim, 0)
    g.add_color_stop_rgba(1, *rim, 0.35)
    c.set_source(g)
    c.paint()
    c.restore()


# ---------------------------------------------------------------- personagens
LOOK = {
    "voce": dict(pele="#f2c79a", cabelo="#3a2618", roupa="#3f62ad", botao="#26407a", coque=False, chapeu=False),
    "mae": dict(pele="#eec092", cabelo="#5a3a24", roupa="#5f7a4a", botao="#3e5530", coque=True, chapeu=False),
    "chapeu": dict(pele="#d9a272", cabelo="#151515", roupa="#1b1b22", botao="#ffffff", coque=False, chapeu=True),
}


def olhos(c, expr, t, olhar=0.0):
    pisca = (t % 3.4) < 0.12
    for s in (-1, 1):
        x, y = s * 52 + olhar * 10, -575
        if expr == "susto":
            c.arc(x, y, 30, 0, 7); fp(c, "#ffffff", 6)
            c.arc(x + olhar * 4, y, 10, 0, 7); pinta(c, TINTA); c.fill()
        elif expr in ("feliz", "ri") or pisca:
            c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND)
            if expr in ("feliz", "ri"):
                c.arc(x, y + 6, 16, math.pi + 0.4, 2 * math.pi - 0.4)
            else:
                c.move_to(x - 16, y); c.line_to(x + 16, y)
            pinta(c, TINTA); c.stroke()
        else:
            c.arc(x, y + 4, 9, 0, 7); pinta(c, TINTA); c.fill()
            if expr in ("neutro", "serio", "triste", "desconfiado"):  # palpebra pesada
                c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND)
                inc = {"desconfiado": -s * 6, "triste": s * 6}.get(expr, 0)
                c.move_to(x - 22, y - 6 - inc); c.line_to(x + 22, y - 6 + inc)
                pinta(c, TINTA); c.stroke()


def boca(c, expr, t, fala=0.0):
    y = -500
    c.set_line_width(7); c.set_line_cap(cairo.LINE_CAP_ROUND); pinta(c, TINTA)
    if expr == "susto":
        c.save(); c.translate(0, y + 6); c.scale(26, 38); c.arc(0, 0, 1, 0, 7); c.restore(); fp(c, "#7a1820", 6)
    elif expr == "nervoso":
        c.move_to(-36, y)
        for k in range(1, 7):
            c.line_to(-36 + k * 12, y + (8 if k % 2 else -4))
        c.stroke()
    elif expr in ("feliz", "ri"):
        c.arc(0, y - 18, 34, 0.45, math.pi - 0.45); c.stroke()
    elif expr == "triste":
        c.arc(0, y + 26, 26, math.pi + 0.6, 2 * math.pi - 0.6); c.stroke()
    elif fala > 0.1:
        c.save(); c.translate(0, y); c.scale(18, 6 + 14 * fala); c.arc(0, 0, 1, 0, 7); c.restore(); fp(c, "#7a1820", 5)
    else:
        c.move_to(-20, y); c.line_to(20, y); c.stroke()


def gota(c, x, y, t):
    yy = y + (t * 40) % 30
    c.move_to(x, yy - 26); c.curve_to(x + 16, yy - 2, x + 16, yy + 12, x, yy + 12)
    c.curve_to(x - 16, yy + 12, x - 16, yy - 2, x, yy - 26)
    fp(c, "#bfe6ff", 5)


def lagrima(c, x, y, t):
    k = (t * 0.8) % 1
    c.save(); c.translate(x, y + k * 60); c.scale(10, 16); c.arc(0, 0, 1, 0, 7); c.restore()
    pinta(c, "#8fd0ff", 0.9 * (1 - k)); c.fill()


RIM = (1.0, 0.8, 0.55)


def boneco(c, x, y, s, t, quem="voce", expr="neutro", olhar=0.0, fala=0.0, braco=None, resp=True, tom=None, chao=True):
    """tom: (r, g, b) multiplicado no boneco para casar com a luz do cenario 3D. chao: sombra de contato."""
    if chao:
        g = cairo.RadialGradient(x, y, 5, x, y, 190 * s)
        g.add_color_stop_rgba(0, 0, 0, 0, 0.55)
        g.add_color_stop_rgba(1, 0, 0, 0, 0)
        c.save(); c.translate(x, y); c.scale(1, 0.2); c.translate(-x, -y)
        c.set_source(g); c.arc(x, y, 190 * s, 0, 7); c.fill(); c.restore()
    if tom:
        c.push_group()
    _boneco(c, x, y, s, t, quem, expr, olhar, fala, braco, resp)
    if tom:
        pat = c.pop_group()
        c.set_source(pat); c.paint()
        c.save(); c.set_operator(cairo.OPERATOR_MULTIPLY); c.set_source_rgba(*tom, 1); c.mask(pat); c.restore()


def _boneco(c, x, y, s, t, quem, expr, olhar, fala, braco, resp):
    L = LOOK[quem]
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    if resp:
        c.translate(0, math.sin(t * 1.8) * 3)
    # pernas
    for sx in (-1, 1):
        rr(c, sx * 40 - 22, -110, 44, 110, 20); fp(c, "#2a2a34")
    # corpo de pilula
    rr(c, -115, -430, 230, 340, 100); fp(c, L["roupa"])
    sombrear(c, lambda: rr(c, -115, -430, 230, 340, 100), 0, -260, 200, rim=RIM)
    if quem == "chapeu":
        c.move_to(-40, -430); c.line_to(0, -330); c.line_to(40, -430); c.close_path(); pinta(c, "#f2f2f2"); c.fill()
        c.move_to(0, -400); c.line_to(-14, -330); c.line_to(0, -250); c.line_to(14, -330); c.close_path(); pinta(c, TINTA); c.fill()
    else:
        for k in range(3):
            c.arc(0, -360 + k * 70, 11, 0, 7); fp(c, L["botao"], 4)
    if braco:  # braco simples (ex.: segurar algo / acenar)
        ang = braco
        c.save(); c.translate(100, -330); c.rotate(ang)
        rr(c, -18, 0, 36, 150, 18); fp(c, L["roupa"])
        c.arc(0, 160, 24, 0, 7); fp(c, L["pele"], 5)
        c.restore()
    # cabeca
    if L["coque"]:
        c.arc(0, -720, 52, 0, 7); fp(c, L["cabelo"])
    c.arc(0, -560, 150, 0, 7); fp(c, L["pele"])
    sombrear(c, lambda: c.arc(0, -560, 150, 0, 7), 0, -560, 150, rim=RIM)
    if quem == "chapeu":  # rosto na sombra do chapeu
        c.save(); c.arc(0, -560, 146, 0, 7); c.clip()
        grad(c, 0, -710, 0, -480, ["#000000", "#000000", "#00000000"])
        c.paint(); c.restore()
        c.set_line_width(7); c.arc(0, -560, 70, 0.5, math.pi - 0.5); pinta(c, TINTA); c.stroke()  # sorriso
        rr(c, -230, -650, 460, 40, 20); fp(c, "#1e1830")
        rr(c, -140, -800, 280, 170, 40); fp(c, "#1e1830")
        c.rectangle(-140, -680, 280, 30); pinta(c, "#4a2a6a"); c.fill()
        c.restore()
        return
    # cabelo em cuia
    c.save()
    c.arc(0, -560, 150, math.pi * 1.0, math.pi * 2.0)
    c.line_to(150, -560); c.curve_to(80, -620, -80, -620, -150, -560); c.close_path()
    fp(c, L["cabelo"])
    c.restore()
    c.set_line_width(5); c.move_to(-20, -690); c.curve_to(0, -660, 20, -660, 30, -640); pinta(c, "#000000", 0.4); c.stroke()
    olhos(c, expr, t, olhar)
    boca(c, expr, t, fala)
    if expr == "nervoso":
        gota(c, 120, -640, t)
    if expr == "triste":
        lagrima(c, -52, -555, t)
        lagrima(c, 52, -555, t + 0.5)
    c.restore()


# ---------------------------------------------------------------- ambientes
def poeira(c, t, n=40, a=0.5):
    rnd = random.Random(1)
    for i in range(n):
        x = (rnd.uniform(0, W) + math.sin(t * 0.3 + i) * 40 + t * 8) % W
        y = (rnd.uniform(0, H) - t * rnd.uniform(6, 18)) % H
        c.arc(x, y, rnd.uniform(1.5, 4), 0, 7)
        c.set_source_rgba(1, 0.95, 0.85, a * rnd.uniform(0.3, 1))
        c.fill()


def luminaria(c, x, y, comp=900, larg=700, a=0.35):
    c.move_to(x, y - 400); c.line_to(x, y - 60); c.set_line_width(5); pinta(c, "#0a0a0a"); c.stroke()
    c.move_to(x - 110, y + 20); c.curve_to(x - 90, y - 70, x + 90, y - 70, x + 110, y + 20); c.close_path(); fp(c, "#16181e")
    g = cairo.LinearGradient(x, y, x, y + comp)
    g.add_color_stop_rgba(0, 1, 0.86, 0.6, a); g.add_color_stop_rgba(1, 1, 0.86, 0.6, 0)
    c.set_source(g)
    c.move_to(x - 100, y + 20); c.line_to(x + 100, y + 20); c.line_to(x + larg / 2, y + comp); c.line_to(x - larg / 2, y + comp)
    c.close_path(); c.fill()
    brilho(c, x, y + 30, 160, a=0.6)


def sala(c, t, luz=True, janela=True, hora="noite"):
    grad(c, 0, 0, 0, 1350, ["#151a2a", "#222a40", "#2a3350"]); c.paint()
    for x in range(0, W, 140):  # papel de parede sutil
        c.rectangle(x, 0, 3, 1350); c.set_source_rgba(1, 1, 1, 0.03); c.fill()
    if janela:
        c.rectangle(640, 330, 320, 420)
        grad(c, 0, 330, 0, 750, ["#0c1430", "#1e2a5a"] if hora == "noite" else ["#e8a868", "#ffd8a0"]); c.fill()
        rnd = random.Random(4)
        for _ in range(14):
            c.rectangle(650 + rnd.uniform(0, 290), 600 + rnd.uniform(0, 130), 10, 14)
            c.set_source_rgba(1, 0.85, 0.5, 0.8 if hora == "noite" else 0.2); c.fill()
        c.rectangle(640, 330, 320, 420); c.set_line_width(16); pinta(c, "#0d0f16"); c.stroke()
        c.move_to(800, 330); c.line_to(800, 750); c.move_to(640, 540); c.line_to(960, 540); c.set_line_width(10); c.stroke()
    c.rectangle(0, 1350, W, H - 1350)
    grad(c, 0, 1350, 0, H, ["#3a2a20", "#22180f"]); c.fill()
    for k in range(9):
        c.move_to(540 + (k - 4) * 60, 1350); c.line_to(540 + (k - 4) * 260, H)
        c.set_line_width(3); c.set_source_rgba(0, 0, 0, 0.35); c.stroke()
    c.rectangle(0, 1340, W, 14); pinta(c, "#0d0d12"); c.fill()
    if luz:
        luminaria(c, 300, 420, 1300, 900, 0.3)


def acabamento_historia(c, t, quente=True):
    poeira(c, t)
    c.set_source_rgba(0.05, 0.08, 0.2, 0.12)  # tom azul de cinema
    c.paint()
    v = cairo.RadialGradient(W / 2, H * 0.45, 380, W / 2, H * 0.45, 1250)
    v.add_color_stop_rgba(0, 0, 0, 0, 0); v.add_color_stop_rgba(1, 0, 0, 0, 0.62)
    c.set_source(v); c.paint()


def mesa(c, t, y=1150):
    c.move_to(-50, y); c.line_to(W + 50, y); c.line_to(W + 50, H + 10); c.line_to(-50, H + 10); c.close_path()
    grad(c, 0, y, 0, H, ["#d8c4a0", "#a89070"]); c.fill()
    c.move_to(-50, y); c.line_to(W + 50, y); c.set_line_width(7); pinta(c, TINTA); c.stroke()


def carta(c, x, y, s, t, linhas=("Não saia de casa", "às sete."), assinatura=True, rot=-0.06):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    rr(c, -260, -340, 520, 680, 10); fp(c, "#f4efe2", 6)
    c.select_font_face("Serif", cairo.FONT_SLANT_ITALIC, cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(54)
    pinta(c, "#2a2a6a")
    for i, l in enumerate(linhas):
        ext = c.text_extents(l)
        c.move_to(-ext.width / 2, -80 + i * 80); c.show_text(l)
    if assinatura:
        c.set_line_width(4); c.move_to(60, 240); c.curve_to(110, 190, 150, 270, 220, 220); c.stroke()
    c.set_font_size(30); c.move_to(80, -270); c.show_text("amanhã"); pinta(c, "#8a2a2a")
    c.restore()


def celular(c, x, y, s, t, numero="Número desconhecido", tocando=True):
    c.save(); c.translate(x, y); c.scale(s, s)
    if tocando:
        c.rotate(math.sin(t * 40) * 0.03)
    rr(c, -170, -330, 340, 660, 40); fp(c, "#15161a")
    rr(c, -150, -300, 300, 600, 26); grad(c, 0, -300, 0, 300, ["#1f2a44", "#0f1424"]); c.fill()
    c.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(30); pinta(c, "#ffffff")
    ext = c.text_extents(numero); c.move_to(-ext.width / 2, -150); c.show_text(numero)
    c.set_font_size(58); ext = c.text_extents("06:50"); c.move_to(-ext.width / 2, -60); c.show_text("06:50")
    for sx, h in ((-70, "#e04040"), (70, "#40c060")):
        c.arc(sx, 200, 40, 0, 7); pinta(c, h); c.fill()
    if tocando:
        for k in range(3):
            r = 200 + ((t * 300 + k * 90) % 270)
            c.arc(0, 0, r, -0.5, 0.5); c.set_line_width(6); c.set_source_rgba(1, 1, 1, max(0, 0.5 - r / 900)); c.stroke()
            c.arc(0, 0, r, math.pi - 0.5, math.pi + 0.5); c.stroke()
    c.restore()


def relogio(c, x, y, s, h, m):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.arc(0, 0, 220, 0, 7); fp(c, "#efe6d2", 10)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        c.move_to(math.cos(a) * 180, math.sin(a) * 180); c.line_to(math.cos(a) * 205, math.sin(a) * 205)
        c.set_line_width(8); pinta(c, TINTA); c.stroke()
    am = m / 60 * 2 * math.pi - math.pi / 2
    ah = (h % 12 + m / 60) / 12 * 2 * math.pi - math.pi / 2
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(0, 0); c.line_to(math.cos(ah) * 110, math.sin(ah) * 110); c.set_line_width(16); c.stroke()
    c.move_to(0, 0); c.line_to(math.cos(am) * 170, math.sin(am) * 170); c.set_line_width(10); c.stroke()
    c.arc(0, 0, 14, 0, 7); pinta(c, "#b02020"); c.fill()
    c.restore()


def janela_rua(c, t, carro=True, amanhecer=True, farol=True):
    grad(c, 0, 0, 0, H, ["#2a3a6a", "#7a6a8a", "#e0a070"] if amanhecer else ["#0a1028", "#1a2448", "#2a3460"]); c.paint()
    for i, (x, w_, h_) in enumerate(((0, 260, 900), (280, 220, 700), (520, 300, 1000), (840, 260, 800))):
        c.rectangle(x, 1400 - h_, w_, h_); pinta(c, "#141a2e"); c.fill()
        rnd = random.Random(i)
        for _ in range(10):
            c.rectangle(x + rnd.uniform(20, w_ - 40), 1400 - h_ + rnd.uniform(40, h_ - 80), 24, 30)
            c.set_source_rgba(1, 0.8, 0.45, rnd.uniform(0.3, 0.9)); c.fill()
    c.rectangle(0, 1400, W, H); grad(c, 0, 1400, 0, H, ["#2a2a30", "#18181c"]); c.fill()
    c.rectangle(0, 1560, W, 12); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    if carro:
        c.save(); c.translate(540, 1620)
        rr(c, -330, -150, 660, 150, 50); fp(c, "#0b0b0e")
        c.move_to(-200, -150); c.line_to(-140, -260); c.line_to(150, -260); c.line_to(220, -150); c.close_path(); fp(c, "#0b0b0e")
        c.move_to(-170, -150); c.line_to(-125, -235); c.line_to(130, -235); c.line_to(185, -150); c.close_path()
        c.set_source_rgba(0.2, 0.25, 0.35, 0.7); c.fill()
        for wx in (-200, 200):
            c.arc(wx, 0, 60, 0, 7); fp(c, "#1a1a1a")
        if farol:
            brilho(c, 320, -90, 260, (1, 0.95, 0.75), 0.6)
        c.restore()
    # moldura da janela (estamos dentro de casa)
    c.rectangle(0, 0, W, H); c.rectangle(110, 260, 860, 1420); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    grad(c, 0, 0, 0, H, ["#12151f", "#1a1f2e"]); c.fill(); c.set_fill_rule(cairo.FILL_RULE_WINDING)
    c.rectangle(110, 260, 860, 1420); c.set_line_width(26); pinta(c, "#0a0a0e"); c.stroke()
    c.move_to(540, 260); c.line_to(540, 1680); c.set_line_width(16); c.stroke()


def porta(c, t, batidas=()):
    grad(c, 0, 0, 0, H, ["#141824", "#1f2536"]); c.paint()
    c.rectangle(230, 300, 620, 1400); grad(c, 230, 0, 850, 0, ["#4a3222", "#6a4a32", "#4a3222"]); c.fill()
    c.rectangle(230, 300, 620, 1400); c.set_line_width(14); pinta(c, TINTA); c.stroke()
    for (x, y, w_, h_) in ((290, 380, 230, 520), (560, 380, 230, 520), (290, 980, 230, 620), (560, 980, 230, 620)):
        c.rectangle(x, y, w_, h_); c.set_line_width(8); c.set_source_rgba(0, 0, 0, 0.45); c.stroke()
    c.arc(790, 1000, 26, 0, 7); fp(c, "#c8a050", 5)
    g = cairo.LinearGradient(0, 1700, 0, 1740)  # luz por baixo da porta
    g.add_color_stop_rgba(0, 1, 0.9, 0.6, 0.8); g.add_color_stop_rgba(1, 1, 0.9, 0.6, 0)
    c.set_source(g); c.rectangle(230, 1700, 620, 60); c.fill()
    c.rectangle(0, 1720, W, H); pinta(c, "#120e0a"); c.fill()
    for tb in batidas:  # ondas de cada batida
        k = t - tb
        if 0 <= k < 0.5:
            for r in (60, 120):
                c.arc(540, 820, r + k * 500, 0, 7); c.set_line_width(10); c.set_source_rgba(1, 1, 1, 0.6 * (1 - k * 2)); c.stroke()


def rua(c, t, caminhao=0.0, ponto=True, destrocos=0.0):
    grad(c, 0, 0, 0, 1300, ["#3a4a7a", "#c08a7a", "#f0b880"]); c.paint()
    for i, (x, w_, h_) in enumerate(((0, 300, 700), (320, 260, 550), (600, 480, 800))):
        c.rectangle(x, 1300 - h_, w_, h_); pinta(c, "#2a2a3e"); c.fill()
    c.rectangle(0, 1300, W, H); grad(c, 0, 1300, 0, H, ["#3a3a44", "#202026"]); c.fill()
    for k in range(6):
        c.rectangle(k * 220 - 60, 1600, 130, 16); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    if ponto:
        c.rectangle(720, 950, 16, 400); fp(c, "#8a8a94", 5)
        c.rectangle(620, 950, 300, 40); fp(c, "#3a6ab0", 5)
        rr(c, 650, 1180, 240, 40, 10); fp(c, "#6a5a4a", 5)
    if caminhao:
        x = -900 + caminhao * 2600
        c.save(); c.translate(x, 1540)
        rr(c, -500, -420, 640, 420, 20); fp(c, "#c84a2a")
        rr(c, 150, -330, 300, 330, 30); fp(c, "#a83a22")
        c.rectangle(230, -300, 150, 120); c.set_source_rgba(0.6, 0.75, 0.9, 0.8); c.fill()
        for wx in (-380, -120, 330):
            c.arc(wx, 0, 70, 0, 7); fp(c, "#1a1a1a")
        for k in range(8):  # rastro de velocidade
            c.rectangle(-900 - k * 60, -380 + k * 50, 300, 10); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
        c.restore()
    if destrocos:
        rnd = random.Random(5)
        for i in range(30):
            a = rnd.uniform(math.pi, 2 * math.pi)
            v = rnd.uniform(300, 1100) * destrocos
            c.save(); c.translate(760 + math.cos(a) * v, 1200 + math.sin(a) * v * 0.6 + 600 * destrocos ** 2)
            c.rotate(i + t * 5); c.rectangle(-20, -12, 40, 24); fp(c, "#3a6ab0" if i % 2 else "#8a8a94", 4); c.restore()
