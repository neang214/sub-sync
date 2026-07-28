/**
 * utils/ttsEngine.js
 *
 * Turns parsed SRT cues into a single narrated MP3, entirely in the browser.
 *
 * Model: Kokoro (82M params, Apache-licensed). Unlike the rest of this
 * codebase's dependencies, `kokoro-js` (and the onnxruntime-web engine it
 * depends on) is loaded at RUNTIME from a CDN rather than bundled via npm.
 * That's a deliberate choice, not a shortcut: onnxruntime-web's module
 * files use `import.meta.url` in a way that only resolves correctly in a
 * real browser ES module context — webpack's static bundler chokes trying
 * to parse it ahead of time. Loading the whole library as a genuine
 * browser-native ES module at runtime (via a `webpackIgnore`-annotated
 * dynamic import, the same escape hatch onnxruntime's own source uses
 * internally) sidesteps that entirely, and has the added benefit that
 * visitors who never touch this feature never download any of it.
 */

const KOKORO_CDN_URL = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';

let ttsInstance = null;
let ttsLoadPromise = null;

/**
 * Loads (once) and returns the Kokoro TTS instance, plus a normalized list
 * of available voices. Subsequent calls reuse the same instance.
 *
 * @param {(info: {status:string, progress:number}) => void} onProgress
 */
export async function loadTTS(onProgress) {
  if (ttsInstance) return ttsInstance;
  if (ttsLoadPromise) return ttsLoadPromise;

  ttsLoadPromise = (async () => {
    const { KokoroTTS } = await import(/* webpackIgnore: true */ KOKORO_CDN_URL);

    const tts = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: 'q8', // Small download, good quality/speed balance for CPU/WASM.
      device: 'wasm',
      progress_callback: (info) => {
        if (!onProgress) return;
        // transformers.js reports per-file download progress; normalize
        // defensively since exact shape can vary by file/status type.
        const progress =
          typeof info?.progress === 'number'
            ? info.progress / 100
            : info?.total
            ? (info.loaded ?? 0) / info.total
            : 0;
        onProgress({ status: info?.status ?? 'loading', progress: Math.min(1, Math.max(0, progress)) });
      },
    });

    ttsInstance = { tts, voices: normalizeVoices(safeListVoices(tts)) };
    return ttsInstance;
  })();

  return ttsLoadPromise;
}

function safeListVoices(tts) {
  try {
    return typeof tts.list_voices === 'function' ? tts.list_voices() : tts.voices;
  } catch {
    return null;
  }
}

/** Normalizes whatever shape list_voices() returns into [{id, label}]. */
function normalizeVoices(raw) {
  if (Array.isArray(raw)) {
    return raw.map((v) =>
      typeof v === 'string' ? { id: v, label: humanizeVoiceId(v) } : { id: v.id ?? v.name, label: v.name ?? humanizeVoiceId(v.id) }
    );
  }
  if (raw && typeof raw === 'object') {
    return Object.keys(raw).map((id) => ({ id, label: humanizeVoiceId(id) }));
  }
  // Fallback if the installed version's API differs — a known-common voice id.
  return [{ id: 'af_heart', label: 'Default voice' }];
}

function humanizeVoiceId(id = '') {
  // Kokoro voice ids look like "af_heart" (American female "Heart"),
  // "bm_george" (British male "George"). Turn that into a readable label.
  const match = /^([ab])([fm])_(.+)$/.exec(id);
  if (!match) return id;
  const [, region, gender, name] = match;
  const regionLabel = region === 'a' ? 'US' : 'UK';
  const genderLabel = gender === 'f' ? 'Female' : 'Male';
  const nameLabel = name.charAt(0).toUpperCase() + name.slice(1);
  return `${nameLabel} (${regionLabel} ${genderLabel})`;
}

/**
 * Synthesizes a short preview phrase in the given voice and returns a
 * playable object URL — lets users audition a voice before committing to
 * generating the full narration.
 */
