'use client';

/**
 * components/DropZone.jsx
 *
 * Single drop target that accepts BOTH the .srt file and the media file
 * (audio or video), sorts them by type, and — for video — runs them through
 * FFmpeg WASM to extract an audio track before handing off to the waveform.
 */

import { useCallback, useRef, useState } from 'react';
import { UploadCloud, FileText, Music, Film, Loader2, X } from 'lucide-react';
import { parseSRT } from '@/utils/srtEngine';
import { extractAudioFromVideo, isNativeAudio, looksLikeVideo } from '@/utils/ffmpegExtractor';

export default function DropZone({ onSrtLoaded, onAudioLoaded, srtFileName, mediaFileName }) {
  const [isDragging, setIsDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    async (fileList) => {
      setError('');
      const files = Array.from(fileList);

      for (const file of files) {
        const lower = file.name.toLowerCase();

        if (lower.endsWith('.srt')) {
          try {
            const text = await file.text();
            const parsed = parseSRT(text);
            if (parsed.length === 0) {
              setError('That .srt file has no readable subtitle cues.');
              continue;
            }
            onSrtLoaded(parsed, file.name);
          } catch (e) {
            setError(`Couldn't parse "${file.name}": ${e.message}`);
          }
          continue;
        }

        if (isNativeAudio(file)) {
          onAudioLoaded(file, file.name);
          continue;
        }

        if (looksLikeVideo(file)) {
          try {
            setExtracting(true);
            setExtractProgress(0);
            const audioBlob = await extractAudioFromVideo(file, setExtractProgress);
            onAudioLoaded(audioBlob, file.name);
          } catch (e) {
            setError(`Couldn't extract audio from "${file.name}": ${e.message}`);
          } finally {
            setExtracting(false);
          }
          continue;
        }

        setError(`Unrecognized file type: "${file.name}". Upload .srt, audio, or video.`);
      }
    },
    [onSrtLoaded, onAudioLoaded]
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
          isDragging
            ? 'border-signal bg-signal/5'
            : 'border-console-600 bg-console-900 hover:border-console-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".srt,audio/*,video/*"
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />

        {extracting ? (
          <>
            <Loader2 className="mb-3 animate-spin text-signal" size={32} />
            <p className="text-sm font-medium text-console-100">
              Extracting audio track locally…
            </p>
            <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-console-700">
              <div
                className="h-full bg-signal transition-all"
                style={{ width: `${Math.round(extractProgress * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-console-400">
              Running FFmpeg in your browser — nothing is uploaded.
            </p>
          </>
        ) : (
          <>
            <UploadCloud className="mb-3 text-console-400" size={32} />
            <p className="text-sm font-medium text-console-100">
              Drop your .srt file and audio/video here
            </p>
            <p className="mt-1 text-xs text-console-400">
              or click to browse — everything stays on this device
            </p>
          </>
        )}
      </div>

      {(srtFileName || mediaFileName) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {srtFileName && <FileChip icon={<FileText size={12} />} label={srtFileName} />}
          {mediaFileName && (
            <FileChip
              icon={mediaFileName.match(/\.(mp4|mkv|mov|avi|webm|m4v)$/i) ? <Film size={12} /> : <Music size={12} />}
              label={mediaFileName}
            />
          )}
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center justify-between rounded-md border border-red-900/50 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function FileChip({ icon, label }) {
  return (
    <span className="flex items-center gap-1.5 rounded-full border border-console-600 bg-console-800 px-3 py-1 text-xs text-console-200">
      {icon}
      <span className="max-w-[200px] truncate">{label}</span>
    </span>
  );
}
