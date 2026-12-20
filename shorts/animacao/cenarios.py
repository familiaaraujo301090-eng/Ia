"""Cenarios, personagens e objetos extras para a serie 'E se voce acordasse...' (tudo vetorial)."""
import math
import random

import cairo

from motor import (H, W, braco, boca, ceu, circ, degrade, deserto, elipse, linha, olhos, palmeira, peixe,
                   pinta, poli, raios, rr, sobrancelhas, mosca, sapo, suave, teo)

# ---------------------------------------------------------------- cenarios


def estrelas(c, n=70, sem=3):
    rnd = random.Random(sem)
    for _ in range(n):
        circ(c, rnd.uniform(0, W), rnd.uniform(0, 1000), rnd.uniform(1.5, 3.5), "#ffffff", rnd.uniform(0.3, 0.9))


CEUS = {"dia": ["#8fcbef", "#cfe9f6", "#f3e6c4"], "manha": ["#f4a96b", "#f6d6a2", "#e8c592"],
        "noite": ["#0d1230", "#1d2550", "#3a3560"], "por": ["#d9673a", "#f0a060", "#f3c98c"],
        "tempestade": ["#1b2026", "#2e3640", "#46505a"], "nublado": ["#6f7a84", "#9aa4aa", "#c0c4c0"]}


def f_ceu(c, hora):
    ceu(c, CEUS[hora], 1300)
    if hora == "noite":
        estrelas(c)
        circ(c, 820, 300, 70, "#f4ecc8")
        circ(c, 820, 300, 130, "#f4ecc8", 0.12)
    elif hora in ("dia", "manha", "por"):
        circ(c, 250, 330, 85, "#fff2c8", 0.9)
        circ(c, 250, 330, 160, "#fff2c8", 0.2)


def nuvens(c, t, cor_="#ffffff", a=0.8, y=300, n=4, sem=1):
    rnd = random.Random(sem)
    for i in range(n):
        x = (rnd.uniform(0, W) + t * 25) % (W + 400) - 200
        yy = y + rnd.uniform(-120, 160)
        for k in range(4):
            elipse(c, x + k * 70 - 100, yy + (k % 2) * -30, 110, 60, cor_, a)


def f_deserto(c, t, hora="dia", rio=None):
    deserto(c, t, rio=rio, hora={"tempestade": "noite"}.get(hora, hora) if hora != "dia" else "dia")


def f_mar(c, t, hora="dia", agitado=0.0, terra=False):
    f_ceu(c, hora)
    if hora == "tempestade":
        nuvens(c, t, "#14181c", 0.9, 200, 7)
    if terra:
        poli(c, [(0, 1100), (300, 950), (560, 1080), (800, 960), (W, 1080), (W, 1200), (0, 1200)], "#6a7a5a")
    base = "#2f6f9a" if hora not in ("noite", "tempestade") else "#1c3346"
    degrade(c, 1100, H, [base, "#163048" if hora != "dia" else "#1f5578"])
    c.rectangle(0, 1100, W, H - 1100)
    c.fill()
    amp = 10 + 70 * agitado
    for fila in range(7):
        y = 1150 + fila * 120
        c.move_to(0, H)
        for x in range(0, W + 40, 40):
            c.line_to(x, y + math.sin(x / 120 + t * (1.5 + agitado * 2) + fila) * amp * (0.5 + fila * 0.12))
        c.line_to(W, H)
        c.close_path()
        pinta(c, "#ffffff", 0.05 + 0.02 * fila)
        c.fill()


def f_vale(c, t, hora="dia"):
    f_ceu(c, hora)
    poli(c, [(-100, 1250), (250, 820), (560, 1250)], "#8a9a6a")
    poli(c, [(500, 1250), (850, 800), (1200, 1250)], "#7a8a5c")
    degrade(c, 1150, H, ["#b9a06a", "#9a8250"])
    c.rectangle(0, 1150, W, H - 1150)
    c.fill()
    for i in range(10):  # exercitos distantes
        circ(c, 40 + i * 22, 1150 - (i % 3) * 8, 10, "#3a3a50")
        circ(c, 820 + i * 22, 1150 - (i % 3) * 8, 10, "#5a3030")
        linha(c, 40 + i * 22, 1150, 40 + i * 22, 1080, 3, "#3a3a50")
        linha(c, 820 + i * 22, 1150, 820 + i * 22, 1080, 3, "#5a3030")


def f_colina(c, t, hora="dia"):
    f_ceu(c, hora)
    degrade(c, 1000, 1200, ["#4f8fb0", "#3f7fa0"])
    c.rectangle(0, 1000, W, 200)
    c.fill()
    c.move_to(0, 1150)
    c.curve_to(300, 1050, 700, 1100, W, 1060)
    c.line_to(W, H)
    c.line_to(0, H)
    c.close_path()
    degrade(c, 1060, H, ["#8cc45a", "#5e9a3a"])
    c.fill()


