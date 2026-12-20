"""'A carta de amanha' com cenarios 3D (Blender) + bonecos 2D com volume. 35 cenas, uma por frase."""
import math
import random
from pathlib import Path

import cairo

from estilo_redondo import W, H, acabamento_historia, boneco, brilho, carta, fp, rr

FUNDOS = Path(__file__).parent / "fundos3d"
_cache = {}
TOM = {"sala": (0.82, 0.85, 1.0), "sala_manha": (1.0, 0.86, 0.76), "quarto": (1.0, 0.86, 0.72),
       "canto": (0.7, 0.75, 0.95), "rua": (0.92, 0.85, 0.9)}


def fundo(c, nome):
    if nome not in _cache:
        _cache[nome] = cairo.ImageSurface.create_from_png(str(FUNDOS / f"{nome}.png"))
    c.set_source_surface(_cache[nome], 0, 0)
    c.paint()


def cam(c, t, d, z0=1.0, z1=1.06, f0=(540, 960), f1=None, tremor=0.0):
    f1 = f1 or f0
    k = min(1.0, max(0.0, t / max(d, 0.01)))
    k = k * k * (3 - 2 * k)
    z = max(1.0, z0 + (z1 - z0) * k)
    fx = f0[0] + (f1[0] - f0[0]) * k
    fy = f0[1] + (f1[1] - f0[1]) * k
    fx = min(max(fx, W / (2 * z)), W - W / (2 * z))
    fy = min(max(fy, H / (2 * z)), H - H / (2 * z))
    if tremor:
        fx += math.sin(t * 57) * tremor
        fy += math.cos(t * 43) * tremor
    c.translate(W / 2, H / 2)
    c.scale(z, z)
    c.translate(-fx, -fy)


def fim(c, t):
    c.identity_matrix()
    acabamento_historia(c, t)


# ---------------------------------------------------------------- planos reutilizaveis
def close_voce(expr, fundo_="sala", braco=None, olhar=0.0, z=(1.0, 1.05), x=540):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], (540, 960))
        fundo(c, fundo_)
        boneco(c, x, 2250, 2.2, t, "voce", expr, olhar, braco=braco, tom=TOM[fundo_], chao=False)
        fim(c, t)
    return f


def mesa_carta(linhas=("Não saia de casa", "às sete."), z=(1.0, 1.12), foco=(540, 1050), foco1=None, aparece=False):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], foco, foco1)
        fundo(c, "mesa")
        c.save()  # sombra da carta na mesa
        c.translate(560, 1080); c.rotate(-0.08); c.scale(1, 1)
        rr(c, -250, -310, 500, 650, 12); c.set_source_rgba(0, 0, 0, 0.35); c.fill()
        c.restore()
        if aparece:
            c.push_group()
        carta(c, 540, 1050, 0.95, t, linhas, rot=-0.08)
        if aparece:
            c.pop_group_to_source()
            c.paint_with_alpha(min(1.0, t / 0.8))
        brilho(c, 540, 980, 520, (1, 0.85, 0.6), 0.18)
        fim(c, t)
    return f


def relogio_ponteiros(h, m, z=(1.0, 1.08)):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], (540, 960))
        fundo(c, "relogio")
        cx, cy, r = CENTRO_RELOGIO
        am = m / 60 * 2 * math.pi - math.pi / 2 + (t * 0.02 if m % 10 else 0)
        ah = (h % 12 + m / 60) / 12 * 2 * math.pi - math.pi / 2
        c.set_line_cap(cairo.LINE_CAP_ROUND)
        for ang, comp, larg in ((ah, 0.5, 22), (am, 0.78, 13)):
            c.move_to(cx + 6, cy + 8); c.line_to(cx + 6 + math.cos(ang) * r * comp, cy + 8 + math.sin(ang) * r * comp)
            c.set_line_width(larg); c.set_source_rgba(0, 0, 0, 0.35); c.stroke()
            c.move_to(cx, cy); c.line_to(cx + math.cos(ang) * r * comp, cy + math.sin(ang) * r * comp)
            c.set_line_width(larg); c.set_source_rgba(0.06, 0.06, 0.07, 1); c.stroke()
        c.arc(cx, cy, 16, 0, 7); c.set_source_rgba(0.7, 0.12, 0.1, 1); c.fill()
        if (t % 1.0) < 0.06:  # tique
            c.arc(cx, cy, r * 1.05, 0, 7); c.set_line_width(4); c.set_source_rgba(1, 1, 1, 0.15); c.stroke()
        fim(c, t)
    return f


