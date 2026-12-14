"""Serie no estilo 'cartoon explicativo' (cortes rapidos, legenda de 2-3 palavras, fatos na tela).
Episodio 1: E se voce acordasse no Egito das pragas? Uso: python3 serie_egito.py"""
import json
from pathlib import Path
aqui = Path(__file__).parent
ESTILO = (" Flat 2D cartoon vector illustration, simple geometric shapes, characters with big round heads and tiny dot eyes, "
          "2D explainer animation style, full scene with detailed background, warm cinematic light, film grain")
TEO = "a cartoon boy with short curly black hair, brown skin and an orange hoodie"
F = [  # (fala, imagem, rotulo no topo ou None)
("E se você acordasse no Egito, no dia em que o rio virou *sangue*?", f"{TEO} standing shocked on the bank of a wide river with blood red water, ancient Egyptian temples behind", None),
("Você é o Téo. Dormiu no sofá e acordou na beira do Nilo, mais de *três mil* anos atrás.", f"{TEO} waking up confused lying on reeds by the Nile river, palm trees and pyramids far away, morning light", "3.000 ANOS ATRÁS"),
("A água está *vermelha*. E o cheiro é de peixe podre.", f"close-up of {TEO} holding his nose, dead fish floating in red river water", None),
("Os egípcios gritam que é maldição. Mas você lembra da aula de *ciências*.", "ancient Egyptian villagers in white linen screaming and pointing at the red river, one boy in an orange hoodie thinking with a finger raised", None),
("Existe uma *alga* que, quando se multiplica demais, deixa a água vermelha como sangue.", "microscope view of red filament algae cells multiplying in water, glowing red, scientific illustration in flat cartoon style", "ALGA VERMELHA"),
("Ela rouba o *oxigênio* da água. E os peixes morrem aos milhares.", "underwater view of a river turning red with many fish floating upward dead, tiny bubbles disappearing", "SEM OXIGÊNIO"),
("Só que tem um detalhe. Um homem chamado *Moisés* avisou o faraó antes. Na frente de todo mundo.", "an old bearded man with a wooden staff in a brown robe facing a pharaoh with a striped headdress on the riverbank, crowd watching", None),
("Ele bateu o cajado na água. E aconteceu *na hora*.", "dramatic low angle of a wooden staff striking river water, red color spreading out in a circle, splash", None),
("Sete dias depois, você ouve um barulho estranho vindo do rio.", f"{TEO} at night inside a mud brick house, ear turned to the window, moonlight, worried face", "7 DIAS DEPOIS"),
("*Sapos.* Milhares deles. Na cama, no forno, dentro das panelas.", f"{TEO} jumping on a bed in panic while hundreds of green frogs cover the floor, the oven and clay pots", None),
("Faz sentido. Com o rio podre, os sapos fugiram da água para a *terra*.", "hundreds of frogs leaping out of a red river onto dry land, arrows of motion, side view diagram style", None),
("E sapo morto em terra quente vira banquete de *insetos*. Piolhos. Moscas.", "a dark cloud of flies over a hot dusty Egyptian street, villagers covering their faces", None),
("Cada praga parece puxar a próxima. Como peças de *dominó*.", "a line of giant domino pieces falling on the sand, each piece painted with an icon: red water, frog, fly, cow", "EFEITO DOMINÓ"),
("Os cientistas chamam isso de efeito *cascata*. E você até fica aliviado.", f"{TEO} sitting on a stone step smiling relieved, wiping sweat from his forehead, flies in the background", None),
("Até que alguém te puxa pelo braço e aponta para o outro lado do rio.", f"an old Hebrew woman in a headscarf pulling {TEO} by the arm and pointing across the river", None),
("Em *Gósen*, onde moram os hebreus, não tem uma mosca. Nenhuma.", "split view of a land: left side dark with swarms of flies, right side a peaceful green village with clear sky and sheep, sharp border", "GÓSEN"),
("Mesma terra, mesmo rio, mesmo vento. E a praga parou na *fronteira*.", f"{TEO} standing exactly on a line on the ground, flies stopping in the air on one side like an invisible wall", None),
("Alga não escolhe endereço. Mosca não lê *mapa*.", f"{TEO} holding an old papyrus map with a puzzled face, a single fly sitting on his nose", None),
("E Moisés anunciou cada praga *antes* de acontecer.", "the old bearded man with the wooden staff raising his hand in front of the pharaoh's throne, golden palace hall", None),
("Aí você entende. A ciência explica o *como*. Mas não explica *quem* mandou.", f"{TEO} looking up at a sky with light breaking through dark clouds over Egypt, awe on his face", None),
("E a pior praga ainda nem chegou. A *décima*, nenhum cientista consegue explicar.", "a dark Egyptian city at midnight, a single red mark on a wooden door, eerie silence, full moon", "PRAGA 10"),
("Parte dois já já. Segue a Lamparina pra não perder.", f"{TEO} looking back at the viewer over his shoulder in a dark Egyptian alley, an oil lamp in his hand glowing", "PARTE 2 →"),
]
k, num, nome = "egito1", 164, "e-se-voce-acordasse-no-egito-parte-1"
d = aqui / f"2026-12-14-{k}-criasse"; d.mkdir(exist_ok=True)
n = len(F)
(d / "roteiro.txt").write_text("\n".join(f for f, _, _ in F) + "\n", encoding="utf-8")
cfg = {"titulo": "", "gancho": "E SE VOCÊ ACORDASSE|NO [EGITO DAS PRAGAS]?", "gancho_dur": 2.6, "fade_in": 0,
       "barra": True, "whoosh": True, "max_palavras": 3, "rotulo_so_na_cena": True, "idade_tam": 78, "max_letras": 16,
       "narracao": "narracao.wav", "tempos": "tempos.json",
       "imagens": [f"{i}.jpg" for i in range(1, n + 1)], "cenas": list(range(1, n + 1)),
       "focos": [0.4] * n, "musica": "musica.wav", "volume_musica": 0.12,
       "idades": {str(i + 1): r for i, (_, _, r) in enumerate(F) if r}}
(d / "video.json").write_text(json.dumps(cfg, ensure_ascii=False, indent=1), encoding="utf-8")
json.dump({k: {"num": num, "nome": nome, "clima": "pulso", "prompts": [p[0].upper() + p[1:] + "." + ESTILO + "." for _, p, _ in F]}},
          open(aqui / "prompts-serie.json", "w"), ensure_ascii=False, indent=1)
print(n)