def f_caverna(c, t, hora="noite"):
    degrade(c, 0, H, ["#141018", "#241c20"])
    c.paint()
    rnd = random.Random(4)
    for i in range(30):
        elipse(c, rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(60, 160), rnd.uniform(40, 120), "#2e2428", 0.6)
    g = cairo.RadialGradient(540, 200, 20, 540, 200, 900)  # luz da abertura
    g.add_color_stop_rgba(0, 0.7, 0.75, 0.9, 0.35)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(g)
    c.paint()
    degrade(c, 1500, H, ["#3a2e2a", "#2a201c"])
    c.rectangle(0, 1500, W, H - 1500)
    c.fill()


def f_palacio(c, t, hora="dia", ouro=True):
    ceu(c, ["#3a2a1a", "#6a4a24"])
    for x in (110, 970):
        rr(c, x - 60, 250, 120, 1550, 20)
        pinta(c, "#c8a060")
        c.fill()
        for k in range(6):
            linha(c, x - 50, 380 + k * 230, x + 50, 380 + k * 230, 8, "#9a7638")
    degrade(c, 1500, H, ["#8a6a3a", "#5a4220"])
    c.rectangle(0, 1500, W, H - 1500)
    c.fill()
    if ouro:
        for i in range(5):
            raios(c, 540, 300, 12, "#ffd36b", 0.015)


def f_janela(c, t, hora="dia"):
    f_palacio(c, t, ouro=False)
    rr(c, 330, 420, 420, 560, 200)
    pinta(c, "#8fcbef" if hora == "dia" else "#1d2550")
    c.fill()
    circ(c, 640, 560, 50, "#fff2c8" if hora == "dia" else "#f4ecc8")


def f_arca_int(c, t, hora="tempestade"):
    degrade(c, 0, H, ["#4a3220", "#2e1e12"])
    c.paint()
    for i in range(12):
        linha(c, 0, 120 + i * 160, W, 120 + i * 160, 10, "#2a1a0e")
    for x in (180, 900):
        rr(c, x - 30, 0, 60, H, 8)
        pinta(c, "#5e4028")
        c.fill()
    degrade(c, 1550, H, ["#6a4a2a", "#4a3218"])
    c.rectangle(0, 1550, W, H - 1550)
    c.fill()
    g = cairo.RadialGradient(540, 700, 20, 540, 700, 700)
    g.add_color_stop_rgba(0, 1, 0.8, 0.45, 0.25)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(g)
    c.paint()


def f_baleia_int(c, t, hora="noite"):
    degrade(c, 0, H, ["#3a0e14", "#5a1a1e", "#2a0a0e"])
    c.paint()
    for i in range(8):
        y = 200 + i * 220
        c.set_line_width(40)
        c.arc(540, y + 900, 1000, math.pi * 1.2, math.pi * 1.8)
        pinta(c, "#7a2a2e", 0.7)
        c.stroke()
    degrade(c, 1550, H, ["#6a2a20", "#4a1a14"])
    c.rectangle(0, 1550 + math.sin(t * 2) * 10, W, 400)
    c.fill()
    for i in range(5):
        peixe(c, 120 + i * 200, 1600 + (i % 2) * 60, 0.8, math.pi, "#8a8a7a")


def f_babel(c, t, hora="dia", altura=1.0):
    f_ceu(c, hora)
    nuvens(c, t, "#ffffff", 0.6, 250, 3)
    degrade(c, 1250, H, ["#d9b277", "#b98f56"])
    c.rectangle(0, 1250, W, H - 1250)
    c.fill()
    niveis = int(2 + 6 * altura)
    for k in range(niveis):
        wd = 760 - k * 80
        y = 1300 - (k + 1) * 130
        rr(c, 540 - wd / 2, y, wd, 135, 6)
        pinta(c, "#b9824e" if k % 2 else "#a8723f")
        c.fill()
        for j in range(int(wd / 90)):
            rr(c, 540 - wd / 2 + 20 + j * 90, y + 40, 40, 60, 6)
            pinta(c, "#5a3a20")
            c.fill()


