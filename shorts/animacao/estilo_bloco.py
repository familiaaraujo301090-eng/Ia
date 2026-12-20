"""Estilo 'bloco' (cartoon de blocos, contorno grosso, cores chapadas, olhos enormes), como nos canais dark
de referencia. Personagem com pes em (x, y); altura base ~760 * escala."""
import math

import cairo

from motor import H, W, circ, cor, elipse, linha, pinta, poli, piscando, rr, suave

TINTA = "#1d1830"  # contorno
LW = 8


def escurece(h, f=0.82):
    r, g, b, _ = cor(h)
    return "#%02x%02x%02x" % (int(r * 255 * f), int(g * 255 * f), int(b * 255 * f))


def fp(c, h, lw=LW):
    pinta(c, h)
    c.fill_preserve()
    c.set_line_width(lw)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    pinta(c, TINTA)
    c.stroke()


def bloco(c, x, y, w, h, r, cor_, sombra=True, lw=LW):
    """Retangulo arredondado com metade direita mais escura e contorno grosso."""
    rr(c, x, y, w, h, r)
    pinta(c, cor_)
    c.fill()
    if sombra:
        c.save()
        rr(c, x, y, w, h, r)
        c.clip()
        c.rectangle(x + w * 0.58, y, w, h)
        pinta(c, escurece(cor_, 0.88))
        c.fill()
        c.restore()
    rr(c, x, y, w, h, r)
    c.set_line_width(lw)
    pinta(c, TINTA)
    c.stroke()


def membro(c, ox, oy, ang, cot, manga, pele, comp=230, larg=60):
    a1 = ang
    x1, y1 = ox + math.sin(a1) * comp * 0.5, oy + math.cos(a1) * comp * 0.5
    a2 = ang + cot
    x2, y2 = x1 + math.sin(a2) * comp * 0.45, y1 + math.cos(a2) * comp * 0.45
    for (ax, ay, bx, by, cc, ll) in ((ox, oy, x1, y1, pele, larg), (x1, y1, x2, y2, pele, larg - 4)):
        c.save()
        c.translate(ax, ay)
        c.rotate(-math.atan2(bx - ax, by - ay))
        L = math.hypot(bx - ax, by - ay)
        bloco(c, -ll / 2, -10, ll, L + 20, 18, cc)
        c.restore()
    c.save()
    c.translate(ox, oy)
    bloco(c, -44, -40, 88, 84, 22, manga)  # ombro / manga
    c.restore()
    c.save()
    c.translate(x2, y2)
    c.rotate(-math.atan2(math.sin(a2), math.cos(a2)))
    bloco(c, -32, -6, 64, 58, 16, pele)  # mao
    c.restore()
    return x2 + math.sin(a2) * 30, y2 + math.cos(a2) * 30


def olhos(c, t, expr, olhar, sem, pele):
    for s in (-1, 1):
        ex, ey = s * 64, -600
        grande = expr in ("susto", "surpreso", "grito")
        r = 50 if grande else 42
        if (piscando(t, sem) and not grande) or expr in ("feliz_fechado", "alivio"):
            c.set_line_width(9)
            c.set_line_cap(cairo.LINE_CAP_ROUND)
            if expr in ("feliz_fechado", "alivio", "feliz"):
                c.arc(ex, ey + 8, 26, math.pi + 0.3, 2 * math.pi - 0.3)
            else:
                c.move_to(ex - 28, ey)
                c.line_to(ex + 28, ey)
            pinta(c, TINTA)
            c.stroke()
            continue
        c.arc(ex, ey, r, 0, 2 * math.pi)
        fp(c, "#ffffff", 7)
        pr = 12 if grande else 17
        circ(c, ex + olhar * 14 + (0 if grande else s * -2), ey + (0 if grande else 6), pr, TINTA)
        circ(c, ex + olhar * 14 + 6, ey - 4, 5, "#ffffff")
        if expr in ("neutro", "tedio", "duvida", "bravo"):  # palpebra caida (cara de tedio)
            c.save()
            c.arc(ex, ey, r - 3, 0, 2 * math.pi)
            c.clip()
            inc = {"bravo": s * -0.35}.get(expr, 0.0)
            c.translate(ex, ey - r * (0.15 if expr != "duvida" or s < 0 else 0.55))
            c.rotate(inc)
            c.rectangle(-r - 10, -r * 2, 2 * r + 20, r * 2)
            pinta(c, pele)
            c.fill()
            c.restore()
            c.new_path()
            c.save()
            c.translate(ex, ey - r * (0.15 if expr != "duvida" or s < 0 else 0.55))
            c.rotate(inc)
            linha(c, -r + 4, 0, r - 4, 0, 7, TINTA)
            c.restore()


