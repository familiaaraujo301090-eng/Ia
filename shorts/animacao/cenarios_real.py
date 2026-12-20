"""Fundos 'realistas' (pintura digital): camadas com luz, nevoa de distancia, textura e desfoque de
profundidade. Desenhados uma vez por cena (cache) e reaproveitados em todos os quadros."""
import math
import random

import cairo
import numpy as np
from PIL import Image, ImageFilter

from motor import H, W, cor

_CACHE = {}
ESC = 2  # desenha em meia resolucao (mais rapido e ja suaviza) e amplia


def _sup():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W // ESC, H // ESC)
    c = cairo.Context(s)
    c.scale(1 / ESC, 1 / ESC)
    return s, c


def _pil(s):
    a = np.ndarray((s.get_height(), s.get_width(), 4), np.uint8, s.get_data()).copy()
    return Image.fromarray(a[:, :, [2, 1, 0, 3]], "RGBA")


def _grad(c, y0, y1, cores, x0=0, x1=0):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for i, h in enumerate(cores):
        g.add_color_stop_rgba(i / (len(cores) - 1), *cor(h))
    c.set_source(g)


def _brilho(c, x, y, r, rgb, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *rgb, a)
    g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g)
    c.paint()


def _serra(c, base, amp, rugas, sem, cores, x0=-50, x1=W + 50):
    rnd = random.Random(sem)
    fase = [rnd.uniform(0, 6) for _ in range(4)]
    c.move_to(x0, H + 10)
    for x in range(x0, x1 + 1, 12):
        y = base - amp * (0.55 * math.sin(x / 260 + fase[0]) + 0.3 * math.sin(x / 97 + fase[1])
                          + rugas * math.sin(x / 31 + fase[2]) + 0.15 * math.sin(x / 13 + fase[3]))
        c.line_to(x, y)
    c.line_to(x1, H + 10)
    c.close_path()
    _grad(c, base - amp, H, cores)
    c.fill()


def _ruido(img, forca=10, sem=1):
    rng = np.random.default_rng(sem)
    a = np.asarray(img).astype(np.int16)
    n = rng.normal(0, forca, a.shape[:2])[..., None]
    a[..., :3] = np.clip(a[..., :3] + n, 0, 255)
    return Image.fromarray(a.astype(np.uint8), img.mode)


def _camadas(lista):
    """lista de (funcao_de_desenho, desfoque, ruido) do fundo para a frente."""
    final = None
    for i, (fn, blur, rd) in enumerate(lista):
        s, c = _sup()
        fn(c)
        im = _pil(s)
        if rd:
            im = _ruido(im, rd, i)
        if blur:
            im = im.filter(ImageFilter.GaussianBlur(blur / ESC))
        final = im if final is None else Image.alpha_composite(final, im)
    return final


CEUS = {
    "dia": (["#3a86d0", "#7ab8e8", "#cfe6f4"], (1.0, 0.97, 0.85), (260, 420)),
    "manha": (["#5a6ab8", "#e89a7a", "#ffd8a0"], (1.0, 0.85, 0.6), (300, 900)),
    "por": (["#3a2a6a", "#c0506a", "#ff9a5a", "#ffd890"], (1.0, 0.7, 0.4), (540, 980)),
    "noite": (["#05081e", "#121a44", "#2a2a5a"], (0.85, 0.9, 1.0), (800, 330)),
    "tempestade": (["#1a1e26", "#30384a", "#4a5262"], (0.7, 0.75, 0.85), (540, -200)),
    "nublado": (["#6a7a8a", "#a0acb4", "#cdd2d4"], (1, 1, 1), (540, -200)),
}


