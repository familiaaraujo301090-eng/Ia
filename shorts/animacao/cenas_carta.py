"""'A carta de amanha' (estilo historia). Uma cena por frase (35), cada uma com no maximo ~3 s.
[visual] de cada cena no comentario da funcao."""
import math

from estilo_redondo import (W, H, acabamento_historia, boneco, brilho, carta, celular, janela_rua, luminaria,
                            mesa, porta, relogio, rua, sala)


def cam(c, t, d, z0=1.0, z1=1.06, f0=(540, 960), f1=None, tremor=0.0):
    """Camera lenta (empurra devagar), sem 'soco' de zoom."""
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


def close_voce(expr, olhar=0.0, braco=None, hora="noite", z=(1.0, 1.06)):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], (540, 900))
        sala(c, t, luz=True, janela=True, hora=hora)
        boneco(c, 540, 2150, 2.1, t, "voce", expr, olhar, braco=braco)
        fim(c, t)
    return f


def mesa_carta(linhas=("Não saia de casa", "às sete."), z=(1.0, 1.12), foco=(540, 1300), foco1=None, aparece=False):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], foco, foco1)
        sala(c, t, luz=False, janela=False)
        mesa(c, t, 1000)
        luminaria(c, 540, 260, 1400, 1100, 0.4)
        if aparece:
            c.push_group()
        carta(c, 540, 1380, 1.25, t, linhas)
        c.arc(900, 1180, 70, 0, 7)
        if aparece:
            c.pop_group_to_source()
            c.paint_with_alpha(min(1.0, t / 0.8))
        fim(c, t)
    return f


def c_relogio(h, m, z=(1.0, 1.1)):
    def f(c, t, d, fala):
        cam(c, t, d, z[0], z[1], (540, 900))
        sala(c, t, luz=False, janela=False, hora="manha")
        brilho(c, 540, 900, 700, (1, 0.8, 0.6), 0.25)
        relogio(c, 540, 900, 1.5, h, m)
        fim(c, t)
    return f


def c01(c, t, d, fala):  # [close no seu rosto assustado, carta na mao, luz de abajur]
    cam(c, t, d, 1.0, 1.05, (540, 900))
    sala(c, t)
    boneco(c, 540, 2150, 2.1, t, "voce", "susto", braco=-0.9)
    carta(c, 820, 1500, 0.55, t, rot=0.25)
    fim(c, t)


def c02(c, t, d, fala):  # [carta na mesa, close na assinatura]
    mesa_carta(z=(1.25, 1.4), foco=(560, 1500))(c, t, d, fala)


def c03(c, t, d, fala):  # [close no canto da carta: "amanhã" em vermelho]
    mesa_carta(z=(1.6, 1.9), foco=(640, 1050))(c, t, d, fala)


def c06(c, t, d, fala):  # [plano aberto: voce sozinho na sala, nervoso, abajur]
    cam(c, t, d, 1.0, 1.04, (540, 1100))
    sala(c, t)
    boneco(c, 540, 1700, 0.9, t, "voce", "nervoso")
    fim(c, t)


def c10(c, t, d, fala):  # [voce amassa e joga a carta, ela voa pra fora]
    cam(c, t, d, 1.0, 1.05, (540, 1000))
    sala(c, t)
    boneco(c, 420, 1950, 1.5, t, "voce", "ri", braco=-1.6 + min(1.0, t / 0.6) * 2.4)
    k = min(1.0, max(0.0, (t - 0.6) / 1.2))
    c.save(); c.translate(560 + k * 600, 900 - math.sin(k * math.pi) * 400); c.rotate(k * 8)
    c.arc(0, 0, 50, 0, 7); c.set_source_rgba(0.95, 0.93, 0.88, 1); c.fill_preserve(); c.set_line_width(6)
    c.set_source_rgba(0.07, 0.07, 0.07, 1); c.stroke(); c.restore()
    fim(c, t)