def sobrancelhas(c, expr, cabelo):
    ang = {"bravo": 0.4, "grito": 0.35, "preocupado": -0.4, "triste": -0.4, "susto": -0.2, "surpreso": -0.2}.get(expr, 0)
    for s in (-1, 1):
        dy = -14 if expr in ("susto", "surpreso") else 0
        if expr == "duvida" and s == 1:
            dy = -18
        cx, cy = s * 64, -668 + dy
        dx, dyy = 30 * math.cos(ang), 30 * math.sin(ang)
        linha(c, cx - dx, cy - s * dyy, cx + dx, cy + s * dyy, 11, cabelo)


def boca(c, expr, fala):
    y = -505
    if expr in ("susto", "grito", "surpreso") or fala > 0.12:
        a = {"susto": 70, "grito": 62, "surpreso": 46}.get(expr, 22 + 40 * fala)
        lw = 46 if expr != "grito" else 60
        c.save()
        c.translate(0, y + 10)
        c.scale(lw, a)
        c.arc(0, 0, 1, 0, 2 * math.pi)
        c.restore()
        fp(c, "#5a1424", 7)
        if a > 30:
            c.save()
            c.translate(0, y + 10)
            c.scale(lw, a)
            c.arc(0, 0, 0.93, 0, 2 * math.pi)
            c.restore()
            c.clip()
            elipse(c, 0, y + 10 + a * 0.75, lw * 0.75, a * 0.45, "#ff8a9a")
            c.reset_clip()
        return
    c.set_line_width(9)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    pinta(c, TINTA)
    if expr in ("feliz", "feliz_fechado", "alivio"):
        c.move_to(-44, y - 6)
        c.curve_to(-30, y + 40, 30, y + 40, 44, y - 6)
        c.close_path()
        fp(c, "#5a1424", 7)
        c.move_to(-34, y)
        c.line_to(34, y)
        c.line_to(30, y + 10)
        c.line_to(-30, y + 10)
        c.close_path()
        pinta(c, "#ffffff")
        c.fill()
    elif expr == "bravo":
        rr(c, -48, y - 14, 96, 40, 8)
        fp(c, "#ffffff", 7)
        for k in (-24, 0, 24):
            linha(c, k, y - 12, k, y + 24, 4, TINTA)
        linha(c, -46, y + 6, 46, y + 6, 4, TINTA)
    elif expr in ("preocupado", "triste"):
        c.arc(0, y + 30, 30, math.pi + 0.5, 2 * math.pi - 0.5)
        c.stroke()
    elif expr == "duvida":
        c.move_to(-30, y + 6)
        c.line_to(28, y - 6)
        c.stroke()
    else:
        c.move_to(-26, y)
        c.line_to(26, y)
        c.stroke()


def raiva(c, x, y, t):
    k = 1 + 0.12 * math.sin(t * 14)
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    for a in range(4):
        c.save()
        c.rotate(a * math.pi / 2 + math.pi / 4)
        c.move_to(8, -6)
        c.curve_to(20, -6, 26, -16, 26, -30)
        c.set_line_width(9)
        pinta(c, "#e02a2a")
        c.stroke()
        c.restore()
    c.restore()


def gota(c, x, y, t):
    yy = y + (t * 60) % 40
    c.move_to(x, yy - 34)
    c.curve_to(x + 22, yy - 4, x + 22, yy + 16, x, yy + 16)
    c.curve_to(x - 22, yy + 16, x - 22, yy - 4, x, yy - 34)
    fp(c, "#7fd0ff", 6)


def brilho(c, x, y, r, t):
    k = r * (0.7 + 0.3 * math.sin(t * 6 + x))
    c.move_to(x, y - k)
    for i in range(1, 8):
        rr_ = k if i % 2 == 0 else k * 0.25
        a = -math.pi / 2 + i * math.pi / 4
        c.line_to(x + math.cos(a) * rr_, y + math.sin(a) * rr_)
    c.close_path()
    pinta(c, "#ffffff")
    c.fill()


