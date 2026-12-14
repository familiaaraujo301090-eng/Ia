"""As 22 cenas animadas do episodio 1 (Egito). Cada funcao desenha um quadro: f(c, t, d, fala)."""
import math
import random

from motor import *  # noqa: F401,F403
import motor as _m


def teo(c, x, y, s, t, **k):  # personagens grandes, como nos cartoons de referencia
    _m.teo(c, x, y, s * 1.6, t, **k)


def adulto(c, x, y, t, s=1.0, **k):
    _m.adulto(c, x, y, t, s * 1.35, **k)


def cam(c, t, d, z0=1.0, z1=1.08, f0=(540, 960), f1=None, tremor=0.0):
    f1 = f1 or f0
    k = suave(t / max(d, 0.01))
    z = z0 + (z1 - z0) * k
    z *= 1 + 0.07 * (1 - suave(t / 0.28))  # "soco" de entrada a cada corte
    fx = f0[0] + (f1[0] - f0[0]) * k
    fy = f0[1] + (f1[1] - f0[1]) * k
    z = max(z, 1.0)
    fx = min(max(fx, W / (2 * z)), W - W / (2 * z))
    fy = min(max(fy, H / (2 * z)), H - H / (2 * z))
    if tremor:
        fx += math.sin(t * 61) * tremor
        fy += math.cos(t * 47) * tremor
    c.translate(W / 2, H / 2)
    c.scale(z, z)
    c.translate(-fx, -fy)


def c01(c, t, d, fala):  # rio de sangue, Teo em choque
    cam(c, t, d, 1.0, 1.12, (540, 1100), (560, 1150))
    deserto(c, t, rio="#a3242a")
    palmeira(c, 110, 1180, 1.0, t)
    palmeira(c, 1000, 1160, 0.8, t)
    up = suave(t / 0.6)
    teo(c, 560, 1640, 1.25, t, expr="susto", be=(0.4 + 1.6 * up, 0.5), bd=(0.4 + 1.6 * up, 0.5))


def c02(c, t, d, fala):  # acorda na beira do Nilo
    cam(c, t, d, 1.05, 1.0, (540, 1200))
    deserto(c, t, rio="#a3242a", hora="manha")
    palmeira(c, 900, 1250, 1.1, t)
    for i in range(8):
        linha(c, 80 + i * 45, 1700, 60 + i * 50, 1450 - (i % 3) * 40, 10, "#5c8a3a")
    k = suave((t - 0.8) / 0.9)
    c.save()
    c.translate(520, 1700)
    c.rotate(-math.pi / 2 * (1 - k))
    teo(c, 0, 0, 1.1, t, expr="surpreso" if k > 0.5 else "feliz_fechado", olhar=-0.5, be=(0.3, 0.2), bd=(0.6 * k, 0.8))
    c.restore()


def c03(c, t, d, fala):  # agua vermelha, cheiro de peixe
    cam(c, t, d, 1.3, 1.4, (540, 1080))
    deserto(c, t, rio="#9c1f26")
    rnd = random.Random(5)
    for i in range(7):
        peixe(c, 80 + i * 150 + rnd.uniform(-20, 20), 1290 + rnd.uniform(-60, 120) + math.sin(t * 2 + i) * 6,
              0.9, math.pi + rnd.uniform(-0.3, 0.3))
    teo(c, 540, 1500, 1.1, t, expr="bravo", be=(0.2, 0.1), bd=(0.35, 2.6))
    for i in range(3):  # cheiro
        y = 1050 - ((t * 120 + i * 90) % 260)
        c.set_line_width(7)
        c.move_to(400 + i * 40, y)
        c.curve_to(380 + i * 40, y - 30, 430 + i * 40, y - 50, 400 + i * 40, y - 90)
        pinta(c, "#7fae4a", 0.7)
        c.stroke()


