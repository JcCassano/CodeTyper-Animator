import { createFFmpeg } from '@ffmpeg/ffmpeg';

let ffmpegInstance = null;

const getFFmpeg = async () => {
  if (!ffmpegInstance) {
    ffmpegInstance = createFFmpeg({
      log: false,
      corePath: '/ffmpeg/ffmpeg-core.js',
      workerPath: '/ffmpeg/ffmpeg-core.worker.js',
    });
  }
  if (!ffmpegInstance.isLoaded()) {
    await ffmpegInstance.load();
  }
  return ffmpegInstance;
};

const FORMAT_CONFIG = {
  mp4: {
    outputName: 'animation.mp4',
    mime: 'video/mp4',
    codecArgs: ['-c:v', 'mpeg4', '-pix_fmt', 'yuv420p'],
  },
  mov: {
    outputName: 'animation.mov',
    mime: 'video/quicktime',
    codecArgs: ['-c:v', 'prores_ks', '-profile:v', '3'],
  },
};

const FRAME_PREFIX = 'frame_';

export const generateVideoFromFrames = async (frames, format, fps = 12) => {
  if (!frames.length) {
    throw new Error('No frames captured for export.');
  }

  const ffmpeg = await getFFmpeg();

  for (let i = 0; i < frames.length; i += 1) {
    const name = `${FRAME_PREFIX}${String(i).padStart(5, '0')}.png`;
    ffmpeg.FS('writeFile', name, frames[i]);
  }

  const { outputName, mime, codecArgs } = FORMAT_CONFIG[format];
  const inputPattern = `${FRAME_PREFIX}%05d.png`;

  await ffmpeg.run(
    '-y',
    '-framerate',
    `${fps}`,
    '-i',
    inputPattern,
    ...codecArgs,
    outputName
  );

  const data = ffmpeg.FS('readFile', outputName);
  const blob = new Blob([data.buffer], { type: mime });

  ffmpeg.FS('unlink', outputName);
  for (let i = 0; i < frames.length; i += 1) {
    const name = `${FRAME_PREFIX}${String(i).padStart(5, '0')}.png`;
    ffmpeg.FS('unlink', name);
  }

  return blob;
};
