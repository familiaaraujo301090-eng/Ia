"""Mixa o som do video 3D: narracao (intocada) + trilha de suspense (sobe nas pausas) + efeitos (-6 dB).
Uso: python3 mixar_som.py <pasta_com_narracao_musica_video.json> <saida.wav> <segundos>"""
import json
import math
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

pasta, saida, dur = Path(sys.argv[1]), sys.argv[2], float(sys.argv[3])
cfg = json.loads((pasta / "video.json").read_text(encoding="utf-8"))
voz, sr = sf.read(pasta / "narracao.wav")
voz = voz.mean(axis=1) if voz.ndim > 1 else voz
n = int(dur * sr)
mix = np.zeros(n)
mix[:min(n, len(voz))] += voz[:n]
mus, sr2 = sf.read(pasta / "musica.wav")
mus = mus.mean(axis=1) if mus.ndim > 1 else mus
mus = np.pad(mus, (0, max(0, n - len(mus))))[:n]


def media(x, k):
    cs = np.cumsum(np.concatenate([[0.0], x]))
    out = (cs[k:] - cs[:-k]) / k
    return np.concatenate([np.full(k // 2, out[0]), out, np.full(len(x) - len(out) - k // 2, out[-1])])


env = np.sqrt(media(np.pad(voz, (0, max(0, n - len(voz))))[:n] ** 2, int(0.05 * sr)))
env = media(env / (np.percentile(env, 90) + 1e-9), int(0.25 * sr))
mus = mus * 10 ** ((-19 - 20 * np.log10(np.sqrt(np.mean(mus ** 2)) + 1e-9)) / 20)
mix += mus * 0.18 * (1 + 4 * (1 - np.clip(env, 0, 1)))


def efeito(tipo):
    tt = np.arange(int(sr * {"toque": 1.2, "batida": 0.35, "estrondo": 2.2, "papel": 0.5, "tique": 0.12}.get(tipo, 0.5))) / sr
    rng = np.random.default_rng(len(tipo))
    if tipo == "toque":
        on = ((tt % 0.6) < 0.4).astype(float)
        return (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * 0.5 * on
    if tipo == "batida":
        return np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 28) + rng.standard_normal(len(tt)) * np.exp(-tt * 60) * 0.4
    if tipo == "estrondo":
        r = np.cumsum(rng.standard_normal(len(tt)))
        r = r / (np.abs(r).max() + 1e-9)
        return (r * 0.8 + np.sin(2 * np.pi * 45 * tt) * 0.8) * np.exp(-tt * 1.6)
    if tipo == "papel":
        return rng.standard_normal(len(tt)) * 0.3 * np.exp(-((tt - 0.2) ** 2) / 0.01)
    return np.sin(2 * np.pi * 2000 * tt) * np.exp(-tt * 60)


for seg, tipo, vol in cfg.get("sfx", []):
    e = efeito(tipo) * vol * 0.5  # efeitos -6 dB
    k = int(seg * sr)
    if 0 <= k < n:
        mix[k:k + len(e)] += e[:n - k]
mix = mix / max(1.0, np.abs(mix).max() / 0.97)
sf.write(saida, mix, sr)
print("ok", saida, round(n / sr, 2))
