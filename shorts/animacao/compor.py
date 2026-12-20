"""Transforma a descricao de uma cena (dict) numa funcao de desenho f(c, t, d, fala)."""
import math
import random

import cenarios as K
import cenarios_bloco as CB
import cenarios_real as CR
import estilo_bloco as B

ESTILO = "vetor"  # "bloco": cartoon de blocos com contorno grosso (estilo dos canais dark)
KB = {"teo": 1.25}
FUNDO = "real"  # no estilo bloco: "real" (pintura com profundidade) ou "chapado"  # escala dos personagens no estilo bloco
from motor import H, W, circ, elipse, linha, mosca, peixe, pinta, rr, sapo, suave, teo


def cam(c, t, d, z0=1.0, z1=1.08, f0=(540, 1000), f1=None, tremor=0.0):
    f1 = f1 or f0
    k = suave(t / max(d, 0.01))
    z = (z0 + (z1 - z0) * k) * (1 + 0.07 * (1 - suave(t / 0.28)))
    z = max(z, 1.0)
    fx = f0[0] + (f1[0] - f0[0]) * k
    fy = f0[1] + (f1[1] - f0[1]) * k
    fx = min(max(fx, W / (2 * z)), W - W / (2 * z))
    fy = min(max(fy, H / (2 * z)), H - H / (2 * z))
    if tremor:
        fx += math.sin(t * 61) * tremor
        fy += math.cos(t * 47) * tremor
    c.translate(W / 2, H / 2)
    c.scale(z, z)
    c.translate(-fx, -fy)


def pose(nome, t, ex):
    p = {"be": (0.15, 0.1), "bd": (0.15, 0.1), "dx": 0.0, "dy": 0.0, "pernas": 0.0, "sentado": False}
    up = suave(t / 0.5)
    s = math.sin
    tabela = {
        "susto": dict(be=(0.4 + 1.6 * up, 0.5), bd=(0.4 + 1.6 * up, 0.5)),
        "aponta": dict(bd=(1.75, 0.05)),
        "aponta_e": dict(be=(1.75, 0.05)),
        "aponta_cima": dict(bd=(2.7, 0.05)),
        "pensa": dict(bd=(2.4, 0.9)),
        "acena": dict(bd=(2.6 + 0.25 * s(t * 8), 0.3)),
        "comemora": dict(be=(2.6 + 0.2 * s(t * 9), 0.2), bd=(2.6 + 0.2 * s(t * 9 + 1), 0.2), dy=-abs(s(t * 6)) * 40),
        "ora": dict(be=(0.7, 1.9), bd=(0.7, 1.9)),
        "segura": dict(bd=(1.0, 1.0)),
        "segura2": dict(be=(1.0, 1.0), bd=(1.0, 1.0)),
        "maos_rosto": dict(be=(1.0, 2.5), bd=(1.0, 2.5)),
        "nariz": dict(bd=(0.35, 2.6)),
        "abertos": dict(be=(1.5, 0.0), bd=(1.5, 0.0)),
        "levanta": dict(bd=(2.9, 0.05)),
        "levanta2": dict(be=(2.9, 0.05), bd=(2.9, 0.05)),
        "anda": dict(dx=ex.get("v", 120) * t, pernas=t, be=(0.15 + 0.3 * s(t * 9), 0.2), bd=(0.15 - 0.3 * s(t * 9), 0.2)),
        "corre": dict(dx=ex.get("v", 320) * t, pernas=t * 1.8, be=(0.6 + 0.5 * s(t * 16), 1.0), bd=(0.6 - 0.5 * s(t * 16), 1.0)),
        "pula": dict(dy=-abs(s(t * 7)) * 90, be=(2.3, 0.4), bd=(2.3, 0.4)),
        "treme": dict(dx=s(t * 40) * 5, be=(1.0, 2.5), bd=(1.0, 2.5)),
        "rema": dict(be=(1.0 + 0.5 * s(t * 4), 0.8), bd=(1.0 + 0.5 * s(t * 4), 0.8)),
        "funda": dict(bd=(2.8, 0.3)),
        "sentado": dict(sentado=True),
        "carrega": dict(be=(2.6, 0.9), bd=(2.6, 0.9)),
        "estende": dict(bd=(1.5 * up + 0.15, 0.0)),
        "joga": dict(bd=(0.3 + 2.4 * (1 - up), 0.1)),
        "afunda": dict(dy=suave(t / 1.5) * 260, be=(2.6, 0.2), bd=(2.6, 0.2)),
    }
    p.update(tabela.get(nome, {}))
    return p


