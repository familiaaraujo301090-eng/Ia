"""Checagem automatica da receita viral. Uso: python3 checar.py <pasta> ep:<chave>
Mede: mudancas visuais por 10 s (meta ~13), rosto grande (meta ~40% no 1o quadro), quedas de som entre
falas (meta: nenhuma de 10 dB ou mais) e o loop (ultimo quadro parecido com o primeiro)."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
pasta = Path(sys.argv[1])
video = pasta / "final.mp4"
w, h = 72, 128
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"fps=30,scale={w}:{h},format=gray",
                      "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
q = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
dur = len(q) / 30
dif = np.abs(np.diff(q, axis=0)).mean(axis=(1, 2))
picos, ultimo = 0, -99
for i in range(1, len(dif) - 1):
    if dif[i] > 3.0 and dif[i] >= dif[i - 1] and dif[i] >= dif[i + 1] and i - ultimo > 4:
        picos, ultimo = picos + 1, i
mud10 = picos / dur * 10
loop = float(np.abs(q[0] - q[-1]).mean())

aud = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(aud, np.int16).astype(np.float32) / 32768
jan, passo = 4800, 1600  # janelas de 300 ms a cada 100 ms: mede o "buraco" entre falas, nao entre silabas
db = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + jan] ** 2)) + 1e-6) for i in range(0, len(a) - jan, passo)])
quedas, i0 = 0, -99
for i in range(15, len(db) - 5):
    if np.median(db[i - 15:i]) - db[i] >= 10 and i - i0 > 5:
        quedas, i0 = quedas + 1, i

rosto_txt = ""
if len(sys.argv) > 2 and sys.argv[2].startswith("ep:"):
    import compor
    compor.ESTILO = json.loads((pasta / "video.json").read_text(encoding="utf-8")).get("estilo", "vetor")
    import episodios
    import episodios2
    ep = next(e for e in episodios.EPS + episodios2.EPS if e[0] == sys.argv[2][3:])
    tempos = json.loads((pasta / "tempos.json").read_text(encoding="utf-8"))
    ini = {}
    for t0, _, _, p in tempos:
        ini.setdefault(p, t0)
    specs = [s for _, s, _ in ep[5]]
    starts = [0.0] + [ini[p] - 0.05 for p in range(2, len(specs) + 1)]
    ends = starts[1:] + [dur]
    amostras = []
    for i, (s, a0, b0) in enumerate(zip(specs, starts, ends)):
        for t in np.arange(0.05, b0 - a0, 0.1):
            amostras.append(compor.razao_rosto(s, t, b0 - a0, i))
    amostras = np.array(amostras)
    primeiro = compor.razao_rosto(specs[0], 0.0, ends[0], 0)
    rosto_txt = (f"rosto no 1o quadro={primeiro * 100:.0f}% (meta ~40%) | tempo com rosto >=35% da altura="
                 f"{(amostras >= 0.35).mean() * 100:.0f}%")
ok = lambda b: "OK" if b else "AJUSTAR"  # noqa: E731
print(f"{pasta.name}: {dur:.0f}s | mudancas/10s={mud10:.1f} {ok(mud10 >= 11)} | quedas de som >=10dB={quedas} "
      f"{ok(quedas <= 2)} | loop dif={loop:.1f} {ok(loop < 25)} | {rosto_txt}")
