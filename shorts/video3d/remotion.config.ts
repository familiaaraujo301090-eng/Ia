import {Config} from '@remotion/cli/config';

// Usa o Chrome headless que ja vem instalado na maquina (sem baixar outro).
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
// Sem placa de video: WebGL por software, necessario para o three.js renderizar.
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(2);
Config.setCodec('h264');