def desenha_ator(c, a, t, fala):
    tipo, x, s, expr, nome_pose = a[:5]
    ex = a[5] if len(a) > 5 else {}
    t2 = t - ex.get("t0", 0)
    if t2 < 0 and ex.get("entra"):
        return
    p = pose(nome_pose, max(t2, 0), ex)
    y = ex.get("y", 1800)
    f = fala if ex.get("fala") else 0.0
    if ex.get("deitado"):
        c.save(); c.translate(x, y); c.rotate(-math.pi / 2 * (1 - suave((t - ex.get("levanta", 99)) / 0.8)))
        x, y = 0, 0
    if ESTILO == "bloco":
        k = KB.get(tipo, 1.12)
        hx, hy = B.personagem(c, x + p["dx"], y + p["dy"], s * k, t, tipo, expr, f, p["be"], p["bd"],
                              ex.get("olhar", 0.0), ex.get("sem", 1), pernas=p["pernas"], sentado=p["sentado"])
        obj = ex.get("segura") or ("cajado" if tipo in ("moises", "noe") else None)
        if obj:
            c.save(); c.translate(hx, hy); c.scale(s * k * 1.4, s * k * 1.4); K.objeto(c, obj, (0, 0), t); c.restore()
    elif tipo == "teo":
        teo(c, x + p["dx"], y + p["dy"], s * 1.6, t, expr=expr, fala=f, be=p["be"], bd=p["bd"],
            olhar=ex.get("olhar", 0.0), sentado=p["sentado"], pernas=p["pernas"], semente=ex.get("sem", 1))
        if ex.get("segura"):
            mx = x + p["dx"] + 74 * s * 1.6 + math.sin(p["bd"][0]) * 140 * s * 1.6
            my = y + p["dy"] - 345 * s * 1.6 + math.cos(p["bd"][0]) * 140 * s * 1.6
            c.save(); c.translate(mx, my); c.scale(s * 1.6, s * 1.6); K.objeto(c, ex["segura"], (0, 0), t); c.restore()
    else:
        K.pessoa(c, x, y, t, s * 1.35, tipo=tipo, expr=expr, fala=f, be=p["be"], bd=p["bd"], olhar=ex.get("olhar", 0.0),
                 semente=ex.get("sem", 3), segura=ex.get("segura"), dx=p["dx"], dy=p["dy"])
    if ex.get("deitado"):
        c.restore()


def multidao(c, t, n=8, y=1350, s=0.4, tipos=("egipcio", "hebreia", "trabalhador"), sem=2, anda=0):
    rnd = random.Random(sem)
    for i in range(n):
        x = (i + 0.5) * W / n + rnd.uniform(-30, 30) + anda * t
        K.pessoa(c, x % (W + 100) - 50, y + rnd.uniform(-20, 20), t, s, tipo=rnd.choice(tipos), semente=i)


def agua_abre(c, t, k):
    gap = 80 + 520 * k
    for lado in (-1, 1):
        x0 = 540 + lado * gap
        xb = 0 if lado < 0 else W
        c.move_to(xb, 300)
        c.line_to(x0 + lado * 60 * math.sin(t * 2), 300)
        c.curve_to(x0, 800, x0 - lado * 30, 1400, x0, H)
        c.line_to(xb, H)
        c.close_path()
        pinta(c, "#2f6f9a", 0.95)
        c.fill()
        for i in range(6):
            linha(c, x0 + lado * 40, 400 + i * 250 + (t * 120) % 250, x0 + lado * 140, 440 + i * 250 + (t * 120) % 250,
                  10, "#bfe0f4", 0.5)
    if k > 0:
        rr(c, 540 - gap + 20, 1000, 2 * gap - 40, 920, 0)
        pinta(c, "#b9a06a", 0.9 * k)
        c.fill()


def olhos_escuro(c, t, n=6):
    rnd = random.Random(3)
    for i in range(n):
        x, y = rnd.uniform(100, 980), rnd.uniform(700, 1500)
        if (t + i * 0.7) % 3.1 > 0.12:
            for sd in (-1, 1):
                elipse(c, x + sd * 30, y, 14, 9, "#ffe060", 0.9)


