"""Gera as versoes por plataforma + titulo/descricao de cada video.
Uso: python3 versoes.py 113 114 ...   (numeros dos videos em ../postar)
Saidas: postar/instagram/NN-slug.mp4 (<=10MB), postar/tiktok/NN-slug.mp4 (30-40s, <=10MB), postar/NN-slug.txt"""
import json, re, subprocess, sys
from pathlib import Path
aqui = Path(__file__).parent
postar = aqui.parent / "postar"
LOTE4 = {113: "jo", 114: "setenta", 115: "alexandre3", 116: "sapo", 117: "sanders", 118: "ratos",
         119: "prego", 120: "pescador", 121: "viuva", 122: "marshmallow"}
ANIME = {"naruto", "tanjiro", "kakashi", "gojo", "goku", "itachi", "nanami", "zoro", "luffy", "levi", "vegeta"}
FE = {"moises", "judas", "jo", "viuva", "davi", "jose", "pedro", "prodigo", "jonas", "alexandre3", "davirei", "sansao", "lazaro", "madalena"}

def mapa():
    m = dict(LOTE4)
    for f in aqui.glob("prompts-*.json"):
        for k, v in json.load(open(f)).items():
            m[v["num"]] = k
    m.update({k: v for k, v in json.load(open(aqui / "mapa-videos.json")).items()} if (aqui / "mapa-videos.json").exists() else {})
    return {int(k): v for k, v in m.items()}

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))

def codificar(orig, dest, vel=1.0, mb=9.5):
    d = dur(orig) / vel
    kbps = int(mb * 8 * 1024 / d) - 128
    vf = f"setpts=PTS/{vel}" if vel != 1 else "null"
    af = f"atempo={vel}" if vel != 1 else "anull"
    dest.parent.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(orig), "-vf", vf, "-af", af,
                    "-c:v", "libx264", "-b:v", f"{kbps}k", "-maxrate", f"{kbps}k", "-bufsize", f"{kbps * 2}k",
                    "-preset", "medium", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(dest)], check=True)
    return d, dest.stat().st_size / 1e6

m = mapa()
SO_TEXTO = "--so-texto" in sys.argv
for n in [int(a) for a in sys.argv[1:] if a.isdigit()]:
    orig = next(postar.glob(f"{n}-*.mp4"))
    k = m.get(n)
    pasta = sorted(aqui.glob(f"*-{k}-criasse"))[-1] if k else None
    falas = (pasta / "roteiro.txt").read_text(encoding="utf-8").split("\n") if pasta else [""]
    cfg = json.load(open(pasta / "video.json")) if pasta else {}
    primeira = re.split(r"(?<=[.?!])\s", falas[0].replace("*", ""))[0]
    gancho = re.sub(r"[\[\]]", "", cfg.get("gancho", "")).replace("|", " ").strip()
    tags = "#fe #biblia #jesus #reflexao" if k in FE else "#reflexao #historia #motivacao #lamparina"
    resto = falas[0].replace("*", "")[len(primeira):].strip() or (falas[1].replace("*", "") if len(falas) > 1 else "")
    if "criasse" in orig.stem and k:
        tags = f"#{k} " + ("#anime #reflexao #fe" if k in ANIME else "#reflexao #fe #lamparina")
    desc = f"{resto} 🕯️\n\n{tags}"
    (postar / f"{orig.stem}.txt").write_text(f"TITULO: {primeira}\n\nDESCRICAO:\n{desc}\n", encoding="utf-8")
    if SO_TEXTO:
        continue
    d0 = dur(orig)
    di, mi = codificar(orig, postar / "instagram" / orig.name)
    vel = round(min(1.25, max(1.08, d0 / 38)), 3)
    dt, mt = codificar(orig, postar / "tiktok" / orig.name, vel)
    print(f"{n} {k} yt={d0:.0f}s ig={mi:.1f}MB tiktok={dt:.0f}s/{mt:.1f}MB")
