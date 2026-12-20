# Ferramentas de vídeo instaladas (refazer em sessão nova)

O contêiner da nuvem é apagado entre sessões. Para reinstalar:

```sh
# 1) Remotion + three.js (projeto já está no repositório)
cd shorts/video3d && npm install

# 2) Blender como módulo Python (cenários 3D renderizados)
pip install bpy

# 3) Skill "directing-stickman-videos" (doorlessai/stickman-video-director, licença MIT)
git clone --depth 1 --filter=blob:none --sparse https://github.com/doorlessai/stickman-video-director.git /tmp/svd
git -C /tmp/svd sparse-checkout set skills/directing-stickman-videos
mkdir -p ~/.claude/skills && cp -r /tmp/svd/skills/directing-stickman-videos ~/.claude/skills/
cd ~/.claude/skills/directing-stickman-videos && npm install && node scripts/autopilot.mjs doctor
```

Teste do 3D: `cd shorts/video3d && npx remotion render src/index.ts Demo out/demo.mp4`.