def _ceu(hora):
    cores, luz, sol = CEUS.get(hora, CEUS["dia"])

    def fn(c):
        _grad(c, 0, H * 0.62, cores)
        c.paint()
        if hora == "noite":
            rnd = random.Random(3)
            for _ in range(260):
                c.arc(rnd.uniform(0, W), rnd.uniform(0, 1100), rnd.uniform(0.8, 2.6), 0, 7)
                c.set_source_rgba(1, 1, 1, rnd.uniform(0.2, 0.9))
                c.fill()
            _brilho(c, *sol, 320, luz, 0.25)
            c.arc(*sol, 70, 0, 7)
            c.set_source_rgba(0.98, 0.96, 0.88, 1)
            c.fill()
        elif hora not in ("tempestade", "nublado"):
            _brilho(c, *sol, 900, luz, 0.55)
            _brilho(c, *sol, 260, (1, 1, 0.95), 0.9)
            c.arc(*sol, 70, 0, 7)
            c.set_source_rgba(1, 1, 0.97, 1)
            c.fill()
        rnd = random.Random(9)  # nuvens macias
        n = 34 if hora in ("tempestade", "nublado") else 14
        for _ in range(n):
            x, y = rnd.uniform(-100, W + 100), rnd.uniform(80, 900)
            for k in range(9):
                r = rnd.uniform(40, 110)
                c.arc(x + rnd.uniform(-160, 160), y + rnd.uniform(-35, 35), r, 0, 7)
                if hora in ("tempestade",):
                    c.set_source_rgba(0.16, 0.18, 0.22, 0.35)
                elif hora == "noite":
                    c.set_source_rgba(0.3, 0.32, 0.5, 0.18)
                elif hora == "por":
                    c.set_source_rgba(1, 0.75, 0.7, 0.28)
                else:
                    c.set_source_rgba(1, 1, 1, 0.3)
                c.fill()
    return (fn, 22, 0)


def _tom(hora):
    return {"noite": 0.35, "tempestade": 0.55, "por": 0.8, "manha": 0.9}.get(hora, 1.0)


def _mult(h, f, azul=0.0):
    r, g, b, _ = cor(h)
    r, g, b = r * f, g * f, b * f
    return "#%02x%02x%02x" % (int(min(1, r * (1 - azul) + 0.55 * azul) * 255), int(min(1, g * (1 - azul) + 0.65 * azul) * 255),
                              int(min(1, b * (1 - azul) + 0.85 * azul) * 255))


def _deserto(hora="dia", rio=None, **_):
    f = _tom(hora)
    L = [_ceu(hora)]
    L.append((lambda c: _serra(c, 1060, 120, 0.05, 1, [_mult("#c89a70", f, 0.45), _mult("#b8906a", f, 0.35)]), 9, 0))

    def pir(c):
        for (px, py, ps) in ((780, 1100, 330), (430, 1120, 220)):
            c.move_to(px - ps, py); c.line_to(px, py - ps * 0.92); c.line_to(px, py); c.close_path()
            _grad(c, py - ps, py, [_mult("#f0c890", f, 0.15), _mult("#d8a868", f, 0.15)]); c.fill()
            c.move_to(px, py - ps * 0.92); c.line_to(px + ps, py); c.line_to(px, py); c.close_path()
            _grad(c, py - ps, py, [_mult("#b88a58", f, 0.2), _mult("#9a7044", f, 0.2)]); c.fill()
    L.append((pir, 4, 6))
    L.append((lambda c: _serra(c, 1180, 60, 0.03, 4, [_mult("#e8c088", f), _mult("#d0a066", f)]), 3, 8))
    if rio:
        def agua(c):
            c.rectangle(0, 1250, W, 230)
            _grad(c, 1250, 1480, [_mult(rio, f * 1.1), _mult(rio, f * 0.7)]); c.fill()
            rnd = random.Random(2)
            for _ in range(60):
                x, y = rnd.uniform(0, W), rnd.uniform(1260, 1470)
                c.rectangle(x, y, rnd.uniform(30, 140), 3); c.set_source_rgba(1, 1, 1, 0.18); c.fill()
        L.append((agua, 2, 4))
    L.append((lambda c: _serra(c, 1500 if rio else 1350, 50, 0.04, 7, [_mult("#e0b070", f), _mult("#b8844a", f * 0.8)]), 0, 14))
    return L