def f_jerico(c, t, hora="dia", caida=0.0):
    f_ceu(c, hora)
    degrade(c, 1250, H, ["#c9a46a", "#a8844e"])
    c.rectangle(0, 1250, W, H - 1250)
    c.fill()
    rnd = random.Random(2)
    for i in range(10):
        x = 40 + i * 105
        afund = caida * rnd.uniform(0.6, 1.0) * (0 if i == 8 else 1)
        c.save()
        c.translate(x + 50, 1260)
        c.rotate(afund * rnd.uniform(-0.6, 0.6))
        c.translate(0, afund * 260)
        rr(c, -50, -420, 100, 420, 4)
        pinta(c, "#c89a5a")
        c.fill()
        for k in range(5):
            linha(c, -50, -400 + k * 80, 50, -400 + k * 80, 4, "#a8783e")
        rr(c, -50, -460, 30, 40, 2)
        pinta(c, "#c89a5a")
        c.fill()
        rr(c, 20, -460, 30, 40, 2)
        pinta(c, "#c89a5a")
        c.fill()
        c.restore()
    if caida > 0:
        rnd = random.Random(5)
        for i in range(40):
            elipse(c, rnd.uniform(0, W), 1250 - caida * rnd.uniform(0, 400), 90, 60, "#d9c3a0", 0.35 * caida)


def f_jardim(c, t, hora="manha", aberto=0.0):
    f_ceu(c, hora)
    degrade(c, 1150, H, ["#6a9a4a", "#4a7a32"])
    c.rectangle(0, 1150, W, H - 1150)
    c.fill()
    c.move_to(80, 1550)
    c.curve_to(80, 600, 1000, 600, 1000, 1550)
    c.close_path()
    pinta(c, "#9a9088")
    c.fill()
    elipse(c, 540, 1350, 170, 210, "#141010")
    x = 540 + aberto * 330
    circ(c, x, 1360, 220, "#8a8278")
    c.set_line_width(10)
    c.arc(x, 1360, 220, 0, 7)
    pinta(c, "#6a625a")
    c.stroke()
    linha(c, x - 120, 1300, x + 120, 1420, 6, "#6a625a", 0.6)


def f_cidade(c, t, hora="dia"):
    f_ceu(c, hora)
    degrade(c, 1250, H, ["#c9a46a", "#a8844e"])
    c.rectangle(0, 1250, W, H - 1250)
    c.fill()
    rnd = random.Random(8)
    for i in range(7):
        w_ = rnd.uniform(140, 220)
        h_ = rnd.uniform(220, 420)
        x = i * 160 - 20
        rr(c, x, 1260 - h_, w_, h_, 6)
        pinta(c, "#d4b07a" if hora != "noite" else "#3a3450")
        c.fill()
        rr(c, x + w_ / 2 - 20, 1260 - h_ + 60, 40, 50, 4)
        pinta(c, "#5a3a20" if hora != "noite" else "#f0c860")
        c.fill()


FUNDOS = {"deserto": f_deserto, "mar": f_mar, "vale": f_vale, "colina": f_colina, "caverna": f_caverna,
          "palacio": f_palacio, "janela": f_janela, "arca": f_arca_int, "baleia": f_baleia_int, "babel": f_babel,
          "jerico": f_jerico, "jardim": f_jardim, "cidade": f_cidade}

# ---------------------------------------------------------------- personagens
TIPOS = {
    # pele, roupa, cabelo, barba, chapeu
    "moises": ("#c48a5c", "#7a5236", "branco", "branca", None),
    "noe": ("#c48a5c", "#6a5a3a", "branco", "branca", None),
    "farao": ("#9c6238", "#f2ede0", None, None, "nemes"),
    "egipcio": ("#a5683c", "#efe8d6", "chanel", None, None),
    "hebreia": ("#b9814f", "#5e6e8a", None, None, "veu"),
    "mulher": ("#b9814f", "#8a5a6a", None, None, "veu_claro"),
    "golias": ("#b07a4e", "#8a6a3a", "escuro", "escura", "elmo"),
    "soldado": ("#b07a4e", "#7a3a2a", None, None, "elmo"),
    "romano": ("#c49070", "#a02a2a", None, None, "elmo_romano"),
    "davi": ("#d09a6a", "#c8a060", "ruivo", None, None),
    "jonas": ("#b98050", "#5a6a7a", "escuro", "escura", None),
    "marinheiro": ("#a87048", "#3a5a7a", "escuro", None, "faixa"),
    "daniel": ("#b98050", "#5a3a7a", "escuro", "escura", None),
    "rei": ("#c49070", "#a0302a", "escuro", "escura", "coroa"),
    "jesus": ("#c49070", "#f4f0e6", "castanho", "castanha", None),
    "pedro": ("#b98050", "#6a5a4a", "grisalho", "grisalha", None),
    "anjo": ("#f0d8c0", "#ffffff", "loiro", None, "aureola"),
    "sacerdote": ("#b98050", "#f2ede0", "escuro", "escura", "turbante"),
    "menino": ("#b07a4e", "#9a7a50", "escuro", None, None),
    "trabalhador": ("#a5683c", "#b99a6a", "escuro", None, "faixa"),
}
CABELOS = {"branco": "#f1efe8", "escuro": "#2a1a10", "ruivo": "#a0502a", "castanho": "#5a3a22",
           "grisalho": "#9a948a", "loiro": "#e8c870", "chanel": "#141010"}


