"""Gera o array LEGENDAS (TS) a partir do tempos.json: pedaços de 1-3 palavras, no máximo 18 letras, divididos de forma equilibrada.
Uso: python3 legendas_ts.py <pasta>"""
import json, sys
rows = json.load(open(sys.argv[1] + "/tempos.json"))
out = []
for a, b, txt, _ in rows:
    w = txt.split()
    n = max(1, -(-len(txt) // 18), -(-len(w) // 3))
    while True:  # divide em n grupos de tamanho parecido
        alvo = len(w) / n; grupos = []; i = 0
        for k in range(n):
            j = round((k + 1) * alvo); grupos.append(w[i:j]); i = j
        if all(len(" ".join(g)) <= 20 and len(g) <= 3 for g in grupos) or n >= len(w): break
        n += 1
    tot = sum(len(" ".join(g)) for g in grupos); t = a
    for g in grupos:
        s = " ".join(g); out.append((round(t, 2), s)); t += (b - a) * len(s) / tot
print(", ".join(f'[{t}, {json.dumps(s, ensure_ascii=False)}]' for t, s in out))
