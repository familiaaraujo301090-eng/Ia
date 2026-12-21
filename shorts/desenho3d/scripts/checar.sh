#!/bin/bash
# Uso: scripts/checar.sh <Comp720> <pasta_saida> <quadros,separados,por,virgula> <saida.jpg>
COMP=$1 CHROME=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell GL=swangle REMOTION_TMP=/tmp/claude-0/-home-user-Ia/23a93e96-3273-583d-8729-4230b9fd6fa2/scratchpad/rtmp_$1 timeout 2400 node scripts/bridge-stills.mjs $2/s_ $3 0.6 2>&1 | grep -iE "error|exception" | head -5
python3 - "$2" "$3" "$4" <<'PY'
import sys
from PIL import Image, ImageDraw
d, fr, out = sys.argv[1], [int(x) for x in sys.argv[2].split(',')], sys.argv[3]
cols = min(8, len(fr)); rows = -(-len(fr) // cols)
W = Image.new('RGB', (cols * 200, rows * 356), 'black')
for i, f in enumerate(fr):
    im = Image.open(f'{d}/s_{f}.jpg').resize((200, 356)); ImageDraw.Draw(im).text((4, 4), str(f), fill='yellow'); W.paste(im, ((i % cols) * 200, (i // cols) * 356))
W.save(out)
PY