def _colina(hora="dia", **_):
    f = _tom(hora)
    L = [_ceu(hora)]
    L.append((lambda c: _serra(c, 1000, 160, 0.06, 2, [_mult("#7a9ab8", f, 0.5), _mult("#6a8aa0", f, 0.4)]), 10, 0))
    L.append((lambda c: _serra(c, 1120, 90, 0.04, 3, [_mult("#6aa85a", f, 0.25), _mult("#4a8a42", f, 0.2)]), 5, 6))
    L.append((lambda c: _serra(c, 1300, 60, 0.03, 5, [_mult("#5aa048", f), _mult("#3a7a32", f * 0.85)]), 2, 12))

    def grama(c):
        rnd = random.Random(4)
        for _ in range(900):
            x, y = rnd.uniform(0, W), rnd.uniform(1330, H)
            h_ = rnd.uniform(14, 40) * (0.6 + (y - 1300) / 900)
            c.move_to(x, y); c.line_to(x + rnd.uniform(-8, 8), y - h_)
            c.set_line_width(3); c.set_source_rgba(*cor(_mult("#2e6a26", f))[:3], 0.6); c.stroke()
    L.append((grama, 0, 0))
    return L


def _mar(hora="dia", agitado=0.0, terra=False, **_):
    f = _tom(hora)
    L = [_ceu(hora)]
    if terra:
        L.append((lambda c: _serra(c, 1060, 110, 0.05, 2, [_mult("#5a7a6a", f, 0.4), _mult("#4a6a5a", f, 0.3)]), 8, 0))

    def agua(c):
        c.rectangle(0, 1080, W, H)
        _grad(c, 1080, H, [_mult("#4a90c0", f, 0.2), _mult("#1a5a8a", f), _mult("#0a3050", f)]); c.fill()
        cores_, luz, sol = CEUS.get(hora, CEUS["dia"])
        g = cairo.LinearGradient(sol[0] - 140, 0, sol[0] + 140, 0)
        g.add_color_stop_rgba(0, *luz, 0); g.add_color_stop_rgba(0.5, *luz, 0.35); g.add_color_stop_rgba(1, *luz, 0)
        c.set_source(g); c.rectangle(sol[0] - 140, 1080, 280, H); c.fill()
        rnd = random.Random(6)
        for _ in range(420):
            y = rnd.uniform(1090, H)
            k = (y - 1080) / (H - 1080)
            c.rectangle(rnd.uniform(-50, W), y, rnd.uniform(20, 120) * (0.4 + k), 2 + 4 * k)
            c.set_source_rgba(1, 1, 1, rnd.uniform(0.05, 0.22) * (1 + agitado))
            c.fill()
    L.append((agua, 1.5, 5))
    return L


def _vale(hora="dia", **_):
    f = _tom(hora)
    L = [_ceu(hora)]
    L.append((lambda c: _serra(c, 1080, 330, 0.07, 8, [_mult("#8a7a9a", f, 0.45), _mult("#6a6080", f, 0.35)]), 9, 0))
    L.append((lambda c: _serra(c, 1180, 80, 0.04, 9, [_mult("#c8a870", f, 0.15), _mult("#a88a58", f)]), 4, 8))
    L.append((lambda c: _serra(c, 1380, 50, 0.05, 10, [_mult("#b89058", f), _mult("#8a6a3a", f * 0.8)]), 0, 14))
    return L


