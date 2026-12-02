# Prompts de imagem e vídeo — Theus Barbearia (sem pessoas)

**Regra:** nenhuma pessoa aparece. Sem rosto, sem corpo e sem mãos.

**Fotos de categoria ficam de fora.** As fotos de cada serviço (degradê, navalhado, freestyle, barba,
barboterapia, luzes, hidratação, pigmentação etc.) **o próprio Theus vai subir pelo painel de admin** do site.
Aqui só entram as imagens fixas da marca.

**Estilo:** tudo em **preto e branco**, com **prata cromado**, LED branco em grade quadrada,
spots de trilho e fumaça no chão. A única cor é o **dourado da máquina**.

---

## ✅ Já prontas (salvas em `img/`)

| Arquivo | O que é | Onde vai no site |
|---|---|---|
| `hero.webp` | Cadeira com a máquina dourada (16:9) | Capa no computador |
| `hero-mobile.webp` | Loja com sofá e máquina (9:16) | Capa no celular |
| `maquina.webp` | Máquina dourada no mármore (4:5) | Seção sobre a barbearia |
| `navalha.webp` | Navalha na toalha preta (4:5) | Seção sobre a barbearia |
| `ferramentas.webp` | Kit de ferramentas no mármore (16:9) | Faixa entre seções ou fundo do agendamento |
| `loja-real.webp` | Foto real da loja (9:16) | Seção "Onde estamos" |

As cópias recebidas pelo chat foram comprimidas para 2000px. Antes de publicar, mande os **arquivos originais**
em resolução máxima para o site ficar nítido em telas grandes.

---

## ⏳ Faltam (só 4 imagens)

**Estilo base**, para colar no final de cada prompt:

```
no people, no person, no hands, empty scene, black and white luxury barbershop photography, high contrast monochrome, the only color is the gold of the hair clipper, polished chrome and silver reflections, white LED square grid light, soft smoke haze near the floor, deep blacks, glossy surfaces, cinematic, ultra sharp, no text, no watermark
```

### 1. `fundo-servicos.jpg` — fundo da tabela de preços (vertical 9:16)

```
Abstract dark background of brushed black metal with diagonal polished chrome bars and silver light streaks in the corners, sparkling glints, soft white smoke at the bottom, lots of empty dark space in the center, luxury style, black and silver only, no people --ar 9:16
```

Gere também uma versão horizontal (`fundo-servicos-wide.jpg`, `--ar 16:9`) para o computador.

### 2. `og.jpg` — prévia do link no WhatsApp e no Google (1200x630)

```
Gold hair clipper and chrome straight razor lying side by side on glossy black marble, white LED square grid light reflection on the surface, soft smoke, black and silver luxury product photography, empty dark space on the right for a logo, no people --ar 1200:630
```

### 3. `logo-3d.png` — logo cromada (quadrado 1:1)

Gere no Ideogram ou no ChatGPT, que escrevem texto melhor:

```
Luxury 3D chrome logo on a pure black background: a polished silver mustache icon on top, below it the word "THÊUS" in a bold classic serif font with mirror-chrome metallic texture and sharp light glints, under it the word "BARBEARIA" in thin spaced silver letters between two small stars, premium barbershop emblem
```

### 4. `cadeira.jpg` — cadeira em destaque (vertical 3:4) — opcional

```
Dramatic low angle of an empty black leather reclining barber chair with a polished chrome round base, a single white spotlight from above, smoke around the base, black background, glossy leather highlights, black and white luxury photography, no people --ar 3:4
```

---

## 🎬 Vídeos (sem categoria)

Anime as imagens prontas com **"image to video"** (Kling, Runway, Veo, Sora, Hailuo ou Luma).
Clipes de 5 a 8 segundos, **sem áudio**. Coloque no prompt também: `no people appear`.

### V1. `hero.mp4` — fundo da capa no computador (16:9, em loop)

Anime o `hero.webp`:

```
Slow cinematic dolly-in toward an empty black leather barber chair in a dark barbershop, the gold clipper on the armrest glinting, smoke drifting slowly across the floor, the LED ceiling grid softly glowing, subtle reflections moving on the wet floor, no people appear, seamless loop
```

### V2. `hero-mobile.mp4` — fundo da capa no celular (9:16, em loop)

Anime o `hero-mobile.webp`:

```
Slow forward push through an empty dark barbershop toward the glass door, smoke rolling softly on the floor, the gold clipper on the sofa catching a light glint, LED ceiling grid glowing, reflections moving on the glossy floor, no people appear, seamless loop
```

### V3. `maquina.mp4` — máquina dourada (4:5)

Anime o `maquina.webp`:

```
Slow orbit around a gold hair clipper standing on black marble, a bright light sweep passing along the gold metal, smoke swirling around the base, LED grid reflection shimmering on the marble, luxury product commercial, no people appear
```

### V4. `navalha.mp4` — brilho na navalha (4:5)

Anime o `navalha.webp`:

```
A sharp white light sweep glides along a chrome straight razor blade resting on a black towel, small sparkles flash on the edge, slow and elegant, no people appear
```

### V5. `ferramentas.mp4` — kit de ferramentas (16:9)

Anime o `ferramentas.webp`:

```
Slow top-down camera slide across barber tools on black marble, smoke drifting over the surface, a light glint travelling from the razor to the gold clipper, LED grid lights gently pulsing, no people appear
```

### V6. `logo.mp4` — vinheta da logo (1:1)

Anime o `logo-3d.png` quando ele estiver pronto:

```
A bright light sweep glides across a polished chrome logo on a black background, sparkling glints on the metal edges, soft smoke rising from the bottom, slow and elegant luxury brand intro
```

**Antes de colocar no site:** exporte em MP4 (H.264), deixe cada vídeo com menos de 6 MB
(dá para comprimir no HandBrake ou no CapCut). A imagem `.webp` de cada um já serve como capa enquanto o vídeo carrega.

**Se a IA colocar uma pessoa mesmo assim:** no Midjourney, adicione `--no people, person, man, hands, face`.
Nas outras ferramentas, escreva `people, person, man, woman, hands, face, body` no campo "negative prompt".

---

## Paleta e fontes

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
