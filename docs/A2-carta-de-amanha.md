# A carta de amanhã — Estilo A2 (Pop Moderno · 2B Cinematográfico), seguindo a skill directing-stickman-videos

## Fase A — Proposta de direção

1. **Título:** "The Letter From Tomorrow" / **"A carta de amanhã"**
2. **Mensagem e gancho:** uma carta escrita por você, com a data de amanhã, avisa "não saia de casa às sete". A virada é que alguém orou por você. O gancho do segundo zero é: "Você acabou de receber uma carta. Escrita por você."
3. **Formato:** 9:16, com **64 s**, a mesma duração da narração aprovada. Estilo **A2 · Style 2B Cinematic Story**: cenários coloridos de cinema e o boneco de palito Zeke (gorro vermelho, camiseta amarela).
4. **Voz:** já aprovada. É a narração externa **ElevenLabs "Lendário" (eleven_v4)**, em português do Brasil, com 64 s e direção de suspense. O arquivo é `shorts/2026-12-20-carta-historia/narracao.wav`.
   - Os vídeos gerados **não falam**: a voz entra na edição.
   - O narrador fica fora de cena, sem fala nos lábios dos personagens.
5. **Paleta e clima:** noite azul-escura com luz âmbar de abajur (mistério), manhã laranja-dourada no amanhecer (tensão) e luz quente da oração da mãe (alívio). Destaques: vermelho do gorro, amarelo da camiseta e âmbar da luz.
6. **Som:**
   - **Narração:** a master contínua.
   - **Trilha:** suspense contínua para o filme todo, sem emendas a cada corte.
   - **Efeitos:** papel, tique do relógio, celular vibrando, 3 batidas na porta, estrondo do caminhão.
   - **Legenda:** em português, 1 a 3 palavras por vez, branca com contorno.
   - **Arco:** mistério → tensão → choque → alívio e emoção → chamada para comentar → loop.
7. **Clipes:** 5 gerações de **15 s** no Google Flow, a duração estável que a skill verificou em 11/12. De cada uma aproveitamos de 11 a 15 s na edição.
   - **Referência:** `zeke-2b-style.jpg`, em Ingredients (não como quadro inicial).
   - **Configurações reais do Flow:** ainda não verificadas; os valores acima são o alvo.

### Roteiro de cenas (tempo final do filme)

| Tempo final | Fonte / aproveitado | Função | Cena | Movimento, câmera e emenda | Narração (PT-BR) | Som |
|---|---|---|---|---|---|---|
| 0,0–15,3 | C1 (15 s) / 0–15,3 | Gancho e mistério | Quarto à noite, abajur âmbar. Zeke abre um envelope na escrivaninha, lê, vira a carta, compara a letra com a própria caneta e coça o gorro. | Close no rosto → zoom na carta (linhas manuscritas sem texto legível) → plano médio. Termina com Zeke segurando a carta. | "Você acabou de receber uma carta… Não saia de casa às sete." | papel, trilha grave |
| 15,3–27,4 | C2 (15 s) / 0–12,1 | Descrença e virada | Zeke ri, amassa a carta e joga no lixo. Corte para o amanhecer: o relógio de parede (sem números) marca quase 7. O celular na mesa vibra com a tela acesa só com ícone. Uma silhueta de chapéu aparece na janela embaçada. | A bolinha de papel voa e cai no lixo (corte por movimento) → relógio → celular → silhueta. Termina com Zeke virando para a janela. | "Você ri… está na hora." | risada abafada, tique, vibração |
| 27,4–39,1 | C3 (15 s) / 0–11,7 | Tensão | Zeke na janela: um carro preto parado na rua ao amanhecer, faróis acesos, ninguém sai. Corte para a porta da sala: 3 batidas lentas fazem a porta tremer. Zeke se afasta da porta e balança a cabeça. | Câmera por cima do ombro de Zeke → close no carro → porta tremendo nas batidas → reação. Termina com Zeke de costas para a porta. | "Você olha pela janela… Você não abre." | 3 batidas, motor ao fundo |
| 39,1–50,6 | C4 (15 s) / 0–11,5 | Choque | Clarão, e a câmera treme. Na rua, um caminhão vermelho desgovernado passa e destrói um ponto de ônibus **vazio**: destroços de vidro e metal voam, sem ninguém ferido. Depois a poeira baixa e o carro preto sumiu. | Corte seco → rastreamento lateral do caminhão → poeira → plano vazio da rua. Termina na rua vazia. | "Às sete e um… O carro preto sumiu." | estrondo, vidro, silêncio |
| 50,6–64,0 | C5 (15 s) / 0–13,4 | Revelação, emoção e chamada | A carta aparece de novo, lisa, sobre a escrivaninha, em um brilho suave. Zeke lê, com os olhos marejados. Corte para a lembrança da mãe orando no quarto com luz quente. Volta para Zeke, que sorri e olha para a câmera segurando a carta (a mesma pose do início, para o loop). | Brilho da carta → mãe de mãos juntas → Zeke. Termina no plano médio igual ao início do C1. | "Mas a carta voltou… Porque amanhã cedo…" | trilha emotiva, respiração |

