# Prompts de imagem e vídeo — Theus Barbearia (sem pessoas)

**Regra:** nenhuma pessoa aparece. Sem rosto, sem corpo e sem mãos.
Só a barbearia, as cadeiras, as ferramentas, a luz e a fumaça.

**Estilo:** o da arte do preçário e da foto da loja. Tudo em **preto e branco**, com **prata cromado**,
LED branco em grade quadrada no teto, spots de trilho e fumaça no chão.
A única cor é o **dourado da máquina**.

**Dica importante:** anexe a foto real da loja como referência de imagem ("image prompt" ou "style reference"
no Midjourney, ou anexe no ChatGPT ou no Gemini). Assim as imagens geradas ficam parecidas com a barbearia de verdade.

Salve cada arquivo com o **nome exato** e coloque em `img/` (imagens) ou `video/` (vídeos).

**Estilo base**, para colar no final de qualquer prompt de imagem:

```
no people, no person, no hands, empty scene, black and white luxury barbershop photography, high contrast monochrome, the only color is the gold of the hair clipper, polished chrome and silver reflections, white LED square grid ceiling light, black track spotlights, soft smoke haze near the floor, deep blacks, glossy surfaces, cinematic, ultra sharp, no text, no watermark
```

---

## Imagens

### 1. `hero.jpg` — capa no computador (horizontal 16:9, mínimo 2400px)

```
Wide cinematic shot of an empty dark luxury barbershop at night, a black leather reclining barber chair with a polished chrome base in the center, a gold hair clipper resting on the armrest catching the light, white LED square grid light glowing on the ceiling, black track spotlights, glossy floor reflecting the lights, soft smoke drifting on the floor, empty dark space on the left for text, no people, black and white photography with only the gold clipper in color --ar 16:9
```

### 2. `hero-mobile.jpg` — capa no celular (vertical 9:16)

Pode ser a sua foto real da loja, com as paredes e o piso escurecidos. Se quiser gerar:

```
Vertical shot of an empty dark barbershop, black leather barber chair with a chrome base in the foreground, a black leather sofa on the right with a gold hair clipper lying on the seat, white LED square grid light on the ceiling, black track spotlights, a dark glass door in the back, glossy floor, soft smoke, no people, black and white photography with only the gold clipper in color --ar 9:16
```

### 3. `maquina.jpg` — a máquina dourada (vertical 4:5)

```
Product shot of a gold hair clipper standing upright on glossy black marble, sharp reflections, white LED square light reflected on the metal, soft smoke around it, black background, luxury product photography, no people --ar 4:5
```

### 4. `navalha.jpg` — a navalha (vertical 4:5)

```
Close-up of an open polished chrome straight razor lying on a folded black towel, a sharp light streak along the blade, small sparkles on the metal, black background, black and white luxury product photography, no people --ar 4:5
```

### 5. `ferramentas.jpg` — kit de ferramentas (horizontal 16:9)

```
Top-down flat lay on black marble: gold hair clipper, silver trimmer, chrome straight razor, black comb, round brush and a small bottle of beard oil arranged in a clean line, white LED square light reflection, soft smoke at the edges, luxury product photography, black and silver with only the gold clipper in color, no people --ar 16:9
```

### 6. `cadeira.jpg` — a cadeira (vertical 3:4)

```
Dramatic low angle of an empty black leather reclining barber chair with a polished chrome round base, a single white spotlight from above, smoke around the base, black background, glossy leather highlights, black and white luxury photography, no people --ar 3:4
```

### 7. `barboterapia.jpg` — toalha quente (vertical 4:5)

```
A rolled hot white towel resting on a black tray with steam rising, next to a chrome straight razor and a glass bottle of beard oil, dark background, soft side light, black and white luxury photography, no people --ar 4:5
```

### 8. `produtos.jpg` — prateleira de produtos (vertical 4:5)

```
Close-up of a black shelf with pomade jars, beard oil bottles and hair spray cans neatly arranged, labels blurred, backlit with white LED light, chrome reflections, dark luxury barbershop, black and white photography, no people --ar 4:5
```

### 9. `loja.jpg` — interior completo (horizontal 16:9)

```
Interior of an empty modern barbershop at night, black leather barber chairs with chrome bases, a black leather sofa, a black metal clothes rack with black t-shirts, white LED square grid light on the ceiling, black track spotlights, glossy tiled floor reflecting the lights, soft smoke on the floor, no people, black and white photography, wide angle, cinematic --ar 16:9
```