# ---------------------------------------------------------------- aparencia
# look: pele, roupa, cabelo (tipo, cor), barba, chapeu, manto (roupa longa), estampa
LOOKS = {
    "teo": ("#c98a5c", "#f07a26", ("crespo", "#2a1a12"), None, None, False, "lampada"),
    "moises": ("#d9a074", "#8a5a36", ("liso", "#f1efe8"), "#f1efe8", None, True, None),
    "noe": ("#d9a074", "#6a7a3a", ("liso", "#f1efe8"), "#f1efe8", None, True, None),
    "farao": ("#b97a48", "#f4efe0", None, None, "nemes", True, None),
    "egipcio": ("#b97a48", "#f4efe0", ("chanel", "#151010"), None, None, True, None),
    "hebreia": ("#c98a5c", "#5e72a8", None, None, "veu", True, None),
    "mulher": ("#d9a074", "#c0587a", ("longo", "#4a2a1a"), None, None, True, None),
    "golias": ("#b97a48", "#9a7a3a", ("liso", "#2a1a10"), "#2a1a10", "elmo", False, None),
    "soldado": ("#b97a48", "#a03a2a", None, None, "elmo", False, None),
    "romano": ("#d9a074", "#c02a2a", None, None, "elmo_romano", False, None),
    "davi": ("#e0aa78", "#e0b050", ("ruivo", "#c0602a"), None, None, False, None),
    "jonas": ("#c98a5c", "#5a7a9a", ("liso", "#2a1a10"), "#2a1a10", None, True, None),
    "marinheiro": ("#b97a48", "#3a6a9a", ("liso", "#2a1a10"), None, "faixa", False, None),
    "daniel": ("#c98a5c", "#6a4aa0", ("liso", "#2a1a10"), "#2a1a10", None, True, None),
    "rei": ("#d9a074", "#c0302a", ("liso", "#2a1a10"), "#2a1a10", "coroa", True, None),
    "salomao": ("#d9a074", "#6a3aa0", ("liso", "#2a1a10"), "#2a1a10", "coroa", True, None),
    "jesus": ("#d9a074", "#f6f2e8", ("longo", "#5a3a22"), "#5a3a22", None, True, None),
    "pedro": ("#c98a5c", "#7a6a5a", ("liso", "#9a948a"), "#9a948a", None, True, None),
    "anjo": ("#f4dcc4", "#ffffff", ("liso", "#f0d070"), None, "aureola", True, None),
    "sacerdote": ("#c98a5c", "#f4efe0", None, "#2a1a10", "turbante", True, None),
    "menino": ("#c98a5c", "#4a9a5a", ("bone", "#3a7ad0"), None, None, False, "coracao"),
    "trabalhador": ("#b97a48", "#c8a06a", ("liso", "#2a1a10"), None, "faixa", False, None),
    "sansao": ("#c98a5c", "#9a6a3a", ("longo", "#3a2414"), "#3a2414", None, False, None),
    "hebreu": ("#c98a5c", "#6a8a5a", ("crespo", "#2a1a10"), None, None, True, None),
}


def cabelo_tras(c, tipo, h):
    if tipo == "longo":
        bloco(c, -185, -740, 370, 330, 50, h, sombra=False)
    if tipo == "chanel":
        bloco(c, -185, -770, 370, 300, 40, h, sombra=False)


def cabelo_frente(c, tipo, h, t):
    if tipo == "crespo":
        for i in range(7):
            bloco(c, -180 + i * 52, -800 + (i % 2) * 16, 72, 72, 26, h, sombra=False)
        bloco(c, -175, -770, 350, 70, 24, h, sombra=False)
    elif tipo in ("liso", "longo", "ruivo", "chanel"):
        bloco(c, -178, -786, 356, 96, 36, h, sombra=False)
        if tipo == "ruivo":
            for k in (-120, -40, 40, 120):
                poli(c, [(k - 40, -780), (k, -840), (k + 40, -780)], h)
    elif tipo == "bone":
        c.save()
        c.arc(0, -720, 175, math.pi, 2 * math.pi)
        c.close_path()
        fp(c, h)
        c.restore()
        bloco(c, 60, -790, 190, 50, 22, h, sombra=False)  # aba virada pra tras
        bloco(c, -50, -770, 100, 40, 10, "#f08a2a", sombra=False)
        for s in (-1, 1):
            poli(c, [(s * 168, -700), (s * 196, -660), (s * 168, -650)], "#e0703a")


