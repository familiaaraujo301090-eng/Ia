"""Trilha de suspense discreta (drone grave + ar da sala + notas graves espacadas). Nada de melodia alegre.
Uso: python3 ambiente.py <segundos> <saida.wav>"""
import sys

import numpy as np
import soundfile as sf

dur, saida = float(sys.argv[1]), sys.argv[2]
sr = 44100
t = np.arange(int(dur * sr)) / sr
rng = np.random.default_rng(3)
lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t)
drone = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.4 * t + 1) * 0.3 + np.sin(2 * np.pi * 110.3 * t) * 0.15) * lfo
ruido = rng.standard_normal(len(t))
for _ in range(3):  # passa-baixa simples -> "ar" da sala
    ruido = np.convolve(ruido, np.ones(40) / 40, "same")
ruido = ruido / (np.abs(ruido).max() + 1e-9) * 0.25
notas = np.zeros(len(t))
for k, f in enumerate([110, 130.8, 98, 123.5, 110, 87.3, 103.8, 110]):
    t0 = 1.5 + k * 4.2
    if t0 > dur:
        break
    i0 = int(t0 * sr)
    tt = t[: len(t) - i0]
    env = np.exp(-tt * 0.9)
    notas[i0:] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * env * 0.35
mix = drone + ruido + notas
fade = np.minimum(1, t / 1.5)
mix = mix * fade
mix = mix / (np.abs(mix).max() + 1e-9) * 0.8
sf.write(saida, mix, sr)