export async function previewVoice(voiceId) {
  const { tts } = await loadTTS();
  const raw = await tts.generate('This is a preview of the selected voice.', { voice: voiceId });
  const blob = raw.toBlob();
  return URL.createObjectURL(blob);
}

/**
 * Generates a single MP3 Blob narrating every cue, each starting at its
 * original cue.startMs so the narration timing mirrors the subtitle file.
 *
 * @param {Array<{startMs:number,endMs:number,text:string}>} cues
 * @param {{voice:string, speed?:number, onProgress?:(done:number,total:number)=>void}} opts
 * @returns {Promise<Blob>} audio/mpeg blob
 */
export async function synthesizeCuesToMp3(cues, { voice, speed = 1, onProgress } = {}) {
  if (!cues || cues.length === 0) throw new Error('No subtitle cues to synthesize.');

  const { tts } = await loadTTS();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const decodeCtx = new AudioCtx();

  const placed = [];
  let sampleRate = 24000; // Kokoro's typical output rate; corrected below from real decoded audio.

  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const cleanText = cue.text.replace(/\n+/g, ' ').replace(/<[^>]+>/g, '').trim();
    if (cleanText) {
      const raw = await tts.generate(cleanText, { voice, speed });
      const blob = raw.toBlob();
      const arrayBuffer = await blob.arrayBuffer();
      const decoded = await decodeCtx.decodeAudioData(arrayBuffer);
      sampleRate = decoded.sampleRate;
      placed.push({
        offsetSamples: Math.round((cue.startMs / 1000) * sampleRate),
        samples: decoded.getChannelData(0),
      });
    }
    onProgress?.(i + 1, cues.length);
  }

  decodeCtx.close?.();

  if (placed.length === 0) throw new Error('All subtitle lines were empty after cleanup.');

  const lastCueEndSamples = Math.round((cues[cues.length - 1].endMs / 1000) * sampleRate);
  const totalLength = Math.max(
    lastCueEndSamples,
    ...placed.map((p) => p.offsetSamples + p.samples.length)
  );

  const master = new Float32Array(totalLength);
  for (const { offsetSamples, samples } of placed) {
    for (let i = 0; i < samples.length; i++) {
      const idx = offsetSamples + i;
      if (idx < 0 || idx >= master.length) continue;
      // Additive mix + clamp, in case two cues' speech ends up overlapping
      // (can happen if a line is longer than the gap before the next cue).
      master[idx] = Math.max(-1, Math.min(1, master[idx] + samples[i]));
    }
  }

  return encodeMp3(master, sampleRate);
}

/** Encodes mono Float32 PCM samples [-1, 1] into a real MP3 Blob via lamejs. */
async function encodeMp3(floatSamples, sampleRate, kbps = 128) {
  // Note: the original `lamejs` npm package throws "MPEGMode is not defined"
  // when loaded through a bundler — it was written for <script> tag
  // concatenation, and its internal cross-file references break under
  // CommonJS/ESM module resolution. @breezystack/lamejs is a maintained
  // fork that specifically fixes this for bundled environments.
  const { Mp3Encoder } = await import('@breezystack/lamejs');

  const int16 = new Int16Array(floatSamples.length);
  for (let i = 0; i < floatSamples.length; i++) {
    const s = Math.max(-1, Math.min(1, floatSamples[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const encoder = new Mp3Encoder(1, sampleRate, kbps);
  const blockSize = 1152;
  const chunks = [];
  for (let i = 0; i < int16.length; i += blockSize) {
    const chunk = int16.subarray(i, i + blockSize);
    const buf = encoder.encodeBuffer(chunk);
    if (buf.length > 0) chunks.push(buf);
  }
  const end = encoder.flush();
  if (end.length > 0) chunks.push(end);

  return new Blob(chunks, { type: 'audio/mpeg' });
}