def tela_celular(c, t, toca=True):
    cx, cy = CENTRO_CELULAR
    c.save(); c.translate(cx, cy); c.rotate(-0.14)
    if toca:
        c.translate(math.sin(t * 60) * 3, 0)
    c.scale(1, 0.62)  # perspectiva da mesa
    rr(c, -95, -190, 190, 380, 20)
    g = cairo.LinearGradient(0, -190, 0, 190)
    g.add_color_stop_rgba(0, 0.25, 0.4, 0.75, 1); g.add_color_stop_rgba(1, 0.08, 0.12, 0.3, 1)
    c.set_source(g); c.fill()
    c.select_font_face("Sans", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_source_rgba(1, 1, 1, 0.95); c.set_font_size(22)
    e = c.text_extents("Número desconhecido"); c.move_to(-e.width / 2, -90); c.show_text("Número desconhecido")
    c.set_font_size(52); e = c.text_extents("06:50"); c.move_to(-e.width / 2, -20); c.show_text("06:50")
    for sx, cor in ((-45, (0.9, 0.25, 0.25)), (45, (0.25, 0.8, 0.4))):
        c.arc(sx, 120, 26, 0, 7); c.set_source_rgba(*cor, 1); c.fill()
    c.restore()
    brilho(c, cx, cy, 300, (0.45, 0.6, 1.0), 0.35 + (0.15 * math.sin(t * 12) if toca else 0))
    if toca:
        for k in range(3):
            rr_ = 140 + ((t * 260 + k * 80) % 240)
            c.save(); c.translate(cx, cy); c.scale(1, 0.62)
            c.arc(0, 0, rr_, 0, 7); c.set_line_width(5); c.set_source_rgba(0.7, 0.8, 1, max(0, 0.5 - rr_ / 760)); c.stroke()
            c.restore()


def caminhao(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s)
    rr(c, -500, -420, 640, 420, 20); fp(c, "#b8421f")
    rr(c, 150, -330, 300, 330, 30); fp(c, "#9a321a")
    c.rectangle(230, -300, 150, 120); c.set_source_rgba(0.55, 0.7, 0.85, 0.85); c.fill()
    for wx in (-380, -120, 330):
        c.arc(wx, 0, 70, 0, 7); fp(c, "#151515")
    for k in range(8):
        c.rectangle(-1000 - k * 60, -380 + k * 50, 380, 10); c.set_source_rgba(1, 1, 1, 0.22); c.fill()
    c.restore()


def destrocos(c, t, k, cx=760, cy=1350):
    rnd = random.Random(5)
    for i in range(36):
        a = rnd.uniform(math.pi, 2 * math.pi)
        v = rnd.uniform(300, 1100) * k
        c.save(); c.translate(cx + math.cos(a) * v, cy + math.sin(a) * v * 0.6 + 700 * k ** 2)
        c.rotate(i + t * 5); rr(c, -22, -12, 44, 24, 4); fp(c, "#2f5fa8" if i % 2 else "#8a8a94", 4); c.restore()


# coordenadas medidas nos fundos renderizados (1080x1920)
CENTRO_RELOGIO = (540, 960, 330)
CENTRO_CELULAR = (548, 990)
CENTRO_PORTA = (540, 820)


# ---------------------------------------------------------------- cenas
def c01(c, t, d, fala):  # [close: voce assustado com a carta na mao, sala escura]
    cam(c, t, d, 1.0, 1.05, (540, 960))
    fundo(c, "sala")
    boneco(c, 540, 2250, 2.2, t, "voce", "susto", braco=-0.9, tom=TOM["sala"], chao=False)
    carta(c, 860, 1560, 0.55, t, rot=0.25)
    fim(c, t)


def c06(c, t, d, fala):  # [plano aberto: voce sozinho no tapete, nervoso]
    cam(c, t, d, 1.0, 1.04, (540, 1200))
    fundo(c, "sala")
    boneco(c, 520, 1640, 0.75, t, "voce", "nervoso", tom=TOM["sala"])
    fim(c, t)


def c10(c, t, d, fala):  # [voce ri e joga a bolinha de papel]
    cam(c, t, d, 1.0, 1.04, (540, 1100))
    fundo(c, "sala")
    boneco(c, 430, 1900, 1.4, t, "voce", "ri", braco=-1.6 + min(1.0, t / 0.6) * 2.4, tom=TOM["sala"])
    k = min(1.0, max(0.0, (t - 0.6) / 1.2))
    c.save(); c.translate(560 + k * 600, 980 - math.sin(k * math.pi) * 420); c.rotate(k * 8)
    c.arc(0, 0, 46, 0, 7); fp(c, "#efe9dc", 6); c.restore()
    fim(c, t)


def celular(z, toca=True):
    def f(c, t, d, fala):  # [celular vibrando na mesa, tela acesa]
        cam(c, t, d, z[0], z[1], CENTRO_CELULAR)
        fundo(c, "celular")
        tela_celular(c, t, toca)
        fim(c, t)
    return f


def chapeu(z):
    def f(c, t, d, fala):  # [homem de chapeu na sombra, so o sorriso]
        cam(c, t, d, z[0], z[1], (540, 960))
        fundo(c, "canto")
        boneco(c, 540, 2200, 2.0, t, "chapeu", "neutro", tom=TOM["canto"], chao=False)
        fim(c, t)
    return f


def c16(c, t, d, fala):  # [voce olha pela janela, luz do amanhecer]
    cam(c, t, d, 1.0, 1.05, (640, 960))
    fundo(c, "sala_manha")
    boneco(c, 340, 2150, 1.9, t, "voce", "desconfiado", olhar=1.0, tom=TOM["sala_manha"], chao=False)
    fim(c, t)


def janela(nome, z, foco=(540, 1150)):
    def f(c, t, d, fala):  # [vista da janela: rua ao amanhecer]
        cam(c, t, d, z[0], z[1], foco)
        fundo(c, nome)
        fim(c, t)
    return f


def porta(z, batidas=(), escuro=0.0):
    def f(c, t, d, fala):  # [porta escura, ondas a cada batida]
        cam(c, t, d, z[0], z[1], (540, 900))
        fundo(c, "porta")
        cx, cy = CENTRO_PORTA
        for tb in batidas:
            k = t - tb
            if 0 <= k < 0.5:
                for r in (50, 110):
                    c.arc(cx, cy, r + k * 420, 0, 7); c.set_line_width(9); c.set_source_rgba(1, 1, 1, 0.55 * (1 - k * 2)); c.stroke()
        if escuro:
            c.identity_matrix(); c.set_source_rgba(0, 0, 0, escuro); c.paint()
        fim(c, t)
    return f


def c19(c, t, d, fala):  # [relogio 7:00 -> corte pra porta, primeira batida]
    if t < d * 0.45:
        relogio_ponteiros(7, 0)(c, t, d * 0.45, fala)
    else:
        porta((1.0, 1.06), (0.35,))(c, t - d * 0.45, d * 0.55, fala)


def c23(c, t, d, fala):  # [relogio 7:01 -> corte seco: clarao e a rua tremendo]
    if t < d * 0.4:
        relogio_ponteiros(7, 1)(c, t, d * 0.4, fala)
        return
    t2 = t - d * 0.4
    cam(c, t2, d * 0.6, 1.0, 1.05, (540, 1100), tremor=18 if t2 < 0.8 else 4)
    fundo(c, "rua")
    destrocos(c, t, min(1.0, t2 / 1.2))
    if t2 < 0.25:
        c.identity_matrix(); c.set_source_rgba(1, 1, 1, 0.8 * (1 - t2 / 0.25)); c.paint()
    fim(c, t)


def c24(c, t, d, fala):  # [caminhao vermelho passando rapido]
    cam(c, t, d, 1.0, 1.04, (540, 1200), tremor=6)
    fundo(c, "rua")
    caminhao(c, -700 + min(1.0, t / d) * 1500, 1520, 0.9)
    fim(c, t)


def c25(c, t, d, fala):  # [caminhao atravessa o ponto de onibus, destrocos voando]
    cam(c, t, d, 1.05, 1.0, (640, 1200), tremor=14)
    fundo(c, "rua")
    caminhao(c, 800 + min(1.0, t / d) * 900, 1560, 1.0)
    destrocos(c, t, max(0.0, min(1.0, (t - 0.3) / 1.4)))
    fim(c, t)


def c26(c, t, d, fala):  # [rua em silencio, destrocos no chao, voce olhando de longe]
    cam(c, t, d, 1.0, 1.05, (540, 1200))
    fundo(c, "rua")
    destrocos(c, 2.0, 1.0)
    boneco(c, 240, 1780, 0.5, t, "voce", "susto", tom=TOM["rua"])
    fim(c, t)


def mae(z, x=540, s=1.3, y=1880):
    def f(c, t, d, fala):  # [mae orando no quarto, luz quente do abajur]
        cam(c, t, d, z[0], z[1], (540, 1000))
        fundo(c, "quarto")
        boneco(c, x, y, s, t, "mae", "feliz", tom=TOM["quarto"], chao=s < 1.6)
        fim(c, t)
    return f


CENAS = [
    c01,                                              # 1 Você acabou de receber uma carta.
    mesa_carta(z=(1.2, 1.35), foco=(600, 1250)),      # 2 Escrita por você.
    mesa_carta(z=(1.6, 1.85), foco=(700, 800)),       # 3 Com a data de amanhã.
    close_voce("desconfiado"),                        # 4 A letra é sua.
    mesa_carta(z=(1.5, 1.7), foco=(680, 1300)),       # 5 A assinatura também.
    c06,                                              # 6 Mas você não lembra de ter escrito nada.
    mesa_carta(z=(1.0, 1.1)),                         # 7 A carta tem uma frase só.
    mesa_carta(z=(1.25, 1.5), foco=(540, 1000)),      # 8 Não saia de casa às sete.
    close_voce("ri"),                                 # 9 Você ri.
    c10,                                              # 10 Por isso, joga a carta fora.
    relogio_ponteiros(6, 50),                         # 11 Mas no dia seguinte, às seis e cinquenta...
    celular((1.0, 1.08)),                             # 12 Seu celular toca.
    celular((1.5, 1.75)),                             # 13 Número desconhecido.
    chapeu((1.0, 1.05)),                              # 14 Uma voz calma diz:
    chapeu((1.3, 1.45)),                              # 15 está na hora.
    c16,                                              # 16 Você olha pela janela.
    janela("janela_rua", (1.0, 1.06)),                # 17 Um carro preto está parado na frente.
    janela("janela_rua", (1.5, 1.8), (560, 1180)),    # 18 Porém, ninguém sai dele.
    c19,                                              # 19 Às sete em ponto, alguém bate na porta.
    porta((1.0, 1.1), (0.1, 0.45, 0.8)),              # 20 Três batidas.
    porta((1.5, 1.7), (), 0.35),                      # 21 Devagar.
    close_voce("nervoso", z=(1.1, 1.2)),              # 22 Você não abre.
    c23,                                              # 23 Às sete e um, um estrondo lá fora.
    c24,                                              # 24 Um caminhão perdeu o freio.
    c25,                                              # 25 E atravessou o ponto de ônibus.
    c26,                                              # 26 Onde você estaria.
    janela("janela_vazia", (1.0, 1.08)),              # 27 O carro preto sumiu.
    mesa_carta(("Alguém pediu", "por você."), z=(1.0, 1.08), aparece=True),        # 28 Mas a carta voltou pra sua mesa.
    mesa_carta(("Alguém pediu", "por você."), z=(1.15, 1.35)),                     # 29 Agora com outra frase.
    mesa_carta(("Alguém pediu", "por você."), z=(1.45, 1.7), foco=(540, 1000)),    # 30 Alguém pediu por você.
    close_voce("triste"),                             # 31 Por isso você ainda está aqui.
    mae((1.0, 1.05)),                                 # 32 E aí você lembra da sua mãe.
    mae((1.25, 1.35), s=1.9, y=2150),                 # 33 Orando por você toda noite.
    close_voce("feliz", z=(1.0, 1.05)),               # 34 Comenta amém se alguém ora por você.
    c01,                                              # 35 Porque amanhã cedo... (emenda no começo)
]