def chapeu(c, tipo, t):
    if tipo == "nemes":
        poli(c, [(-215, -430), (215, -430), (180, -800), (-180, -800)], "#e0b030")
        for i in range(-4, 5):
            linha(c, i * 40, -790, i * 48, -440, 12, "#2f63a8")
        c.move_to(-215, -430); c.line_to(215, -430); c.line_to(180, -800); c.line_to(-180, -800); c.close_path()
        c.set_line_width(LW); pinta(c, TINTA); c.stroke()
    elif tipo == "veu":
        bloco(c, -200, -800, 400, 420, 60, "#9a5a8a")
    elif tipo == "elmo":
        c.arc(0, -700, 185, math.pi, 2 * math.pi); c.close_path(); fp(c, "#c09a3a")
        bloco(c, -16, -930, 32, 60, 8, "#b03a2a", sombra=False)
    elif tipo == "elmo_romano":
        c.arc(0, -700, 185, math.pi, 2 * math.pi); c.close_path(); fp(c, "#c8c8d0")
        c.save(); c.translate(0, -890); c.scale(150, 36); c.arc(0, 0, 1, 0, 7); c.restore(); fp(c, "#c02020")
    elif tipo == "coroa":
        c.move_to(-140, -760); c.line_to(140, -760); c.line_to(160, -890); c.line_to(80, -820); c.line_to(0, -910)
        c.line_to(-80, -820); c.line_to(-160, -890); c.close_path(); fp(c, "#f0c030")
        for k in (-80, 0, 80):
            circ(c, k, -790, 12, "#e0303a")
    elif tipo == "turbante":
        bloco(c, -180, -840, 360, 110, 50, "#f4efe0", sombra=False)
    elif tipo == "faixa":
        bloco(c, -182, -730, 364, 40, 10, "#c0303a", sombra=False)
    elif tipo == "aureola":
        c.save(); c.translate(0, -880); c.scale(150, 36); c.arc(0, 0, 1, 0, 7); c.restore()
        c.set_line_width(14); pinta(c, "#ffe070"); c.stroke()