**Emendas:** C1→C2 pela carta na mão; C2→C3 por Zeke virando para a janela; C3→C4 pelo clarão do lado de fora; C4→C5 pela rua vazia, com corte para dentro de casa e a carta; C5→C1 pela mesma pose com a carta, que fecha o loop.

**Textos de pós-produção (não vão nos comandos):** "NÃO SAIA ÀS 7" sobre a carta (C1), "06:50" (C2), "07:01" (C4), "ALGUÉM PEDIU POR VOCÊ" (C5). Posição: terço superior.

## Fase B — Comandos prontos (inglês, um por clipe)

Em todos os clipes, anexe em **Ingredients** a imagem `postar/estilos-skill/zeke-2b-style.jpg`. A voz é externa, então nenhum comando pede fala.

### C1 (15 s, 9:16)
```text
2D stickman vector-animated video, 9:16 vertical, 15 seconds. The attached image locks only Zeke's exact tall slim 2D stick-figure proportions, bright red ribbed beanie, round white face, yellow t-shirt, slender black stick limbs and clean 2D drawing style; start directly in the new scene below and do not include the reference background or props.
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
Setting: a cozy bedroom at night with a wooden desk and a warm amber desk lamp, deep blue shadows, flat 2D cel-shaded vector scenery with clean black ink outlines and solid flat color blocks.
[0–3s] Close-up: the stick figure tears open a plain envelope at the desk, eyes widening. [3–6s] Camera pushes in on the letter: handwritten lines drawn as abstract squiggles, no readable text; a small signature squiggle glows faintly. [6–10s] The figure holds his own pen next to the letter, compares, tilts his head, scratches his beanie. [10–15s] Medium shot, he holds the letter up to the lamp, worried, the lamp light flickers once.
Cinematic camera moves only (push-in, slight orbit). No speech, no lip-sync, no visible words, letters or numbers.
Negative constraints: no photorealistic human skin or faces, no 3D humanoid CGI uncanny valley models, no chaotic line glitches, no speech bubbles, no dialogue text boxes.
```

### C2 (15 s, 9:16)
```text
2D stickman vector-animated video, 9:16 vertical, 15 seconds. The attached image locks only Zeke's exact tall slim 2D stick-figure proportions, bright red ribbed beanie, round white face, yellow t-shirt, slender black stick limbs and clean 2D drawing style; start directly in the new scene below and do not include the reference background or props.
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
Setting: the same cozy bedroom, flat 2D cel-shaded vector scenery with clean black ink outlines and solid flat color blocks.
[0–3s] The stick figure laughs, crumples the letter into a ball and tosses it; the paper ball arcs across the room into a trash can. [3–6s] Match cut: morning, golden-orange dawn light through the window; a round wall clock with no numbers, hands almost at seven, ticks. [6–10s] Close-up of a smartphone on the desk vibrating, screen glowing with only a phone icon. [10–15s] Behind the fogged window a dark silhouette wearing a hat stands still; the stick figure slowly turns toward the window.
No speech, no lip-sync, no visible words, letters or numbers.
Negative constraints: no photorealistic human skin or faces, no 3D humanoid CGI uncanny valley models, no chaotic line glitches, no speech bubbles, no dialogue text boxes.
```