def c12(c, t, d, fala):  # [celular vibrando na mesa, tela acesa]
    cam(c, t, d, 1.0, 1.08, (540, 1000))
    sala(c, t, luz=False, janela=False, hora="manha")
    mesa(c, t, 1100)
    celular(c, 540, 1200, 1.35, t)
    fim(c, t)


def c13(c, t, d, fala):  # [close na tela: "Número desconhecido"]
    cam(c, t, d, 1.5, 1.8, (540, 1000))
    sala(c, t, luz=False, janela=False)
    mesa(c, t, 1100)
    celular(c, 540, 1200, 1.35, t)
    fim(c, t)


def c_chapeu(z):
    def f(c, t, d, fala):  # [homem de chapeu na sombra, so o sorriso aparece]
        cam(c, t, d, z[0], z[1], (540, 950))
        sala(c, t, luz=False, janela=False)
        brilho(c, 540, 700, 600, (0.6, 0.65, 1.0), 0.2)
        boneco(c, 540, 2150, 2.0, t, "chapeu", "neutro")
        fim(c, t)
    return f


def c16(c, t, d, fala):  # [voce de lado olhando pela janela, luz do amanhecer]
    cam(c, t, d, 1.0, 1.06, (700, 900))
    sala(c, t, luz=False, janela=True, hora="manha")
    brilho(c, 800, 540, 600, (1, 0.8, 0.55), 0.35)
    boneco(c, 380, 2050, 1.8, t, "voce", "desconfiado", olhar=1.0)
    fim(c, t)


def c_janela(carro=True, z=(1.0, 1.08), foco=(540, 1250)):
    def f(c, t, d, fala):  # [vista da janela: rua ao amanhecer, carro preto parado]
        cam(c, t, d, z[0], z[1], foco)
        janela_rua(c, t, carro=carro)
        fim(c, t)
    return f


def c19(c, t, d, fala):  # [relogio marca 7:00 -> corte pra porta]
    if t < d * 0.45:
        c_relogio(7, 0)(c, t, d * 0.45, fala)
    else:
        c20(c, t - d * 0.45, d * 0.55, fala, batidas=(0.3,))


def c20(c, t, d, fala, batidas=(0.1, 0.45, 0.8)):  # [porta escura, ondas a cada batida]
    cam(c, t, d, 1.0, 1.1, (540, 900))
    porta(c, t, batidas)
    fim(c, t)


def c21(c, t, d, fala):  # [porta bem de perto, quase escuro]
    cam(c, t, d, 1.5, 1.7, (540, 900))
    porta(c, t, ())
    c.set_source_rgba(0, 0, 0, 0.35); c.paint()
    fim(c, t)


def c23(c, t, d, fala):  # [relogio 7:01 -> corte seco: clarao e a rua tremendo]
    if t < d * 0.4:
        c_relogio(7, 1)(c, t, d * 0.4, fala)
        return
    t2 = t - d * 0.4
    cam(c, t2, d * 0.6, 1.0, 1.05, (540, 1100), tremor=18 if t2 < 0.8 else 4)
    rua(c, t, caminhao=0.0, destrocos=min(1.0, t2 / 1.2))
    if t2 < 0.25:
        c.identity_matrix(); c.set_source_rgba(1, 1, 1, 0.8 * (1 - t2 / 0.25)); c.paint()
    fim(c, t)


def c24(c, t, d, fala):  # [caminhao vermelho passando rapido, rastro de velocidade]
    cam(c, t, d, 1.0, 1.04, (540, 1250), tremor=6)
    rua(c, t, caminhao=min(1.0, t / d) * 0.6, ponto=True)
    fim(c, t)


def c25(c, t, d, fala):  # [caminhao atravessa o ponto de onibus, destrocos voando]
    cam(c, t, d, 1.05, 1.0, (600, 1200), tremor=14)
    rua(c, t, caminhao=0.6 + min(1.0, t / d) * 0.5, ponto=t < 0.5, destrocos=max(0.0, min(1.0, (t - 0.4) / 1.4)))
    fim(c, t)