def c04(c, t, d, fala):  # egipcios gritam, Teo lembra da aula
    cam(c, t, d, 1.0, 1.06, (540, 1100))
    deserto(c, t, rio="#a3242a")
    for i, x in enumerate((150, 330, 930)):
        adulto(c, x, 1750 + (i % 2) * 40, t, 0.85, tipo="egipcio", expr="grito",
               bd=(2.2 + math.sin(t * 9 + i) * 0.15, 0.1), semente=i)
    teo(c, 640, 1720, 1.05, t, expr="duvida", olhar=0.6, bd=(2.4, 0.9), be=(0.15, 0.1))
    if t > 0.9:  # lampada da ideia
        k = suave((t - 0.9) / 0.3)
        circ(c, 640, 960, 70 * k, "#fff3b0", 0.35)
        circ(c, 640, 960, 42 * k, "#ffd84a")
        rr(c, 622, 995, 36, 26 * k, 6); pinta(c, "#8a8a8a"); c.fill()


def c05(c, t, d, fala):  # microscopio: alga se multiplica
    cam(c, t, d, 1.0, 1.06)
    ceu(c, ["#2a1418", "#3d1a20"])
    raios(c, 540, 960, 18, "#ffffff", 0.03, t)
    circ(c, 540, 900, 430, "#f3d9c8")
    c.save()
    c.arc(540, 900, 420, 0, 7)
    c.clip()
    ver = suave(t / d)
    degrade(c, 480, 1320, ["#f6e5d8", "#e8a49a"] if ver < 0.5 else ["#e89a90", "#b4323a"])
    c.paint()
    c.set_source_rgba(0.75, 0.1, 0.15, 0.55 * ver)
    c.paint()
    rnd = random.Random(2)
    n = int(6 + 70 * ver)
    for i in range(n):
        x, y = rnd.uniform(140, 940), rnd.uniform(500, 1300)
        a = rnd.uniform(0, math.pi)
        L = rnd.uniform(60, 150)
        c.set_line_width(9)
        c.move_to(x, y)
        c.curve_to(x + math.cos(a) * L / 3, y + math.sin(a) * L / 3 + math.sin(t * 3 + i) * 12,
                   x + math.cos(a) * L * 0.7, y + math.sin(a) * L * 0.7 - 10, x + math.cos(a) * L, y + math.sin(a) * L)
        pinta(c, "#b0202c", 0.85)
        c.stroke()
        for k in range(4):
            circ(c, x + math.cos(a) * L * k / 4, y + math.sin(a) * L * k / 4, 6, "#e04048")
    c.restore()
    c.set_line_width(30)
    c.arc(540, 900, 430, 0, 7)
    pinta(c, "#2c2c34")
    c.stroke()


def c06(c, t, d, fala):  # sem oxigenio, peixes morrem
    cam(c, t, d, 1.0, 1.1, (540, 900))
    k = suave(t / d)
    ceu(c, ["#1f6f8f", "#0f3a52"] if k < 0.01 else ["#1f6f8f", "#0f3a52"])
    c.set_source_rgba(0.6, 0.05, 0.1, 0.75 * k)
    c.paint()
    raios(c, 540, -200, 10, "#ffffff", 0.05 * (1 - k), 0)
    rnd = random.Random(9)
    for i in range(14):
        x = rnd.uniform(80, 1000)
        y = rnd.uniform(600, 1700) - k * rnd.uniform(200, 700)
        peixe(c, x + math.sin(t * 2 + i) * 20 * (1 - k), y, rnd.uniform(0.8, 1.3), math.pi * k * (1 if i % 2 else -1),
              "#8fb3b8" if k < 0.6 else "#8a8f90")
    for i in range(25):  # bolhas somem
        y = 1800 - ((t * 200 + i * 77) % 1700)
        circ(c, rnd.uniform(60, 1020), y, rnd.uniform(6, 16), "#ffffff", 0.45 * (1 - k))
    # icone O2
    circ(c, 540, 520, 90, "#ffffff", 0.9 * (1 - k * 0.8))
    c.set_font_size(80)
    c.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.move_to(478, 548)
    pinta(c, "#1f6f8f")
    c.show_text("O₂")
    if k > 0.6:
        linha(c, 450, 430, 630, 610, 18, "#e03030")


