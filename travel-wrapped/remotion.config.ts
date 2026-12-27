import {Config} from '@remotion/cli/config';
Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setChromiumOpenGlRenderer('swangle'); // WebGL works on machines without a GPU; try 'angle' if you have one
Config.setConcurrency(4);
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setEnforceAudioTrack(true); // silent track, ready for your own music
Config.setDelayRenderTimeoutInMilliseconds(120000);
