"""Cria pastas, roteiro e video.json dos episodios e registra em prompts-serie.json. Uso: python3 gerar_serie.py"""
import json
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import importlib
episodios = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else "episodios")
sh = Path(__file__).resolve().parent.parent
reg = json.load(open(sh / "prompts-serie.json"))
for k, num, nome, clima, gancho, falas in episodios.EPS:
    d = sh / f"{"2026-12-20" if episodios.__name__ == "episodios2" else "2026-12-14"}-{k}-criasse"
    d.mkdir(exist_ok=True)
    (d / "roteiro.txt").write_text("\n".join(f for f, _, _ in falas) + "\n", encoding="utf-8")
    n = len(falas)
    cfg = {"titulo": "", "gancho": gancho, "gancho_dur": 2.6, "fade_in": 0, "barra": True, "whoosh": True,
           "max_palavras": 3, "max_letras": 16, "rotulo_so_na_cena": True, "idade_tam": 78,
           "narracao": "narracao.wav", "tempos": "tempos.json", "imagens": [], "cenas": list(range(1, n + 1)),
           "musica": "musica.wav", "volume_musica": 0.12,
           **({"estilo": "bloco"} if episodios.__name__ == "episodios2" else {}),
           "idades": {str(i + 1): r for i, (_, _, r) in enumerate(falas) if r}}
    (d / "video.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=1), encoding="utf-8")
    if hasattr(episodios, "roteiro_com_colchetes"):
        (d / "roteiro-cenas.txt").write_text(episodios.roteiro_com_colchetes((k, num, nome, clima, gancho, falas)) + "\n", encoding="utf-8")
    reg[k] = {"num": num, "nome": nome, "clima": clima, "prompts": []}
json.dump(reg, open(sh / "prompts-serie.json", "w"), ensure_ascii=False, indent=1)
print(" ".join(e[0] for e in episodios.EPS))