def c07(c, t, d, fala):  # Moises avisa o farao
    cam(c, t, d, 1.0, 1.08, (540, 1150), (500, 1100))
    deserto(c, t, rio="#3b7fa8")
    for i in range(6):
        adulto(c, 80 + i * 190, 1330, t, 0.45, tipo="egipcio", semente=i)
    adulto(c, 300, 1800, t, 1.0, tipo="moises", expr="bravo", fala=fala, bd=(0.3, 0.1),
           be=(1.6 + math.sin(t * 3) * 0.2, 0.4))
    adulto(c, 820, 1800, t, 1.0, tipo="farao", expr="bravo", olhar=-0.6, be=(0.3, 1.2), bd=(0.3, 1.2))


def c08(c, t, d, fala):  # cajado bate na agua
    golpe = 0.55
    cam(c, t, d, 1.15, 1.0, (540, 1250), tremor=14 if golpe < t < golpe + 0.35 else 0)
    deserto(c, t, rio=None)
    k = suave((t - golpe) / 1.2)
    degrade(c, 1150, 1700, ["#3b7fa8", "#2c6a90"])
    c.rectangle(0, 1150, W, 600)
    c.fill()
    if t > golpe:
        c.save()
        c.rectangle(0, 1150, W, 600)
        c.clip()
        elipse(c, 540, 1420, 1400 * k, 420 * k, "#a3242a")
        for r in range(3):
            rr_ = (t - golpe) * 700 - r * 180
            if rr_ > 0:
                c.save(); c.translate(540, 1420); c.scale(1, 0.3)
                c.set_line_width(14); c.arc(0, 0, rr_, 0, 7); pinta(c, "#ffffff", max(0, 0.5 - rr_ / 2000)); c.stroke()
                c.restore()
        c.restore()
    ang = -0.9 + 0.9 * suave(t / golpe)
    c.save()
    c.translate(700, 600)
    c.rotate(ang)
    linha(c, 0, 0, -120, 820, 34, "#6b4423")
    circ(c, 0, 20, 45, "#c48a5c")
    c.restore()
    if golpe < t < golpe + 0.6:
        rnd = random.Random(4)
        for i in range(30):
            a = rnd.uniform(math.pi, 2 * math.pi)
            v = rnd.uniform(300, 900)
            tt = t - golpe
            circ(c, 580 + math.cos(a) * v * tt, 1420 + math.sin(a) * v * tt + 900 * tt * tt, rnd.uniform(6, 14), "#c0303a")


def c09(c, t, d, fala):  # 7 dias depois, barulho a noite
    cam(c, t, d, 1.0, 1.1, (540, 1000), (420, 950))
    casa_interior(c, t)
    janela_lua(c, 140, 520)
    teo(c, 640, 1650, 1.15, t, expr="preocupado", olhar=-1, be=(0.2, 0.2), bd=(0.2, 0.1))
    for i in range(3):  # ondas de som vindo da janela
        r = ((t * 160 + i * 80) % 240)
        c.set_line_width(8)
        c.arc(300, 700, 60 + r, -0.5, 0.5)
        pinta(c, "#9fd0ff", max(0, 0.8 - r / 240))
        c.stroke()


def c10(c, t, d, fala):  # sapos por todo lado
    cam(c, t, d, 1.0, 1.06, (540, 1150), tremor=3)
    casa_interior(c, t, noite=False)
    rr(c, 300, 1380, 500, 140, 20); pinta(c, "#6d4d8a"); c.fill()  # cama
    rr(c, 300, 1340, 500, 70, 30); pinta(c, "#ece3d0"); c.fill()
    pulo = abs(math.sin(t * 7)) * 90
    teo(c, 550, 1370 - pulo, 1.0, t, expr="susto", be=(2.3, 0.4), bd=(2.3, 0.4))
    elipse(c, 900, 1500, 90, 110, "#8a5a3a")  # pote
    rnd = random.Random(8)
    for i in range(int(10 + 40 * suave(t / d))):
        x = rnd.uniform(-50, W + 50)
        y = rnd.uniform(1450, 1900)
        if 280 < x < 820 and y < 1560:
            continue
        sapo(c, x + math.sin(t + i) * 10, y, rnd.uniform(0.7, 1.1), t * 6 + i * 1.7)
    for i in range(3):
        sapo(c, 870 + i * 30, 1400 - i * 20, 0.6, t * 5 + i)


