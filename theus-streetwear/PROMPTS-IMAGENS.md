# Theus Barbearia — imagens e vídeos

**Regras:** nenhuma pessoa aparece, e fotos de categoria ficam de fora, porque o Theus sobe essas pelo painel de admin.
**Estilo:** preto e branco, prata cromado, LED em grade e fumaça. A única cor é o dourado da máquina.

---

## ✅ Imagens prontas (salvas em `img/`)

| Arquivo | Onde vai no site |
|---|---|
| `hero.webp` | Capa no computador |
| `hero-mobile.webp` | Capa no celular |
| `maquina.webp` | Seção sobre a barbearia |
| `navalha.webp` | Seção sobre a barbearia |
| `ferramentas.webp` | Faixa de destaque |
| `cadeira.webp` | Fundo do bloco "Agende já" |
| `toalha.webp` | Destaque de cuidado e barboterapia |
| `loja-real.webp` | Seção "Onde estamos" |
| `og.webp` | Prévia do link no WhatsApp e no Google |
| `precario.webp` | Só para Instagram e Stories (no site, os preços serão texto editável pelo admin) |
| `logo-fundo-branco.webp` | Precisa de uma versão em fundo preto ou transparente (veja abaixo) |

**Falta só:**
1. **Logo em fundo preto ou transparente.** A atual tem fundo branco e não encaixa no site escuro. Peça de novo na mesma ferramenta:
   ```
   Same logo, same design, on a pure black background
   ```
   Se der, exporte em PNG transparente.
2. **Arquivos originais** de todas as imagens. As que chegaram pelo chat vieram comprimidas para 2000px.

---

## 🎬 Vídeos — prompts curtos

**Pode, sim, usar prompt curto, sem contexto e sem os estilos.** No "image to video" a imagem já define o estilo,
as cores e o cenário. O prompt só precisa dizer **o que se mexe e como a câmera anda**. Prompt longo de estilo
até atrapalha: a IA tenta "redesenhar" a cena e muda a imagem.

**Como fazer:**
- Duração de 5 segundos, **sem áudio**.
- No campo "negative prompt" (se houver), escreva: `people, hands, text, distortion, morphing`.
- Movimento **lento e pequeno** sempre fica mais bonito e mais realista.

| Vídeo | Imagem de base | Prompt |
|---|---|---|
| `hero.mp4` | `hero.webp` | `Slow camera push-in, smoke drifting on the floor, lights softly glowing. Seamless loop.` |
| `hero-mobile.mp4` | `hero-mobile.webp` | `Slow forward camera movement, smoke drifting on the floor. Seamless loop.` |
| `maquina.mp4` | `maquina.webp` | `Slow orbit around the clipper, light sweep across the gold, smoke swirling.` |
| `navalha.mp4` | `navalha.webp` | `Light glint slides along the razor blade, camera still.` |
| `ferramentas.mp4` | `ferramentas.webp` | `Slow camera slide left to right, smoke drifting over the marble.` |
| `cadeira.mp4` | `cadeira.webp` | `Chair slowly rotates, smoke rolling around the base, spotlight flickers softly.` |
| `toalha.mp4` | `toalha.webp` | `Steam rising slowly from the towel, camera still.` |
| `logo.mp4` | logo em fundo preto | `Light sweep across the chrome letters, sparkles on the edges. Letters stay still.` |

**Não anime estas:**
- `precario.webp`: a IA de vídeo deforma letras e números.
- `og.webp`: é só a prévia do link, não precisa de movimento.

**No logo**, use só o brilho passando. Se a câmera ou as letras se mexerem, o texto costuma derreter.

**Antes de colocar no site:** exporte em MP4 (H.264) e deixe cada vídeo com menos de 6 MB
(dá para comprimir no HandBrake ou no CapCut).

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
