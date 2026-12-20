"""Motor de animacao 2D vetorial (sem IA, sem imagens geradas): personagens em pecas, cenarios
desenhados por codigo, camera, graos de filme. Tudo em 1080x1920 com pycairo."""
import math
import random

import cairo

W, H = 1080, 1920


def cor(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def pinta(c, h, a=1.0):
    c.set_source_rgba(*cor(h, a))


def rr(c, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    c.close_path()


def circ(c, x, y, r, h, a=1.0):
    c.arc(x, y, r, 0, 2 * math.pi)
    pinta(c, h, a)
    c.fill()


def elipse(c, x, y, rx, ry, h, a=1.0, rot=0):
    c.save()
    c.translate(x, y)
    c.rotate(rot)
    c.scale(rx, ry)
    c.arc(0, 0, 1, 0, 2 * math.pi)
    c.restore()
    pinta(c, h, a)
    c.fill()


def linha(c, x1, y1, x2, y2, larg, h, a=1.0):
    c.set_line_width(larg)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(x1, y1)
    c.line_to(x2, y2)
    pinta(c, h, a)
    c.stroke()


def poli(c, pts, h, a=1.0):
    c.move_to(*pts[0])
    for p in pts[1:]:
        c.line_to(*p)
    c.close_path()
    pinta(c, h, a)
    c.fill()


def degrade(c, y0, y1, cores, x0=0, x1=0):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for i, h in enumerate(cores):
        g.add_color_stop_rgba(i / (len(cores) - 1), *cor(h))
    c.set_source(g)


def ceu(c, cores, y1=H):
    degrade(c, 0, y1, cores)
    c.rectangle(0, 0, W, y1)
    c.fill()


def suave(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def piscando(t, semente=0):
    """Fecha os olhos ~0.12s a cada 2.5-4s."""
    periodo = 3.1 + (semente % 5) * 0.23
    return (t + semente * 0.7) % periodo < 0.12


# ---------------------------------------------------------------- personagens
PELE_TEO, CABELO = "#a8693f", "#22160f"


def olhos(c, x, y, t, expr, olhar=0, semente=0, dist=38, pele=PELE_TEO):
    if expr in ("susto", "surpreso"):
        for s in (-1, 1):
            circ(c, x + s * dist, y, 26, "#ffffff")
            c.set_line_width(3); c.arc(x + s * dist, y, 26, 0, 7); pinta(c, "#1a120c"); c.stroke()
            circ(c, x + s * dist + olhar * 6, y, 11, "#1a120c")
        return
    if piscando(t, semente) or expr == "feliz_fechado":
        for s in (-1, 1):
            c.set_line_width(5); c.set_line_cap(cairo.LINE_CAP_ROUND)
            c.arc(x + s * dist, y - 4, 12, 0.2, math.pi - 0.2) if expr == "feliz_fechado" else (
                c.move_to(x + s * dist - 11, y), c.line_to(x + s * dist + 11, y))
            pinta(c, "#1a120c"); c.stroke()
        return
    for s in (-1, 1):
        circ(c, x + s * dist + olhar * 8, y, 11, "#1a120c")
        circ(c, x + s * dist + olhar * 8 + 3, y - 4, 3.5, "#ffffff")


def sobrancelhas(c, x, y, expr, dist=38, h="#1a120c"):
    ang = {"bravo": 0.35, "preocupado": -0.35, "triste": -0.35, "duvida": 0.0, "susto": -0.15,
           "surpreso": -0.15}.get(expr, 0.0)
    for s in (-1, 1):
        cx = x + s * dist
        dy = -12 if expr in ("susto", "surpreso") else 0
        if expr == "duvida" and s == 1:
            dy = -14
        dx, dyy = 18 * math.cos(ang), 18 * math.sin(ang)
        linha(c, cx - dx, y + dy - s * dyy, cx + dx, y + dy + s * dyy, 7, h)


def boca(c, x, y, expr, fala=0.0):
    if fala > 0.05 or expr in ("susto", "grito"):
        a = 30 if expr in ("susto", "grito") else 8 + 22 * fala
        elipse(c, x, y + 4, 16 if expr != "grito" else 22, a, "#5a1e16")
        return
    c.set_line_width(6); c.set_line_cap(cairo.LINE_CAP_ROUND)
    if expr in ("feliz", "feliz_fechado", "alivio"):
        c.arc(x, y - 14, 24, 0.5, math.pi - 0.5)
    elif expr in ("preocupado", "triste", "bravo"):
        c.arc(x, y + 22, 20, math.pi + 0.6, 2 * math.pi - 0.6)
    elif expr == "duvida":
        c.move_to(x - 16, y + 4); c.line_to(x + 14, y - 4)
    else:
        c.move_to(x - 14, y); c.line_to(x + 14, y)
    pinta(c, "#3a1a10"); c.stroke()


def braco(c, ox, oy, ang, cotovelo, manga, pele, comp=135, larg=34):
    """ang: 0 = para baixo, positivo gira para fora (sentido horario)."""
    x1 = ox + math.sin(ang) * comp * 0.55
    y1 = oy + math.cos(ang) * comp * 0.55
    a2 = ang + cotovelo
    x2 = x1 + math.sin(a2) * comp * 0.5
    y2 = y1 + math.cos(a2) * comp * 0.5
    linha(c, ox, oy, x1, y1, larg, manga)
    linha(c, x1, y1, x2, y2, larg - 2, manga)
    circ(c, x2, y2, 19, pele)
    return x2, y2


def teo(c, x, y, s, t, expr="neutro", fala=0.0, be=(0.15, 0.1), bd=(0.15, 0.1), olhar=0.0,
        sentado=False, semente=1, pernas=0.0):
    """Teo: garoto de cabelo crespo e moletom laranja. (x, y) = pes. be/bd = (angulo, cotovelo)."""
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    resp = math.sin(t * 2.2 + semente) * 4
    sombra = cairo.RadialGradient(0, 0, 10, 0, 0, 150)
    sombra.add_color_stop_rgba(0, 0, 0, 0, 0.35); sombra.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(sombra); c.save(); c.scale(1, 0.18); c.arc(0, 0, 150, 0, 7); c.restore(); c.fill()
    if sentado:
        rr(c, -70, -150, 150, 40, 18); pinta(c, "#d9c398"); c.fill()
        for sx in (-1, 1):
            rr(c, sx * 40 - 18 + 60, -150, 36, 150, 16); pinta(c, "#d9c398"); c.fill()
            elipse(c, sx * 40 + 66, -8, 34, 16, "#2a2a30")
        c.translate(0, 120)
    else:
        for sx in (-1, 1):
            p = math.sin(pernas * 9 + (sx > 0) * math.pi) * 0.35 * (1 if pernas else 0)
            c.save(); c.translate(sx * 30, -175); c.rotate(p)
            rr(c, -18, 0, 36, 170, 16); pinta(c, "#d9c398"); c.fill()
            elipse(c, sx * 8, 168, 36, 16, "#2a2a30")
            c.restore()
    c.translate(0, resp)
    # costas do capuz
    elipse(c, 0, -362, 92, 34, "#c45e1f")
    # bracos de tras ficam sob o tronco quando abaixados
    rr(c, -84, -372, 168, 210, 46); pinta(c, "#e8772e"); c.fill()
    rr(c, -52, -250, 104, 52, 18); pinta(c, "#d1661f"); c.fill()  # bolso
    linha(c, -22, -350, -18, -300, 5, "#f6e6d0"); linha(c, 22, -350, 18, -300, 5, "#f6e6d0")  # cordoes
    # simbolo da lamparina no peito
    elipse(c, 0, -322, 16, 8, "#ffd36b"); circ(c, 0, -336, 6, "#fff3c0")
    braco(c, -74, -345, -be[0], -be[1], "#e8772e", PELE_TEO)
    braco(c, 74, -345, bd[0], bd[1], "#e8772e", PELE_TEO)
    # pescoco e cabeca
    rr(c, -22, -400, 44, 40, 12); pinta(c, "#94592f"); c.fill()
    circ(c, -112, -478, 22, PELE_TEO); circ(c, 112, -478, 22, PELE_TEO)
    circ(c, 0, -485, 118, PELE_TEO)
    # luz lateral suave no rosto
    g = cairo.RadialGradient(-50, -530, 10, -50, -530, 160)
    g.add_color_stop_rgba(0, 1, 0.85, 0.6, 0.25); g.add_color_stop_rgba(1, 1, 0.85, 0.6, 0)
    c.set_source(g); c.arc(0, -485, 118, 0, 7); c.fill()
    # cabelo crespo: cachos em arco
    rnd = random.Random(7)
    for i in range(26):
        a = math.pi * (1.02 + i / 25 * 0.96)
        rr_ = 116 + rnd.uniform(-6, 10)
        circ(c, math.cos(a) * rr_, -485 + math.sin(a) * rr_ * 0.95, 34 + rnd.uniform(-4, 6), CABELO)
    for i in range(9):
        circ(c, -80 + i * 20, -575 + rnd.uniform(-8, 8), 34, CABELO)
    olhos(c, 0, -480, t, expr, olhar, semente)
    sobrancelhas(c, 0, -525, expr)
    boca(c, 0, -420, expr, fala)
    c.restore()


def adulto(c, x, y, t, s=1.0, tipo="egipcio", expr="neutro", fala=0.0, be=(0.15, 0.1), bd=(0.15, 0.1),
           olhar=0.0, semente=3):
    """Moises, farao, egipcio, hebreia. (x, y) = pes."""
    pele = {"moises": "#c48a5c", "farao": "#9c6238", "egipcio": "#a5683c", "hebreia": "#b9814f"}[tipo]
    roupa = {"moises": "#7a5236", "farao": "#f2ede0", "egipcio": "#efe8d6", "hebreia": "#5e6e8a"}[tipo]
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.translate(0, math.sin(t * 2 + semente) * 3)
    poli(c, [(-95, 0), (95, 0), (70, -420), (-70, -420)], roupa)
    if tipo == "farao":
        rr(c, -95, -440, 190, 46, 20); pinta(c, "#d9a521"); c.fill()  # colar de ouro
        for i in range(6):
            linha(c, -80 + i * 32, -430, -80 + i * 32, -400, 8, "#2f63a8")
    if tipo == "moises":
        linha(c, -60, -230, 60, -230, 14, "#4d321f")  # faixa
    ce = braco(c, -66, -400, -be[0], -be[1], roupa, pele, comp=170, larg=40)
    cd = braco(c, 66, -400, bd[0], bd[1], roupa, pele, comp=170, larg=40)
    if tipo == "moises":  # cajado na mao direita
        linha(c, cd[0], cd[1] - 250, cd[0], cd[1] + 200, 14, "#6b4423")
        c.set_line_width(14); c.arc(cd[0] - 24, cd[1] - 250, 24, math.pi * 2, math.pi * 1.05); pinta(c, "#6b4423"); c.stroke()
    rr(c, -20, -470, 40, 40, 10); pinta(c, pele); c.fill()
    cy = -540
    if tipo == "farao":  # nemes listrado
        poli(c, [(-120, cy + 80), (120, cy + 80), (95, cy - 60), (-95, cy - 60)], "#d9a521")
        for i in range(-3, 4):
            linha(c, i * 30, cy - 50, i * 36, cy + 78, 10, "#2f63a8")
    if tipo == "hebreia":
        circ(c, 0, cy - 6, 112, "#8a5a7a")
    circ(c, 0, cy, 95, pele)
    if tipo == "moises":
        circ(c, 0, cy - 40, 80, "#f1efe8")
        circ(c, 0, cy - 10, 92, pele)
        elipse(c, 0, cy + 95, 70, 80, "#f1efe8")  # barba
        elipse(c, 0, cy + 38, 44, 16, "#f1efe8")
    if tipo == "egipcio":
        c.save(); c.arc(0, cy - 10, 100, math.pi, 2 * math.pi); pinta(c, "#141010"); c.fill(); c.restore()
        rr(c, -104, cy - 20, 30, 90, 10); pinta(c, "#141010"); c.fill()
        rr(c, 74, cy - 20, 30, 90, 10); pinta(c, "#141010"); c.fill()
    if tipo == "hebreia":
        c.save(); c.arc(0, cy - 8, 108, math.pi * 0.95, math.pi * 2.05); pinta(c, "#8a5a7a"); c.fill(); c.restore()
    olhos(c, 0, cy - 5, t, expr, olhar, semente, dist=32)
    sobrancelhas(c, 0, cy - 42, expr, dist=32, h="#d8d4c8" if tipo == "moises" else "#1a120c")
    if tipo != "moises":
        boca(c, 0, cy + 45, expr, fala)
    elif fala > 0.05:
        elipse(c, 0, cy + 42, 14, 6 + 16 * fala, "#5a1e16")
    c.restore()


def sapo(c, x, y, s, fase, h="#5a9e3a"):
    pulo = max(0.0, math.sin(fase)) * 60
    c.save(); c.translate(x, y - pulo * s); c.scale(s, s)
    elipse(c, 0, 0, 46, 30, h)
    elipse(c, -30, 14, 20, 12, "#4a8a2e"); elipse(c, 30, 14, 20, 12, "#4a8a2e")
    circ(c, -18, -26, 14, h); circ(c, 18, -26, 14, h)
    circ(c, -18, -28, 7, "#111111"); circ(c, 18, -28, 7, "#111111")
    elipse(c, 0, 6, 26, 10, "#9fce6a")
    c.restore()


def mosca(c, x, y, s, t):
    asa = 0.5 + 0.5 * math.sin(t * 90)
    elipse(c, x - 7 * s, y - 6 * s, 9 * s, (4 + 4 * asa) * s, "#cfd8e0", 0.7, rot=-0.5)
    elipse(c, x + 7 * s, y - 6 * s, 9 * s, (4 + 4 * asa) * s, "#cfd8e0", 0.7, rot=0.5)
    elipse(c, x, y, 7 * s, 9 * s, "#121212")


def peixe(c, x, y, s, rot, h="#9aa7a8"):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    elipse(c, 0, 0, 50, 22, h)
    poli(c, [(42, 0), (72, -20), (72, 20)], h)
    linha(c, -30, -6, -22, 2, 4, "#222222"); linha(c, -30, 2, -22, -6, 4, "#222222")
    c.restore()


# ---------------------------------------------------------------- cenarios
def deserto(c, t, rio="#3b7fa8", hora="dia"):
    ceus = {"dia": ["#f6c98a", "#f3dfb4", "#e9c58f"], "manha": ["#f4a96b", "#f6d6a2", "#e8c592"],
            "noite": ["#0d1230", "#1d2550", "#3a3560"], "por": ["#d9673a", "#f0a060", "#f3c98c"]}[hora]
    ceu(c, ceus, 1200)
    if hora == "noite":
        rnd = random.Random(3)
        for _ in range(70):
            circ(c, rnd.uniform(0, W), rnd.uniform(0, 900), rnd.uniform(1.5, 3.5), "#ffffff", rnd.uniform(0.3, 0.9))
        circ(c, 800, 330, 80, "#f4ecc8"); circ(c, 800, 330, 140, "#f4ecc8", 0.12)
    else:
        circ(c, 260, 360, 90, "#fff2c8", 0.9); circ(c, 260, 360, 170, "#fff2c8", 0.2)
    # piramides
    for px, py, ps, h1, h2 in ((760, 1050, 330, "#d9a868", "#b98a50"), (420, 1080, 230, "#e0b277", "#bf9258")):
        if hora == "noite":
            h1, h2 = "#3c3a5a", "#2c2a48"
        poli(c, [(px - ps, py), (px, py - ps * 0.9), (px, py)], h1)
        poli(c, [(px, py), (px, py - ps * 0.9), (px + ps, py)], h2)
    areia = ["#e7c084", "#d6a666"] if hora != "noite" else ["#2a2848", "#211f3a"]
    degrade(c, 1040, H, areia)
    c.rectangle(0, 1040, W, H - 1040); c.fill()
    # rio
    if rio:
        ond = math.sin(t * 1.5) * 8
        degrade(c, 1180, 1500, [rio, rio])
        c.move_to(0, 1190 + ond); c.curve_to(300, 1150, 700, 1250 + ond, W, 1180)
        c.line_to(W, 1480); c.curve_to(700, 1530, 300, 1440 - ond, 0, 1500); c.close_path(); c.fill()
        for i in range(6):
            x0 = (i * 210 + t * 40) % (W + 200) - 100
            linha(c, x0, 1300 + (i % 3) * 50, x0 + 90, 1300 + (i % 3) * 50, 5, "#ffffff", 0.18)


def palmeira(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.set_line_width(34); c.move_to(0, 0); c.curve_to(10, -200, -20, -400, 20, -560); pinta(c, "#7a5532"); c.stroke()
    for i in range(7):
        a = -math.pi / 2 + (i - 3) * 0.45 + math.sin(t * 1.4 + i) * 0.04
        c.save(); c.translate(20, -560); c.rotate(a)
        elipse(c, 120, 0, 130, 26, "#3f7a3a", rot=0.25 * (1 if i > 3 else -1))
        c.restore()
    c.restore()


def casa_interior(c, t, noite=True):
    degrade(c, 0, H, ["#6b4a33", "#8a6040"] if not noite else ["#2a2030", "#3b2c35"])
    c.rectangle(0, 0, W, H); c.fill()
    for i in range(14):  # tijolos de barro
        for j in range(9):
            x0 = j * 130 + (i % 2) * 65 - 40
            rr(c, x0, i * 100 + 30, 120, 86, 10)
            pinta(c, "#000000", 0.08); c.fill()
    degrade(c, 1350, H, ["#4a3424", "#3a281c"]); c.rectangle(0, 1350, W, H - 1350); c.fill()


def janela_lua(c, x, y):
    rr(c, x, y, 300, 360, 20); pinta(c, "#141a3a"); c.fill()
    circ(c, x + 200, y + 110, 50, "#f4ecc8"); circ(c, x + 200, y + 110, 90, "#f4ecc8", 0.12)
    c.set_line_width(18); rr(c, x, y, 300, 360, 20); pinta(c, "#3a2820"); c.stroke()


def raios(c, cx, cy, n, h, a, t=0):
    for i in range(n):
        ang = i / n * 2 * math.pi + t * 0.15
        c.move_to(cx, cy)
        c.line_to(cx + math.cos(ang - 0.06) * 2400, cy + math.sin(ang - 0.06) * 2400)
        c.line_to(cx + math.cos(ang + 0.06) * 2400, cy + math.sin(ang + 0.06) * 2400)
        c.close_path()
    pinta(c, h, a); c.fill()


# ---------------------------------------------------------------- acabamento
class Acabamento:
    def __init__(self):
        rnd = random.Random(11)
        self.graos = []
        for k in range(4):
            s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W // 2, H // 2)
            cc = cairo.Context(s)
            for _ in range(9000):
                v = rnd.random()
                cc.set_source_rgba(v, v, v, 0.07)
                cc.rectangle(rnd.uniform(0, W / 2), rnd.uniform(0, H / 2), 1.2, 1.2)
                cc.fill()
            self.graos.append(s)

    def aplicar(self, c, quadro, quente=True, vinheta=0.55):
        if quente:
            c.set_source_rgba(1.0, 0.82, 0.55, 0.07)
            c.paint()
        v = cairo.RadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250)
        v.add_color_stop_rgba(0, 0, 0, 0, 0)
        v.add_color_stop_rgba(1, 0, 0, 0, vinheta)
        c.set_source(v)
        c.paint()
        c.save(); c.scale(2, 2)
        c.set_source_surface(self.graos[quadro % 4], 0, 0)
        c.paint()
        c.restore()