def c11(c, t, d, fala):  # diagrama: sapos saem do rio
    cam(c, t, d, 1.0, 1.04)
    ceu(c, ["#f3dfb4", "#e9c58f"])
    rr(c, -40, 1100, 520, 700, 40); pinta(c, "#a3242a"); c.fill()
    degrade(c, 1100, H, ["#d9b277", "#c49a5c"]); c.rectangle(480, 1100, 700, 820); c.fill()
    for i in range(6):
        f = ((t * 0.7 + i / 6) % 1)
        x = 300 + f * 600
        y = 1300 - math.sin(f * math.pi) * 380 + (i % 3) * 120
        sapo(c, x, y, 0.9, 0)
        for k in range(1, 6):
            ff = max(0, f - k * 0.04)
            circ(c, 300 + ff * 600, 1300 - math.sin(ff * math.pi) * 380 + (i % 3) * 120 + 20, 5, "#ffffff", 0.5)
    linha(c, 420, 900, 760, 900, 14, "#ffffff")
    poli(c, [(760, 870), (820, 900), (760, 930)], "#ffffff")


def c12(c, t, d, fala):  # nuvem de moscas
    cam(c, t, d, 1.0, 1.12, (540, 1100))
    deserto(c, t, rio=None)
    for i, x in enumerate((180, 880)):
        adulto(c, x, 1800, t, 0.9, tipo="egipcio", expr="bravo", be=(2.6, 1.4), bd=(2.6, 1.4), semente=i)
    rnd = random.Random(1)
    n = int(60 + 220 * suave(t / d))
    for i in range(n):
        cx, cy = rnd.uniform(0, W), rnd.uniform(200, 1700)
        mosca(c, cx + math.sin(t * rnd.uniform(3, 7) + i) * 40, cy + math.cos(t * rnd.uniform(3, 7) + i) * 30,
              rnd.uniform(0.8, 1.6), t + i)


def c13(c, t, d, fala):  # efeito domino
    cam(c, t, d, 1.0, 1.0, (300, 1100), (800, 1100))
    deserto(c, t, rio=None)
    icones = ["sangue", "sapo", "mosca", "boi", "sangue", "sapo"]
    for i, ic in enumerate(icones):
        x = 80 + i * 190
        queda = suave((t * 1.4 - i * 0.35))
        c.save()
        c.translate(x + 50, 1600)
        c.rotate(queda * 1.15)
        rr(c, -50, -360, 100, 360, 14); pinta(c, "#f7f1e3"); c.fill()
        c.set_line_width(6); rr(c, -50, -360, 100, 360, 14); pinta(c, "#2a2a2a"); c.stroke()
        if ic == "sangue":
            elipse(c, 0, -250, 30, 40, "#b0202c")
        elif ic == "sapo":
            sapo(c, 0, -240, 0.7, 0)
        elif ic == "mosca":
            mosca(c, 0, -250, 3.0, t)
        else:
            elipse(c, 0, -250, 36, 26, "#7a5236")
        linha(c, -35, -180, 35, -180, 5, "#2a2a2a")
        c.restore()


def c14(c, t, d, fala):  # alivio
    cam(c, t, d, 1.1, 1.2, (540, 1250))
    deserto(c, t, rio="#a3242a", hora="por")
    rr(c, 300, 1560, 480, 120, 10); pinta(c, "#b99a6a"); c.fill()
    lim = (t % 1.6) / 1.6
    teo(c, 540, 1690, 1.15, t, expr="alivio" if t > 0.8 else "preocupado", sentado=True,
        bd=(2.7 - math.sin(lim * math.pi) * 0.4, 1.4), be=(0.3, 0.6))
    if t < 1.5:
        elipse(c, 460, 1010 + t * 60, 10, 16, "#9fd8ff")
    for i in range(6):
        mosca(c, 200 + i * 130 + math.sin(t * 5 + i) * 30, 500 + math.cos(t * 4 + i) * 40, 1.2, t + i)