def _cidade(hora="dia", **_):
    f = _tom(hora)
    L = [_ceu(hora)]

    def casas(c, y0, esc, sem, a):
        rnd = random.Random(sem)
        x = -40
        while x < W + 40:
            w_, h_ = rnd.uniform(120, 220) * esc, rnd.uniform(200, 420) * esc
            c.rectangle(x, y0 - h_, w_, h_)
            _grad(c, y0 - h_, y0, [_mult("#e8cfa0", f, a), _mult("#c8a878", f * 0.9, a)], x, x + w_)
            c.fill()
            c.rectangle(x + w_ * 0.65, y0 - h_, w_ * 0.35, h_)
            c.set_source_rgba(0, 0, 0, 0.12); c.fill()
            for k in range(int(h_ / 110)):
                c.rectangle(x + w_ * 0.3, y0 - h_ + 50 + k * 110, 30 * esc, 40 * esc)
                if hora == "noite":
                    c.set_source_rgba(1, 0.8, 0.4, 0.9)
                else:
                    c.set_source_rgba(0.25, 0.18, 0.12, 0.8)
                c.fill()
            x += w_ + rnd.uniform(-10, 20)
    L.append((lambda c: casas(c, 1150, 0.7, 2, 0.35), 6, 0))
    L.append((lambda c: casas(c, 1300, 1.0, 5, 0.0), 1.5, 6))
    L.append((lambda c: _serra(c, 1330, 12, 0.02, 3, [_mult("#c8a070", f), _mult("#9a7448", f * 0.85)]), 0, 12))
    return L


def _interior(madeira="#9a6036", janela=True, hora="dia", **_):
    f = 0.7 if hora == "noite" else 1.0

    def fundo(c):
        _grad(c, 0, H, [_mult(madeira, f * 0.75), _mult(madeira, f)]); c.paint()
        rnd = random.Random(1)
        for y in range(0, 1560, 120):
            c.rectangle(0, y, W, 3); c.set_source_rgba(0, 0, 0, 0.35); c.fill()
            for _ in range(14):
                yy = y + rnd.uniform(10, 110)
                c.move_to(rnd.uniform(-100, W), yy); c.rel_curve_to(80, rnd.uniform(-6, 6), 160, rnd.uniform(-6, 6), 260, 0)
                c.set_line_width(2); c.set_source_rgba(0, 0, 0, 0.12); c.stroke()
        if janela:
            c.rectangle(640, 380, 300, 360); c.set_source_rgba(*((0.7, 0.85, 1.0) if hora != "noite" else (0.1, 0.14, 0.3)), 1); c.fill()
            g = cairo.LinearGradient(640, 380, 300, 1600)
            g.add_color_stop_rgba(0, 1, 0.95, 0.8, 0.35 if hora != "noite" else 0.1); g.add_color_stop_rgba(1, 1, 0.95, 0.8, 0)
            c.set_source(g); c.move_to(640, 380); c.line_to(940, 380); c.line_to(700, 1700); c.line_to(200, 1700); c.close_path(); c.fill()
        c.rectangle(0, 1560, W, H)
        _grad(c, 1560, H, [_mult(madeira, f * 0.6), _mult(madeira, f * 0.45)]); c.fill()
        _brilho(c, 540, 900, 1100, (1, 0.85, 0.6), 0.15)
    return [(fundo, 1.2, 6)]


def _palacio(hora="dia", **_):
    def fn(c):
        _grad(c, 0, H, ["#3a1a14", "#6a3a20", "#8a5a30"]); c.paint()
        for x in (130, 950, 340, 740):
            esc = 1.0 if x in (130, 950) else 0.6
            w_ = 150 * esc
            g = cairo.LinearGradient(x - w_ / 2, 0, x + w_ / 2, 0)
            g.add_color_stop_rgba(0, 0.55, 0.4, 0.25, 1); g.add_color_stop_rgba(0.35, 0.95, 0.82, 0.55, 1)
            g.add_color_stop_rgba(1, 0.45, 0.32, 0.2, 1)
            c.set_source(g); c.rectangle(x - w_ / 2, 200, w_, 1380); c.fill()
            if esc < 1:
                c.rectangle(x - w_ / 2, 200, w_, 1380); c.set_source_rgba(0.2, 0.1, 0.05, 0.35); c.fill()
        c.rectangle(0, 1560, W, H)
        _grad(c, 1560, H, ["#d8c0a0", "#9a8060"]); c.fill()
        c.move_to(380, 1560); c.line_to(700, 1560); c.line_to(900, H); c.line_to(180, H); c.close_path()
        _grad(c, 1560, H, ["#a01a24", "#6a0a14"]); c.fill()
        _brilho(c, 540, 300, 1100, (1, 0.85, 0.5), 0.3)
    return [(fn, 2.5, 7)]


