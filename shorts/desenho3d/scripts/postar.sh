#!/bin/bash
# Uso: scripts/postar.sh <Comp> <nome_postagem> "<titulo>" "<descricao>" "<hashtags>"
set -e
cd "$(dirname "$0")/../../../postar"
SRC=../shorts/desenho3d/out/$1/final.mp4
cp $SRC $2.mp4
ffmpeg -y -v error -i $2.mp4 -c:v libx264 -b:v 1200k -maxrate 1500k -bufsize 3000k -preset slow -c:a aac -b:a 96k $2-ig-tiktok.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $2.mp4)
mkdir -p $2-fotos
python3 - $2 $D <<'PY'
import subprocess, sys
from PIL import Image
n, d = sys.argv[1], float(sys.argv[2])
ts = [round(1.0 + i * 2.6, 2) for i in range(int((d - 1.5) / 2.6) + 1)]
fs = []
for i, t in enumerate(ts):
    f = f"{n}-fotos/cena{i+1:02d}.jpg"; fs.append(f)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", f"{n}.mp4", "-frames:v", "1", "-q:v", "3", f], check=True)
cols = 6; rows = -(-len(fs) // cols)
W = Image.new("RGB", (cols * 200, rows * 356), "black")
for i, f in enumerate(fs): W.paste(Image.open(f).resize((200, 356)), ((i % cols) * 200, (i // cols) * 356))
W.save(f"{n}-fotos/todas.jpg", quality=90)
PY
cat > $2.txt <<TXT
TITULO: $3

DESCRICAO:
$4

$5

Voz: ElevenLabs

AO POSTAR: marcar "conteúdo alterado ou sintético" / "feito com IA".
Arquivos: $2.mp4 (YouTube, 1080x1920, ${D%.*} s)
          $2-ig-tiktok.mp4 (Instagram/TikTok, menor que 10 MB)
TXT
ls -la $2*.mp4
