/**
 * utils/ffmpegExtractor.js
 *
 * Lazily loads @ffmpeg/ffmpeg (WASM) from a CDN on first use and extracts
 * the audio track from an uploaded video file entirely in-browser. Nothing
 * here ever touches a network endpoint other than the CDN that serves the
 * ffmpeg-core binary itself — the user's media file never leaves the tab.
 *
 * Why CDN-loaded instead of self-hosted:
 * The ffmpeg-core WASM/JS bundle is ~25-30MB. Bundling it into the static
 * export would balloon every page load for the ~90% of users who only sync
 * audio files and never touch FFmpeg. Loading it on-demand from a CDN keeps
 * the app's own hosting footprint tiny (pure static assets) while still
 * being $0 in server compute — the CDN request is a plain cached GET.
 */

let ffmpegInstance = null;
let loadPromise = null;

const CORE_BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';

/**
 * Returns a ready-to-use FFmpeg instance, loading the WASM core on first call.
 * Subsequent calls reuse the same instance (FFmpeg init is expensive — do it once).
 *
 * @param {(ratio: number) => void} onProgress - called with 0..1 during loadable ops
 */
export async function getFFmpeg(onProgress) {
  if (ffmpegInstance) return ffmpegInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const { FFmpeg } = await import('@ffmpeg/ffmpeg');
    const { toBlobURL } = await import('@ffmpeg/util');

    const ffmpeg = new FFmpeg();

    if (onProgress) {
      ffmpeg.on('progress', ({ progress }) => {
        // progress is 0..1 (occasionally slightly over during final flush)
        onProgress(Math.min(1, Math.max(0, progress)));
      });
    }

    // Fetch the core as blob URLs so it runs same-origin (avoids CORS/worker
    // issues that plain cross-origin script loading runs into in some browsers).
    await ffmpeg.load({
      coreURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
  })();

  return loadPromise;
}

/**
 * Extracts the audio track from a video File/Blob and returns it as an
 * MP3 Blob, suitable for handing straight to wavesurfer.js.
 *
 * @param {File|Blob} videoFile
 * @param {(ratio: number) => void} onProgress - 0..1 progress callback
 * @returns {Promise<Blob>} audio/mpeg blob
 */
export async function extractAudioFromVideo(videoFile, onProgress) {
  const ffmpeg = await getFFmpeg(onProgress);
  const { fetchFile } = await import('@ffmpeg/util');

  const inputName = 'input' + guessExtension(videoFile.name);
  const outputName = 'output.mp3';

  await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

  // -vn: drop video stream. -q:a 4: reasonable MP3 quality/size tradeoff
  // for waveform display + playback (not archival, just for syncing).
  await ffmpeg.exec(['-i', inputName, '-vn', '-q:a', '4', outputName]);

  const data = await ffmpeg.readFile(outputName);

  // Clean up virtual FS so repeated extractions don't leak WASM memory.
  await ffmpeg.deleteFile(inputName);
  await ffmpeg.deleteFile(outputName);

  return new Blob([data.buffer], { type: 'audio/mpeg' });
}

function guessExtension(filename = '') {
  const match = /\.[^.]+$/.exec(filename);
  return match ? match[0] : '.mp4';
}

/** File types wavesurfer can decode natively — no FFmpeg extraction needed. */
export const NATIVE_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/aac',
  'audio/m4a',
  'audio/mp4',
  'audio/flac',
  'audio/webm',
];

export function isNativeAudio(file) {
  if (NATIVE_AUDIO_TYPES.includes(file.type)) return true;
  return /\.(mp3|wav|ogg|aac|m4a|flac)$/i.test(file.name || '');
}

export function looksLikeVideo(file) {
  if (file.type.startsWith('video/')) return true;
  return /\.(mp4|mkv|mov|avi|webm|m4v)$/i.test(file.name || '');
}