def c15(c, t, d, fala):  # alguem puxa o braco e aponta
    cam(c, t, d, 1.0, 1.06, (560, 1150), (700, 1100))
    deserto(c, t, rio="#a3242a")
    puxa = math.sin(min(t, 0.6) / 0.6 * math.pi) * 25
    teo(c, 450 + puxa, 1720, 1.05, t, expr="surpreso", olhar=1, bd=(1.4, 0.2), be=(0.2, 0.1))
    adulto(c, 770, 1720, t, 1.0, tipo="hebreia", expr="neutro", olhar=1,
           be=(1.5, 0.0), bd=(2.0 if t > 0.7 else 0.4, 0.1))


def c16(c, t, d, fala):  # Gosen: um lado com moscas, outro limpo
    cam(c, t, d, 1.0, 1.08)
    c.save(); c.rectangle(0, 0, W / 2, H); c.clip()
    ceu(c, ["#2a2630", "#4a3f3a"]); degrade(c, 1000, H, ["#5a4a36", "#3a2e22"]); c.rectangle(0, 1000, W, 920); c.fill()
    rnd = random.Random(3)
    for i in range(160):
        mosca(c, rnd.uniform(0, W / 2) + math.sin(t * 6 + i) * 15, rnd.uniform(100, 1800) + math.cos(t * 5 + i) * 15, 1.2, t + i)
    c.restore()
    c.save(); c.rectangle(W / 2, 0, W / 2, H); c.clip()
    ceu(c, ["#8fd0f0", "#d8f0f8"]); degrade(c, 1000, H, ["#8cc45a", "#5e9a3a"]); c.rectangle(0, 1000, W, 920); c.fill()
    circ(c, 900, 300, 80, "#fff6c0")
    for i in range(4):
        x, y = 640 + (i % 2) * 200, 1250 + i * 130
        elipse(c, x, y, 60, 40, "#f6f6f0"); circ(c, x + 55, y - 20, 24, "#3a3a3a")
    c.restore()
    linha(c, W / 2, 0, W / 2, H, 10, "#ffd84a")


def c17(c, t, d, fala):  # Teo na linha, moscas param no muro invisivel
    cam(c, t, d, 1.05, 1.15, (540, 1150))
    c.save(); c.rectangle(0, 0, W / 2, H); c.clip()
    ceu(c, ["#3a3238", "#5a4a40"]); degrade(c, 1150, H, ["#6a5640", "#4a3a2a"]); c.rectangle(0, 1150, W, 800); c.fill()
    c.restore()
    c.save(); c.rectangle(W / 2, 0, W / 2, H); c.clip()
    ceu(c, ["#9ad6f0", "#e0f4fa"]); degrade(c, 1150, H, ["#8cc45a", "#5e9a3a"]); c.rectangle(0, 1150, W, 800); c.fill()
    c.restore()
    linha(c, W / 2, 1150, W / 2, H, 8, "#ffd84a")
    teo(c, 540, 1760, 1.15, t, expr="surpreso", olhar=-1, be=(0.9, 0.5), bd=(0.3, 0.2))
    rnd = random.Random(6)
    for i in range(90):
        x = rnd.uniform(0, W / 2 - 20)
        x = min(x + math.sin(t * 4 + i) * 40, W / 2 - 15)
        mosca(c, x, rnd.uniform(300, 1700) + math.cos(t * 5 + i) * 20, 1.3, t + i)


def c18(c, t, d, fala):  # mapa e mosca no nariz
    cam(c, t, d, 1.25, 1.35, (540, 1000))
    deserto(c, t, rio=None, hora="dia")
    teo(c, 540, 1750, 1.2, t, expr="duvida", olhar=0, be=(1.2, 1.4), bd=(1.2, 1.4))
    rr(c, 330, 1250, 420, 300, 16); pinta(c, "#e8d6a8"); c.fill()
    c.set_line_width(6); c.move_to(370, 1370); c.curve_to(450, 1290, 560, 1490, 700, 1330); pinta(c, "#6a4a2a"); c.stroke()
    pousa = suave((t - 1.0) / 0.6)
    fx = 540 + (1 - pousa) * math.sin(t * 7) * 220
    fy = 880 + (1 - pousa) * (math.cos(t * 9) * 120 - 200)
    mosca(c, fx, fy - 10, 2.2, t)