def pessoa(c, x, y, t, s=1.0, tipo="egipcio", expr="neutro", fala=0.0, be=(0.15, 0.1), bd=(0.15, 0.1),
           olhar=0.0, semente=3, segura=None, dx=0.0, dy=0.0):
    pele, roupa, cab, barba, chapeu = TIPOS[tipo]
    c.save()
    c.translate(x + dx, y + dy)
    c.scale(s, s)
    sombra = cairo.RadialGradient(0, 0, 10, 0, 0, 140)
    sombra.add_color_stop_rgba(0, 0, 0, 0, 0.3)
    sombra.add_color_stop_rgba(1, 0, 0, 0, 0)
    c.set_source(sombra)
    c.save(); c.scale(1, 0.18); c.arc(0, 0, 140, 0, 7); c.restore(); c.fill()
    c.translate(0, math.sin(t * 2 + semente) * 3)
    if tipo == "anjo":
        g = cairo.RadialGradient(0, -400, 20, 0, -400, 520)
        g.add_color_stop_rgba(0, 1, 1, 0.85, 0.6)
        g.add_color_stop_rgba(1, 1, 1, 0.85, 0)
        c.set_source(g); c.arc(0, -400, 520, 0, 7); c.fill()
        for sd in (-1, 1):
            elipse(c, sd * 150, -380, 120, 220, "#ffffff", 0.9, rot=sd * 0.5)
    if tipo == "jesus":
        g = cairo.RadialGradient(0, -540, 20, 0, -540, 240)
        g.add_color_stop_rgba(0, 1, 0.95, 0.75, 0.5)
        g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
        c.set_source(g); c.arc(0, -540, 240, 0, 7); c.fill()
    poli(c, [(-95, 0), (95, 0), (70, -420), (-70, -420)], roupa)
    if tipo in ("golias", "soldado", "romano"):
        rr(c, -78, -420, 156, 200, 20); pinta(c, "#b08a3a" if tipo != "romano" else "#c0c0c8"); c.fill()
        for k in range(4):
            linha(c, -70, -390 + k * 45, 70, -390 + k * 45, 6, "#8a6a2a" if tipo != "romano" else "#9a9aa8")
    if tipo == "jesus":
        linha(c, 50, -420, 20, 0, 30, "#a03030")
    if tipo in ("moises", "noe", "pedro", "jonas", "trabalhador"):
        linha(c, -60, -230, 60, -230, 14, "#4d321f")
    braco(c, -66, -400, -be[0], -be[1], roupa, pele, comp=170, larg=40)
    mao = braco(c, 66, -400, bd[0], bd[1], roupa, pele, comp=170, larg=40)
    if segura or tipo in ("moises", "noe"):
        objeto(c, segura or "cajado", mao, t)
    rr(c, -20, -470, 40, 40, 10); pinta(c, pele); c.fill()
    cy = -540
    if chapeu == "nemes":
        poli(c, [(-120, cy + 80), (120, cy + 80), (95, cy - 60), (-95, cy - 60)], "#d9a521")
        for i in range(-3, 4):
            linha(c, i * 30, cy - 50, i * 36, cy + 78, 10, "#2f63a8")
    if chapeu in ("veu", "veu_claro"):
        circ(c, 0, cy - 6, 112, "#8a5a7a" if chapeu == "veu" else "#d8c8b0")
    if cab in ("castanho", "loiro") or (tipo == "jesus"):
        elipse(c, 0, cy + 40, 112, 150, CABELOS[cab])
    circ(c, 0, cy, 95, pele)
    if cab and cab != "chanel":
        c.save(); c.arc(0, cy - 12, 98, math.pi * 1.0, math.pi * 2.0); pinta(c, CABELOS[cab]); c.fill(); c.restore()
        if cab == "ruivo":
            for k in range(7):
                circ(c, -80 + k * 27, cy - 80, 26, CABELOS[cab])
    if cab == "chanel":
        c.save(); c.arc(0, cy - 10, 100, math.pi, 2 * math.pi); pinta(c, "#141010"); c.fill(); c.restore()
        rr(c, -104, cy - 20, 30, 90, 10); pinta(c, "#141010"); c.fill()
        rr(c, 74, cy - 20, 30, 90, 10); pinta(c, "#141010"); c.fill()
    if barba:
        hb = {"branca": "#f1efe8", "escura": "#2a1a10", "castanha": "#5a3a22", "grisalha": "#9a948a"}[barba]
        elipse(c, 0, cy + 80, 62, 48, hb)
        elipse(c, 0, cy + 36, 40, 12, hb)
    if chapeu in ("veu", "veu_claro"):
        c.save(); c.arc(0, cy - 8, 108, math.pi * 0.95, math.pi * 2.05)
        pinta(c, "#8a5a7a" if chapeu == "veu" else "#d8c8b0"); c.fill(); c.restore()
    if chapeu == "elmo":
        c.save(); c.arc(0, cy - 10, 104, math.pi, 2 * math.pi); pinta(c, "#b08a3a"); c.fill(); c.restore()
        rr(c, -12, cy - 140, 24, 50, 6); pinta(c, "#8a3a2a"); c.fill()
    if chapeu == "elmo_romano":
        c.save(); c.arc(0, cy - 10, 104, math.pi, 2 * math.pi); pinta(c, "#c0c0c8"); c.fill(); c.restore()
        elipse(c, 0, cy - 120, 90, 26, "#b02020")
    if chapeu == "coroa":
        poli(c, [(-80, cy - 60), (80, cy - 60), (90, cy - 150), (45, cy - 100), (0, cy - 160), (-45, cy - 100),
                 (-90, cy - 150)], "#e0b030")
    if chapeu == "turbante":
        elipse(c, 0, cy - 70, 100, 50, "#f2ede0")
    if chapeu == "faixa":
        linha(c, -95, cy - 50, 95, cy - 50, 22, "#a03030")
    if chapeu == "aureola":
        c.set_line_width(10); c.save(); c.translate(0, cy - 130); c.scale(1, 0.3); c.arc(0, 0, 80, 0, 7); c.restore()
        pinta(c, "#ffe070"); c.stroke()
    claro = barba in ("branca", "grisalha")
    olhos(c, 0, cy - 5, t, expr, olhar, semente, dist=32)
    sobrancelhas(c, 0, cy - 42, expr, dist=32, h="#d8d4c8" if claro else "#1a120c")
    if not barba:
        boca(c, 0, cy + 45, expr, fala)
    elif fala > 0.05 or expr in ("susto", "grito"):
        elipse(c, 0, cy + 44, 14, 6 + 16 * max(fala, 0.8 if expr in ("susto", "grito") else 0), "#5a1e16")
    c.restore()


