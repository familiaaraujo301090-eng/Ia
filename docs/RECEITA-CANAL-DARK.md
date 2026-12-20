# Receita do canal dark (aplicada à Lamparina)

Resumo do vídeo que o usuário mandou em 20/12 e de como cada ponto virou regra no nosso pipeline
(`shorts/animacao/`).

## 1. Formato e roteiro
- **Título = primeira frase**, sempre uma pergunta "E se você…?".
- **Escalada dia a dia**: "Dia um… Dia cinco", cada dia mais absurdo. Use 5 dias, não 3.
- **Virada final**: a lição de fé ligada a um personagem bíblico.
- **Nunca pedir inscrição no meio do vídeo.** No vídeo de referência, isso derrubou a retenção de 72% para 30%.
- **Final**: pedir um comentário de **uma palavra** ("Comenta AMÉM", "Comenta FORÇA").
- **Copiar a estrutura, nunca o vídeo**: histórias, piadas e personagens são nossos (o Téo, com histórias bíblicas).
- Duração-alvo: 45 a 55 s.

## 1b. Regras de roteiro do usuário (20/12) — obrigatórias
1. **Segundo zero = afirmação absurda ou quebra de expectativa**, sem nenhuma saudação
   (ex.: "Você acabou de arrancar a porta de casa com um dedo."). O "E SE…?" fica escrito na tela.
2. **Frases curtas**, cada ideia ligada à anterior por **"mas"**, **"porém"** ou **"por isso"**.
3. **Cenas de no máximo 3 segundos.** Cada cena traz o visual entre colchetes:
   `[close no Téo assustado, porta arrancada atrás] Você acabou de arrancar a porta…`
   (campo `v` em `episodios2.py`; o arquivo `roteiro-cenas.txt` de cada pasta sai nesse formato).
4. **Loop**: a última frase emenda direto na primeira ("Agora imagina que hoje de manhã…" →
   "Você acabou de arrancar a porta…"), e o último quadro funde no primeiro.

## 2. Animação (por código, sem gerar imagem)
- **Estilo aprovado (20/12)**: bonecos de blocos com contorno grosso, olhos enormes, cores chapadas
  (`estilo_bloco.py`) sobre **fundo realista pintado** com luz, névoa e desfoque (`cenarios_real.py`).
  Closes de reação com fundo colorido de raios. Ative com `"estilo": "bloco"` no video.json.
- Personagens em peças articuladas, cenários vetoriais, 60 quadros por segundo (`renderizar.py`, `FPS=60`).
- **Rosto grande**: closes automáticos no personagem principal de cada cena (`compor.subplano`). O rosto ocupa cerca de 40% da altura já no primeiro quadro (`abre_close=True` na cena 1).
- **Ritmo**: um subplano a cada 0,78 s, alternando close, plano aberto, plano médio e close mais fechado, com "soco" de zoom a cada troca. A meta é 13 ou mais mudanças a cada 10 s.
- **Loop**: os últimos 0,35 s fundem no primeiro quadro, para o Short recomeçar sem corte.

## 3. Áudio
- Voz do narrador (hoje pt-BR-AntonioNeural; a receita usa a voz clonada do criador na ElevenLabs).
- **Sem buracos de 10 a 16 dB entre as falas**: a trilha sobe automaticamente quando a voz para.
- "Whoosh" em cada troca de cena e um "swish" leve em cada subplano.

## 4. Checagem antes de postar
`python3 shorts/animacao/checar.py <pasta> ep:<chave>` mede:
- mudanças visuais por 10 s (meta ≥ 11);
- quedas de som de 10 dB ou mais (meta ≤ 2);
- loop (diferença entre o primeiro e o último quadro, meta < 25);
- tamanho do rosto no 1º quadro (meta ~40%).

## 5. Depois de postar (48 h)
No YouTube Studio:
1. **Ache o degrau** da curva de retenção: o segundo exato em que ela despenca. Mexa nesse trecho do roteiro.
2. Retenção inicial: meta acima de 80%.
3. Duração média: perto de 100% ou mais, contando os loops.
4. Ações: curtidas, comentários com a palavra pedida e inscrições espontâneas.
5. Compare com os vídeos de referência nos mesmos critérios (ritmo, rosto, 1º quadro, som entre falas) antes de culpar o algoritmo.

## 6. Reaproveitar
O mesmo arquivo vai também para os Reels do Instagram e para o TikTok (versões em `postar/instagram` e `postar/tiktok`).
Sempre marcar como conteúdo de IA/sintético.

## 7. Buscar novos formatos
Procure Shorts com muitas vezes mais visualizações que o tamanho do canal que os postou. Exemplo: 3,6 milhões de views num canal de 232 mil inscritos. Isso indica que o formato puxa público além dos inscritos.