### C3 (15 s, 9:16)
```text
2D stickman vector-animated video, 9:16 vertical, 15 seconds. The attached image locks only Zeke's exact tall slim 2D stick-figure proportions, bright red ribbed beanie, round white face, yellow t-shirt, slender black stick limbs and clean 2D drawing style; start directly in the new scene below and do not include the reference background or props.
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
Setting: a living room at dawn, window to a quiet city street, flat 2D cel-shaded vector scenery with clean black ink outlines and solid flat color blocks, orange sunrise and long blue shadows.
[0–4s] Over-the-shoulder shot: the stick figure peeks through the window; a black car is parked across the street, headlights on, nobody gets out. [4–7s] Slow push-in on the silent car. [7–11s] Cut to the wooden front door: it shakes three times with slow knocks, small dust puffs on each knock. [11–15s] The stick figure steps back from the door, shakes his head, and turns his back to it, holding his breath.
No speech, no lip-sync, no visible words, letters or numbers.
Negative constraints: no photorealistic human skin or faces, no 3D humanoid CGI uncanny valley models, no chaotic line glitches, no speech bubbles, no dialogue text boxes.
```

### C4 (15 s, 9:16)
```text
2D stickman vector-animated video, 9:16 vertical, 15 seconds. The attached image locks only Zeke's exact tall slim 2D stick-figure proportions, bright red ribbed beanie, round white face, yellow t-shirt, slender black stick limbs and clean 2D drawing style; start directly in the new scene below and do not include the reference background or props.
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
Setting: a city street at sunrise with an empty glass bus stop, flat 2D cel-shaded vector scenery with clean black ink outlines and solid flat color blocks.
[0–2s] A bright flash and a camera shake. [2–7s] Lateral tracking shot: a big red truck rolls out of control and crashes through the EMPTY bus stop; glass and metal pieces fly, nobody is there. [7–11s] Dust slowly settles over the broken bus stop. [11–15s] Wide shot of the quiet street: the black car that was parked across the street is gone; the stick figure watches from his doorway in shock.
No people hurt, no injuries. No speech, no lip-sync, no visible words, letters or numbers.
Negative constraints: no photorealistic human skin or faces, no 3D humanoid CGI uncanny valley models, no chaotic line glitches, no speech bubbles, no dialogue text boxes.
```

### C5 (15 s, 9:16)
```text
2D stickman vector-animated video, 9:16 vertical, 15 seconds. The attached image locks only Zeke's exact tall slim 2D stick-figure proportions, bright red ribbed beanie, round white face, yellow t-shirt, slender black stick limbs and clean 2D drawing style; start directly in the new scene below and do not include the reference background or props.
A minimalist 2D animated stick figure wearing a bright red beanie (smooth rounded knit, no pom-pom) and a yellow t-shirt, with simple black stick limbs and shorts. Simple black lines, vibrant colors, smooth 2D animation style.
Also: a minimalist 2D stick-figure mother with a soft lavender headscarf and a long blue dress, same clean 2D drawing style.
Setting: the cozy bedroom with the amber desk lamp, flat 2D cel-shaded vector scenery with clean black ink outlines and solid flat color blocks.
[0–3s] The smooth, uncrumpled letter reappears on the desk with a soft warm glow. [3–6s] The stick figure picks it up and reads, eyes glistening. [6–10s] Memory cut: in a warm candle-lit room the mother kneels with hands together, praying peacefully. [10–15s] Back to the stick figure in stable medium-wide framing, he smiles gently, holds the letter and looks at the camera, the same pose as the opening shot.
No speech, no lip-sync, no visible words, letters or numbers.
Negative constraints: no photorealistic human skin or faces, no 3D humanoid CGI uncanny valley models, no chaotic line glitches, no speech bubbles, no dialogue text boxes.
```

### Como montar
1. Coloque a narração master na linha do tempo e corte cada clipe no trecho da tabela.
2. Aplique a trilha contínua e os efeitos nos tempos indicados.
3. Faça as legendas a partir da fala real, em português.
4. Funda o último quadro com o primeiro, para o loop.