def objeto(c, nome, mao, t):
    x, y = mao
    if nome == "cajado":
        linha(c, x, y - 250, x, y + 200, 14, "#6b4423")
        c.set_line_width(14); c.arc(x - 24, y - 250, 24, math.pi * 2, math.pi * 1.05); pinta(c, "#6b4423"); c.stroke()
    elif nome == "lanca":
        linha(c, x, y - 380, x, y + 220, 14, "#6b4423")
        poli(c, [(x - 18, y - 370), (x + 18, y - 370), (x, y - 450)], "#c0c0c8")
    elif nome == "espada":
        linha(c, x, y, x + 20, y - 260, 16, "#c0c0c8")
        linha(c, x - 30, y - 10, x + 30, y + 5, 10, "#8a6a2a")
    elif nome == "funda":
        ang = t * 14
        linha(c, x, y, x + math.cos(ang) * 110, y + math.sin(ang) * 110, 5, "#6a4a2a")
        circ(c, x + math.cos(ang) * 110, y + math.sin(ang) * 110, 14, "#8a8a8a")
    elif nome == "trombeta":
        c.set_line_width(14); c.move_to(x, y); c.curve_to(x + 60, y - 60, x + 120, y - 60, x + 170, y - 140)
        pinta(c, "#e0c070"); c.stroke(); elipse(c, x + 175, y - 145, 30, 40, "#e0c070")
    elif nome == "tijolo":
        rr(c, x - 50, y - 70, 100, 60, 6); pinta(c, "#b0603a"); c.fill()
    elif nome == "pao":
        elipse(c, x, y - 20, 60, 34, "#d9a050"); linha(c, x - 30, y - 30, x + 20, y - 26, 4, "#b07a30")
    elif nome == "cesto":
        rr(c, x - 70, y - 60, 140, 100, 20); pinta(c, "#a07a40"); c.fill()
        for k in range(3):
            elipse(c, x - 40 + k * 40, y - 64, 30, 18, "#d9a050")
    elif nome == "tocha":
        linha(c, x, y, x, y + 140, 14, "#6b4423")
        elipse(c, x, y - 30, 26, 46 + math.sin(t * 15) * 6, "#ff9a2a")
        elipse(c, x, y - 20, 14, 26, "#ffe070")
    elif nome == "remo":
        linha(c, x - 120, y - 200, x + 80, y + 160, 14, "#8a6a3a")
        elipse(c, x + 90, y + 190, 26, 60, "#8a6a3a", rot=-0.5)
    elif nome == "lampada":
        elipse(c, x, y + 20, 46, 22, "#c8902a")
        elipse(c, x, y - 14, 12, 24 + math.sin(t * 13) * 4, "#ffd36b")


