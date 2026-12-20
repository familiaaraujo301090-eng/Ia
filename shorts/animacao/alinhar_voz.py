"""Encurta pausas longas de uma narracao (ElevenLabs) e gera tempos.json alinhado ao roteiro.
Uso: python3 alinhar_voz.py <pasta> [pausa_max=0.38]
Le pasta/voz_orig.wav e pasta/roteiro.txt (uma cena por linha); grava narracao.wav e tempos.json."""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

pasta = Path(sys.argv[1])
PMAX = float(sys.argv[2]) if len(sys.argv) > 2 else 0.38
a, sr = sf.read(pasta / "voz_orig.wav")
a = a.mean(axis=1) if a.ndim > 1 else a
jan = int(0.02 * sr)
e = np.array([np.sqrt(np.mean(a[i:i + jan] ** 2)) for i in range(0, len(a) - jan, jan)])
lim = max(np.percentile(e, 30) * 0.6, 0.005)
sil = e < lim
pausas, i = [], 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]:
            j += 1
        if (j - i) * 0.02 >= 0.2:
            pausas.append((i * jan, j * jan))
        i = j
    else:
        i += 1
# remove silencio inicial e final; encurta as pausas internas
ini = pausas[0][1] if pausas and pausas[0][0] == 0 else 0
fim = pausas[-1][0] if pausas and pausas[-1][1] >= len(sil) * jan - jan else len(a)
internas = [(x, y) for x, y in pausas if x > ini and y < fim]
partes, cur, falas_seg = [], ini, []
t = 0.0
for x, y in internas:
    trecho = a[cur:x]
    falas_seg.append((t, t + len(trecho) / sr))
    partes.append(trecho)
    t += len(trecho) / sr
    p = min(y - x, int(PMAX * sr))
    partes.append(np.zeros(p))
    t += p / sr
    cur = y
trecho = a[cur:fim]
falas_seg.append((t, t + len(trecho) / sr))
partes.append(trecho)
out = np.concatenate(partes)
out = out / (np.abs(out).max() + 1e-9) * 0.95
sf.write(pasta / "narracao.wav", out, sr)
# alinha: cada frase do roteiro = um trecho de fala entre pausas
linhas = [l.strip() for l in (pasta / "roteiro.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
frases = []
for n, l in enumerate(linhas, 1):
    for f in re.split(r"(?<=[.!?:])\s+|(?<=\.\.\.)\s*", l):
        if f.strip():
            frases.append((f.strip(), n))
print(f"{len(falas_seg)} trechos de fala para {len(frases)} frases; duracao {len(out) / sr:.1f}s")
# programacao dinamica: agrupa trechos de fala consecutivos em frases, casando duracao com tamanho do texto
segs0 = list(falas_seg)
n, m = len(segs0), len(frases)
if n < m:  # mais frases que trechos: divide os trechos mais longos
    while len(segs0) < m:
        k = max(range(len(segs0)), key=lambda i: segs0[i][1] - segs0[i][0])
        md = (segs0[k][0] + segs0[k][1]) / 2
        segs0[k:k + 1] = [(segs0[k][0], md), (md, segs0[k][1])]
    n = len(segs0)
fala_total = sum(b - a for a, b in segs0)
chars = [len(re.sub(r"[^\w]", "", f)) + 2 for f, _ in frases]
taxa = fala_total / sum(chars)
INF = 1e18
custo = [[INF] * (m + 1) for _ in range(n + 1)]
volta = [[0] * (m + 1) for _ in range(n + 1)]
custo[0][0] = 0
for j in range(1, m + 1):
    for i in range(j, n - (m - j) + 1):
        for k in range(j - 1, i):
            if custo[k][j - 1] >= INF:
                continue
            dur = sum(b - a for a, b in segs0[k:i])
            c = custo[k][j - 1] + (dur - chars[j - 1] * taxa) ** 2
            if c < custo[i][j]:
                custo[i][j], volta[i][j] = c, k
segs, i = [], n
for j in range(m, 0, -1):
    k = volta[i][j]
    segs.append((segs0[k][0], segs0[i - 1][1]))
    i = k
segs.reverse()
tempos = [[round(s[0], 3), round(s[1], 3), f, n] for s, (f, n) in zip(segs, frases)]
(pasta / "tempos.json").write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in tempos) + "\n]\n", encoding="utf-8")
ini_l = {}
fim_l = {}
for a0, b0, _, n in tempos:
    ini_l.setdefault(n, a0)
    fim_l[n] = b0
longas = {n: round(fim_l[n] - ini_l[n], 1) for n in ini_l if fim_l[n] - ini_l[n] > 3.0}
print("cenas acima de 3 s:", longas)