def _caverna(**_):
    def fn(c):
        _grad(c, 0, H, ["#1a1614", "#2a221e", "#3a302a"]); c.paint()
        rnd = random.Random(5)
        for _ in range(70):
            x, y, r = rnd.uniform(-100, W + 100), rnd.uniform(0, H), rnd.uniform(60, 220)
            g = cairo.RadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r)
            g.add_color_stop_rgba(0, 0.32, 0.27, 0.24, 0.8); g.add_color_stop_rgba(1, 0.12, 0.1, 0.09, 0)
            c.set_source(g); c.arc(x, y, r, 0, 7); c.fill()
        g = cairo.LinearGradient(440, 0, 640, 1600)
        g.add_color_stop_rgba(0, 0.85, 0.9, 1, 0.45); g.add_color_stop_rgba(1, 0.85, 0.9, 1, 0)
        c.set_source(g); c.move_to(420, 0); c.line_to(660, 0); c.line_to(900, 1700); c.line_to(180, 1700); c.close_path(); c.fill()
        c.rectangle(0, 1520, W, H); _grad(c, 1520, H, ["#4a3e36", "#2a221e"]); c.fill()
    return [(fn, 2, 12)]


def _fornalha(calor=1.0, **_):
    def fn(c):
        _grad(c, 0, H, ["#2a0804", "#7a1a06", "#e05a10", "#ffb030"]); c.paint()
        rnd = random.Random(3)
        for _ in range(60):
            x, y, r = rnd.uniform(0, W), rnd.uniform(800, H), rnd.uniform(80, 260)
            g = cairo.RadialGradient(x, y, 0, x, y, r)
            g.add_color_stop_rgba(0, 1, 0.85, 0.3, 0.55 * calor); g.add_color_stop_rgba(1, 1, 0.4, 0.05, 0)
            c.set_source(g); c.arc(x, y, r, 0, 7); c.fill()
    return [(fn, 6, 4)]


def _baleia(**_):
    def fn(c):
        _grad(c, 0, H, ["#2a060c", "#6a1622", "#3a0a10"]); c.paint()
        for i in range(8):
            c.arc(540, 200 + i * 230 + 900, 1000, math.pi * 1.2, math.pi * 1.8)
            c.set_line_width(46); c.set_source_rgba(0.6, 0.2, 0.25, 0.6); c.stroke()
        c.rectangle(0, 1550, W, H); _grad(c, 1550, H, ["#5a1a18", "#2a0a0a"]); c.fill()
    return [(fn, 3, 10)]


def _jardim(hora="manha", aberto=0.0, **_):
    L = _colina(hora)

    def tumulo(c):
        c.move_to(70, 1560); c.curve_to(70, 560, 1010, 560, 1010, 1560); c.close_path()
        _grad(c, 600, 1560, ["#a8a098", "#6a645e"]); c.fill()
        c.save(); c.translate(540, 1350); c.scale(170, 210); c.arc(0, 0, 1, 0, 7); c.restore()
        c.set_source_rgba(0.05, 0.04, 0.04, 1); c.fill()
        x = 540 + aberto * 330
        g = cairo.RadialGradient(x - 60, 1300, 20, x, 1360, 230)
        g.add_color_stop_rgba(0, 0.72, 0.7, 0.66, 1); g.add_color_stop_rgba(1, 0.4, 0.38, 0.35, 1)
        c.set_source(g); c.arc(x, 1360, 220, 0, 7); c.fill()
    L.insert(-1, (tumulo, 1.5, 10))
    return L