# ---------------------------------------------------------------- bichos e objetos
def leao(c, x, y, s, t, expr="dorme", semente=0):
    c.save(); c.translate(x, y); c.scale(s, s)
    elipse(c, 0, -90, 190, 90, "#d9a050")
    for sx in (-120, -60, 60, 120):
        rr(c, sx - 22, -90, 44, 90, 18); pinta(c, "#c89040"); c.fill()
    c.set_line_width(16); c.move_to(170, -110); c.curve_to(260, -150, 280, -60, 250, -40); pinta(c, "#c89040"); c.stroke()
    for k in range(14):
        a = k / 14 * 2 * math.pi
        circ(c, -170 + math.cos(a) * 85, -170 + math.sin(a) * 85, 46, "#9a5a20")
    circ(c, -170, -170, 80, "#e0b060")
    if expr == "dorme":
        for sd in (-1, 1):
            linha(c, -170 + sd * 28 - 12, -185, -170 + sd * 28 + 12, -185, 6, "#2a1a10")
    else:
        for sd in (-1, 1):
            circ(c, -170 + sd * 28, -188, 10, "#ffe060" if expr == "bravo" else "#2a1a10")
    elipse(c, -170, -140, 24, 16, "#5a3020")
    if expr == "bravo":
        elipse(c, -170, -110, 30, 20, "#5a1e16")
    c.restore()


def baleia(c, x, y, s, t, boca_=0.0):
    c.save(); c.translate(x, y); c.scale(s, s)
    elipse(c, 0, 0, 420, 190, "#3a5a7a")
    elipse(c, 40, 70, 360, 110, "#9ab0c0")
    poli(c, [(400, -20), (560, -160), (520, 0), (560, 150)], "#3a5a7a")
    circ(c, -250, -60, 16, "#101820")
    if boca_ > 0:
        poli(c, [(-420, 0), (-120, 30 - boca_ * 90), (-120, 30 + boca_ * 60)], "#5a1a1e")
    for k in range(4):
        linha(c, -60 + k * 40, -230 - (t * 200 + k * 40) % 160, -60 + k * 40, -200, 10, "#cfe6f4", 0.6)
    c.restore()


def pomba(c, x, y, s, t, folha=False):
    c.save(); c.translate(x, y); c.scale(s, s)
    asa = math.sin(t * 12) * 0.6
    elipse(c, 0, 0, 60, 34, "#f6f6f0")
    circ(c, -55, -18, 24, "#f6f6f0")
    poli(c, [(-78, -18), (-100, -10), (-78, -6)], "#e0a030")
    circ(c, -60, -22, 5, "#111111")
    c.save(); c.rotate(asa); elipse(c, 10, -40, 50, 22, "#e8e8e0"); c.restore()
    if folha:
        elipse(c, -112, -4, 22, 10, "#5a9a3a", rot=0.4)
    c.restore()


