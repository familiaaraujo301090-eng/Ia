import {Config} from '@remotion/cli/config';
// Chrome headless ja instalado na maquina; WebGL por software (sem placa de video).
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
Config.setChromiumOpenGlRenderer('swangle');