### 10. `fundo-servicos.jpg` — fundo da tabela de preços (vertical 9:16)

```
Abstract dark background of brushed black metal with diagonal polished chrome bars and silver light streaks in the corners, sparkling glints, soft white smoke at the bottom, lots of empty dark space in the center, luxury style, black and silver only, no people --ar 9:16
```

### 11. `og.jpg` — prévia do link no WhatsApp (1200x630)

```
Gold hair clipper and chrome straight razor lying on glossy black marble, white LED square light reflection on the surface, soft smoke, black and silver luxury product photography, empty dark space on the right, no people --ar 1200:630
```

### 12. `logo-3d.png` — logo cromada (quadrado 1:1)

Gere no Ideogram ou no ChatGPT, que escrevem texto melhor:

```
Luxury 3D chrome logo on a pure black background: a polished silver mustache icon on top, below it the word "THÊUS" in a bold classic serif font with mirror-chrome metallic texture and sharp light glints, under it the word "BARBEARIA" in thin spaced silver letters between two small stars, premium barbershop emblem
```

---

## Vídeos

Gere primeiro a imagem e depois anime com **"image to video"**. Faça clipes de 5 a 8 segundos, **sem áudio**.
Coloque no prompt do vídeo também: `no people appear`.

### V1. `hero.mp4` — fundo da capa (16:9, em loop)

Anime o `hero.jpg`:

```
Slow cinematic dolly-in toward an empty black leather barber chair in a dark barbershop, the gold clipper on the armrest glinting, smoke drifting slowly across the floor, the LED ceiling light softly glowing, subtle reflections moving on the floor, no people appear, seamless loop
```

### V2. `maquina.mp4` — máquina girando (9:16)

Anime o `maquina.jpg`:

```
A gold hair clipper slowly rotating on a black marble surface, a bright light sweep passing along the metal, smoke swirling around, luxury product commercial, no people appear
```

### V3. `navalha.mp4` — brilho na navalha (9:16)

Anime o `navalha.jpg`:

```
A sharp white light sweep glides along a chrome straight razor blade, small sparkles flash on the edge, smoke drifting in the background, slow and elegant, no people appear
```

### V4. `barboterapia.mp4` — vapor da toalha (4:5)

Anime o `barboterapia.jpg`:

```
Steam rising slowly from a hot white towel on a black tray, soft light flickering, calm premium mood, no people appear
```

### V5. `loja.mp4` — tour pela loja vazia (16:9)

Anime o `loja.jpg` ou grave com o celular na loja vazia:

```
Smooth gimbal walk-through of an empty barbershop at night, passing black leather chairs and the sofa, LED ceiling lights reflecting on the floor, smoke on the ground, black and white cinematic, no people appear
```

### V6. `cadeira.mp4` — cadeira girando (3:4)

Anime o `cadeira.jpg`:

```
An empty black leather barber chair slowly spinning on its chrome base under a single spotlight, smoke rolling around the base, dramatic and cinematic, no people appear
```

### V7. `logo.mp4` — vinheta da logo (1:1)

Anime o `logo-3d.png`:

```
A bright light sweep glides across a polished chrome logo on a black background, sparkling glints on the metal edges, soft smoke rising from the bottom, slow and elegant luxury brand intro
```

**Antes de colocar no site:** exporte em MP4 (H.264), deixe cada vídeo com menos de 6 MB
(dá para comprimir no HandBrake ou no CapCut) e guarde um frame de cada vídeo em `.jpg`,
que vira a imagem mostrada enquanto o vídeo carrega.

**Se a IA colocar uma pessoa mesmo assim:** no Midjourney, adicione `--no people, person, man, hands, face`.
Nas outras ferramentas, coloque no campo "negative prompt": `people, person, man, woman, hands, face, body`.

---

## Paleta e fontes (para usar no Canva e no site)

| Uso | Cor |
|---|---|
| Preto base | `#050505` |
| Grafite | `#1A1A1A` |
| Prata escuro | `#8C8C8C` |
| Prata claro | `#D9D9D9` |
| Branco do brilho | `#FFFFFF` |
| Dourado (só a máquina) | `#C9A24A` |

Fontes parecidas com as da arte:
- **Cinzel** ou **Playfair Display** para "THÊUS"
- **Barlow Condensed** em itálico para os serviços
- **Permanent Marker** ou **Rock Salt** para o "Agende já"