def personagem(c, x, y, s, t, nome="teo", expr="neutro", fala=0.0, be=(0.15, 0.1), bd=(0.15, 0.1), olhar=0.0,
               sem=1, segura=None, pernas=0.0, sentado=False, objeto=None):
    pele, roupa, cab, barba, chap, manto, estampa = LOOKS.get(nome, LOOKS["trabalhador"])
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    g = cairo.RadialGradient(0, 0, 10, 0, 0, 200)
    g.add_color_stop_rgba(0, 0, 0, 0, 0.35)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(g)
    c.save(); c.scale(1, 0.16); c.arc(0, 0, 200, 0, 7); c.restore(); c.fill()
    c.translate(0, math.sin(t * 2.3 + sem) * 4)
    if nome == "anjo":
        for sd in (-1, 1):
            c.save(); c.translate(sd * 200, -420); c.rotate(sd * 0.5); c.scale(120, 230); c.arc(0, 0, 1, 0, 7)
            c.restore(); fp(c, "#ffffff")
    calca = escurece(roupa, 0.6) if not manto else roupa
    if manto:
        c.move_to(-150, 0); c.line_to(150, 0); c.line_to(122, -440); c.line_to(-122, -440); c.close_path()
        fp(c, roupa)
        c.save(); c.move_to(20, 0); c.line_to(150, 0); c.line_to(122, -440); c.line_to(20, -440); c.close_path()
        pinta(c, escurece(roupa, 0.88)); c.fill(); c.restore()
        c.move_to(-150, 0); c.line_to(150, 0); c.line_to(122, -440); c.line_to(-122, -440); c.close_path()
        c.set_line_width(LW); pinta(c, TINTA); c.stroke()
    elif sentado:
        bloco(c, -110, -200, 260, 90, 24, "#3a5aa0")
        c.translate(0, 110)
    else:
        for sx in (-1, 1):
            p = math.sin(pernas * 9 + (sx > 0) * math.pi) * 0.3 if pernas else 0
            c.save(); c.translate(sx * 56, -200); c.rotate(p)
            bloco(c, -48, 0, 96, 190, 20, "#3a5aa0" if nome != "teo" else "#4a5a8a")
            bloco(c, -54, 168, 108, 40, 16, "#2a2a38", sombra=False)
            c.restore()
        bloco(c, -128, -440, 256, 260, 34, roupa)
        if nome == "teo":
            linha(c, -40, -420, -36, -350, 7, "#fff0d8"); linha(c, 40, -420, 36, -350, 7, "#fff0d8")
            bloco(c, -70, -290, 140, 66, 20, escurece(roupa, 0.85), sombra=False)
    if estampa == "lampada":
        elipse(c, 0, -362, 30, 14, "#ffd36b"); circ(c, 0, -390, 11, "#fff3c0")
    elif estampa == "coracao":
        for (px, py) in ((-2, -1), (-1, -1), (1, -1), (2, -1), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0),
                         (-1, 1), (0, 1), (1, 1), (0, 2)):
            c.rectangle(px * 14 - 7, -350 + py * 14, 14, 14)
        pinta(c, "#ff5a7a"); c.fill()
    mao_e = membro(c, -150, -400, -be[0], -be[1], roupa, pele)
    mao_d = membro(c, 150, -400, bd[0], bd[1], roupa, pele)
    if barba and not manto:
        pass
    # cabeca de bloco
    if cab:
        cabelo_tras(c, cab[0], cab[1])
    if chap == "veu":
        chapeu(c, "veu", t)
    for sd in (-1, 1):
        bloco(c, sd * 170 - 22, -640, 44, 70, 14, pele, sombra=False)
    bloco(c, -170, -770, 340, 330, 56, pele)
    for sd in (-1, 1):  # bochechas
        c.save(); c.translate(sd * 112, -528); c.scale(34, 18); c.arc(0, 0, 1, 0, 7); c.restore()
        pinta(c, "#ff6a7a", 0.35); c.fill()
    rr(c, -16, -578, 32, 40, 14); pinta(c, escurece(pele, 0.86)); c.fill()  # nariz
    olhos(c, t, expr, olhar, sem, pele)
    if cab:
        sobrancelhas(c, expr, cab[1] if cab[0] != "bone" else "#3a2414")
    else:
        sobrancelhas(c, expr, "#2a1a10")
    if barba:
        c.move_to(-150, -540); c.line_to(150, -540); c.line_to(130, -430); c.curve_to(60, -380, -60, -380, -130, -430)
        c.close_path(); fp(c, barba)
        rr(c, -56, -530, 112, 50, 22); pinta(c, escurece(pele, 0.95)); c.fill()
    boca(c, expr, fala)
    if cab:
        cabelo_frente(c, cab[0], cab[1], t)
        if cab[0] in ("crespo", "liso", "longo", "ruivo", "chanel"):
            rr(c, -120, -772, 90, 16, 8); pinta(c, "#ffffff", 0.25); c.fill()
    if chap and chap != "veu":
        chapeu(c, chap, t)
    if expr in ("bravo", "grito"):
        raiva(c, 120, -730, t)
    if expr in ("preocupado", "alivio", "susto"):
        gota(c, -150, -700, t)
    c.restore()
    hx = x + mao_d[0] * s
    hy = y + mao_d[1] * s
    return hx, hy


def fundo_cartao(c, t, paleta=0):
    """Fundo vivo dos closes: degrade radial + raios girando + brilhos (estilo dos cards de referencia)."""
    pals = [("#b45ae0", "#5a2aa0"), ("#ff6aa8", "#a02a6a"), ("#3ac0c0", "#1a6a8a"), ("#ffb03a", "#c05a1a"),
            ("#5a8aff", "#2a3aa0")]
    a, b = pals[paleta % len(pals)]
    g = cairo.RadialGradient(W / 2, H * 0.4, 50, W / 2, H * 0.4, 1300)
    g.add_color_stop_rgba(0, *cor(a))
    g.add_color_stop_rgba(1, *cor(b))
    c.set_source(g)
    c.paint()
    for i in range(16):
        ang = i / 16 * 2 * math.pi + t * 0.25
        c.move_to(W / 2, H * 0.4)
        c.line_to(W / 2 + math.cos(ang - 0.07) * 2600, H * 0.4 + math.sin(ang - 0.07) * 2600)
        c.line_to(W / 2 + math.cos(ang + 0.07) * 2600, H * 0.4 + math.sin(ang + 0.07) * 2600)
        c.close_path()
    c.set_source_rgba(1, 1, 1, 0.07)
    c.fill()
    for (bx, by, br) in ((160, 420, 36), (920, 330, 44), (860, 1250, 30), (200, 1400, 40), (980, 900, 24)):
        brilho(c, bx, by, br, t)