def ovelha(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    for k in range(6):
        circ(c, -50 + k * 22, -70 + (k % 2) * -16, 38, "#f6f6f0")
    circ(c, -80, -80, 26, "#3a3a3a")
    for sx in (-40, 40):
        linha(c, sx, -40, sx, 0, 10, "#3a3a3a")
    c.restore()


def elefante(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    elipse(c, 0, -170, 190, 130, "#8a8a92")
    for sx in (-110, -40, 50, 120):
        rr(c, sx - 28, -120, 56, 120, 16); pinta(c, "#7a7a82"); c.fill()
    circ(c, -190, -220, 90, "#8a8a92")
    elipse(c, -150, -230, 60, 80, "#9a9aa2")
    c.set_line_width(34); c.move_to(-250, -200); c.curve_to(-300, -100, -260, -40, -230, -60 + math.sin(t * 2) * 10)
    pinta(c, "#8a8a92"); c.stroke()
    circ(c, -210, -245, 9, "#111111")
    c.restore()


def girafa(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    elipse(c, 0, -230, 130, 80, "#e0b050")
    for sx in (-80, 80):
        linha(c, sx, -200, sx, 0, 22, "#d0a040")
    linha(c, -90, -260, -150 + math.sin(t) * 6, -620, 40, "#e0b050")
    elipse(c, -170, -640, 60, 36, "#e0b050")
    circ(c, -175, -655, 8, "#111111")
    rnd = random.Random(1)
    for _ in range(10):
        circ(c, rnd.uniform(-110, 110), rnd.uniform(-280, -180), 14, "#a0702a")
    c.restore()


def barco(c, x, y, s, t, balanco=0.05):
    c.save(); c.translate(x, y); c.rotate(math.sin(t * 1.8) * balanco); c.scale(s, s)
    poli(c, [(-380, -120), (380, -120), (300, 40), (-300, 40)], "#7a5232")
    linha(c, -380, -120, 380, -120, 16, "#5a3a20")
    linha(c, 0, -120, 0, -620, 14, "#5a3a20")
    poli(c, [(10, -600), (260, -260), (10, -260)], "#e8e0c8")
    c.restore()


def arca(c, x, y, s, t):
    c.save(); c.translate(x, y); c.rotate(math.sin(t * 1.2) * 0.02); c.scale(s, s)
    poli(c, [(-480, -160), (480, -160), (400, 60), (-400, 60)], "#7a5232")
    for k in range(4):
        linha(c, -470 + k * 10, -120 + k * 45, 470 - k * 10, -120 + k * 45, 6, "#5a3a20")
    rr(c, -300, -380, 600, 220, 10); pinta(c, "#8a6040"); c.fill()
    poli(c, [(-330, -380), (330, -380), (0, -520)], "#6a4a2a")
    rr(c, 160, -320, 70, 120, 6); pinta(c, "#3a2414"); c.fill()
    c.restore()


def arcoiris(c, a=1.0):
    for k, h in enumerate(["#e04040", "#f08a30", "#f0d040", "#50b050", "#4080d0", "#6050b0"]):
        c.set_line_width(36)
        c.arc(540, 1250, 820 - k * 36, math.pi, 2 * math.pi)
        pinta(c, h, 0.55 * a)
        c.stroke()


def chuva(c, t, n=160, a=0.5, sem=1):
    rnd = random.Random(sem)
    for i in range(n):
        x = rnd.uniform(0, W + 200)
        y = (rnd.uniform(0, H) + t * 1800) % (H + 100) - 50
        linha(c, x - (y * 0.15) % 200, y, x - 20 - (y * 0.15) % 200, y + 60, 3, "#cfe0ee", a)


def relampago(c, t, periodo=2.3):
    f = (t % periodo)
    if f < 0.12:
        c.set_source_rgba(1, 1, 1, 0.55 * (1 - f / 0.12))
        c.paint()
        rnd = random.Random(int(t / periodo))
        x = rnd.uniform(200, 900)
        pts = [(x, 0)]
        for k in range(8):
            pts.append((pts[-1][0] + rnd.uniform(-70, 70), (k + 1) * 130))
        c.set_line_width(10)
        c.move_to(*pts[0])
        for p in pts[1:]:
            c.line_to(*p)
        pinta(c, "#ffffff")
        c.stroke()


def fogo(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    for k in range(5):
        elipse(c, -40 + k * 20, -60 - math.sin(t * 9 + k) * 12, 36, 80 + math.sin(t * 11 + k) * 14, "#ff7a2a", 0.9)
    elipse(c, 0, -40, 30, 50, "#ffd060")
    c.restore()


def texto(c, txt, x, y, tam=70, h="#ffffff", a=1.0, borda=True):
    c.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(tam)
    ext = c.text_extents(txt)
    c.move_to(x - ext.width / 2 - ext.x_bearing, y)
    c.text_path(txt)
    if borda:
        c.set_line_width(tam * 0.16)
        c.set_source_rgba(0, 0, 0, 0.8 * a)
        c.stroke_preserve()
    pinta(c, h, a)
    c.fill()


def regua(c, x, y0, y1, rot, t):
    k = suave(t / 0.8)
    yy = y0 + (y1 - y0) * k
    linha(c, x, y0, x, yy, 6, "#ffffff")
    for i in range(int(abs(yy - y0) / 40)):
        linha(c, x - 14, y0 - i * 40 * (1 if y1 < y0 else -1), x + 14, y0 - i * 40 * (1 if y1 < y0 else -1), 4, "#ffffff")
    if k > 0.9:
        texto(c, rot, x + 130, yy + 30, 64, "#ffd84a")


def balao(c, x, y, txt, t):
    k = suave(t / 0.25)
    if k <= 0:
        return
    c.save(); c.translate(x, y); c.scale(k, k)
    rr(c, -210, -90, 420, 140, 60); pinta(c, "#ffffff"); c.fill()
    poli(c, [(-40, 48), (20, 48), (-60, 110)], "#ffffff")
    texto(c, txt, 0, 0, 54, "#222222", borda=False)
    c.restore()


# ---------------------------------------------------------------- extras da receita (5 dias)
TIPOS["sansao"] = ("#b07a4e", "#8a5a3a", "castanho", "escura", None)
TIPOS["hebreu"] = ("#b98050", "#6a7a5a", "escuro", None, None)
TIPOS["salomao"] = ("#c49070", "#5a3a8a", "escuro", "escura", "coroa")


def f_casa(c, t, hora="dia"):
    from motor import casa_interior
    casa_interior(c, t, noite=(hora == "noite"))
    rr(c, 640, 420, 300, 360, 20); pinta(c, "#8fcbef" if hora != "noite" else "#1d2550"); c.fill()
    c.set_line_width(16); rr(c, 640, 420, 300, 360, 20); pinta(c, "#3a2820"); c.stroke()


def f_escola(c, t, hora="dia"):
    degrade(c, 0, H, ["#e8dcc0", "#d8c8a0"]); c.paint()
    rr(c, 120, 380, 840, 520, 16); pinta(c, "#2f5a3a"); c.fill()
    c.set_line_width(18); rr(c, 120, 380, 840, 520, 16); pinta(c, "#8a6a3a"); c.stroke()
    for k in range(4):
        linha(c, 200, 480 + k * 100, 560 + (k % 2) * 200, 480 + k * 100, 6, "#ffffff", 0.6)
    degrade(c, 1500, H, ["#a88a5a", "#8a6e42"]); c.rectangle(0, 1500, W, H - 1500); c.fill()


def f_fornalha(c, t, hora="noite", calor=1.0):
    degrade(c, 0, H, ["#2a0a04", "#6a1a06", "#b03a0a"]); c.paint()
    g = cairo.RadialGradient(540, 1300, 50, 540, 1300, 1100)
    g.add_color_stop_rgba(0, 1, 0.75, 0.2, 0.7 * calor)
    g.add_color_stop_rgba(1, 1, 0.3, 0.05, 0)
    c.set_source(g); c.paint()
    for i in range(12):
        x = 40 + i * 92
        h_ = 500 + 260 * math.sin(t * 6 + i * 1.7) * calor
        elipse(c, x, 1900 - h_ / 2, 70, h_ / 2, "#ff7a1a", 0.55)
        elipse(c, x, 1900 - h_ / 4, 40, h_ / 4, "#ffd060", 0.5)


FUNDOS.update({"casa": f_casa, "escola": f_escola, "fornalha": f_fornalha})


def bola(c, x, y, s=1.0):
    circ(c, x, y, 40 * s, "#ffffff")
    for k in range(5):
        a = k / 5 * 2 * math.pi
        circ(c, x + math.cos(a) * 22 * s, y + math.sin(a) * 22 * s, 10 * s, "#222222")


def onibus(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    rr(c, -380, -330, 760, 300, 40); pinta(c, "#f0b020"); c.fill()
    for k in range(5):
        rr(c, -340 + k * 140, -290, 110, 100, 12); pinta(c, "#9fd0f0"); c.fill()
        circ(c, -285 + k * 140, -250, 22, "#b07a4e")
    for wx in (-240, 240):
        circ(c, wx, -20, 60, "#222222"); circ(c, wx, -20, 26, "#888888")
    c.restore()


def cobra(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    c.set_line_width(40); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(-260, 0)
    for k in range(1, 9):
        c.line_to(-260 + k * 60, math.sin(t * 6 + k) * 40)
    pinta(c, "#4a8a2a"); c.stroke()
    circ(c, 240, math.sin(t * 6 + 8) * 40, 36, "#4a8a2a")
    circ(c, 252, math.sin(t * 6 + 8) * 40 - 12, 7, "#111111")
    linha(c, 270, math.sin(t * 6 + 8) * 40, 310, math.sin(t * 6 + 8) * 40 + 8, 5, "#c02020")
    c.restore()


def jato(c, x, y, t):
    for k in range(40):
        f = ((t * 1.6 + k / 40) % 1)
        circ(c, x + math.sin(k * 2.3) * 120 * f, y - math.sin(f * math.pi) * 420 + f * 200, 16, "#8fd0ff", 0.8 * (1 - f))


def chove_pao(c, t, n=24):
    rnd = random.Random(7)
    for i in range(n):
        x = rnd.uniform(40, 1040)
        y = (rnd.uniform(-400, H) + t * 600) % (H + 400) - 200
        elipse(c, x, y, 46, 26, "#d9a050", rot=rnd.uniform(-0.5, 0.5))


def bebe(c, x, y, s=1.0):
    elipse(c, x, y, 70 * s, 46 * s, "#f0ece0")
    circ(c, x - 50 * s, y - 10 * s, 34 * s, "#d09a6a")
    circ(c, x - 60 * s, y - 16 * s, 4 * s, "#111111")


def estatua(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s)
    rr(c, -140, -120, 280, 120, 10); pinta(c, "#b08a2a"); c.fill()
    poli(c, [(-110, -120), (110, -120), (80, -900), (-80, -900)], "#e0b030")
    circ(c, 0, -1000, 110, "#e8c040")
    poli(c, [(-90, -1080), (90, -1080), (0, -1200)], "#e8c040")
    raios(c, 0, -1000, 10, "#fff0a0", 0.05, t)
    c.restore()