def c26(c, t, d, fala):  # [ponto destruido, silencio, voce olhando de longe]
    cam(c, t, d, 1.0, 1.06, (540, 1200))
    rua(c, t, ponto=False, destrocos=1.0)
    boneco(c, 220, 1820, 0.6, t, "voce", "susto")
    fim(c, t)


def c_mae(z, expr="feliz"):
    def f(c, t, d, fala):  # [mae orando no quarto, luz quente]
        cam(c, t, d, z[0], z[1], (540, 950))
        sala(c, t, luz=True, janela=True, hora="noite")
        brilho(c, 540, 800, 800, (1, 0.85, 0.55), 0.3)
        boneco(c, 540, 2100 if z[0] > 1.2 else 1900, 1.7 if z[0] > 1.2 else 1.3, t, "mae", expr)
        fim(c, t)
    return f


CENAS = [
    c01,                                    # 1 Você acabou de receber uma carta.
    c02,                                    # 2 Escrita por você.
    c03,                                    # 3 Com a data de amanhã.
    close_voce("desconfiado"),              # 4 A letra é sua.
    mesa_carta(z=(1.3, 1.5), foco=(600, 1580)),  # 5 A assinatura também.
    c06,                                    # 6 Mas você não lembra de ter escrito nada.
    mesa_carta(z=(1.0, 1.15)),              # 7 A carta tem uma frase só.
    mesa_carta(z=(1.25, 1.55), foco=(540, 1300)),  # 8 Não saia de casa às sete.
    close_voce("ri"),                       # 9 Você ri.
    c10,                                    # 10 Por isso, joga a carta fora.
    c_relogio(6, 50),                       # 11 Mas no dia seguinte, às seis e cinquenta...
    c12,                                    # 12 Seu celular toca.
    c13,                                    # 13 Número desconhecido.
    c_chapeu((1.0, 1.06)),                  # 14 Uma voz calma diz:
    c_chapeu((1.3, 1.45)),                  # 15 está na hora.
    c16,                                    # 16 Você olha pela janela.
    c_janela(True, (1.0, 1.06)),            # 17 Um carro preto está parado na frente.
    c_janela(True, (1.4, 1.7), (540, 1500)),  # 18 Porém, ninguém sai dele.
    c19,                                    # 19 Às sete em ponto, alguém bate na porta.
    c20,                                    # 20 Três batidas.
    c21,                                    # 21 Devagar.
    close_voce("nervoso", z=(1.1, 1.2)),    # 22 Você não abre.
    c23,                                    # 23 Às sete e um, um estrondo lá fora.
    c24,                                    # 24 Um caminhão perdeu o freio.
    c25,                                    # 25 E atravessou o ponto de ônibus.
    c26,                                    # 26 Onde você estaria.
    c_janela(False, (1.0, 1.08)),           # 27 O carro preto sumiu.
    mesa_carta(("Alguém pediu", "por você."), z=(1.0, 1.08), aparece=True),  # 28 Mas a carta voltou pra sua mesa.
    mesa_carta(("Alguém pediu", "por você."), z=(1.15, 1.35)),  # 29 Agora com outra frase.
    mesa_carta(("Alguém pediu", "por você."), z=(1.45, 1.7), foco=(540, 1300)),  # 30 Alguém pediu por você.
    close_voce("triste"),                   # 31 Por isso você ainda está aqui.
    c_mae((1.0, 1.06)),                     # 32 E aí você lembra da sua mãe.
    c_mae((1.3, 1.45)),                     # 33 Orando por você toda noite.
    close_voce("feliz", z=(1.0, 1.05)),     # 34 Comenta amém se alguém ora por você.
    c01,                                    # 35 Porque amanhã cedo... (emenda no começo)
]
