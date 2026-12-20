"""Renderiza um episodio animado: python3 renderizar.py <pasta> <modulo_de_cenas>
Usa pasta/narracao.wav, tempos.json, musica.wav, video.json (gancho, rotulos). Gera pasta/short.mp4
(com legendas) e depois pasta/final.mp4 via idades.py (gancho + rotulos no topo)."""
import importlib
import json
import math
import subprocess
import sys
from multiprocessing import Pool
from pathlib import Path

import cairo
import numpy as np
import soundfile as sf

aqui = Path(__file__).resolve().parent
sys.path.insert(0, str(aqui.parent))
sys.path.insert(0, str(aqui))
import editar_short as base  # noqa: E402
import motor  # noqa: E402

FPS = int(__import__("os").environ.get("FPS", 60))  # receita: 60 quadros por segundo
pasta = Path(sys.argv[1]).resolve()
if sys.argv[2].startswith("ep:"):
    import compor
    import episodios
    import episodios2
    _ep = next(e for e in episodios.EPS + episodios2.EPS if e[0] == sys.argv[2][3:])
    cenas = [compor.cena(spec, i) for i, (_, spec, _) in enumerate(_ep[5])]
else:
    cenas = importlib.import_module(sys.argv[2]).CENAS
cfg = json.loads((pasta / "video.json").read_text(encoding="utf-8"))
if cfg.get("estilo"):
    import compor as _c
    _c.ESTILO = cfg["estilo"]
tempos = json.loads((pasta / "tempos.json").read_text(encoding="utf-8"))
voz, sr = sf.read(pasta / "narracao.wav")
if voz.ndim > 1:
    voz = voz.mean(axis=1)
dur_fala = len(voz) / sr
total = dur_fala + 0.35  # final curto: o short recomeca emendado (loop)
inicio = {}
for a, b, _, p in tempos:
    inicio.setdefault(p, a)
starts = [0.0] + [inicio[p] - 0.05 for p in range(2, len(cenas) + 1)]
ends = starts[1:] + [total]
# volume da voz por quadro (para a boca de quem fala)
nq = int(total * FPS) + 1
rms = np.zeros(nq)
for q in range(nq):
    s = voz[int(q / FPS * sr): int((q + 1) / FPS * sr)]
    rms[q] = math.sqrt(float(np.mean(s ** 2))) if len(s) else 0
rms = np.clip(rms / (np.percentile(rms, 95) + 1e-6), 0, 1)


def render(i):
    a, b = starts[i], ends[i]
    q0, q1 = int(round(a * FPS)), int(round(b * FPS))
    saida = pasta / f"seg{i + 1:02d}.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
                           "-s", f"{motor.W}x{motor.H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                           "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", str(saida)],
                          stdin=subprocess.PIPE)
    sup = cairo.ImageSurface(cairo.FORMAT_RGB24, motor.W, motor.H)
    acab = motor.Acabamento()
    primeiro = None
    for q in range(q0, q1):
        c = cairo.Context(sup)
        c.set_source_rgb(0, 0, 0)
        c.paint()
        t = q / FPS - a
        c.save()
        cenas[i](c, t, b - a, float(rms[min(q, nq - 1)]) if (q % 4) else 0.0)
        c.restore()
        if i == len(cenas) - 1 and q / FPS > total - 0.35:  # loop: funde no primeiro quadro
            if primeiro is None:
                primeiro = cairo.ImageSurface(cairo.FORMAT_RGB24, motor.W, motor.H)
                c0 = cairo.Context(primeiro)
                cenas[0](c0, 0.0, ends[0] - starts[0], 0.0)
            c.set_source_surface(primeiro, 0, 0)
            c.paint_with_alpha(min(1.0, (q / FPS - (total - 0.35)) / 0.3))
        if cfg.get("estilo") != "historia":
            acab.aplicar(c, q, quente=cfg.get("estilo") != "bloco", vinheta=0.25 if cfg.get("estilo") == "bloco" else 0.55)
        if cfg.get("barra"):  # barra de progresso
            c.rectangle(0, motor.H - 14, motor.W * q / (total * FPS), 14)
            c.set_source_rgba(1, 0.85, 0.29, 0.95)
            c.fill()
        sup.flush()
        ff.stdin.write(bytes(sup.get_data()))
    ff.stdin.close()
    ff.wait()
    return i