def letras(c, t, sem=1):
    rnd = random.Random(sem)
    for i, g in enumerate(["Ω", "Ж", "λ", "?", "ß", "Ψ", "?", "Ф", "Σ", "!", "Д", "π"]):
        x = rnd.uniform(100, 980)
        y = rnd.uniform(300, 1400) - (t * 60 + i * 30) % 200
        K.texto(c, g, x, y, rnd.uniform(60, 120), rnd.choice(["#ffffff", "#ffd84a", "#9fd0ff"]), 0.85)


def paes(c, t, n0=5, vel=6, sem=2):
    rnd = random.Random(sem)
    n = int(n0 + vel * t * 4)
    for i in range(min(n, 120)):
        x, y = rnd.uniform(60, 1020), rnd.uniform(1450, 1880)
        if i % 3 == 2:
            peixe(c, x, y, 0.6, rnd.uniform(-0.3, 0.3), "#b0b8b0")
        else:
            elipse(c, x, y, 46, 26, "#d9a050")


PROPS = {
    "chuva": lambda c, t, n=160, a=0.5: K.chuva(c, t, n, a),
    "relampago": lambda c, t, p=2.3: K.relampago(c, t, p),
    "leao": lambda c, t, x, y, s, e="dorme": K.leao(c, x, y, s, t, e),
    "baleia": lambda c, t, x, y, s, b=0, vx=0: K.baleia(c, x + vx * t, y + math.sin(t * 1.5) * 15, s, t, b),
    "pomba": lambda c, t, x, y, s, f=False, vx=0: K.pomba(c, x + vx * t, y + math.sin(t * 3) * 20, s, t, f),
    "ovelha": lambda c, t, x, y, s: K.ovelha(c, x, y, s, t),
    "elefante": lambda c, t, x, y, s: K.elefante(c, x, y, s, t),
    "girafa": lambda c, t, x, y, s: K.girafa(c, x, y, s, t),
    "barco": lambda c, t, x, y, s, b=0.05: K.barco(c, x, y, s, t, b),
    "arca": lambda c, t, x, y, s: K.arca(c, x, y, s, t),
    "arcoiris": lambda c, t: K.arcoiris(c, suave(t / 1.2)),
    "fogo": lambda c, t, x, y, s: K.fogo(c, x, y, s, t),
    "texto": lambda c, t, txt, x, y, tam=72, h="#ffd84a", t0=0.3: (
        K.texto(c, txt, x, y, tam * (0.6 + 0.4 * suave((t - t0) / 0.2)), h, suave((t - t0) / 0.2)) if t > t0 else None),
    "regua": lambda c, t, x, y0, y1, rot: K.regua(c, x, y0, y1, rot, t),
    "balao": lambda c, t, x, y, txt, t0=0.3: K.balao(c, x, y, txt, t - t0),
    "sapos": lambda c, t, n=12: [sapo(c, 80 + (i * 97) % 940, 1650 + (i * 53) % 220, 0.8, t * 6 + i) for i in range(n)],
    "moscas": lambda c, t, n=80: [mosca(c, (i * 137) % W + math.sin(t * 5 + i) * 30, 200 + (i * 89) % 1500 +
                                        math.cos(t * 4 + i) * 25, 1.3, t + i) for i in range(n)],
    "peixes": lambda c, t, n=6, y=1500: [peixe(c, (i * 190 + t * 80) % (W + 200) - 100, y + (i % 3) * 90, 0.9, 0)
                                        for i in range(n)],
    "multidao": lambda c, t, n=8, y=1350, s=0.4, tipos=("egipcio", "hebreia", "trabalhador"), anda=0:
        multidao(c, t, n, y, s, tipos, anda=anda),
    "agua_abre": lambda c, t, k0=0, k1=1: agua_abre(c, t, k0 + (k1 - k0) * suave(t / 2.5)),
    "olhos": lambda c, t, n=6: olhos_escuro(c, t, n),
    "letras": lambda c, t: letras(c, t),
    "paes": lambda c, t, n0=5, vel=6: paes(c, t, n0, vel),
    "pedra": lambda c, t, x, y, r: (circ(c, x, y, r, "#8a8a8a"), circ(c, x - r * 0.3, y - r * 0.3, r * 0.3, "#a8a8a8", 0.6)),
    "voa_pedra": lambda c, t, x0, y0, x1, y1, t0=0.2, d=0.5: (
        circ(c, x0 + (x1 - x0) * suave((t - t0) / d), y0 + (y1 - y0) * suave((t - t0) / d) - 120 * math.sin(
            math.pi * min(1, max(0, (t - t0) / d))), 18, "#8a8a8a") if t > t0 else None),
    "luz": lambda c, t, x, y, r=400, a=0.5: luz(c, x, y, r, a),
    "escuro": lambda c, t, a=0.4: (c.set_source_rgba(0, 0, 0.04, a), c.paint()),
    "flash": lambda c, t, t0=0.5: (c.set_source_rgba(1, 1, 1, max(0, 0.8 - (t - t0) * 2)), c.paint()) if t > t0 else None,
    "objeto": lambda c, t, nome, x, y, s=1.0: (c.save(), c.translate(x, y), c.scale(s, s),
                                             K.objeto(c, nome, (0, 0), t), c.restore()),
    "tijolos": lambda c, t, x, y, n=6: [K.objeto(c, "tijolo", (x + (i % 3) * 105, y - (i // 3) * 62), t) for i in range(n)],
    "lencol": lambda c, t, x, y: (rr(c, x - 120, y - 40, 240, 60, 10), pinta(c, "#f0ece0"), c.fill(),
                                 rr(c, x + 140, y - 30, 90, 40, 8), pinta(c, "#e8e4d6"), c.fill()),
    "porta_sangue": lambda c, t, x, y, k=1.0: porta(c, x, y, suave(t / 0.8) * k),
}


def luz(c, x, y, r, a):
    import cairo
    g = cairo.RadialGradient(x, y, 10, x, y, r)
    g.add_color_stop_rgba(0, 1, 0.95, 0.75, a)
    g.add_color_stop_rgba(1, 1, 0.95, 0.75, 0)
    c.set_source(g)
    c.paint()


def porta(c, x, y, k):
    rr(c, x - 160, y - 520, 320, 520, 14); pinta(c, "#5a3a24"); c.fill()
    for i in range(4):
        linha(c, x - 140 + i * 80, y - 500, x - 140 + i * 80, y, 6, "#3e2818")
    rr(c, x - 160, y - 520, 320, 40, 4); pinta(c, "#b0202c", k); c.fill()
    linha(c, x - 150, y - 480, x - 150, y, 18, "#b0202c", k)
    linha(c, x + 150, y - 480, x + 150, y, 18, "#b0202c", k)


PROPS.update({
    "bola": lambda c, t, x0, y0, x1, y1, t0=0.2, d=0.6: K.bola(c, x0 + (x1 - x0) * suave((t - t0) / d),
                                                              y0 + (y1 - y0) * suave((t - t0) / d), 1.0 - 0.6 * suave((t - t0) / d)),
    "onibus": lambda c, t, x, y, s=1.0, v=0: K.onibus(c, x + v * t, y, s, t),
    "cobra": lambda c, t, x, y, s=1.0: K.cobra(c, x, y, s, t),
    "jato": lambda c, t, x, y: K.jato(c, x, y, t),
    "chove_pao": lambda c, t, n=24: K.chove_pao(c, t, n),
    "bebe": lambda c, t, x, y, s=1.0: K.bebe(c, x, y, s),
    "estatua": lambda c, t, x, y, s=1.0: K.estatua(c, x, y, s, t),
    "ergue": lambda c, t, x, y, s=0.8: (c.save(), c.translate(0, -suave(t / 0.6) * 380), K.elefante(c, x, y, s, t), c.restore()),
})



_V = dict(PROPS)
PROPS.update({
    "arca": lambda c, t, x, y, s: (CB.arca if ESTILO == "bloco" else K.arca)(c, x, y, s, t),
    "barco": lambda c, t, x, y, s, b=0.05: (CB.barco if ESTILO == "bloco" else K.barco)(c, x, y, s, t, b),
    "agua_abre": lambda c, t, k0=0, k1=1: (CB.agua_abre if ESTILO == "bloco" else agua_abre)(c, t, k0 + (k1 - k0) * suave(t / 2.5)),
    "multidao": lambda c, t, n=8, y=1350, s=0.4, tipos=("egipcio", "hebreia", "trabalhador"), anda=0:
        (CB.multidao if ESTILO == "bloco" else multidao)(c, t, n, y, s, tipos, anda=anda),
})


SUB = 0.78  # segundos por subplano: ~13 mudancas visuais a cada 10 s


def rosto(a, t):
    """Centro e raio aproximado (com cabelo) do rosto de um ator, para os closes."""
    tipo, x, s = a[0], a[1], a[2]
    ex = a[5] if len(a) > 5 else {}
    if ex.get("deitado") or (ex.get("entra") and t < ex.get("t0", 0)):
        return None
    p = pose(a[4], max(t - ex.get("t0", 0), 0), ex)
    y = ex.get("y", 1800)
    if ESTILO == "bloco":
        k = KB.get(tipo, 1.12) * s
        return x + p["dx"], y + p["dy"] - 625 * k, 205 * k
    if tipo == "teo":
        return x + p["dx"], y + p["dy"] - 470 * 1.6 * s, 150 * 1.6 * s
    return x + p["dx"], y + p["dy"] - 535 * 1.35 * s, 118 * 1.35 * s


def subplano(spec, t, d, idx):
    n = max(1, round(d / SUB))
    L = d / n
    sh = min(int(t / L), n - 1)
    ts = t - sh * L
    atores = spec.get("a", [])
    foco = spec.get("foco", 0 if atores else None)
    ciclo = spec.get("ciclo") or (["close", "plano", "medio", "close2"] if foco is not None else ["plano", "zoom"])
    tipo = ciclo[(sh + idx) % len(ciclo)]
    if spec.get("abre_close") and sh == 0:
        tipo = "close"
    return tipo, ts, L, foco


def razao_rosto(spec, t, d, idx):
    tipo, ts, L, foco = subplano(spec, t, d, idx)
    if foco is None or tipo not in ("close", "close2", "medio"):
        return 0.0
    r = rosto(spec["a"][foco], t)
    if not r:
        return 0.0
    z = {"close": 0.42, "close2": 0.5, "medio": 0.27}[tipo] * H / (2 * r[2])
    return min(z, 3.2) * 2 * r[2] / H


def cena(spec, idx=0):
    def f(c, t, d, fala):
        cm = spec.get("cam", (1.0, 1.08, (540, 1000), None))
        tr = spec.get("tr")
        tremor = tr[2] if tr and tr[0] <= t <= tr[1] else 0.0
        tipo, ts, L, foco = subplano(spec, t, d, idx)
        r = rosto(spec["a"][foco], t) if foco is not None and tipo in ("close", "close2", "medio") else None
        if r:
            z = min({"close": 0.42, "close2": 0.5, "medio": 0.27}[tipo] * H / (2 * r[2]), 3.2)
            fx = r[0] + (40 if tipo == "close2" else 0) * (1 if idx % 2 else -1)
            fy = r[1] + (r[2] * 0.9 if tipo == "medio" else r[2] * 0.25)
            cam(c, ts, L, z, z * 1.05, (fx, fy), None, tremor)
        elif tipo == "zoom":
            cam(c, ts, L, cm[0] * 1.25, cm[1] * 1.3, cm[2], cm[3] if len(cm) > 3 else None, tremor)
        else:
            cam(c, ts, L, cm[0], cm[1], cm[2], cm[3] if len(cm) > 3 else None, tremor)
        if ESTILO == "bloco" and r and tipo in ("close", "close2") and not spec.get("sem_cartao"):
            B.fundo_cartao(c, t, idx)  # close de reacao: fundo vivo com raios, so o personagem em foco
            desenha_ator(c, spec["a"][foco], t, fala)
            for pr in spec.get("fr", []):
                if pr[0] in ("texto", "balao"):
                    PROPS[pr[0]](c, t, *pr[1:])
            return
        (CR.FUNDOS if ESTILO == "bloco" and FUNDO == "real" else CB.FUNDOS if ESTILO == "bloco" else K.FUNDOS)[spec["f"]](c, t, **spec.get("k", {}))
        for pr in spec.get("p", []):
            PROPS[pr[0]](c, t, *pr[1:])
        for a in spec.get("a", []):
            desenha_ator(c, a, t, fala)
        for pr in spec.get("fr", []):
            PROPS[pr[0]](c, t, *pr[1:])
    f.spec, f.idx = spec, idx
    return f
