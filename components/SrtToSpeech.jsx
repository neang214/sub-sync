'use client';

/**
 * components/SrtToSpeech.jsx
 *
 * Upload an .srt file, load the (on-demand, client-side) AI voice model,
 * pick and preview a voice, then generate a single MP3 narrating every
 * cue at its original timestamp. The heavy model download only starts
 * when the user explicitly clicks "Load voice model" — never automatically
 * on page load — so visitors who don't use this feature never pay for it.
 */

import { useCallback, useRef, useState } from 'react';
import { UploadCloud, FileText, Download, Play, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { parseSRT } from '@/utils/srtEngine';
import { loadTTS, previewVoice, synthesizeCuesToMp3 } from '@/utils/ttsEngine';

export default function SrtToSpeech() {
  const [cues, setCues] = useState([]);
  const [srtFileName, setSrtFileName] = useState('');
  const [error, setError] = useState('');

  const [modelState, setModelState] = useState('idle'); // idle | loading | ready
  const [modelProgress, setModelProgress] = useState(0);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [speed, setSpeed] = useState(1);
  const [previewingVoice, setPreviewingVoice] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState({ done: 0, total: 0 });
  const [resultUrl, setResultUrl] = useState('');

  const inputRef = useRef(null);
  const previewAudioRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    setError('');
    if (!file.name.toLowerCase().endsWith('.srt')) {
      setError('Please upload a .srt file.');
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseSRT(text);
      if (parsed.length === 0) {
        setError('That .srt file has no readable subtitle cues.');
        return;
      }
      setCues(parsed);
      setSrtFileName(file.name);
      setResultUrl('');
    } catch (e) {
      setError(`Couldn't parse "${file.name}": ${e.message}`);
    }
  }, []);

  const handleLoadModel = useCallback(async () => {
    setModelState('loading');
    setError('');
    try {
      const { voices: loadedVoices } = await loadTTS(({ progress }) => setModelProgress(progress));
      setVoices(loadedVoices);
      setSelectedVoice(loadedVoices[0]?.id ?? '');
      setModelState('ready');
    } catch (e) {
      setError(`Couldn't load the voice model: ${e.message}`);
      setModelState('idle');
    }
  }, []);

  const handlePreviewVoice = useCallback(async () => {
    if (!selectedVoice) return;
    setPreviewingVoice(true);
    setError('');
    try {
      const url = await previewVoice(selectedVoice);
      if (previewAudioRef.current) {
        previewAudioRef.current.src = url;
        await previewAudioRef.current.play();
      }
    } catch (e) {
      setError(`Couldn't preview that voice: ${e.message}`);
    } finally {
      setPreviewingVoice(false);
    }
  }, [selectedVoice]);

  const handleGenerate = useCallback(async () => {
    if (cues.length === 0 || !selectedVoice) return;
    setGenerating(true);
    setError('');
    setResultUrl('');
    setGenProgress({ done: 0, total: cues.length });
    try {
      const blob = await synthesizeCuesToMp3(cues, {
        voice: selectedVoice,
        speed,
        onProgress: (done, total) => setGenProgress({ done, total }),
      });
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(`Couldn't generate narration: ${e.message}`);
    } finally {
      setGenerating(false);
    }
  }, [cues, selectedVoice, speed]);

  const handleDownload = useCallback(() => {
    if (!resultUrl) return;
    const baseName = srtFileName ? srtFileName.replace(/\.srt$/i, '') : 'narration';
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = `${baseName}-narration.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [resultUrl, srtFileName]);

  return (
    <div className="grid gap-4">
      {/* Step 1: upload */}
      <div
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-console-600 bg-console-900 p-8 text-center transition hover:border-console-500"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".srt"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <UploadCloud className="mb-3 text-console-400" size={32} />
        <p className="text-sm font-medium text-console-100">Drop your .srt file here</p>
        <p className="mt-1 text-xs text-console-400">or click to browse — no audio/video needed</p>
        {srtFileName && (
          <span className="mt-3 flex items-center gap-1.5 rounded-full border border-console-600 bg-console-800 px-3 py-1 text-xs text-console-200">
            <FileText size={12} />
            {srtFileName} · {cues.length} lines
          </span>
        )}
      </div>

      {/* Step 2: load voice model */}
      <div className="rounded-lg border border-console-700 bg-console-900 p-4">
        <h3 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-console-100">
          <Sparkles size={14} className="text-signal" />
          AI Voice Model
        </h3>
        <p className="mb-3 text-xs text-console-400">
          Runs entirely in your browser via WebAssembly/WebGPU — nothing is uploaded. First load
          downloads the model (roughly 80–160MB depending on your browser) and caches it for next time.
        </p>

        {modelState === 'idle' && (
          <button
            onClick={handleLoadModel}
            disabled={cues.length === 0}
            className="rounded-md bg-console-700 px-4 py-2 text-sm font-medium text-console-100 transition hover:bg-console-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {cues.length === 0 ? 'Upload an .srt file first' : 'Load Voice Model'}
          </button>
        )}

        {modelState === 'loading' && (
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-console-200">
              <Loader2 className="animate-spin text-signal" size={16} />
              Downloading voice model…
            </div>
            <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-console-700">
              <div
                className="h-full bg-signal transition-all"
                style={{ width: `${Math.round(modelProgress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {modelState === 'ready' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-console-400">Voice</label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full rounded-md border border-console-600 bg-console-800 px-3 py-2 text-sm text-console-100 focus:border-signal focus:outline-none"
              >
                {voices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-console-400">Speed: {speed.toFixed(2)}×</label>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-signal"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                onClick={handlePreviewVoice}
                disabled={previewingVoice}
                className="flex items-center gap-1.5 rounded-md border border-console-600 bg-console-800 px-3 py-2 text-xs text-console-200 transition hover:border-signal hover:text-signal disabled:opacity-40"
              >
                {previewingVoice ? <Loader2 size={12} className="animate-spin" /> : <Volume2 size={12} />}
                Preview this voice
              </button>
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <audio ref={previewAudioRef} className="hidden" />
            </div>
          </div>
        )}
      </div>

      {/* Step 3: generate */}
      {modelState === 'ready' && (
        <div className="rounded-lg border border-console-700 bg-console-900 p-4">
          <h3 className="mb-3 text-sm font-semibold text-console-100">Generate Narration</h3>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 rounded-lg bg-signal px-6 py-3 text-sm font-semibold text-console-950 transition hover:bg-signal-dim disabled:cursor-not-allowed disabled:opacity-40"
          >
            {generating ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
            {generating ? `Synthesizing line ${genProgress.done} of ${genProgress.total}…` : 'Generate MP3'}
          </button>

          {generating && (
            <div className="mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-console-700">
              <div
                className="h-full bg-signal transition-all"
                style={{ width: `${genProgress.total ? Math.round((genProgress.done / genProgress.total) * 100) : 0}%` }}
              />
            </div>
          )}

          {resultUrl && (
            <div className="mt-4 flex flex-col gap-3 border-t border-console-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <audio controls src={resultUrl} className="w-full sm:max-w-xs" />
              <button
                onClick={handleDownload}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-tape px-5 py-2.5 text-sm font-semibold text-console-950 transition hover:bg-tape-dim"
              >
                <Download size={16} />
                Download MP3
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-900/50 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