if __name__ == "__main__":
    so = [int(x) - 1 for x in sys.argv[3:]] or range(len(cenas))
    if not (__import__("os").environ.get("SO_AUDIO") or __import__("os").environ.get("REMIX")):  # SO_AUDIO=1: so remixa o som
        with Pool(4) as pool:
            for i in pool.imap_unordered(render, so):
                print("cena", i + 1, flush=True)
    (pasta / "segs.txt").write_text("".join(f"file 'seg{i + 1:02d}.mp4'\n" for i in range(len(cenas))))
    if not __import__("os").environ.get("REMIX"):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "segs.txt",
                        "-c", "copy", "mudo.mp4"], cwd=pasta, check=True)
    # audio: voz + trilha + whoosh em cada corte
    n = int(total * sr)
    mix = np.zeros(n)
    mix[:len(voz)] += voz
    if (pasta / "musica.wav").exists():
        mus, _ = sf.read(pasta / "musica.wav")
        mus = mus.mean(axis=1) if mus.ndim > 1 else mus
        m = mus[:n]
        # receita: sem buracos de 10-16 dB entre falas -> a trilha sobe quando a voz para
        jan = int(0.05 * sr)
        def media(x, k):
            cs = np.cumsum(np.concatenate([[0.0], x]))
            out = (cs[k:] - cs[:-k]) / k
            return np.concatenate([np.full(k // 2, out[0]), out, np.full(len(x) - len(out) - k // 2, out[-1])])
        env = np.sqrt(media(np.pad(voz, (0, max(0, n - len(voz))))[:n] ** 2, jan))
        env = media(env / (np.percentile(env, 90) + 1e-9), int(0.25 * sr))
        # trilha nivelada: compressor lento + volume fixo, para nao ter trechos quietos
        me = np.sqrt(media(np.pad(m, (0, max(0, n - len(m))))[:n] ** 2, int(0.4 * sr)))[:len(m)]
        ref = np.percentile(me, 60) + 1e-9
        m = m / np.maximum(me, ref * 0.5) * ref
        m = m * 10 ** ((-19 - 20 * np.log10(np.sqrt(np.mean(m ** 2)) + 1e-9)) / 20)
        ganho = cfg.get("volume_musica", 0.12) * 2.2 * (1 + 6 * (1 - np.clip(env, 0, 1)))
        mix[:len(m)] += m * ganho[:len(m)]
    rnd = np.random.default_rng(1)
    w = int(0.35 * sr)
    envw = np.sin(np.linspace(0, math.pi, w)) ** 2
    ruido = np.cumsum(rnd.standard_normal(w))
    ruido = np.diff(ruido, prepend=0) * 0.5 + ruido * 0.002
    ruido = ruido / (np.abs(ruido).max() + 1e-9)
    import compor
    sub = []
    for i, (a0, b0) in enumerate(zip(starts, ends)):
        nn = max(1, round((b0 - a0) / compor.SUB))
        sub += [a0 + k * (b0 - a0) / nn for k in range(1, nn)]
    for s, vol in ([(x, 0.10) for x in starts[1:]] + [(x, 0.035) for x in sub]) if cfg.get("whoosh", True) else []:
        k = int(s * sr) - w // 2
        if 0 < k < n - w:
            mix[k:k + w] += ruido * envw * vol
    # efeitos sonoros pedidos no video.json: [segundo, tipo, volume]
    def efeito(tipo):
        tt = np.arange(int(sr * {"toque": 1.2, "batida": 0.35, "estrondo": 2.2, "papel": 0.5, "tique": 0.12}.get(tipo, 0.5))) / sr
        rng = np.random.default_rng(len(tipo))
        if tipo == "toque":
            on = ((tt % 0.6) < 0.4).astype(float)
            return (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * 0.5 * on
        if tipo == "batida":
            return np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 28) + rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.4
        if tipo == "estrondo":
            r = np.cumsum(rng.standard_normal(len(tt))); r = r / (np.abs(r).max() + 1e-9)
            return (r * 0.8 + np.sin(2 * np.pi * 45 * tt) * 0.8) * np.exp(-tt * 1.6)
        if tipo == "papel":
            return rng.standard_normal(len(tt)) * 0.3 * np.exp(-((tt - 0.2) ** 2) / 0.01)
        return np.sin(2 * np.pi * 2000 * tt) * np.exp(-tt * 60)
    for seg, tipo, vol in cfg.get("sfx", []):
        e = efeito(tipo) * vol
        k = int(seg * sr)
        if 0 <= k < n:
            mix[k:k + len(e)] += e[:n - k]
    mix = mix / max(1.0, np.abs(mix).max() / 0.97)
    sf.write(pasta / "mix.wav", mix, sr)
    if __import__("os").environ.get("REMIX"):  # REMIX=1: troca so o audio do final.mp4 (video intacto)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "final.mp4", "-i", "mix.wav", "-map", "0:v",
                        "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "final_remix.mp4"],
                       cwd=pasta, check=True)
        (pasta / "final_remix.mp4").replace(pasta / "final.mp4")
        print("REMIX", pasta / "final.mp4")
        sys.exit(0)
    base.MAX_PALAVRAS = cfg.get("max_palavras", base.MAX_PALAVRAS)
    base.LEG_TAM = cfg.get("legenda_tam", base.LEG_TAM)
    base.LEG_MV = cfg.get("legenda_mv", base.LEG_MV)
    base.MAX_LETRAS = cfg.get("max_letras", base.MAX_LETRAS)
    roteiro = (pasta / "roteiro.txt").read_text(encoding="utf-8")
    base.escrever_legendas(pasta / "legendas.ass", roteiro, "", dur_fala, total, tempos)
    fontes = Path(base.FONTES).resolve()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "mudo.mp4", "-i", "mix.wav",
                    "-vf", f"subtitles=legendas.ass:fontsdir='{fontes}'", "-c:v", "libx264", "-crf", "19",
                    "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest",
                    "short.mp4"], cwd=pasta, check=True)
    subprocess.run([sys.executable, str(aqui.parent / "idades.py"), str(pasta)], check=True)
    print("FIM", pasta / "final.mp4")