def c19(c, t, d, fala):  # Moises anuncia cada praga no palacio
    cam(c, t, d, 1.0, 1.08, (540, 1100))
    ceu(c, ["#3a2a1a", "#6a4a24"])
    for x in (120, 960):
        rr(c, x - 60, 300, 120, 1500, 20); pinta(c, "#c8a060"); c.fill()
        for k in range(6):
            linha(c, x - 50, 400 + k * 230, x + 50, 400 + k * 230, 8, "#9a7638")
    degrade(c, 1500, H, ["#8a6a3a", "#5a4220"]); c.rectangle(0, 1500, W, 420); c.fill()
    rr(c, 620, 1100, 340, 600, 30); pinta(c, "#d9a521"); c.fill()  # trono
    adulto(c, 790, 1760, t, 0.9, tipo="farao", expr="preocupado", olhar=-0.8)
    adulto(c, 300, 1800, t, 1.05, tipo="moises", expr="bravo", fala=fala, be=(2.5, 0.3), bd=(0.3, 0.1))


def c20(c, t, d, fala):  # a ciencia explica o como, nao quem
    cam(c, t, d, 1.0, 1.1, (540, 1200), (540, 900))
    ceu(c, ["#1a1c3a", "#5a4a6a", "#d9a868"])
    k = suave(t / d)
    raios(c, 540, 200, 16, "#fff2c0", 0.04 + 0.1 * k, t)
    circ(c, 540, 200, 120 + 80 * k, "#fff6d0", 0.5 * k)
    rnd = random.Random(2)
    for i in range(9):
        x = rnd.uniform(0, W)
        dx = (x - 540) * k * 0.8
        elipse(c, x + dx, 250 + rnd.uniform(-80, 120), 220, 90, "#2a2440", 0.9)
    deserto(c, t, rio=None, hora="por") if False else None
    degrade(c, 1300, H, ["#c49a5c", "#8a6a3a"]); c.rectangle(0, 1300, W, 620); c.fill()
    teo(c, 540, 1800, 1.2, t, expr="surpreso", olhar=0, be=(0.3, 0.2), bd=(0.3, 0.2))


def c21(c, t, d, fala):  # a decima praga: porta marcada a noite
    cam(c, t, d, 1.0, 1.15, (540, 1100), (540, 1250))
    deserto(c, t, rio=None, hora="noite")
    rr(c, 160, 900, 760, 1020, 10); pinta(c, "#3a3048"); c.fill()
    rr(c, 380, 1250, 320, 520, 14); pinta(c, "#5a3a24"); c.fill()
    for k in range(4):
        linha(c, 400 + k * 80, 1270, 400 + k * 80, 1750, 6, "#3e2818")
    a = suave((t - 0.5) / 0.6)
    poli(c, [(380, 1250), (700, 1250), (690, 1290), (390, 1290)], "#b0202c", a)
    linha(c, 390, 1300, 390, 1750, 18, "#b0202c", a)
    linha(c, 690, 1300, 690, 1750, 18, "#b0202c", a)
    c.set_source_rgba(0, 0, 0.05, 0.25 + 0.1 * math.sin(t * 2))
    c.paint()


def c22(c, t, d, fala):  # Teo com a lamparina, olha pra tela
    cam(c, t, d, 1.0, 1.18, (540, 1150), (540, 1050))
    deserto(c, t, rio=None, hora="noite")
    for x in (0, 760):
        rr(c, x, 300, 320, 1700, 10); pinta(c, "#22203a"); c.fill()
    olha = suave((t - 0.6) / 0.5)
    teo(c, 540, 1800, 1.25, t, expr="feliz" if olha > 0.5 else "neutro", olhar=-1 + olha, bd=(0.9, 1.3), be=(0.15, 0.1))
    lx, ly = 760, 1380
    g = cairo.RadialGradient(lx, ly, 10, lx, ly, 420)
    g.add_color_stop_rgba(0, 1, 0.85, 0.45, 0.55)
    g.add_color_stop_rgba(1, 1, 0.85, 0.45, 0)
    c.set_source(g)
    c.paint()
    elipse(c, lx, ly + 30, 50, 24, "#c8902a")
    elipse(c, lx, ly - 10, 14, 26 + math.sin(t * 13) * 4, "#ffd36b")


CENAS = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14, c15, c16, c17, c18, c19, c20, c21, c22]