def _babel(hora="dia", altura=1.0, **_):
    L = _deserto(hora)[:2]

    def torre(c):
        for k in range(int(2 + 6 * altura)):
            wd = 760 - k * 80
            y = 1300 - (k + 1) * 130
            c.rectangle(540 - wd / 2, y, wd, 135)
            _grad(c, 0, 0, ["#d8a070", "#a8703f"], 540 - wd / 2, 540 + wd / 2); c.fill()
            for j in range(int(wd / 90)):
                c.rectangle(540 - wd / 2 + 22 + j * 90, y + 40, 36, 60); c.set_source_rgba(0.2, 0.1, 0.05, 0.75); c.fill()
    L.append((torre, 1.5, 8))
    L.append((lambda c: _serra(c, 1330, 40, 0.04, 7, ["#e0b070", "#b8844a"]), 0, 14))
    return L


def _jerico(hora="dia", caida=0.0, **_):
    L = _deserto(hora)[:2]

    def muro(c):
        rnd = random.Random(2)
        for i in range(10):
            x = 40 + i * 105
            af = caida * rnd.uniform(0.6, 1.0) * (0 if i == 8 else 1)
            c.save(); c.translate(x + 50, 1260); c.rotate(af * rnd.uniform(-0.6, 0.6)); c.translate(0, af * 260)
            c.rectangle(-52, -420, 104, 420)
            _grad(c, 0, 0, ["#e0b880", "#a88050"], -52, 52); c.fill()
            for k in range(6):
                c.rectangle(-52, -400 + k * 70, 104, 3); c.set_source_rgba(0, 0, 0, 0.25); c.fill()
            c.restore()
    L.append((muro, 1.2, 8))
    L.append((lambda c: _serra(c, 1330, 40, 0.04, 7, ["#e0b070", "#b8844a"]), 0, 14))
    return L


def _escola(**_):
    def fn(c):
        _grad(c, 0, H, ["#e8dcc0", "#cbb890"]); c.paint()
        c.rectangle(120, 380, 840, 520); _grad(c, 380, 900, ["#2f5a3a", "#1f4028"]); c.fill()
        c.rectangle(120, 380, 840, 520); c.set_line_width(22); c.set_source_rgba(0.5, 0.35, 0.2, 1); c.stroke()
        for k in range(4):
            c.rectangle(200, 470 + k * 100, 360 + (k % 2) * 200, 5); c.set_source_rgba(1, 1, 1, 0.45); c.fill()
        c.rectangle(0, 1550, W, H); _grad(c, 1550, H, ["#a88a5a", "#7a6040"]); c.fill()
        _brilho(c, 800, 500, 900, (1, 0.95, 0.8), 0.25)
    return [(fn, 1.5, 6)]


GERADORES = {"deserto": _deserto, "colina": _colina, "mar": _mar, "vale": _vale, "cidade": _cidade,
             "casa": lambda **k: _interior("#9a6036", True, **k), "arca": lambda **k: _interior("#7a4a28", False, **k),
             "palacio": _palacio, "janela": _palacio, "caverna": _caverna, "fornalha": _fornalha, "baleia": _baleia,
             "jardim": _jardim, "babel": _babel, "jerico": _jerico, "escola": _escola}


def fundo(c, nome, **k):
    chave = (nome, tuple(sorted(k.items())))
    if chave not in _CACHE:
        im = _camadas(GERADORES[nome](**k)).convert("RGB").resize((W, H), Image.BICUBIC)
        a = np.array(im)
        bgra = np.dstack([a[:, :, 2], a[:, :, 1], a[:, :, 0], np.full(a.shape[:2], 255, np.uint8)]).copy()
        s = cairo.ImageSurface.create_for_data(memoryview(bgra), cairo.FORMAT_RGB24, W, H)
        _CACHE[chave] = (s, bgra)
    c.set_source_surface(_CACHE[chave][0], 0, 0)
    c.paint()


FUNDOS = {n: (lambda n_: (lambda c, t, **k: fundo(c, n_, **k)))(n) for n in GERADORES}
